const express = require('express');
const router = express.Router();
const commentController = require('../controllers/commentController');
const authMiddleware = require('../middleware/authMiddleware');

router.post('/', authMiddleware, (req, res, next) => {
    req.io = req.app.get('io');
    next();
}, commentController.createComment);

router.get('/task/:taskId', authMiddleware, commentController.getTaskComments);

module.exports = router;
