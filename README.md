# Lunch Buddies API 🍽️

A Node.js/Express REST API for scheduling lunch appointments between employees at MegaCorp. Connect with random colleagues for lunch and build better workplace relationships!

## Features

- 📅 **Request Lunch with Random Colleagues** - Book lunch with a random available user for any day
- 👀 **View Bookings** - See all your lunch buddy appointments and details
- ❌ **Cancel Bookings** - Cancel any of your scheduled lunches
- 🔒 **No Conflicts** - System prevents double-booking (one lunch buddy per person per day)
- 🔐 **SSO Authentication** - Works with company reverse proxy for authentication

## Prerequisites

- Node.js 14.x or higher
- npm or yarn

## Installation

1. **Clone the repository**

   ```bash
   git clone <your-repo-url>
   cd lunch-buddies-api
   ```

2. **Install dependencies**

   ```bash
   npm install
   ```

3. **Start the server**

   ```bash
   # Development mode (with auto-reload)
   npm run dev

   # Production mode
   npm start
   ```

The server will start on `http://localhost:3000` by default.

## Authentication

This API is designed to run behind a reverse proxy that handles SSO authentication. All requests must include these headers:

- `USER_NAME` - The username of the authenticated user
- `USER_EMAIL` - The email of the authenticated user

### Demo Users

The system includes 10 demo users for testing:

| Username  | Name           | Email                       |
| --------- | -------------- | --------------------------- |
| ajohnson  | Alice Johnson  | alice.johnson@megacorp.com  |
| bsmith    | Bob Smith      | bob.smith@megacorp.com      |
| cwilliams | Carol Williams | carol.williams@megacorp.com |
| dbrown    | David Brown    | david.brown@megacorp.com    |
| edavis    | Emma Davis     | emma.davis@megacorp.com     |
| fmiller   | Frank Miller   | frank.miller@megacorp.com   |
| gwilson   | Grace Wilson   | grace.wilson@megacorp.com   |
| hmoore    | Henry Moore    | henry.moore@megacorp.com    |
| itaylor   | Iris Taylor    | iris.taylor@megacorp.com    |
| janderson | Jack Anderson  | jack.anderson@megacorp.com  |

## API Endpoints

### Health Check

```
GET /health
```

No authentication required. Returns server health status.

### Get API Documentation

```
GET /
```

No authentication required. Returns API overview and available endpoints.

### Get All Users

```
GET /api/users
```

Returns list of all users in the system.

**Response:**

```json
{
  "users": [
    {
      "id": 1,
      "name": "Alice Johnson",
      "email": "alice.johnson@megacorp.com",
      "userName": "ajohnson"
    }
  ]
}
```

### Get Current User

```
GET /api/users/me
```

Returns the currently authenticated user's information.

**Response:**

```json
{
  "user": {
    "id": 1,
    "name": "Alice Johnson",
    "email": "alice.johnson@megacorp.com",
    "userName": "ajohnson"
  }
}
```

### Get My Bookings

```
GET /api/bookings
```

Returns all lunch bookings for the authenticated user.

**Response:**

```json
{
  "bookings": [
    {
      "id": 1,
      "user1": {
        "id": 1,
        "name": "Alice Johnson",
        "email": "alice.johnson@megacorp.com",
        "userName": "ajohnson"
      },
      "user2": {
        "id": 3,
        "name": "Carol Williams",
        "email": "carol.williams@megacorp.com",
        "userName": "cwilliams"
      },
      "date": "2026-05-25",
      "createdAt": "2026-05-22T10:30:00.000Z"
    }
  ]
}
```

### Get Specific Booking

```
GET /api/bookings/:id
```

Returns details of a specific booking. User must be part of the booking.

**Response:**

```json
{
  "id": 1,
  "user1": { ... },
  "user2": { ... },
  "date": "2026-05-25",
  "createdAt": "2026-05-22T10:30:00.000Z"
}
```

### Create New Booking

```
POST /api/bookings
Content-Type: application/json

{
  "date": "2026-05-25"
}
```

Creates a lunch booking with a random available user for the specified date.

**Request Body:**

- `date` (required): Date in YYYY-MM-DD format

**Success Response (201):**

```json
{
  "message": "Booking created successfully",
  "booking": {
    "id": 1,
    "user1": { ... },
    "user2": { ... },
    "date": "2026-05-25",
    "createdAt": "2026-05-22T10:30:00.000Z"
  }
}
```

**Error Responses:**

- `400 Bad Request` - Invalid date format or past date
- `409 Conflict` - User already has a booking on this date
- `404 Not Found` - No available users on this date

### Cancel Booking

```
DELETE /api/bookings/:id
```

Cancels a lunch booking. User must be part of the booking.

**Success Response (200):**

```json
{
  "message": "Booking cancelled successfully",
  "booking": { ... }
}
```

**Error Responses:**

- `404 Not Found` - Booking not found
- `403 Forbidden` - User is not part of this booking

## Testing with cURL

### Example: Get all users as Alice

```bash
curl -X GET http://localhost:3000/api/users \
  -H "USER_NAME: ajohnson" \
  -H "USER_EMAIL: alice.johnson@megacorp.com"
```

### Example: Create a booking

```bash
curl -X POST http://localhost:3000/api/bookings \
  -H "Content-Type: application/json" \
  -H "USER_NAME: ajohnson" \
  -H "USER_EMAIL: alice.johnson@megacorp.com" \
  -d '{"date": "2026-05-25"}'
```

### Example: View my bookings

```bash
curl -X GET http://localhost:3000/api/bookings \
  -H "USER_NAME: ajohnson" \
  -H "USER_EMAIL: alice.johnson@megacorp.com"
```

### Example: Cancel a booking

```bash
curl -X DELETE http://localhost:3000/api/bookings/1 \
  -H "USER_NAME: ajohnson" \
  -H "USER_EMAIL: alice.johnson@megacorp.com"
```

## Project Structure

```
lunch-buddies-api/
├── src/
│   ├── data/
│   │   ├── bookings.js      # In-memory booking storage and operations
│   │   └── users.js         # 10 demo users
│   ├── middleware/
│   │   └── auth.js          # Authentication middleware
│   ├── routes/
│   │   ├── bookings.js      # Booking endpoints
│   │   └── users.js         # User endpoints
│   └── server.js            # Express app setup and configuration
├── .gitignore
├── package.json
└── README.md
```

## Business Rules

1. **Day-based Bookings** - Bookings are for entire days (no time component)
2. **No Conflicts** - A user can only have one lunch buddy per day
3. **Random Matching** - The system randomly selects an available colleague
4. **No Past Bookings** - Cannot create bookings for dates in the past
5. **Mutual Cancellation** - Either participant can cancel a booking

## Data Storage

This implementation uses in-memory storage for simplicity. In a production environment, you would replace this with a persistent database like:

- PostgreSQL
- MongoDB
- MySQL
- Redis (for caching)

The in-memory storage is located in:

- `src/data/users.js` - User data
- `src/data/bookings.js` - Booking operations

## Environment Variables

You can customize the server port:

```bash
PORT=3000 npm start
```

## Future Enhancements

- Add database persistence
- Implement booking notifications
- Add filtering by date range
- User preferences for lunch buddy matching
- Group lunch support
- Recurring bookings
- Integration with calendar systems

## License

ISC

## Contributing

This project is maintained by the MegaCorp Development Team. For questions or support, contact the engineering team.

---

Built with ❤️ by MegaCorp for better workplace connections
