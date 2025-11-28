const express = require('express');
const router = express.Router();
const { createTask, updateTask, deleteTask, getTasksByProject } = require('../controllers/taskController');
const auth = require('../middleware/authMiddleware');

const attachIo = (req, res, next) => {
    req.io = req.app.get('io');
    next();
};

router.post('/', auth, attachIo, createTask);
router.put('/:id', auth, attachIo, updateTask);
router.delete('/:id', auth, attachIo, deleteTask);
router.get('/project/:project_id', auth, getTasksByProject);

module.exports = router;
