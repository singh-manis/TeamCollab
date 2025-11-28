const express = require('express');
const http = require('http');
const cors = require('cors');
const dotenv = require('dotenv');
const { Server } = require('socket.io');
const sequelize = require('./config/database');

const path = require('path');
dotenv.config({ path: path.resolve(__dirname, '../.env') });
console.log('Env PORT:', process.env.PORT);

const app = express();
const server = http.createServer(app);

// Middleware
app.use(cors({
    origin: [process.env.CLIENT_URL || "http://localhost:3000", "http://localhost:4000"],
    methods: ["GET", "POST", "PUT", "DELETE"],
    credentials: true
}));
app.use(express.json());

// Database Sync
sequelize.sync({ alter: true })
    .then(() => console.log('Database synced'))
    .catch(err => console.log('Error syncing database:', err));

app.use('/api/auth', require('./routes/authRoutes'));
app.use('/api/projects', require('./routes/projectRoutes'));
app.use('/api/tasks', require('./routes/taskRoutes'));
app.use('/api/messages', require('./routes/messageRoutes'));
app.use('/api/comments', require('./routes/commentRoutes'));
app.use('/api/attachments', require('./routes/attachmentRoutes'));

// Serve uploaded files
app.use('/uploads', express.static(path.join(__dirname, '../uploads')));

app.get('/', (req, res) => {
    res.send('TeamCollab API is running');
});

// Socket.io
const io = new Server(server, {
    cors: {
        origin: [process.env.CLIENT_URL || "http://localhost:3000", "http://localhost:4000"],
        methods: ["GET", "POST"]
    }
});

// Store online users: userId -> socketId
const onlineUsers = new Map();

io.on('connection', (socket) => {
    console.log('New client connected:', socket.id);

    socket.on('user_connected', (userId) => {
        onlineUsers.set(userId, socket.id);
        socket.join(`user_${userId}`); // Join personal room
        io.emit('online_users', Array.from(onlineUsers.keys()));
        console.log(`User ${userId} is online and joined user_${userId}`);
    });

    socket.on('join_project', (projectId) => {
        socket.join(`project_${projectId}`);
        console.log(`Socket ${socket.id} joined project_${projectId}`);
    });

    socket.on('disconnect', () => {
        console.log('Client disconnected:', socket.id);
        // Find and remove user
        for (const [userId, socketId] of onlineUsers.entries()) {
            if (socketId === socket.id) {
                onlineUsers.delete(userId);
                io.emit('online_users', Array.from(onlineUsers.keys()));
                console.log(`User ${userId} went offline`);
                break;
            }
        }
    });
});

// Make io accessible in routes
app.set('io', io);

const PORT = 5000;

server.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
});
