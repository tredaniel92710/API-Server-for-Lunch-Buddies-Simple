/**
 * In-memory storage for bookings
 * In production, this would be replaced with a database
 */
let bookings = [];
let nextBookingId = 1;

const getBookings = () => bookings;

const getBookingById = (id) => bookings.find((b) => b.id === parseInt(id));

const getBookingsByUserName = (userName) => {
  return bookings.filter(
    (b) => b.user1.userName === userName || b.user2.userName === userName,
  );
};

const createBooking = (user1, user2, date) => {
  const booking = {
    id: nextBookingId++,
    user1,
    user2,
    date,
    createdAt: new Date().toISOString(),
  };
  bookings.push(booking);
  return booking;
};

const deleteBooking = (id) => {
  const index = bookings.findIndex((b) => b.id === parseInt(id));
  if (index !== -1) {
    const deleted = bookings[index];
    bookings.splice(index, 1);
    return deleted;
  }
  return null;
};

const hasConflict = (userName, date) => {
  return bookings.some(
    (b) =>
      b.date === date &&
      (b.user1.userName === userName || b.user2.userName === userName),
  );
};

module.exports = {
  getBookings,
  getBookingById,
  getBookingsByUserName,
  createBooking,
  deleteBooking,
  hasConflict,
};
