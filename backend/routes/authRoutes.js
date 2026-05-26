const express = require('express');
const router = express.Router();
const { registerUser, loginUser, getUserProfile, getSetupStatus } = require('../controllers/authController');
const { protect } = require('../middleware/authMiddleware');

router.post('/register', registerUser);
router.post('/login', loginUser);
router.get('/setup', getSetupStatus);
router.get('/me', protect, getUserProfile);

module.exports = router;
