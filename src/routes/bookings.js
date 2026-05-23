const express = require('express');
const router = express.Router();
const users = require('../data/users');
const {
  getBookings,
  getBookingById,
  getBookingsByUserName,
  createBooking,
  deleteBooking,
  hasConflict,
} = require('../data/bookings');

/**
 * GET /api/bookings
 * Get all bookings for the authenticated user
 */
router.get('/', (req, res) => {
  const userBookings = getBookingsByUserName(req.user.userName);
  res.status(200).json({
    bookings: userBookings,
  });
});

/**
 * GET /api/bookings/:id
 * Get a specific booking by ID
 */
router.get('/:id', (req, res) => {
  const booking = getBookingById(req.params.id);

  if (!booking) {
    return res.status(404).json({
      error: 'Not Found',
      message: 'Booking not found',
    });
  }

  // Check if user is part of this booking
  if (
    booking.user1.userName !== req.user.userName &&
    booking.user2.userName !== req.user.userName
  ) {
    return res.status(403).json({
      error: 'Forbidden',
      message: 'You do not have access to this booking',
    });
  }

  res.status(200).json(booking);
});

/**
 * POST /api/bookings
 * Create a new lunch buddy booking with a random user
 * Body: { date: "YYYY-MM-DD" }
 */
router.post('/', (req, res) => {
  const { date } = req.body;

  // Validate date
  if (!date || !/^\d{4}-\d{2}-\d{2}$/.test(date)) {
    return res.status(400).json({
      error: 'Bad Request',
      message: 'Date is required and must be in YYYY-MM-DD format',
    });
  }

  // Check if date is in the past
  const bookingDate = new Date(date);
  const today = new Date();
  today.setHours(0, 0, 0, 0);

  if (bookingDate < today) {
    return res.status(400).json({
      error: 'Bad Request',
      message: 'Cannot book lunch for a past date',
    });
  }

  // Check if user already has a booking on this date
  if (hasConflict(req.user.userName, date)) {
    return res.status(409).json({
      error: 'Conflict',
      message: 'You already have a lunch buddy booked for this date',
    });
  }

  // Find available users (not the current user and not already booked on this date)
  const availableUsers = users.filter(
    (u) => u.userName !== req.user.userName && !hasConflict(u.userName, date),
  );

  if (availableUsers.length === 0) {
    return res.status(404).json({
      error: 'Not Found',
      message: 'No available lunch buddies for this date',
    });
  }

  // Select a random user
  const randomUser =
    availableUsers[Math.floor(Math.random() * availableUsers.length)];

  // Create the booking
  const booking = createBooking(req.user, randomUser, date);

  res.status(201).json({
    message: 'Booking created successfully',
    booking,
  });
});

/**
 * DELETE /api/bookings/:id
 * Cancel a booking
 */
router.delete('/:id', (req, res) => {
  const booking = getBookingById(req.params.id);

  if (!booking) {
    return res.status(404).json({
      error: 'Not Found',
      message: 'Booking not found',
    });
  }

  // Check if user is part of this booking
  if (
    booking.user1.userName !== req.user.userName &&
    booking.user2.userName !== req.user.userName
  ) {
    return res.status(403).json({
      error: 'Forbidden',
      message: 'You can only cancel your own bookings',
    });
  }

  deleteBooking(req.params.id);

  res.status(200).json({
    message: 'Booking cancelled successfully',
    booking,
  });
});

module.exports = router;
