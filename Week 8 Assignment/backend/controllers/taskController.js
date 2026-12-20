const mongoose = require('mongoose');
const Task = require('../models/Task');

const allowedFields = ['title', 'description', 'isCompleted', 'dueDate'];

function validateTaskInput(body, { partial = false } = {}) {
  if (!body || typeof body !== 'object' || Array.isArray(body)) return 'Request body must be an object';
  const keys = Object.keys(body);
  if (!keys.length) return 'Provide at least one task field';
  const unknown = keys.find((key) => !allowedFields.includes(key));
  if (unknown) return `Unknown task field: ${unknown}`;
  if (!partial && (typeof body.title !== 'string' || !body.title.trim())) return 'Task title is required';
  if (body.title !== undefined && (typeof body.title !== 'string' || !body.title.trim() || body.title.trim().length > 100)) {
    return 'Title must be a non-empty string of at most 100 characters';
  }
  if (body.description !== undefined && typeof body.description !== 'string') return 'Description must be a string';
  if (body.isCompleted !== undefined && typeof body.isCompleted !== 'boolean') return 'isCompleted must be a boolean';
  if (body.dueDate !== undefined && body.dueDate !== null && (typeof body.dueDate !== 'string' || Number.isNaN(Date.parse(body.dueDate)))) {
    return 'dueDate must be a valid date string or null';
  }
  return null;
}

// Accept only canonical MongoDB ObjectId strings in URL parameters. This keeps
// path validation independent of Mongoose's type-casting behavior.
function validId(id) {
  return typeof id === 'string' && /^[a-f\d]{24}$/i.test(id);
}

async function createTask(req, res, next) {
  const problem = validateTaskInput(req.body);
  if (problem) return res.status(400).json({ message: problem });
  try {
    const task = await Task.create({ ...req.body, user: req.user.userId });
    return res.status(201).json(task);
  } catch (error) {
    if (error.name === 'ValidationError' || error.name === 'CastError') return res.status(400).json({ message: error.message });
    return next(error);
  }
}

async function getAllTasks(req, res, next) {
  try {
    const filter = {};
    if (req.query.completed !== undefined) {
      if (!['true', 'false'].includes(req.query.completed)) return res.status(400).json({ message: 'completed must be true or false' });
      filter.isCompleted = req.query.completed === 'true';
    }
    filter.user = req.user.userId;
    const tasks = await Task.find(filter).sort({ createdAt: -1 });
    return res.status(200).json(tasks);
  } catch (error) { return next(error); }
}

async function getTask(req, res, next) {
  if (!validId(req.params.id)) return res.status(400).json({ message: 'Task id is invalid' });
  try {
    const task = await Task.findOne({ _id: req.params.id, user: req.user.userId });
    if (!task) return res.status(404).json({ message: 'Task not found' });
    return res.status(200).json(task);
  } catch (error) { return next(error); }
}

async function updateTask(req, res, next) {
  if (!validId(req.params.id)) return res.status(400).json({ message: 'Task id is invalid' });
  const problem = validateTaskInput(req.body, { partial: true });
  if (problem) return res.status(400).json({ message: problem });
  try {
    const task = await Task.findOneAndUpdate({ _id: req.params.id, user: req.user.userId }, req.body, { new: true, runValidators: true });
    if (!task) return res.status(404).json({ message: 'Task not found' });
    return res.status(200).json(task);
  } catch (error) {
    if (error.name === 'ValidationError' || error.name === 'CastError') return res.status(400).json({ message: error.message });
    return next(error);
  }
}

async function deleteTask(req, res, next) {
  if (!validId(req.params.id)) return res.status(400).json({ message: 'Task id is invalid' });
  try {
    const task = await Task.findOneAndDelete({ _id: req.params.id, user: req.user.userId });
    if (!task) return res.status(404).json({ message: 'Task not found' });
    return res.status(200).json({ message: 'Task deleted', task });
  } catch (error) { return next(error); }
}

module.exports = { createTask, getAllTasks, getTask, updateTask, deleteTask };
