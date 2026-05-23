/**
 * Authentication middleware
 * Extracts user information from headers set by the reverse proxy
 */
const users = require('../data/users');

const authenticate = (req, res, next) => {
  const userName = req.headers['user_name'];
  const userEmail = req.headers['user_email'];

  if (!userName || !userEmail) {
    return res.status(401).json({
      error: 'Unauthorized',
      message: 'USER_NAME and USER_EMAIL headers are required',
    });
  }

  // Find user in our system
  const user = users.find(
    (u) => u.userName === userName && u.email === userEmail,
  );

  if (!user) {
    return res.status(401).json({
      error: 'Unauthorized',
      message: 'User not found in system',
    });
  }

  // Attach user to request
  req.user = user;
  next();
};

module.exports = authenticate;
