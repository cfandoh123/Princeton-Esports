const presenceHandler = require('./presenceHandler');
const chatHandler = require('./chatHandler');

// Track connected users: userId -> { socketId, netid, status }
const connectedUsers = new Map();

module.exports = (io) => {
  io.on('connection', (socket) => {
    const { userId, netid } = socket.userInfo;
    console.log(`Socket connected: ${netid} (${socket.id})`);

    // Force disconnect old socket if user reconnects
    const existing = connectedUsers.get(userId);
    if (existing && existing.socketId !== socket.id) {
      const oldSocket = io.sockets.sockets.get(existing.socketId);
      if (oldSocket) {
        oldSocket.emit('force_disconnect', { reason: 'Connected from another session' });
        oldSocket.disconnect(true);
      }
    }

    connectedUsers.set(userId, { socketId: socket.id, netid, status: 'online' });

    // Initialize handlers
    presenceHandler(io, socket, connectedUsers);
    chatHandler(io, socket, connectedUsers);

    // Handle disconnect
    socket.on('disconnect', (reason) => {
      console.log(`Socket disconnected: ${netid} (${reason})`);
      const current = connectedUsers.get(userId);
      if (current && current.socketId === socket.id) {
        connectedUsers.delete(userId);

        // Update DB status
        const UserModel = require('../../models/user');
        UserModel.setOffline(userId).catch(err => {
          console.error('Error setting user offline:', err);
        });

        // Broadcast to all
        socket.broadcast.emit('presence:user_offline', { userId });
      }
    });
  });

  // Cleanup stale connections every 60s
  setInterval(() => {
    for (const [userId, data] of connectedUsers.entries()) {
      const socket = io.sockets.sockets.get(data.socketId);
      if (!socket || !socket.connected) {
        connectedUsers.delete(userId);
      }
    }
  }, 60000);
};
