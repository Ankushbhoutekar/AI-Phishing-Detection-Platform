import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Globe, Mail, Loader2, Shield, AlertTriangle, CheckCircle, XCircle, Info, ChevronDown, ChevronUp } from 'lucide-react';
import api from '../utils/api';
import toast from 'react-hot-toast';

const tabs = [
  { id: 'url', label: 'URL Scanner', icon: Globe },
  { id: 'email', label: 'Email Analyzer', icon: Mail },
];

const RiskMeter = ({ score }) => {
  const color = score >= 75 ? '#ef4444' : score >= 50 ? '#f59e0b' : score >= 25 ? '#f59e0b' : '#22c55e';
  return (
    <div className="space-y-2">
      <div className="flex justify-between text-sm">
        <span className="text-gray-400">Risk Score</span>
        <span className="font-mono font-bold" style={{ color }}>{score}/100</span>
      </div>
      <div className="h-3 bg-gray-800 rounded-full overflow-hidden">
        <motion.div
          initial={{ width: 0 }}
          animate={{ width: `${score}%` }}
          transition={{ duration: 1, ease: 'easeOut' }}
          className="h-full rounded-full"
          style={{ background: `linear-gradient(90deg, #22c55e, ${color})` }}
        />
      </div>
      <div className="flex justify-between text-xs text-gray-600">
        <span>Safe</span>
        <span>Dangerous</span>
      </div>
    </div>
  );
};

const ResultCard = ({ result }) => {
  const [showDetails, setShowDetails] = useState(false);

  const config = {
    safe: { icon: CheckCircle, color: 'text-green-400', bg: 'bg-green-500/10 border-green-500/20', label: 'Safe' },
    suspicious: { icon: AlertTriangle, color: 'text-amber-400', bg: 'bg-amber-500/10 border-amber-500/20', label: 'Suspicious' },
    malicious: { icon: XCircle, color: 'text-red-400', bg: 'bg-red-500/10 border-red-500/20', label: 'Malicious' },
    unknown: { icon: Info, color: 'text-gray-400', bg: 'bg-gray-500/10 border-gray-500/20', label: 'Unknown' },
  };
  const { icon: Icon, color, bg, label } = config[result.result] || config.unknown;

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="space-y-4"
    >
      {/* Status banner */}
      <div className={`glass rounded-2xl p-5 border ${bg}`}>
        <div className="flex items-center gap-3 mb-4">
          <Icon className={`w-6 h-6 ${color}`} />
          <div>
            <p className={`font-bold text-lg ${color}`}>{label}</p>
            <p className="text-gray-500 text-sm capitalize">Risk Level: {result.riskLevel}</p>
          </div>
        </div>
        <RiskMeter score={result.riskScore} />
      </div>

      {/* Threats */}
      {result.threats?.length > 0 && (
        <div className="glass-card border-red-500/10">
          <h3 className="text-sm font-semibold text-red-400 mb-3 flex items-center gap-2">
            <XCircle className="w-4 h-4" /> Threats Detected ({result.threats.length})
          </h3>
          <ul className="space-y-2">
            {result.threats.map((t, i) => (
              <li key={i} className="flex items-start gap-2 text-sm text-gray-300">
                <span className="text-red-500 mt-0.5 flex-shrink-0">●</span>
                {t}
              </li>
            ))}
          </ul>
        </div>
      )}

      {/* Warnings */}
      {result.warnings?.length > 0 && (
        <div className="glass-card border-amber-500/10">
          <h3 className="text-sm font-semibold text-amber-400 mb-3 flex items-center gap-2">
            <AlertTriangle className="w-4 h-4" /> Warnings ({result.warnings.length})
          </h3>
          <ul className="space-y-2">
            {result.warnings.map((w, i) => (
              <li key={i} className="flex items-start gap-2 text-sm text-gray-300">
                <span className="text-amber-500 mt-0.5 flex-shrink-0">●</span>
                {w}
              </li>
            ))}
          </ul>
        </div>
      )}

      {/* Recommendations */}
      {result.recommendations?.length > 0 && (
        <div className="glass-card border-teal-500/10">
          <h3 className="text-sm font-semibold text-teal-400 mb-3 flex items-center gap-2">
            <Shield className="w-4 h-4" /> Recommendations
          </h3>
          <ul className="space-y-2">
            {result.recommendations.map((r, i) => (
              <li key={i} className="flex items-start gap-2 text-sm text-gray-300">
                <span className="text-teal-500 mt-0.5 flex-shrink-0">→</span>
                {r}
              </li>
            ))}
          </ul>
        </div>
      )}

      {/* API Results toggle */}
      {result.apiResults && (
        <button
          onClick={() => setShowDetails(!showDetails)}
          className="w-full flex items-center justify-between p-4 bg-gray-800/50 rounded-xl text-gray-400 hover:text-gray-200 text-sm transition-colors"
        >
          <span>API Details (Google Safe Browsing + VirusTotal)</span>
          {showDetails ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
        </button>
      )}

      <AnimatePresence>
        {showDetails && result.apiResults && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            className="glass-card font-mono text-xs text-gray-500 overflow-auto max-h-48"
          >
            <pre>{JSON.stringify(result.apiResults, null, 2)}</pre>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
};

export default function ScannerPage() {
  const [activeTab, setActiveTab] = useState('url');
  const [urlInput, setUrlInput] = useState('');
  const [emailInput, setEmailInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);

  const handleScan = async () => {
    if (activeTab === 'url' && !urlInput.trim()) {
      toast.error('Please enter a URL');
      return;
    }
    if (activeTab === 'email' && !emailInput.trim()) {
      toast.error('Please enter email content');
      return;
    }

    setLoading(true);
    setResult(null);

    try {
      const endpoint = activeTab === 'url' ? '/scan/url' : '/scan/email';
      const body = activeTab === 'url' ? { url: urlInput.trim() } : { content: emailInput.trim() };
      const { data } = await api.post(endpoint, body);
      setResult(data);
      toast.success('Scan complete');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Scan failed. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleTabChange = (tab) => {
    setActiveTab(tab);
    setResult(null);
  };

  const handleClear = () => {
    setUrlInput('');
    setEmailInput('');
    setResult(null);
  };

  return (
    <div className="max-w-3xl space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-100">Threat Scanner</h1>
        <p className="text-gray-500 mt-1">Analyze URLs and emails for phishing threats</p>
      </div>

      <div className="glass-card space-y-5">
        {/* Tabs */}
        <div className="flex gap-2 p-1 bg-gray-800/50 rounded-xl">
          {tabs.map(({ id, label, icon: Icon }) => (
            <button
              key={id}
              onClick={() => handleTabChange(id)}
              className={`flex-1 flex items-center justify-center gap-2 py-2.5 rounded-lg text-sm font-medium transition-all ${
                activeTab === id
                  ? 'bg-teal-500 text-gray-950'
                  : 'text-gray-400 hover:text-gray-200'
              }`}
            >
              <Icon className="w-4 h-4" />
              {label}
            </button>
          ))}
        </div>

        {/* Input */}
        <AnimatePresence mode="wait">
          {activeTab === 'url' ? (
            <motion.div key="url" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
              <label className="block text-sm text-gray-400 mb-2">Enter URL to scan</label>
              <input
                type="url"
                className="input-field font-mono"
                placeholder="https://suspicious-site.com/login"
                value={urlInput}
                onChange={(e) => setUrlInput(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && handleScan()}
              />
              <div className="mt-2 flex flex-wrap gap-2">
                {['http://secure-paypal-login-free.xyz', 'https://google.com', 'http://192.168.1.1/bank'].map((ex) => (
                  <button
                    key={ex}
                    onClick={() => setUrlInput(ex)}
                    className="text-xs text-gray-600 hover:text-teal-400 font-mono bg-gray-800/50 px-2 py-1 rounded-lg transition-colors"
                  >
                    {ex.length > 35 ? ex.substring(0, 35) + '…' : ex}
                  </button>
                ))}
              </div>
            </motion.div>
          ) : (
            <motion.div key="email" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
              <label className="block text-sm text-gray-400 mb-2">Paste email content</label>
              <textarea
                className="input-field min-h-36 resize-none"
                placeholder="Paste the suspicious email content here..."
                value={emailInput}
                onChange={(e) => setEmailInput(e.target.value)}
                rows={6}
              />
              <button
                className="mt-2 text-xs text-teal-400 hover:text-teal-300"
                onClick={() =>
                  setEmailInput(
                    'URGENT: Your bank account will be suspended immediately. Verify your identity now by clicking this link. Act now or lose access forever. Your account shows unusual activity.'
                  )
                }
              >
                Load example phishing email
              </button>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Actions */}
        <div className="flex gap-3">
          <button
            onClick={handleScan}
            disabled={loading}
            className="btn-primary flex items-center gap-2 scan-glow"
          >
            {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Shield className="w-4 h-4" />}
            {loading ? 'Scanning...' : 'Run Scan'}
          </button>
          {(urlInput || emailInput || result) && (
            <button onClick={handleClear} className="btn-secondary">Clear</button>
          )}
        </div>
      </div>

      {/* Loading state */}
      {loading && (
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="glass-card text-center py-10">
          <div className="w-12 h-12 border-2 border-teal-500 border-t-transparent rounded-full animate-spin mx-auto mb-4" />
          <p className="text-gray-400">Scanning for threats...</p>
          <p className="text-gray-600 text-sm mt-1">Checking with security APIs</p>
        </motion.div>
      )}

      {/* Results */}
      {result && !loading && <ResultCard result={result} />}
    </div>
  );
}
