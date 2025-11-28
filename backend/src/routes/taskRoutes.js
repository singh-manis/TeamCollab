const express = require('express');
const router = express.Router();
const { createTask, updateTask, deleteTask, getTasksByProject } = require('../controllers/taskController');
const auth = require('../middleware/authMiddleware');

router.post('/', auth, createTask);
router.put('/:id', auth, updateTask);
router.delete('/:id', auth, deleteTask);
router.get('/project/:project_id', auth, getTasksByProject);

module.exports = router;
