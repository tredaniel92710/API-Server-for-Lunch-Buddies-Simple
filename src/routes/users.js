const express = require('express');
const router = express.Router();
const users = require('../data/users');

/**
 * GET /api/users
 * Get all users in the system
 */
router.get('/', (req, res) => {
  res.status(200).json({
    users: users.map((u) => ({
      id: u.id,
      name: u.name,
      email: u.email,
      userName: u.userName,
    })),
  });
});

/**
 * GET /api/users/me
 * Get the current authenticated user's information
 */
router.get('/me', (req, res) => {
  res.status(200).json({
    user: req.user,
  });
});

module.exports = router;
