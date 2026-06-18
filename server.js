const express = require('express');
const cors = require('cors');
const http = require('http');
const { Server } = require('socket.io');
require('dotenv').config();
const { getPool } = require('./config/db');
const authRoutes = require('./routes/authRoutes');

const app = express();
const PORT = process.env.PORT || 5000;

// Wrap express app in http server for Socket.io support
const server = http.createServer(app);

// Initialize Socket.io with broad CORS settings for local development
const io = new Server(server, {
  cors: {
    origin: '*',
    methods: ['GET', 'POST']
  }
});

// Expose socketio instance on express app state so it can be accessed in controllers
app.set('socketio', io);

// Middleware
app.use(cors());
app.use(express.json());

// Routes mapping
app.use('/api/auth', authRoutes);

// Server status and check route
app.get('/health', (req, res) => {
  res.json({ status: 'ok', message: 'Smart Blood Donation Matching Server is running with WebSockets.' });
});

// Socket.io connection logging
io.on('connection', (socket) => {
  console.log(`Active connection established: ${socket.id}`);
  
  socket.on('disconnect', () => {
    console.log(`Connection closed: ${socket.id}`);
  });
});

// Initialization function
async function startServer() {
  try {
    // Connect to SQL Server
    await getPool();
    
    // Bind http server (express + socket.io)
    server.listen(PORT, () => {
      console.log(`Server started successfully on port ${PORT}`);
    });
  } catch (err) {
    console.error('Server failed to start. DB connection critical issue:', err);
    process.exit(1);
  }
}

startServer();
