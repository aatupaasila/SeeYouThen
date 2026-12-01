// SCRUM-9: simple booking form. No backend: free times are generated from the
// opening hours, some are shown as taken, and bookings are saved in localStorage.

const form = document.getElementById('booking-form');
const stylistInput = document.getElementById('stylist');
const dateInput = document.getElementById('date');
const timeInput = document.getElementById('time');
const message = document.getElementById('booking-message');

const STORAGE_KEY = 'bookings';

// Opening hours as appointment start hours (one appointment = one hour).
// Index = day of week, 0 = Sunday.
const START_HOURS = [
  [],                          // Sunday: closed
  [9, 10, 11, 12, 13, 14, 15, 16, 17],
  [9, 10, 11, 12, 13, 14, 15, 16, 17],
  [9, 10, 11, 12, 13, 14, 15, 16, 17],
  [9, 10, 11, 12, 13, 14, 15, 16, 17],
  [9, 10, 11, 12, 13, 14, 15, 16, 17],
  [10, 11, 12, 13, 14],        // Saturday
];

function toDateString(date) {
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${date.getFullYear()}-${month}-${day}`;
}

function getBookings() {
  return JSON.parse(localStorage.getItem(STORAGE_KEY) || '[]');
}

// Pretend some times are already booked by other customers.
// Same stylist + date + time always gives the same result.
function isTakenByOthers(stylist, date, time) {
  const text = stylist + date + time;
  let sum = 0;
  for (const char of text) sum += char.charCodeAt(0);
  return sum % 3 === 0;
}

function isBooked(stylist, date, time) {
  return getBookings().some(
    (b) => b.stylist === stylist && b.date === date && b.time === time
  );
}

function updateTimes() {
  const stylist = stylistInput.value;
  const date = dateInput.value;
  timeInput.innerHTML = '';

  if (!stylist || !date) {
    timeInput.add(new Option('Choose stylist and date first', ''));
    timeInput.disabled = true;
    return;
  }

  const day = new Date(date + 'T00:00').getDay();
  const now = new Date();
  const isToday = date === toDateString(now);

  const freeTimes = START_HOURS[day]
    .filter((hour) => !isToday || hour > now.getHours())
    .map((hour) => `${hour}:00`)
    .filter((time) => !isTakenByOthers(stylist, date, time))
    .filter((time) => !isBooked(stylist, date, time));

  if (freeTimes.length === 0) {
    const text = day === 0 ? 'Closed on Sundays' : 'No free times on this day';
    timeInput.add(new Option(text, ''));
    timeInput.disabled = true;
    return;
  }

  timeInput.add(new Option('Choose a time', ''));
  freeTimes.forEach((time) => timeInput.add(new Option(time, time)));
  timeInput.disabled = false;
}

form.addEventListener('submit', (event) => {
  event.preventDefault();
  const booking = Object.fromEntries(new FormData(form));

  const bookings = getBookings();
  bookings.push(booking);
  localStorage.setItem(STORAGE_KEY, JSON.stringify(bookings));

  message.textContent =
    `Thank you ${booking.name}! ${booking.service} with ${booking.stylist} ` +
    `is booked for ${booking.date} at ${booking.time}. ` +
    `We will contact you at ${booking.email} or ${booking.phone} if needed.`;

  form.reset();
  updateTimes();
});

stylistInput.addEventListener('change', updateTimes);
dateInput.addEventListener('change', updateTimes);
dateInput.min = toDateString(new Date());
