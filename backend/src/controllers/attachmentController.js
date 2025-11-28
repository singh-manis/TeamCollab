const { Attachment, User } = require('../models');

exports.uploadAttachment = async (req, res) => {
    try {
        if (!req.file) {
            return res.status(400).json({ message: 'No file uploaded' });
        }

        const { task_id } = req.body;
        const attachment = await Attachment.create({
            filename: req.file.filename,
            original_name: req.file.originalname,
            path: req.file.path,
            task_id,
            user_id: req.user.id
        });

        const attachmentWithUser = await Attachment.findByPk(attachment.id, {
            include: [{ model: User, as: 'user', attributes: ['id', 'username'] }]
        });

        // Emit socket event
        req.io.to(`task_${task_id}`).emit('attachment_created', attachmentWithUser);

        res.status(201).json(attachmentWithUser);
    } catch (error) {
        res.status(500).json({ message: 'Server error', error: error.message });
    }
};

exports.getTaskAttachments = async (req, res) => {
    try {
        const { taskId } = req.params;
        const attachments = await Attachment.findAll({
            where: { task_id: taskId },
            include: [{ model: User, as: 'user', attributes: ['id', 'username'] }],
            order: [['createdAt', 'DESC']]
        });
        res.json(attachments);
    } catch (error) {
        res.status(500).json({ message: 'Server error', error: error.message });
    }
};
