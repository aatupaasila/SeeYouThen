// SCRUM-9: simple booking form. No backend: free times are generated from the
// opening hours, some are shown as taken, and bookings are saved in localStorage.

const form = document.getElementById('booking-form');
const stylistInput = document.getElementById('stylist');
const dateInput = document.getElementById('date');
const timeInput = document.getElementById('time');
const confirmation = document.getElementById('booking-confirmation');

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

// SCRUM-11: clear confirmation with all booking details.
function showConfirmation(booking) {
  const [year, month, day] = booking.date.split('-');
  const rows = [
    ['Service', booking.service],
    ['Stylist', booking.stylist],
    ['Date', `${day}.${month}.${year}`],
    ['Time', booking.time],
    ['Name', booking.name],
    ['Phone', booking.phone],
    ['Email', booking.email],
  ];

  confirmation.innerHTML = '';

  const title = document.createElement('h3');
  title.textContent = '✓ Booking confirmed!';
  confirmation.append(title);

  const list = document.createElement('dl');
  rows.forEach(([label, value]) => {
    const dt = document.createElement('dt');
    dt.textContent = label;
    const dd = document.createElement('dd');
    dd.textContent = value;
    list.append(dt, dd);
  });
  confirmation.append(list);

  const note = document.createElement('p');
  note.textContent = 'See you then! If you need to change your booking, please call us.';
  confirmation.append(note);

  confirmation.scrollIntoView({ behavior: 'smooth', block: 'center' });
}

// SCRUM-24: clear error messages when required information is missing.
const ERROR_MESSAGES = {
  service: 'Please choose a service.',
  stylist: 'Please choose a stylist.',
  date: 'Please choose a date.',
  time: 'Please choose a free time.',
  name: 'Please enter your name.',
  phone: 'Please enter your phone number.',
  email: 'Please enter your email address.',
};

function setError(field, message) {
  const error = document.getElementById(`${field.id}-error`);
  error.textContent = message;
  if (message) {
    field.setAttribute('aria-invalid', 'true');
  } else {
    field.removeAttribute('aria-invalid');
  }
}

function getErrorMessage(field) {
  const value = field.value.trim();
  if (!value) return ERROR_MESSAGES[field.id];
  if (field.type === 'date' && !field.checkValidity()) {
    return 'Please choose today or a later date.';
  }
  if (field.type === 'email' && !field.checkValidity()) {
    return 'Please enter a valid email address, for example name@example.com.';
  }
  if (field.type === 'tel' && !/^\+?[\d\s-]{6,}$/.test(value)) {
    return 'Please enter a valid phone number, for example 040 123 4567.';
  }
  return '';
}

// Returns true when every field is filled in correctly.
function validateForm() {
  let firstInvalid = null;
  Object.keys(ERROR_MESSAGES).forEach((id) => {
    const field = document.getElementById(id);
    const message = getErrorMessage(field);
    setError(field, message);
    if (message && !firstInvalid) firstInvalid = field;
  });

  if (firstInvalid) {
    // The time list is disabled until stylist and date are chosen, so it
    // cannot take focus; move focus to the stylist or date field instead.
    if (firstInvalid.disabled) firstInvalid = stylistInput.value ? dateInput : stylistInput;
    firstInvalid.focus();
    return false;
  }
  return true;
}

// Remove a field's error as soon as the customer fixes it.
Object.keys(ERROR_MESSAGES).forEach((id) => {
  const field = document.getElementById(id);
  const clearIfValid = () => {
    if (field.hasAttribute('aria-invalid') && !getErrorMessage(field)) setError(field, '');
  };
  field.addEventListener('input', clearIfValid);
  field.addEventListener('change', clearIfValid);
});

form.addEventListener('submit', (event) => {
  event.preventDefault();
  if (!validateForm()) return;
  const booking = Object.fromEntries(new FormData(form));

  const bookings = getBookings();
  bookings.push(booking);
  localStorage.setItem(STORAGE_KEY, JSON.stringify(bookings));

  showConfirmation(booking);
  form.reset();
  updateTimes();
});

stylistInput.addEventListener('change', updateTimes);
dateInput.addEventListener('change', updateTimes);
dateInput.min = toDateString(new Date());
