const sequelize = require('../src/config/database');
const { User, Project, Task, Activity } = require('../src/models');

const initDb = async () => {
    try {
        await sequelize.authenticate();
        console.log('Database connected...');

        // Sync models
        await sequelize.sync({ force: true }); // WARNING: This drops tables! Use { alter: true } for production
        console.log('Database synced!');

        process.exit(0);
    } catch (error) {
        console.error('Unable to connect to the database:', error);
        process.exit(1);
    }
};

initDb();
