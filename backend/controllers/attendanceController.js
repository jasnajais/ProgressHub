const Attendance = require('../models/Attendance');

// @desc    Mark attendance for the current day
// @route   POST /api/attendance
// @access  Private/Employee
const markAttendance = async (req, res) => {
  try {
    if (req.user.role !== 'employee') {
      return res.status(400).json({ message: 'Only employees can mark attendance' });
    }

    const now = new Date();
    // Get YYYY-MM-DD format (local date on server)
    const dateStr = now.toLocaleDateString('en-CA');

    // Check if attendance already marked for today
    const existing = await Attendance.findOne({
      employee: req.user._id,
      date: dateStr,
    });

    if (existing) {
      return res.status(400).json({ message: 'Attendance already marked for today' });
    }

    // Determine status (10:00 AM cutoff)
    const hours = now.getHours();
    const minutes = now.getMinutes();
    let status = 'on-time';
    if (hours > 10 || (hours === 10 && minutes > 0)) {
      status = 'late';
    }

    const attendance = await Attendance.create({
      employee: req.user._id,
      date: dateStr,
      checkInTime: now,
      status,
    });

    res.status(201).json(attendance);
  } catch (error) {
    if (error.code === 11000) {
      return res.status(400).json({ message: 'Attendance already marked for today' });
    }
    res.status(500).json({ message: error.message });
  }
};

// @desc    Get attendance logs
// @route   GET /api/attendance
// @access  Private
const getAttendanceLogs = async (req, res) => {
  try {
    let logs;
    if (req.user.role === 'admin') {
      logs = await Attendance.find({})
        .populate('employee', 'name email department designation')
        .sort({ checkInTime: -1 });
    } else {
      logs = await Attendance.find({ employee: req.user._id })
        .sort({ checkInTime: -1 });
    }
    res.json(logs);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Check today's attendance status
// @route   GET /api/attendance/today
// @access  Private/Employee
const getTodayAttendanceStatus = async (req, res) => {
  try {
    const now = new Date();
    const dateStr = now.toLocaleDateString('en-CA');

    const attendance = await Attendance.findOne({
      employee: req.user._id,
      date: dateStr,
    });

    if (attendance) {
      return res.json({ marked: true, attendance });
    } else {
      return res.json({ marked: false });
    }
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Mark checkout for the current day
// @route   PUT /api/attendance/checkout
// @access  Private/Employee
const checkoutAttendance = async (req, res) => {
  try {
    if (req.user.role !== 'employee') {
      return res.status(400).json({ message: 'Only employees can check out' });
    }

    const now = new Date();
    const dateStr = now.toLocaleDateString('en-CA');

    const attendance = await Attendance.findOne({
      employee: req.user._id,
      date: dateStr,
    });

    if (!attendance) {
      return res.status(400).json({ message: 'No check-in record found for today' });
    }

    if (attendance.checkOutTime) {
      return res.status(400).json({ message: 'Checkout already recorded for today' });
    }

    attendance.checkOutTime = now;
    await attendance.save();

    res.json(attendance);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

module.exports = {
  markAttendance,
  checkoutAttendance,
  getAttendanceLogs,
  getTodayAttendanceStatus,
};
