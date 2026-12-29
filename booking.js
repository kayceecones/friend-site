// Every "Book" button uses this link. book.html is a stand-in: replace it with
// Amanda's Google Calendar booking page link when she has one. Without
// JavaScript, the buttons keep their email link.
const BOOKING_URL = 'book.html';

document.querySelectorAll('[data-book]').forEach((link) => {
  link.href = BOOKING_URL;
  link.target = '_blank';
  link.rel = 'noopener';
});
