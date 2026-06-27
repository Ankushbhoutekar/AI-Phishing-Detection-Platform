const User = require('../models/User');
const ScanHistory = require('../models/ScanHistory');
const Report = require('../models/Report');

// @route GET /api/admin/users
exports.getAllUsers = async (req, res, next) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 10;
    const skip = (page - 1) * limit;

    const [users, total] = await Promise.all([
      User.find({}).sort({ createdAt: -1 }).skip(skip).limit(limit),
      User.countDocuments(),
    ]);

    res.json({ success: true, users, pagination: { page, limit, total, pages: Math.ceil(total / limit) } });
  } catch (error) {
    next(error);
  }
};

// @route GET /api/admin/stats
exports.getAdminStats = async (req, res, next) => {
  try {
    const [totalUsers, totalScans, maliciousScans, todayScans] = await Promise.all([
      User.countDocuments({ role: 'user' }),
      ScanHistory.countDocuments(),
      ScanHistory.countDocuments({ result: 'malicious' }),
      ScanHistory.countDocuments({ createdAt: { $gte: new Date(new Date().setHours(0, 0, 0, 0)) } }),
    ]);

    const scansByType = await ScanHistory.aggregate([
      { $group: { _id: '$scanType', count: { $sum: 1 } } },
    ]);

    const scansByResult = await ScanHistory.aggregate([
      { $group: { _id: '$result', count: { $sum: 1 } } },
    ]);

    // Last 7 days activity
    const sevenDaysAgo = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000);
    const dailyActivity = await ScanHistory.aggregate([
      { $match: { createdAt: { $gte: sevenDaysAgo } } },
      {
        $group: {
          _id: { $dateToString: { format: '%Y-%m-%d', date: '$createdAt' } },
          count: { $sum: 1 },
        },
      },
      { $sort: { _id: 1 } },
    ]);

    res.json({
      success: true,
      stats: { totalUsers, totalScans, maliciousScans, todayScans, scansByType, scansByResult, dailyActivity },
    });
  } catch (error) {
    next(error);
  }
};

// @route GET /api/admin/scans
exports.getAllScans = async (req, res, next) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 15;
    const skip = (page - 1) * limit;

    const filter = {};
    if (req.query.result) filter.result = req.query.result;
    if (req.query.type) filter.scanType = req.query.type;

    const [scans, total] = await Promise.all([
      ScanHistory.find(filter)
        .populate('userId', 'name email')
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit)
        .select('-details.apiResults'),
      ScanHistory.countDocuments(filter),
    ]);

    res.json({ success: true, scans, pagination: { page, limit, total, pages: Math.ceil(total / limit) } });
  } catch (error) {
    next(error);
  }
};

// @route PUT /api/admin/users/:id/toggle
exports.toggleUserStatus = async (req, res, next) => {
  try {
    const user = await User.findById(req.params.id);
    if (!user) return res.status(404).json({ success: false, message: 'User not found' });
    if (user.role === 'admin') return res.status(403).json({ success: false, message: 'Cannot modify admin accounts' });

    user.isActive = !user.isActive;
    await user.save({ validateBeforeSave: false });

    res.json({ success: true, message: `User ${user.isActive ? 'activated' : 'deactivated'}`, user });
  } catch (error) {
    next(error);
  }
};

// @route POST /api/admin/reports/generate
exports.generateReport = async (req, res, next) => {
  try {
    const { reportType = 'weekly' } = req.body;
    const days = reportType === 'daily' ? 1 : reportType === 'monthly' ? 30 : 7;
    const from = new Date(Date.now() - days * 24 * 60 * 60 * 1000);
    const to = new Date();

    const [totalScans, safeScans, suspiciousScans, maliciousScans, urlScans, emailScans] = await Promise.all([
      ScanHistory.countDocuments({ createdAt: { $gte: from } }),
      ScanHistory.countDocuments({ createdAt: { $gte: from }, result: 'safe' }),
      ScanHistory.countDocuments({ createdAt: { $gte: from }, result: 'suspicious' }),
      ScanHistory.countDocuments({ createdAt: { $gte: from }, result: 'malicious' }),
      ScanHistory.countDocuments({ createdAt: { $gte: from }, scanType: 'url' }),
      ScanHistory.countDocuments({ createdAt: { $gte: from }, scanType: 'email' }),
    ]);

    const report = await Report.create({
      reportType,
      generatedBy: req.user._id,
      dateRange: { from, to },
      details: { totalScans, safeScans, suspiciousScans, maliciousScans, urlScans, emailScans },
    });

    res.json({ success: true, message: 'Report generated successfully', report });
  } catch (error) {
    next(error);
  }
};

// @route GET /api/admin/reports
exports.getReports = async (req, res, next) => {
  try {
    const reports = await Report.find().populate('generatedBy', 'name').sort({ createdAt: -1 }).limit(20);
    res.json({ success: true, reports });
  } catch (error) {
    next(error);
  }
};
