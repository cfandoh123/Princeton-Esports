const express = require('express');
const router = express.Router();
const { ensureAuthenticated } = require('../middleware/authMiddleware');
const LeaderboardModel = require('../models/leaderboard');

// GET /api/leaderboards/:gameSlug
router.get('/:gameSlug', async (req, res) => {
  try {
    const { season, limit } = req.query;
    const entries = await LeaderboardModel.getByGame(req.params.gameSlug, {
      season,
      limit: parseInt(limit) || 20
    });
    res.json(entries);
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch leaderboard' });
  }
});

// GET /api/leaderboards/:gameSlug/me
router.get('/:gameSlug/me', ensureAuthenticated, async (req, res) => {
  try {
    const position = await LeaderboardModel.getUserPosition(
      req.params.gameSlug,
      req.user.id,
      req.query.season
    );
    res.json({ position });
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch position' });
  }
});

module.exports = router;
