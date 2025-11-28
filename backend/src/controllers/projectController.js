const { Project, User, Task, Activity } = require('../models');
const { Op } = require('sequelize');

exports.createProject = async (req, res) => {
    try {
        const { title, description } = req.body;
        const project = await Project.create({
            title,
            description,
            owner_id: req.user.id
        });
        res.status(201).json(project);
    } catch (error) {
        res.status(500).json({ message: 'Server error', error: error.message });
    }
};

exports.getProjects = async (req, res) => {
    try {
        const projects = await Project.findAll({
            where: { owner_id: req.user.id }, // For now only own projects
            include: [{ model: User, as: 'owner', attributes: ['id', 'username'] }]
        });
        res.status(200).json(projects);
    } catch (error) {
        res.status(500).json({ message: 'Server error', error: error.message });
    }
};

exports.getProject = async (req, res) => {
    try {
        const project = await Project.findByPk(req.params.id, {
            include: [
                { model: User, as: 'owner', attributes: ['id', 'username'] },
                {
                    model: Task,
                    as: 'tasks',
                    include: [{ model: User, as: 'assignee', attributes: ['id', 'username'] }]
                }
            ]
        });

        if (!project) {
            return res.status(404).json({ message: 'Project not found' });
        }

        // Check access (simple check for now)
        if (project.owner_id !== req.user.id) {
            // return res.status(403).json({ message: 'Access denied' });
            // Allow for demo purposes or implement team logic
        }

        res.status(200).json(project);
    } catch (error) {
        res.status(500).json({ message: 'Server error', error: error.message });
    }
};

exports.getDashboardStats = async (req, res) => {
    try {
        const userId = req.user.id;

        // 1. Total Projects
        const totalProjects = await Project.count({ where: { owner_id: userId } });

        // 2. Task Counts (Active vs Pending)
        const projects = await Project.findAll({ where: { owner_id: userId }, attributes: ['id'] });
        const projectIds = projects.map(p => p.id);

        let activeTasks = 0;
        let pendingTasks = 0;

        if (projectIds.length > 0) {
            activeTasks = await Task.count({
                where: {
                    project_id: { [Op.in]: projectIds },
                    status: { [Op.in]: ['todo', 'in-progress'] }
                }
            });

            pendingTasks = await Task.count({
                where: {
                    project_id: { [Op.in]: projectIds },
                    status: 'todo'
                }
            });
        }

        // 3. Recent Activity
        let recentActivity = [];
        try {
            // Ensure we are using the correct alias defined in models/index.js: Activity.belongsTo(Project, { as: 'project' })
            recentActivity = await Activity.findAll({
                where: { user_id: userId },
                order: [['createdAt', 'DESC']],
                limit: 5,
                include: [{
                    model: Project,
                    as: 'project',
                    attributes: ['title'],
                    required: false // Left join, in case project was deleted but activity remains
                }]
            });
        } catch (activityError) {
            console.error("Error fetching recent activity:", activityError);
        }

        res.json({
            totalProjects,
            activeTasks,
            pendingTasks,
            recentActivity
        });

    } catch (error) {
        console.error("Dashboard Stats Error:", error);
        res.status(500).json({ message: 'Server error', error: error.message });
    }
};

exports.deleteProject = async (req, res) => {
    try {
        const project = await Project.findByPk(req.params.id);
        if (!project) {
            return res.status(404).json({ message: 'Project not found' });
        }

        if (project.owner_id !== req.user.id) {
            return res.status(403).json({ message: 'Access denied' });
        }

        await project.destroy();
        res.status(200).json({ message: 'Project deleted' });
    } catch (error) {
        res.status(500).json({ message: 'Server error', error: error.message });
    }
};
