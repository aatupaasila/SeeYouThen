// SCRUM-12: stylist view. Shows the bookings saved by booking.js (localStorage)
// and lets the stylist filter the list to their own schedule.

const viewToggle = document.getElementById('view-toggle');
const customerView = document.getElementById('customer-view');
const customerNav = document.getElementById('customer-nav');
const stylistView = document.getElementById('stylist-view');
const stylistFilter = document.getElementById('stylist-filter');
const bookingsBody = document.getElementById('bookings-body');
const noBookings = document.getElementById('no-bookings');

// "2026-12-02" + "9:00" -> sortable key "2026-12-02 09:00"
function sortKey(booking) {
  return booking.date + ' ' + booking.time.padStart(5, '0');
}

function renderBookings() {
  const stylist = stylistFilter.value;
  const bookings = JSON.parse(localStorage.getItem('bookings') || '[]')
    .filter((b) => !stylist || b.stylist === stylist)
    .sort((a, b) => sortKey(a).localeCompare(sortKey(b)));

  bookingsBody.innerHTML = '';
  bookings.forEach((b) => {
    const [year, month, day] = b.date.split('-');
    const row = bookingsBody.insertRow();
    [`${day}.${month}.${year}`, b.time, b.stylist, b.service, b.name, b.phone, b.email]
      .forEach((value) => {
        row.insertCell().textContent = value || '';
      });
  });

  noBookings.hidden = bookings.length > 0;
}

viewToggle.addEventListener('click', () => {
  const showStylist = stylistView.hidden;
  stylistView.hidden = !showStylist;
  customerView.hidden = showStylist;
  customerNav.hidden = showStylist;
  viewToggle.textContent = showStylist ? 'Customer view' : 'Stylist view';
  if (showStylist) renderBookings();
  window.scrollTo(0, 0);
});

stylistFilter.addEventListener('change', renderBookings);
