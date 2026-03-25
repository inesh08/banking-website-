require('dotenv').config();
const express = require('express');
const cors = require('cors');
const http = require('http');
const { Server } = require('socket.io');

const authRoutes = require('./routes/auth');
const accountRoutes = require('./routes/accounts');
const transactionRoutes = require('./routes/transactions');
const profileRoutes = require('./routes/profile');
const serviceRoutes = require('./routes/services');

const app = express();
const server = http.createServer(app);
const io = new Server(server, { cors: { origin: '*' } });

app.set('io', io);
global.connectedUsers = {};

io.on('connection', (socket) => {
    socket.on('register', (userId) => {
        global.connectedUsers[userId] = socket.id;
        console.log(`User ${userId} socket registered.`);
    });
    
    socket.on('disconnect', () => {
        for (let userId in global.connectedUsers) {
            if (global.connectedUsers[userId] === socket.id) {
                delete global.connectedUsers[userId];
                break;
            }
        }
    });
});

app.use(cors());
app.use(express.json());

const path = require('path');
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

app.use('/api/auth', authRoutes);
app.use('/api/accounts', accountRoutes);
app.use('/api/transactions', transactionRoutes);
app.use('/api/profile', profileRoutes);
app.use('/api/services', serviceRoutes);

const PORT = process.env.PORT || 5000;
server.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
});
