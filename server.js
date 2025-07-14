// ✅ Full server.js with PeerJS + Socket.IO + Timer + Chat Support

const express = require('express');
const app = express();
const http = require('http').createServer(app);
const { Server } = require('socket.io');
const io = new Server(http);
const { ExpressPeerServer } = require('peer');

const port = 3000;
console.log("✅ server.js is running");

// 👉 PeerJS setup
const peerServer = ExpressPeerServer(http, {
  debug: true,
  path: '/'
});
app.use('/peerjs', peerServer);

// 👉 Serve static files
app.use(express.static('public'));

// 👉 Routes
app.get('/', (req, res) => {
  res.sendFile(__dirname + '/public/createroom.html');
});

app.post('/createroom', (req, res) => {
  const roomId = Math.random().toString(36).substr(2, 6);
  res.json({ roomId });
});

app.get('/room/:roomId', (req, res) => {
  res.sendFile(__dirname + '/public/room.html');
});

// 🕒 Timer store
const roomTimers = {}; // { roomId: { mode, remaining, loop, studyDuration, breakDuration, intervalId, startTime } }
const chatHistory = {}; // { roomId: [ { sender, message }, ... ] }

// 🔗 Socket.IO connection
io.on('connection', (socket) => {
  // ✅ Room join (timer, chat, peer)
  socket.on('join-room', (roomId, userId) => {
    socket.join(roomId);
    socket.to(roomId).emit('user-connected', userId);

    // Send chat history
    const history = chatHistory[roomId] || [];
    history.forEach(msg => {
      socket.emit('chat-message', msg);
    });

    // Sync timer if active
    const state = roomTimers[roomId];
    if (state) {
      const elapsed = Math.floor((Date.now() - state.startTime) / 1000);
      const remaining = Math.max(state.remaining - elapsed, 0);
      socket.emit('timer-update', {
        mode: state.mode,
        time: remaining
      });
    }

    // Handle disconnection
    socket.on('disconnect', () => {
      socket.to(roomId).emit('user-disconnected', userId);
    });
  });

  // 💬 Chat handler
  socket.on('chat-message', ({ roomId, message }) => {
    const msg = { sender: 'Anonymous', message };
    if (!chatHistory[roomId]) chatHistory[roomId] = [];
    chatHistory[roomId].push(msg);
    io.to(roomId).emit('chat-message', msg);
  });

  // ⏱️ Start timer
  socket.on('start-timer', ({ roomId, studyDuration, breakDuration, loop }) => {
    if (roomTimers[roomId]?.intervalId) clearInterval(roomTimers[roomId].intervalId);

    const startTime = Date.now();
    roomTimers[roomId] = {
      mode: 'study',
      remaining: studyDuration,
      studyDuration,
      breakDuration,
      loop,
      startTime,
      intervalId: null
    };

    const tick = () => {
      const elapsed = Math.floor((Date.now() - roomTimers[roomId].startTime) / 1000);
      const timeLeft = Math.max(roomTimers[roomId].remaining - elapsed, 0);
      io.to(roomId).emit('timer-update', {
        mode: roomTimers[roomId].mode,
        time: timeLeft
      });

      if (timeLeft <= 0) {
        io.to(roomId).emit('timer-end', roomTimers[roomId].mode);

        const isStudy = roomTimers[roomId].mode === 'study';
        const nextMode = isStudy ? 'break' : 'study';
        const nextDuration = isStudy ? breakDuration : studyDuration;

        if (!isStudy && !roomTimers[roomId].loop) {
          clearInterval(roomTimers[roomId].intervalId);
          delete roomTimers[roomId];
          return;
        }

        roomTimers[roomId].mode = nextMode;
        roomTimers[roomId].remaining = nextDuration;
        roomTimers[roomId].startTime = Date.now();
      }
    };

    roomTimers[roomId].intervalId = setInterval(tick, 1000);
    tick();
  });

  // ⏹️ Stop timer
  socket.on('stop-timer', (roomId) => {
    if (roomTimers[roomId]) {
      clearInterval(roomTimers[roomId].intervalId);
      delete roomTimers[roomId];
      io.to(roomId).emit('timer-reset');
    }
  });
});

http.listen(port, () => {
  console.log(`✅ Server is running at http://localhost:${port}`);
});