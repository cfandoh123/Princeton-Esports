const UserModel = require('../../models/user');

module.exports = (io, socket, connectedUsers) => {
  const { userId, netid } = socket.userInfo;

  // Send current online list to newly connected user
  const onlineList = [];
  for (const [uid, data] of connectedUsers.entries()) {
    onlineList.push({ userId: uid, netid: data.netid, status: data.status });
  }
  socket.emit('presence:online_list', onlineList);

  // Broadcast that this user came online
  UserModel.updateStatus(userId, 'online').then(user => {
    socket.broadcast.emit('presence:user_online', {
      userId,
      netid,
      displayName: user?.display_name || netid,
      avatarUrl: user?.avatar_url,
      status: 'online'
    });
  }).catch(err => console.error('Error updating online status:', err));

  // Update presence status
  socket.on('presence:update', async (data) => {
    const { status } = data;
    if (!['online', 'busy', 'offline'].includes(status)) return;

    const entry = connectedUsers.get(userId);
    if (entry) entry.status = status;

    try {
      await UserModel.updateStatus(userId, status);
      io.emit('presence:status_change', { userId, status });
    } catch (err) {
      console.error('Error updating presence:', err);
    }
  });

  // Heartbeat
  socket.on('presence:heartbeat', () => {
    const entry = connectedUsers.get(userId);
    if (entry) {
      entry.lastHeartbeat = Date.now();
    }
  });
};
