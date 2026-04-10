const express = require('express');
const router = express.Router();
const { ensureAuthenticated } = require('../middleware/authMiddleware');
const ConversationModel = require('../models/conversation');

// GET /api/conversations
router.get('/', ensureAuthenticated, async (req, res) => {
  try {
    const conversations = await ConversationModel.getForUser(req.user.id);
    res.json(conversations);
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch conversations' });
  }
});

// POST /api/conversations/direct
router.post('/direct', ensureAuthenticated, async (req, res) => {
  try {
    const { targetUserId } = req.body;
    if (!targetUserId) return res.status(400).json({ error: 'targetUserId required' });
    const convId = await ConversationModel.findOrCreateDirect(req.user.id, targetUserId);
    res.json({ conversationId: convId });
  } catch (err) {
    res.status(500).json({ error: 'Failed to create conversation' });
  }
});

// POST /api/conversations/group
router.post('/group', ensureAuthenticated, async (req, res) => {
  try {
    const { name, memberIds, gameId } = req.body;
    if (!name) return res.status(400).json({ error: 'Group name required' });
    const convId = await ConversationModel.createGroup(req.user.id, { name, memberIds: memberIds || [], gameId });
    res.json({ conversationId: convId });
  } catch (err) {
    res.status(500).json({ error: 'Failed to create group' });
  }
});

// GET /api/conversations/:id/messages
router.get('/:id/messages', ensureAuthenticated, async (req, res) => {
  try {
    const isMember = await ConversationModel.isMember(parseInt(req.params.id), req.user.id);
    if (!isMember) return res.status(403).json({ error: 'Not a member of this conversation' });

    const messages = await ConversationModel.getMessages(parseInt(req.params.id), {
      before: req.query.before ? parseInt(req.query.before) : undefined,
      limit: parseInt(req.query.limit) || 50
    });
    res.json(messages);
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch messages' });
  }
});

// POST /api/conversations/:id/messages
router.post('/:id/messages', ensureAuthenticated, async (req, res) => {
  try {
    const convId = parseInt(req.params.id);
    const isMember = await ConversationModel.isMember(convId, req.user.id);
    if (!isMember) return res.status(403).json({ error: 'Not a member of this conversation' });

    const { content, messageType } = req.body;
    if (!content) return res.status(400).json({ error: 'Message content required' });

    const message = await ConversationModel.sendMessage(convId, req.user.id, content, messageType);
    res.status(201).json(message);
  } catch (err) {
    res.status(500).json({ error: 'Failed to send message' });
  }
});

// PUT /api/conversations/:id/read
router.put('/:id/read', ensureAuthenticated, async (req, res) => {
  try {
    await ConversationModel.markRead(parseInt(req.params.id), req.user.id);
    res.json({ success: true });
  } catch (err) {
    res.status(500).json({ error: 'Failed to mark as read' });
  }
});

// POST /api/conversations/:id/members
router.post('/:id/members', ensureAuthenticated, async (req, res) => {
  try {
    const { userId } = req.body;
    await ConversationModel.addMember(parseInt(req.params.id), userId);
    res.json({ success: true });
  } catch (err) {
    res.status(500).json({ error: 'Failed to add member' });
  }
});

// DELETE /api/conversations/:id/members/:userId
router.delete('/:id/members/:userId', ensureAuthenticated, async (req, res) => {
  try {
    await ConversationModel.removeMember(parseInt(req.params.id), parseInt(req.params.userId));
    res.json({ success: true });
  } catch (err) {
    res.status(500).json({ error: 'Failed to remove member' });
  }
});

module.exports = router;
