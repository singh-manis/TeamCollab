const express = require('express');
const router = express.Router();
const { createProject, getProjects, getAllProjects, getProject, getDashboardStats, deleteProject, joinProject, handleJoinRequest } = require('../controllers/projectController');
const auth = require('../middleware/authMiddleware');

router.post('/', auth, createProject);
router.get('/', auth, getProjects);
router.get('/explore', auth, getAllProjects);
router.get('/stats', auth, getDashboardStats);
router.get('/:id', auth, getProject);
router.delete('/:id', auth, deleteProject);
router.post('/join', auth, joinProject);
router.post('/request', auth, handleJoinRequest);

module.exports = router;
