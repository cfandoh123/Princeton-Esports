const { isAuthenticated } = require('../utils/auth');
const UserModel = require('../models/user');

const ensureAuthenticated = async (req, res, next) => {
  if (!isAuthenticated(req)) {
    return res.status(401).json({ message: 'Authentication required' });
  }

  try {
    const netid = req.session.userInfo.user;
    if (!netid) {
      return res.status(401).json({ message: 'User information missing from session' });
    }

    const user = await UserModel.findOrCreate(netid);
    if (!user) {
      return res.status(500).json({ message: 'Failed to retrieve or create user' });
    }

    req.user = {
      id: user.id,
      netid: user.netid,
      display_name: user.display_name,
      bio: user.bio,
      avatar_url: user.avatar_url,
      role: user.role
    };

    if (!req.session.userInfo.userId) {
      req.session.userInfo.userId = user.id;
      req.session.save(err => {
        if (err) console.error('Error saving session:', err);
      });
    }

    next();
  } catch (error) {
    console.error('Error in ensureAuthenticated middleware:', error);
    res.status(500).json({ message: 'Server error during authentication' });
  }
};

module.exports = { ensureAuthenticated };
