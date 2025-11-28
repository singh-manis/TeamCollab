const { Comment, User } = require('../models');

exports.createComment = async (req, res) => {
    try {
        const { content, task_id } = req.body;
        const comment = await Comment.create({
            content,
            task_id,
            user_id: req.user.id
        });

        const commentWithUser = await Comment.findByPk(comment.id, {
            include: [{ model: User, as: 'user', attributes: ['id', 'username'] }]
        });

        // Emit socket event
        req.io.to(`task_${task_id}`).emit('comment_created', commentWithUser);

        res.status(201).json(commentWithUser);
    } catch (error) {
        res.status(500).json({ message: 'Server error', error: error.message });
    }
};

exports.getTaskComments = async (req, res) => {
    try {
        const { taskId } = req.params;
        const comments = await Comment.findAll({
            where: { task_id: taskId },
            include: [{ model: User, as: 'user', attributes: ['id', 'username'] }],
            order: [['createdAt', 'ASC']]
        });
        res.json(comments);
    } catch (error) {
        res.status(500).json({ message: 'Server error', error: error.message });
    }
};
