const { Message, User } = require('../models');
const { Op } = require('sequelize');

exports.getMessages = async (req, res) => {
    try {
        const { userId } = req.params; // The other user
        const currentUserId = req.user.id;

        const messages = await Message.findAll({
            where: {
                [Op.or]: [
                    { sender_id: currentUserId, receiver_id: userId },
                    { sender_id: userId, receiver_id: currentUserId }
                ]
            },
            order: [['createdAt', 'ASC']],
            include: [
                { model: User, as: 'sender', attributes: ['id', 'username'] },
                { model: User, as: 'receiver', attributes: ['id', 'username'] }
            ]
        });

        res.json(messages);
    } catch (error) {
        res.status(500).json({ message: 'Server error', error: error.message });
    }
};

exports.sendMessage = async (req, res) => {
    try {
        const { receiverId, content } = req.body;
        const senderId = req.user.id;

        const message = await Message.create({
            sender_id: senderId,
            receiver_id: receiverId,
            content
        });

        // Fetch with associations to return complete object
        const fullMessage = await Message.findByPk(message.id, {
            include: [
                { model: User, as: 'sender', attributes: ['id', 'username'] },
                { model: User, as: 'receiver', attributes: ['id', 'username'] }
            ]
        });

        // Emit socket event if user is online
        const io = req.app.get('io');
        // We need to find the socket ID of the receiver. 
        // We'll need to export the onlineUsers map or access it differently.
        // For now, we'll emit to all and filter on client, or implement room logic.
        // Better approach: Join users to their own room "user_ID"

        io.to(`user_${receiverId}`).emit('receive_message', fullMessage);

        res.status(201).json(fullMessage);
    } catch (error) {
        res.status(500).json({ message: 'Server error', error: error.message });
    }
};
