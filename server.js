// server.js
const fs = require('fs');
const https = require('https');
const express = require('express');
const { Server } = require('socket.io');

const app = express();
app.use(express.static('public')); // your index.html lives in ./public

// read cert/key generated earlier
const options = {
  key: fs.readFileSync('key.pem'),
  cert: fs.readFileSync('cert.pem')
};

// create HTTPS server and Socket.io on top of it
const server = https.createServer(options, app);
const io = new Server(server, {
  // optional CORS; restrict in production
  cors: { origin: '*' }
});

// simple signaling example (same logic as earlier)
io.on('connection', socket => {
  console.log('socket connected', socket.id);

  socket.on('join-room', roomId => {
    socket.join(roomId);
    socket.to(roomId).emit('user-joined', socket.id);

    socket.on('signal', ({ to, data }) => {
      io.to(to).emit('signal', { from: socket.id, data });
    });

    socket.on('disconnect', () => {
      socket.to(roomId).emit('user-left', socket.id);
    });
  });
});

const PORT = 3000;
server.listen(PORT, '0.0.0.0', () => {
  console.log(`HTTPS server running at https://0.0.0.0:${PORT}`);
});

