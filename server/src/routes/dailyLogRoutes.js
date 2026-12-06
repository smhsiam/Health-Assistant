const express = require('express');
const {
  createLog,
  listLogs,
  removeLog,
} = require('../controllers/dailyLogController');
const { protect, requireRole } = require('../middleware/authMiddleware');

const router = express.Router();
const patientOnly = requireRole('patient', 'admin');

router.get('/', protect, patientOnly, listLogs);
router.post('/', protect, patientOnly, createLog);
router.delete('/:id', protect, patientOnly, removeLog);

module.exports = router;