const express = require('express');
const { createTask, getAllTasks, getTask, updateTask, deleteTask } = require('../controllers/taskController');
const protect = require("../middleware/authMiddleware");
const router = express.Router();
router.use(protect);
router.route('/').post(createTask).get(getAllTasks);
router.route('/:id').get(getTask).put(updateTask).patch(updateTask).delete(deleteTask);

module.exports = router;
