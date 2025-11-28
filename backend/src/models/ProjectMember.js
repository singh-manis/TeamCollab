const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const ProjectMember = sequelize.define('ProjectMember', {
    id: {
        type: DataTypes.INTEGER,
        autoIncrement: true,
        primaryKey: true
    },
    status: {
        type: DataTypes.ENUM('pending', 'active', 'rejected'),
        defaultValue: 'pending'
    },
    role: {
        type: DataTypes.ENUM('member', 'admin'),
        defaultValue: 'member'
    }
}, {
    timestamps: true
});

module.exports = ProjectMember;
