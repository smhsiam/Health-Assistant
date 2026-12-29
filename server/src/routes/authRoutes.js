const express = require('express');
const {
  register,
  login,
  me,
  updateMe,
  changePassword,
  logoutAll,
} = require('../controllers/authController');
const { protect } = require('../middleware/authMiddleware');
const { authLimiter } = require('../middleware/rateLimiter');

const router = express.Router();

router.post('/register', authLimiter, register);
router.post('/login', authLimiter, login);
router.get('/me', protect, me);
router.put('/me', protect, updateMe);
router.put('/password', protect, authLimiter, changePassword);
router.post('/logout-all', protect, logoutAll);

module.exports = router;