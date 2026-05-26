const Report = require('../models/Report');

// @desc    Submit daily work report
// @route   POST /api/reports
// @access  Private/Employee
const submitReport = async (req, res) => {
  const { workSummary, tasksCompleted, hoursWorked } = req.body;

  try {
    if (req.user.role !== 'employee') {
      return res.status(400).json({ message: 'Only employees can submit work reports' });
    }

    const now = new Date();
    const dateStr = now.toLocaleDateString('en-CA');

    // Check if report already submitted for today
    const existing = await Report.findOne({
      employee: req.user._id,
      date: dateStr,
    });

    if (existing) {
      return res.status(400).json({ message: 'Daily report already submitted for today' });
    }

    const report = await Report.create({
      employee: req.user._id,
      date: dateStr,
      workSummary,
      tasksCompleted,
      hoursWorked,
      submittedAt: now,
    });

    res.status(201).json(report);
  } catch (error) {
    if (error.code === 11000) {
      return res.status(400).json({ message: 'Daily report already submitted for today' });
    }
    res.status(500).json({ message: error.message });
  }
};

// @desc    Get reports
// @route   GET /api/reports
// @access  Private
const getReports = async (req, res) => {
  try {
    let reports;
    if (req.user.role === 'admin') {
      reports = await Report.find({})
        .populate('employee', 'name email department designation')
        .sort({ submittedAt: -1 });
    } else {
      reports = await Report.find({ employee: req.user._id })
        .sort({ submittedAt: -1 });
    }
    res.json(reports);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Check today's report status
// @route   GET /api/reports/today
// @access  Private/Employee
const getTodayReportStatus = async (req, res) => {
  try {
    const now = new Date();
    const dateStr = now.toLocaleDateString('en-CA');

    const report = await Report.findOne({
      employee: req.user._id,
      date: dateStr,
    });

    if (report) {
      return res.json({ submitted: true, report });
    } else {
      return res.json({ submitted: false });
    }
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

module.exports = {
  submitReport,
  getReports,
  getTodayReportStatus,
};
