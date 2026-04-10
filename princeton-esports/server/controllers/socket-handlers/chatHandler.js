const ConversationModel = require('../../models/conversation');

module.exports = (io, socket, connectedUsers) => {
  const { userId, netid } = socket.userInfo;

  // Join conversation room
  socket.on('chat:join', async ({ conversationId }) => {
    const isMember = await ConversationModel.isMember(conversationId, userId);
    if (!isMember) return;
    socket.join(`conv:${conversationId}`);
  });

  // Leave conversation room
  socket.on('chat:leave', ({ conversationId }) => {
    socket.leave(`conv:${conversationId}`);
  });

  // Send message via socket (alternative to REST)
  socket.on('chat:send_message', async ({ conversationId, content, messageType }) => {
    if (!content) return;
    const isMember = await ConversationModel.isMember(conversationId, userId);
    if (!isMember) return;

    try {
      const message = await ConversationModel.sendMessage(conversationId, userId, content, messageType || 'text');

      // Get sender info for broadcast
      const UserModel = require('../../models/user');
      const sender = await UserModel.findById(userId);

      const payload = {
        ...message,
        sender_netid: netid,
        sender_name: sender?.display_name || netid,
        sender_avatar: sender?.avatar_url
      };

      // Broadcast to all members in the room
      io.to(`conv:${conversationId}`).emit('chat:new_message', { message: payload });

      // Notify members not in the room about unread
      const members = await ConversationModel.getMembers(conversationId);
      for (const member of members) {
        if (member.id !== userId) {
          const memberConn = connectedUsers.get(member.id);
          if (memberConn) {
            const memberSocket = io.sockets.sockets.get(memberConn.socketId);
            if (memberSocket && !memberSocket.rooms.has(`conv:${conversationId}`)) {
              memberSocket.emit('chat:unread_count', { conversationId, count: 1 });
            }
          }
        }
      }
    } catch (err) {
      console.error('Error sending message via socket:', err);
    }
  });

  // Typing indicators
  socket.on('chat:typing', ({ conversationId }) => {
    socket.to(`conv:${conversationId}`).emit('chat:user_typing', { conversationId, userId, netid });
  });

  socket.on('chat:stop_typing', ({ conversationId }) => {
    socket.to(`conv:${conversationId}`).emit('chat:user_stop_typing', { conversationId, userId });
  });

  // Mark as read
  socket.on('chat:mark_read', async ({ conversationId }) => {
    try {
      await ConversationModel.markRead(conversationId, userId);
    } catch (err) {
      console.error('Error marking read:', err);
    }
  });
};
