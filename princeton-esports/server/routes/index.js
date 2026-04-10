const express = require('express');
const router = express.Router();

const profileRoutes = require('./profileRoutes');
const gameRoutes = require('./gameRoutes');
const leaderboardRoutes = require('./leaderboardRoutes');
const chatRoutes = require('./chatRoutes');

// Public routes
router.get('/stats', async (req, res) => {
  try {
    const UserModel = require('../models/user');
    const stats = await UserModel.getPlatformStats();
    res.json(stats);
  } catch (err) {
    console.error('Error fetching stats:', err);
    res.status(500).json({ error: 'Failed to fetch stats' });
  }
});

router.get('/presence/online', async (req, res) => {
  try {
    const UserModel = require('../models/user');
    const users = await UserModel.getOnlineUsers();
    res.json(users);
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch online users' });
  }
});

router.get('/platforms', async (req, res) => {
  try {
    const { query } = require('../config/database');
    const result = await query('SELECT * FROM gaming_platforms ORDER BY display_order');
    res.json(result.rows);
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch platforms' });
  }
});

// Protected routes
router.use('/users', profileRoutes);
router.use('/games', gameRoutes);
router.use('/leaderboards', leaderboardRoutes);
router.use('/conversations', chatRoutes);

module.exports = router;
