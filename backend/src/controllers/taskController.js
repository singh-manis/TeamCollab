const { Task, Project, Activity, User } = require('../models');

exports.createTask = async (req, res) => {
    try {
        const { title, description, priority, project_id, assignee_id, dueDate } = req.body;

        // Verify project ownership or membership (omitted for simplicity)

        const task = await Task.create({
            title,
            description,
            priority,
            project_id,
            assignee_id,
            dueDate,
            status: 'todo'
        });

        // Log activity
        await Activity.create({
            type: 'create_task',
            description: `Task "${title}" created`,
            project_id,
            user_id: req.user.id
        });

        // Emit socket event
        req.io.to(`project_${project_id}`).emit('task_created', task);

        res.status(201).json(task);
    } catch (error) {
        res.status(500).json({ message: 'Server error', error: error.message });
    }
};

exports.updateTask = async (req, res) => {
    try {
        const { title, description, priority, status, assignee_id, dueDate } = req.body;
        const task = await Task.findByPk(req.params.id);

        if (!task) {
            return res.status(404).json({ message: 'Task not found' });
        }

        const oldStatus = task.status;

        await task.update({
            title,
            description,
            priority,
            status,
            assignee_id,
            dueDate
        });

        if (oldStatus !== status) {
            await Activity.create({
                type: 'move_task',
                description: `Task "${task.title}" moved to ${status}`,
                project_id: task.project_id,
                user_id: req.user.id
            });
        }

        // Emit socket event
        req.io.to(`project_${task.project_id}`).emit('task_updated', task);

        res.status(200).json(task);
    } catch (error) {
        res.status(500).json({ message: 'Server error', error: error.message });
    }
};

exports.deleteTask = async (req, res) => {
    try {
        const task = await Task.findByPk(req.params.id);
        if (!task) {
            return res.status(404).json({ message: 'Task not found' });
        }
        await task.destroy();

        // Emit socket event
        req.io.to(`project_${task.project_id}`).emit('task_deleted', task.id);

        res.status(200).json({ message: 'Task deleted' });
    } catch (error) {
        res.status(500).json({ message: 'Server error', error: error.message });
    }
};

exports.getTasksByProject = async (req, res) => {
    try {
        const { project_id } = req.params;
        const tasks = await Task.findAll({
            where: { project_id },
            include: [
                { model: User, as: 'assignee', attributes: ['id', 'username', 'email'] }
            ],
            order: [['position', 'ASC'], ['id', 'ASC']]
        });
        res.json(tasks);
    } catch (error) {
        res.status(500).json({ message: 'Server error', error: error.message });
    }
};
