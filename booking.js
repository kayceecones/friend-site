// Paste Amanda's Google Calendar booking page link here. Every "Book" button uses it.
const BOOKING_URL = '';

const isPreview = location.protocol === 'file:' || ['localhost', '127.0.0.1'].includes(location.hostname);
const bookLinks = document.querySelectorAll('[data-book]');

if (BOOKING_URL) {
  bookLinks.forEach((link) => {
    link.href = BOOKING_URL;
    link.target = '_blank';
    link.rel = 'noopener';
  });
} else if (isPreview) {
  // The sample window only runs locally: on the public site a visitor would think
  // they had really booked. There, the buttons keep their email link instead.
  setUpSampleBooking();
}

function setUpSampleBooking() {
  const dialog = document.createElement('dialog');
  dialog.className = 'booking';
  dialog.setAttribute('aria-labelledby', 'booking-title');
  document.body.append(dialog);

  const days = [];
  for (const d = new Date(); days.length < 5;) {
    d.setDate(d.getDate() + 1);
    if (d.getDay() % 6 !== 0) days.push(new Date(d));
  }
  const times = ['9:00 AM', '10:30 AM', '1:00 PM', '3:30 PM'];
  const longDay = (d) => d.toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' });
  let day = 0;

  const frame = (title, body) => `
    <p class="booking-note">Preview only. These times are made up and nothing gets booked.</p>
    <h2 id="booking-title" tabindex="-1">${title}</h2>
    ${body}
    <button type="button" class="booking-close" data-close>Close</button>`;

  function pickTime() {
    dialog.innerHTML = frame('First conversation', `
      <div class="booking-days" role="group" aria-label="Day">
        ${days.map((d, i) => `<button type="button" data-day="${i}" aria-pressed="${i === day}">
          <span>${d.toLocaleDateString('en-US', { weekday: 'short' })}</span>${d.getDate()}</button>`).join('')}
      </div>
      <p>${longDay(days[day])}</p>
      <div class="booking-times" role="group" aria-label="Time">
        ${times.map((t) => `<button type="button" data-time="${t}">${t}</button>`).join('')}
      </div>`);
  }

  function confirm(time) {
    dialog.innerHTML = frame('You’re booked', `
      <p>${longDay(days[day])} at ${time}</p>
      <p>On the real page, Google asks for a name and email, then sends the invitation.</p>
      <button type="button" class="booking-back" data-back>Pick another time</button>`);
    dialog.querySelector('h2').focus();
  }

  dialog.addEventListener('click', (event) => {
    if (event.target === dialog) return dialog.close();
    const button = event.target.closest('button');
    if (!button) return;
    if (button.dataset.day) {
      day = Number(button.dataset.day);
      pickTime();
      dialog.querySelector(`[data-day="${day}"]`).focus();
    } else if (button.dataset.time) confirm(button.dataset.time);
    else if ('back' in button.dataset) pickTime();
    else if ('close' in button.dataset) dialog.close();
  });

  bookLinks.forEach((link) => link.addEventListener('click', (event) => {
    event.preventDefault();
    pickTime();
    dialog.showModal();
  }));
}
