const express = require('express');
const router = express.Router();
const { createProject, getProjects, getProject, getDashboardStats, deleteProject } = require('../controllers/projectController');
const auth = require('../middleware/authMiddleware');

router.post('/', auth, createProject);
router.get('/', auth, getProjects);
router.get('/stats', auth, getDashboardStats);
router.get('/:id', auth, getProject);
router.delete('/:id', auth, deleteProject);

module.exports = router;
