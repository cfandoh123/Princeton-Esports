const express = require('express');
const router = express.Router();
const { ensureAuthenticated } = require('../middleware/authMiddleware');
const UserModel = require('../models/user');
const multer = require('multer');
const { uploadToS3 } = require('../config/s3');
const sharp = require('sharp');

const upload = multer({ storage: multer.memoryStorage(), limits: { fileSize: 5 * 1024 * 1024 } });

// GET /api/users/me
router.get('/me', ensureAuthenticated, async (req, res) => {
  try {
    const user = await UserModel.findById(req.user.id);
    const platforms = await UserModel.getPlatforms(req.user.id);
    const games = await UserModel.getGames(req.user.id);
    const availability = await UserModel.getAvailability(req.user.id);
    res.json({ ...user, platforms, games, availability });
  } catch (err) {
    console.error('Error fetching profile:', err);
    res.status(500).json({ error: 'Failed to fetch profile' });
  }
});

// PUT /api/users/me
router.put('/me', ensureAuthenticated, async (req, res) => {
  try {
    const { display_name, bio, status } = req.body;
    const user = await UserModel.updateProfile(req.user.id, { display_name, bio, status });
    res.json(user);
  } catch (err) {
    console.error('Error updating profile:', err);
    res.status(500).json({ error: 'Failed to update profile' });
  }
});

// POST /api/users/me/avatar
router.post('/me/avatar', ensureAuthenticated, upload.single('avatar'), async (req, res) => {
  try {
    if (!req.file) return res.status(400).json({ error: 'No file uploaded' });

    const resized = await sharp(req.file.buffer).resize(256, 256).jpeg({ quality: 80 }).toBuffer();
    const key = `avatars/${req.user.id}-${Date.now()}.jpg`;
    const url = await uploadToS3(resized, key, 'image/jpeg');
    const user = await UserModel.updateAvatar(req.user.id, url);
    res.json({ avatar_url: user.avatar_url });
  } catch (err) {
    console.error('Error uploading avatar:', err);
    res.status(500).json({ error: 'Failed to upload avatar' });
  }
});

// GET /api/users/me/platforms
router.get('/me/platforms', ensureAuthenticated, async (req, res) => {
  try {
    const platforms = await UserModel.getPlatforms(req.user.id);
    res.json(platforms);
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch platforms' });
  }
});

// PUT /api/users/me/platforms
router.put('/me/platforms', ensureAuthenticated, async (req, res) => {
  try {
    await UserModel.updatePlatforms(req.user.id, req.body.platforms || []);
    const platforms = await UserModel.getPlatforms(req.user.id);
    res.json(platforms);
  } catch (err) {
    res.status(500).json({ error: 'Failed to update platforms' });
  }
});

// GET /api/users/me/games
router.get('/me/games', ensureAuthenticated, async (req, res) => {
  try {
    const games = await UserModel.getGames(req.user.id);
    res.json(games);
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch games' });
  }
});

// PUT /api/users/me/games/:gameId
router.put('/me/games/:gameId', ensureAuthenticated, async (req, res) => {
  try {
    const result = await UserModel.updateGame(req.user.id, parseInt(req.params.gameId), req.body);
    res.json(result);
  } catch (err) {
    res.status(500).json({ error: 'Failed to update game' });
  }
});

// DELETE /api/users/me/games/:gameId
router.delete('/me/games/:gameId', ensureAuthenticated, async (req, res) => {
  try {
    await UserModel.removeGame(req.user.id, parseInt(req.params.gameId));
    res.json({ success: true });
  } catch (err) {
    res.status(500).json({ error: 'Failed to remove game' });
  }
});

// GET /api/users/me/availability
router.get('/me/availability', ensureAuthenticated, async (req, res) => {
  try {
    const slots = await UserModel.getAvailability(req.user.id);
    res.json({ slots });
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch availability' });
  }
});

// PUT /api/users/me/availability
router.put('/me/availability', ensureAuthenticated, async (req, res) => {
  try {
    await UserModel.updateAvailability(req.user.id, req.body.slots || []);
    const slots = await UserModel.getAvailability(req.user.id);
    res.json({ slots });
  } catch (err) {
    res.status(500).json({ error: 'Failed to update availability' });
  }
});

// GET /api/users/search
router.get('/search', ensureAuthenticated, async (req, res) => {
  try {
    const users = await UserModel.search(req.query);
    res.json(users);
  } catch (err) {
    res.status(500).json({ error: 'Failed to search users' });
  }
});

// GET /api/users/:netid (public profile)
router.get('/:netid', ensureAuthenticated, async (req, res) => {
  try {
    const user = await UserModel.findByNetid(req.params.netid);
    if (!user) return res.status(404).json({ error: 'User not found' });

    const platforms = await UserModel.getPlatforms(user.id);
    const games = await UserModel.getGames(user.id);
    const availability = await UserModel.getAvailability(user.id);
    res.json({ ...user, platforms, games, availability });
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch profile' });
  }
});

module.exports = router;
