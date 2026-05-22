const express = require('express');
const http = require('http');
const { Server } = require('socket.io');
const cors = require('cors');

const app = express();
app.use(cors());

const server = http.createServer(app);
const io = new Server(server, {
  cors: {
    origin: '*',
    methods: ['GET', 'POST']
  }
});

io.on('connection', (socket) => {
  console.log('A user connected:', socket.id);

  socket.on('join-room', (roomId) => {
    socket.join(roomId);
    console.log(`User ${socket.id} joined room: ${roomId}`);
    // Notify others in the room
    socket.to(roomId).emit('user-joined', { id: socket.id });
  });

  socket.on('chat-message', (data) => {
    const { roomId, message, senderId } = data;
    // Broadcast message to everyone else in the room
    socket.to(roomId).emit('chat-message', { message, senderId });
  });

  socket.on('reaction', (data) => {
    // Broadcast cinematic reaction to everyone else in the room
    socket.to(data.roomId).emit('reaction', data);
  });

  socket.on('video-event', (data) => {
    const { roomId, eventType, timestamp } = data;
    // Broadcast video event (play, pause, seek) to everyone else in the room
    socket.to(roomId).emit('video-event', { eventType, timestamp });
  });

  socket.on('disconnect', () => {
    console.log('User disconnected:', socket.id);
  });
});

const PORT = process.env.PORT || 3000;
server.listen(PORT, () => {
  console.log(`Watch Party Server is running on port ${PORT}`);
});
