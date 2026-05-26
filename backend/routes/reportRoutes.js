const express = require('express');
const router = express.Router();
const { submitReport, getReports, getTodayReportStatus } = require('../controllers/reportController');
const { protect } = require('../middleware/authMiddleware');

router.use(protect);

router.route('/')
  .get(getReports)
  .post(submitReport);

router.get('/today', getTodayReportStatus);

module.exports = router;
