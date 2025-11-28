const sequelize = require('../config/database');
const User = require('./User');
const Project = require('./Project');
const Task = require('./Task');
const Activity = require('./Activity');

const ProjectMember = require('./ProjectMember');
const Comment = require('./Comment');
const Attachment = require('./Attachment');
const Message = require('./Message');

// User - Project (Ownership)
User.hasMany(Project, { foreignKey: 'owner_id', as: 'ownedProjects' });
Project.belongsTo(User, { foreignKey: 'owner_id', as: 'owner' });

// User - Project (Membership)
User.belongsToMany(Project, { through: ProjectMember, as: 'memberProjects', foreignKey: 'user_id' });
Project.belongsToMany(User, { through: ProjectMember, as: 'members', foreignKey: 'project_id' });

// Project - Task
Project.hasMany(Task, { foreignKey: 'project_id', as: 'tasks' });
Task.belongsTo(Project, { foreignKey: 'project_id', as: 'project' });

// User - Task (Assignee)
User.hasMany(Task, { foreignKey: 'assignee_id', as: 'assignedTasks' });
Task.belongsTo(User, { foreignKey: 'assignee_id', as: 'assignee' });

// Project - Activity
Project.hasMany(Activity, { foreignKey: 'project_id', as: 'activities' });
Activity.belongsTo(Project, { foreignKey: 'project_id', as: 'project' });

// User - Activity
User.hasMany(Activity, { foreignKey: 'user_id', as: 'activities' });
Activity.belongsTo(User, { foreignKey: 'user_id', as: 'user' });

// User - Message
User.hasMany(Message, { foreignKey: 'sender_id', as: 'sentMessages' });
User.hasMany(Message, { foreignKey: 'receiver_id', as: 'receivedMessages' });
Message.belongsTo(User, { foreignKey: 'sender_id', as: 'sender' });
Message.belongsTo(User, { foreignKey: 'receiver_id', as: 'receiver' });

// Task - Comment
Task.hasMany(Comment, { foreignKey: 'task_id', as: 'comments' });
Comment.belongsTo(Task, { foreignKey: 'task_id', as: 'task' });
User.hasMany(Comment, { foreignKey: 'user_id', as: 'comments' });
Comment.belongsTo(User, { foreignKey: 'user_id', as: 'user' });

// Task - Attachment
Task.hasMany(Attachment, { foreignKey: 'task_id', as: 'attachments' });
Attachment.belongsTo(Task, { foreignKey: 'task_id', as: 'task' });
User.hasMany(Attachment, { foreignKey: 'user_id', as: 'attachments' });
Attachment.belongsTo(User, { foreignKey: 'user_id', as: 'user' });

module.exports = {
    sequelize,
    User,
    Project,
    Task,
    Activity,
    ProjectMember,
    Message,
    Comment,
    Attachment
};
