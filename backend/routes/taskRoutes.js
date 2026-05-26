const express = require('express');
const router = express.Router();
const { getTasks, createTask, updateTask, deleteTask } = require('../controllers/taskController');
const { protect, requireRole } = require('../middleware/authMiddleware');

router.use(protect);

router.route('/')
  .get(getTasks)
  .post(requireRole('admin'), createTask);

router.route('/:id')
  .put(updateTask) // internally check role for status-only updates vs full updates
  .delete(requireRole('admin'), deleteTask);

module.exports = router;
