const express = require('express');
const router = express.Router();
const { markAttendance, checkoutAttendance, getAttendanceLogs, getTodayAttendanceStatus } = require('../controllers/attendanceController');
const { protect } = require('../middleware/authMiddleware');

router.use(protect);

router.route('/')
  .get(getAttendanceLogs)
  .post(markAttendance);

router.put('/checkout', checkoutAttendance);
router.get('/today', getTodayAttendanceStatus);

module.exports = router;
