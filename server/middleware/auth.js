const jwt = require('jsonwebtoken');
const db = require('../db/database');

const protect = (req, res, next) => {
  let token;

  if (req.headers.authorization && req.headers.authorization.startsWith('Bearer ')) {
    token = req.headers.authorization.split(' ')[1];
  }

  if (!token)
    return res.status(401).json({ message: 'Not authorized, no token provided' });

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET || 'dev_secret_key_change_in_prod');
    const user = db.prepare('SELECT id, name, email, notifications_enabled FROM users WHERE id = ?').get(decoded.id);

    if (!user)
      return res.status(401).json({ message: 'User not found' });

    req.user = {
      id: user.id,
      _id: user.id,
      name: user.name,
      email: user.email,
      notificationsEnabled: user.notifications_enabled === 1,
    };

    next();
  } catch (err) {
    return res.status(401).json({ message: 'Not authorized, token invalid' });
  }
};

module.exports = { protect };
