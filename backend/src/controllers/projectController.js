const { Project, User, Task, Activity, ProjectMember } = require('../models');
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
        const userId = req.user.id;

        // Fetch owned projects
        const ownedProjects = await Project.findAll({
            where: { owner_id: userId },
            include: [
                { model: Task, as: 'tasks' },
                { model: User, as: 'owner', attributes: ['id', 'username'] },
                {
                    model: User,
                    as: 'members',
                    attributes: ['id', 'username', 'email'],
                    through: { attributes: ['status'] }
                }
            ]
        });

        // Fetch member projects
        const memberProjects = await Project.findAll({
            include: [
                {
                    model: User,
                    as: 'members',
                    where: { id: userId },
                    through: { where: { status: 'active' } }
                },
                { model: Task, as: 'tasks' },
                { model: User, as: 'owner', attributes: ['id', 'username'] }
            ]
        });

        res.json({ owned: ownedProjects, shared: memberProjects });
    } catch (error) {
        res.status(500).json({ message: 'Server error', error: error.message });
    }
};

exports.getAllProjects = async (req, res) => {
    try {
        const userId = req.user.id;
        // Fetch all projects except owned ones
        const projects = await Project.findAll({
            where: { owner_id: { [Op.ne]: userId } },
            include: [
                { model: User, as: 'owner', attributes: ['id', 'username'] },
                {
                    model: User,
                    as: 'members',
                    attributes: ['id'],
                    through: { attributes: ['status'] }
                }
            ]
        });
        res.json(projects);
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
                    model: User,
                    as: 'members',
                    attributes: ['id', 'username'],
                    through: { where: { status: 'active' } }
                },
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
            recentActivity = await Activity.findAll({
                where: { user_id: userId },
                order: [['createdAt', 'DESC']],
                limit: 5,
                include: [{
                    model: Project,
                    as: 'project',
                    attributes: ['title'],
                    required: false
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

exports.joinProject = async (req, res) => {
    try {
        const { projectId } = req.body;
        const userId = req.user.id;

        const project = await Project.findByPk(projectId);
        if (!project) {
            return res.status(404).json({ message: 'Project not found' });
        }

        if (project.owner_id === userId) {
            return res.status(400).json({ message: 'You are the owner of this project' });
        }

        const existingMember = await ProjectMember.findOne({
            where: { project_id: projectId, user_id: userId }
        });

        if (existingMember) {
            if (existingMember.status === 'pending') {
                return res.status(400).json({ message: 'Join request already pending' });
            }
            if (existingMember.status === 'active') {
                return res.status(400).json({ message: 'You are already a member' });
            }
        }

        await ProjectMember.create({
            project_id: projectId,
            user_id: userId,
            status: 'pending'
        });

        res.status(200).json({ message: 'Join request sent' });

    } catch (error) {
        res.status(500).json({ message: 'Server error', error: error.message });
    }
};

exports.handleJoinRequest = async (req, res) => {
    try {
        const { projectId, userId, status } = req.body; // status: 'active' or 'rejected'
        const currentUserId = req.user.id;

        const project = await Project.findByPk(projectId);
        if (!project || project.owner_id !== currentUserId) {
            return res.status(403).json({ message: 'Not authorized' });
        }

        const member = await ProjectMember.findOne({
            where: { project_id: projectId, user_id: userId }
        });

        if (!member) {
            return res.status(404).json({ message: 'Request not found' });
        }

        if (status === 'rejected') {
            await member.destroy();
        } else {
            member.status = status;
            await member.save();
        }

        res.json({ message: `Request ${status}` });
    } catch (error) {
        res.status(500).json({ message: 'Server error', error: error.message });
    }
};
