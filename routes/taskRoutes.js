// routes/taskRoutes.js
// Connects URLs and HTTP methods to controller functions.
const express = require('express');
const {
  createTask,
  getTasks,
  getTaskStats,
  getOverdueTasks,
  getTaskById,
  updateTask,
  deleteTask,
} = require('../controllers/taskController');

const router = express.Router();

router.route('/').post(createTask).get(getTasks);

// IMPORTANT: /stats and /overdue must come BEFORE /:id,
// otherwise Express would treat the word "stats" as an ID.
router.get('/stats', getTaskStats);
router.get('/overdue', getOverdueTasks);

router.route('/:id').get(getTaskById).patch(updateTask).delete(deleteTask);

module.exports = router;
