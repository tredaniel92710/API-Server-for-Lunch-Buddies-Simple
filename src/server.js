const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const morgan = require('morgan');
const authenticate = require('./middleware/auth');
const bookingsRouter = require('./routes/bookings');
const usersRouter = require('./routes/users');

const app = express();
const PORT = process.env.PORT || 5000;

// Middleware
app.use(helmet()); // Security headers
app.use(cors()); // Enable CORS
app.use(morgan('dev')); // Logging
app.use(express.json()); // Parse JSON bodies
app.use(express.urlencoded({ extended: true })); // Parse URL-encoded bodies

// Health check endpoint (no auth required)
app.get('/health', (req, res) => {
  res.status(200).json({
    status: 'healthy',
    timestamp: new Date().toISOString(),
  });
});

// API documentation endpoint
app.get('/', (req, res) => {
  res.status(200).json({
    name: 'Lunch Buddies API',
    version: '1.0.0',
    description: 'Schedule lunch with random colleagues',
    endpoints: {
      'GET /health': 'Health check',
      'GET /api/users': 'Get all users',
      'GET /api/users/me': 'Get current user info',
      'GET /api/bookings': 'Get all bookings for current user',
      'GET /api/bookings/:id': 'Get specific booking',
      'POST /api/bookings':
        'Create new lunch buddy booking (body: { date: "YYYY-MM-DD" })',
      'DELETE /api/bookings/:id': 'Cancel a booking',
    },
    authentication: {
      type: 'Reverse Proxy Headers',
      required_headers: ['USER_NAME', 'USER_EMAIL'],
    },
  });
});

// Apply authentication to all /api routes
app.use('/api', authenticate);

// Routes
app.use('/api/bookings', bookingsRouter);
app.use('/api/users', usersRouter);

// 404 handler
app.use((req, res) => {
  res.status(404).json({
    error: 'Not Found',
    message: 'The requested endpoint does not exist',
  });
});

// Error handler
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).json({
    error: 'Internal Server Error',
    message: err.message,
  });
});

// Start server
app.listen(PORT, () => {
  console.log(`🍽️  Lunch Buddies API server running on port ${PORT}`);
  console.log(`📍 http://localhost:${PORT}`);
  console.log(`📊 Health check: http://localhost:${PORT}/health`);
});
