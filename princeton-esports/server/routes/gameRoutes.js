const express = require('express');
const router = express.Router();
const { ensureAuthenticated } = require('../middleware/authMiddleware');
const { requireRole } = require('../middleware/roleMiddleware');
const GameModel = require('../models/game');

// GET /api/games
router.get('/', async (req, res) => {
  try {
    const games = await GameModel.findAll(req.query.category);
    res.json(games);
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch games' });
  }
});

// GET /api/games/categories
router.get('/categories', async (req, res) => {
  try {
    const categories = await GameModel.getCategories();
    res.json(categories);
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch categories' });
  }
});

// GET /api/games/:slug
router.get('/:slug', async (req, res) => {
  try {
    const game = await GameModel.findBySlug(req.params.slug);
    if (!game) return res.status(404).json({ error: 'Game not found' });
    res.json(game);
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch game' });
  }
});

// POST /api/games (admin only)
router.post('/', ensureAuthenticated, requireRole('admin'), async (req, res) => {
  try {
    const game = await GameModel.create(req.body);
    res.status(201).json(game);
  } catch (err) {
    res.status(500).json({ error: 'Failed to create game' });
  }
});

// PUT /api/games/:id (admin only)
router.put('/:id', ensureAuthenticated, requireRole('admin'), async (req, res) => {
  try {
    const game = await GameModel.update(parseInt(req.params.id), req.body);
    if (!game) return res.status(404).json({ error: 'Game not found' });
    res.json(game);
  } catch (err) {
    res.status(500).json({ error: 'Failed to update game' });
  }
});

module.exports = router;
