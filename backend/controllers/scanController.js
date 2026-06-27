const axios = require('axios');
const ScanHistory = require('../models/ScanHistory');
const User = require('../models/User');

// ─── Phishing keywords for rule-based analysis ───────────────────────────────
const PHISHING_KEYWORDS = [
  'verify your account', 'confirm your identity', 'unusual activity',
  'suspended', 'urgent action', 'immediate action', 'click here to verify',
  'update your information', 'bank account', 'credit card', 'password expired',
  'account will be closed', 'limited time', 'act now', 'congratulations you won',
  'prize', 'lottery', 'inheritance', 'nigerian', 'wire transfer',
  'social security', 'irs', 'tax refund', 'paypal', 'apple id suspended',
];

const SUSPICIOUS_URL_PATTERNS = [
  /login[-.]?(paypal|google|amazon|apple|microsoft|netflix|bank)/i,
  /secure[-.]?(login|verify|update|account)/i,
  /account[-.]?(verify|update|suspended|confirm)/i,
  /\d{1,3}\.\d{1,3}\.\d{1,3}\.\d{1,3}/,  // IP address URLs
  /(free|win|prize|claim|reward)/i,
  /[a-z0-9]+-[a-z0-9]+-[a-z0-9]+\.(xyz|tk|ml|ga|cf|gq)/i,  // Suspicious TLDs
];

// ─── Helpers ──────────────────────────────────────────────────────────────────
function analyzeURLStructure(url) {
  const threats = [];
  const warnings = [];
  let score = 0;

  try {
    const parsed = new URL(url);

    if (parsed.protocol !== 'https:') { threats.push('Non-HTTPS connection (insecure)'); score += 25; }
    if (parsed.hostname.split('.').length > 4) { warnings.push('Unusually long subdomain chain'); score += 15; }
    if (parsed.hostname.length > 40) { warnings.push('Suspiciously long domain name'); score += 10; }
    if (/\d{5,}/.test(parsed.hostname)) { threats.push('Domain contains excessive numbers'); score += 20; }
    if (url.includes('@')) { threats.push('URL contains @ symbol — classic phishing trick'); score += 35; }
    if ((url.match(/\./g) || []).length > 5) { warnings.push('Excessive dots in URL'); score += 10; }

    SUSPICIOUS_URL_PATTERNS.forEach((pattern) => {
      if (pattern.test(url)) {
        threats.push(`URL matches known phishing pattern`);
        score += 30;
      }
    });

    // Check for brand impersonation
    const brands = ['paypal', 'google', 'amazon', 'apple', 'microsoft', 'netflix', 'facebook'];
    brands.forEach((brand) => {
      if (parsed.hostname.includes(brand) && !parsed.hostname.endsWith(`${brand}.com`)) {
        threats.push(`Possible ${brand} impersonation`);
        score += 40;
      }
    });
  } catch {
    threats.push('Invalid or malformed URL');
    score += 50;
  }

  return { threats, warnings, score: Math.min(score, 100) };
}

function analyzeEmailContent(content) {
  const threats = [];
  const warnings = [];
  let score = 0;
  const lower = content.toLowerCase();

  PHISHING_KEYWORDS.forEach((kw) => {
    if (lower.includes(kw)) {
      threats.push(`Suspicious phrase detected: "${kw}"`);
      score += 15;
    }
  });

  const urlMatches = content.match(/https?:\/\/[^\s]+/g) || [];
  if (urlMatches.length > 3) { warnings.push(`Contains ${urlMatches.length} links — unusual for legitimate emails`); score += 20; }

  if (/dear (customer|user|account holder|member)/i.test(content)) {
    warnings.push('Generic greeting — not personalized');
    score += 10;
  }

  if (/\b(immediately|urgent|asap|right now|within 24 hours|within 48 hours)\b/i.test(content)) {
    threats.push('Uses urgency language to pressure action');
    score += 25;
  }

  if (/\$[\d,]+/.test(content) || /\d+ million/i.test(content)) {
    threats.push('Mentions large monetary amounts');
    score += 20;
  }

  if (content.length < 50) { warnings.push('Very short message content'); score += 5; }

  return { threats, warnings, score: Math.min(score, 100) };
}

function getRiskLevel(score) {
  if (score >= 75) return 'critical';
  if (score >= 50) return 'high';
  if (score >= 25) return 'medium';
  return 'low';
}

function getResult(score) {
  if (score >= 75) return 'malicious';
  if (score >= 40) return 'suspicious';
  if (score >= 15) return 'suspicious';
  return 'safe';
}

function getRecommendations(score, scanType) {
  const recs = [];
  if (score >= 75) {
    recs.push('Do NOT click any links or provide personal information');
    recs.push('Report this to your email provider or IT security team');
    if (scanType === 'url') recs.push('Block this URL in your browser/firewall');
  } else if (score >= 40) {
    recs.push('Proceed with extreme caution');
    recs.push('Verify the sender through official channels before acting');
    recs.push('Do not enter any credentials on this page');
  } else if (score >= 15) {
    recs.push('Some suspicious elements detected — review carefully');
    recs.push('Confirm the source before clicking links');
  } else {
    recs.push('This appears safe, but always stay vigilant');
    recs.push('Keep your browser and security software updated');
  }
  return recs;
}

// ─── Google Safe Browsing ─────────────────────────────────────────────────────
async function checkGoogleSafeBrowsing(url) {
  const apiKey = process.env.GOOGLE_SAFE_BROWSING_API_KEY;
  if (!apiKey || apiKey === 'your_google_safe_browsing_api_key') {
    return { checked: false, reason: 'API key not configured' };
  }
  try {
    const res = await axios.post(
      `https://safebrowsing.googleapis.com/v4/threatMatches:find?key=${apiKey}`,
      {
        client: { clientId: 'phishguard', clientVersion: '1.0' },
        threatInfo: {
          threatTypes: ['MALWARE', 'SOCIAL_ENGINEERING', 'UNWANTED_SOFTWARE', 'POTENTIALLY_HARMFUL_APPLICATION'],
          platformTypes: ['ANY_PLATFORM'],
          threatEntryTypes: ['URL'],
          threatEntries: [{ url }],
        },
      },
      { timeout: 5000 }
    );
    return { checked: true, threats: res.data.matches || [] };
  } catch (e) {
    return { checked: false, reason: e.message };
  }
}

// ─── VirusTotal ───────────────────────────────────────────────────────────────
async function checkVirusTotal(url) {
  const apiKey = process.env.VIRUSTOTAL_API_KEY;
  if (!apiKey || apiKey === 'your_virustotal_api_key') {
    return { checked: false, reason: 'API key not configured' };
  }
  try {
    const encoded = Buffer.from(url).toString('base64').replace(/=+$/, '');
    const res = await axios.get(`https://www.virustotal.com/api/v3/urls/${encoded}`, {
      headers: { 'x-apikey': apiKey },
      timeout: 8000,
    });
    const stats = res.data?.data?.attributes?.last_analysis_stats || {};
    return { checked: true, stats, malicious: stats.malicious || 0, suspicious: stats.suspicious || 0 };
  } catch (e) {
    return { checked: false, reason: e.message };
  }
}

// ─── Scan URL ─────────────────────────────────────────────────────────────────
exports.scanURL = async (req, res, next) => {
  try {
    const { url } = req.body;
    if (!url) return res.status(400).json({ success: false, message: 'URL is required' });

    const { threats, warnings, score: ruleScore } = analyzeURLStructure(url);
    const [gsb, vt] = await Promise.all([checkGoogleSafeBrowsing(url), checkVirusTotal(url)]);

    let finalScore = ruleScore;
    if (gsb.checked && gsb.threats?.length > 0) {
      threats.push('Flagged by Google Safe Browsing');
      finalScore = Math.min(finalScore + 50, 100);
    }
    if (vt.checked && vt.malicious > 0) {
      threats.push(`Flagged by ${vt.malicious} VirusTotal engines`);
      finalScore = Math.min(finalScore + Math.min(vt.malicious * 5, 40), 100);
    }

    const riskLevel = getRiskLevel(finalScore);
    const result = getResult(finalScore);
    const recommendations = getRecommendations(finalScore, 'url');

    const scan = await ScanHistory.create({
      userId: req.user._id,
      scanType: 'url',
      content: url,
      result,
      riskLevel,
      riskScore: finalScore,
      details: { threats, warnings, recommendations, apiResults: { googleSafeBrowsing: gsb, virusTotal: vt } },
    });

    await User.findByIdAndUpdate(req.user._id, { $inc: { totalScans: 1 } });

    res.json({ success: true, scanId: scan._id, result, riskLevel, riskScore: finalScore, threats, warnings, recommendations, apiResults: { googleSafeBrowsing: gsb, virusTotal: vt } });
  } catch (error) {
    next(error);
  }
};

// ─── Scan Email ───────────────────────────────────────────────────────────────
exports.scanEmail = async (req, res, next) => {
  try {
    const { content } = req.body;
    if (!content) return res.status(400).json({ success: false, message: 'Email content is required' });

    const { threats, warnings, score } = analyzeEmailContent(content);
    const riskLevel = getRiskLevel(score);
    const result = getResult(score);
    const recommendations = getRecommendations(score, 'email');

    const scan = await ScanHistory.create({
      userId: req.user._id,
      scanType: 'email',
      content: content.substring(0, 500),
      result,
      riskLevel,
      riskScore: score,
      details: { threats, warnings, recommendations, apiResults: {} },
    });

    await User.findByIdAndUpdate(req.user._id, { $inc: { totalScans: 1 } });

    res.json({ success: true, scanId: scan._id, result, riskLevel, riskScore: score, threats, warnings, recommendations });
  } catch (error) {
    next(error);
  }
};

// ─── Scan History ─────────────────────────────────────────────────────────────
exports.getScanHistory = async (req, res, next) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 10;
    const skip = (page - 1) * limit;

    const filter = { userId: req.user._id };
    if (req.query.type) filter.scanType = req.query.type;
    if (req.query.result) filter.result = req.query.result;

    const [scans, total] = await Promise.all([
      ScanHistory.find(filter).sort({ createdAt: -1 }).skip(skip).limit(limit).select('-details.apiResults'),
      ScanHistory.countDocuments(filter),
    ]);

    res.json({ success: true, scans, pagination: { page, limit, total, pages: Math.ceil(total / limit) } });
  } catch (error) {
    next(error);
  }
};

// ─── Stats ────────────────────────────────────────────────────────────────────
exports.getStats = async (req, res, next) => {
  try {
    const userId = req.user._id;

    const [total, safe, suspicious, malicious, urlScans, emailScans, recent] = await Promise.all([
      ScanHistory.countDocuments({ userId }),
      ScanHistory.countDocuments({ userId, result: 'safe' }),
      ScanHistory.countDocuments({ userId, result: 'suspicious' }),
      ScanHistory.countDocuments({ userId, result: 'malicious' }),
      ScanHistory.countDocuments({ userId, scanType: 'url' }),
      ScanHistory.countDocuments({ userId, scanType: 'email' }),
      ScanHistory.find({ userId }).sort({ createdAt: -1 }).limit(5).select('scanType result riskLevel riskScore content createdAt'),
    ]);

    res.json({ success: true, stats: { total, safe, suspicious, malicious, urlScans, emailScans }, recentScans: recent });
  } catch (error) {
    next(error);
  }
};

// ─── Single scan ──────────────────────────────────────────────────────────────
exports.getScanById = async (req, res, next) => {
  try {
    const scan = await ScanHistory.findOne({ _id: req.params.id, userId: req.user._id });
    if (!scan) return res.status(404).json({ success: false, message: 'Scan not found' });
    res.json({ success: true, scan });
  } catch (error) {
    next(error);
  }
};
