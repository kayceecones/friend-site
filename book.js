// Stand-in booking page. It doesn't know Amanda's real availability, so picking a
// time writes a request to send her by email or text; nothing is booked until she replies.
const EMAIL = 'amandalea71@gmail.com';
const PHONE = '+15626655353';
const TIMES = [9, 10, 11, 13, 14, 15, 16]; // weekdays, on the hour
const MONTHS_AHEAD = 2;

const picker = document.getElementById('picker');
const today = new Date();
let month = new Date(today.getFullYear(), today.getMonth(), 1);
let chosen = null;

const format = (date, options) => date.toLocaleString('en-US', options);
const longDay = (date) => format(date, { weekday: 'long', month: 'long', day: 'numeric' });
const clock = (date) => format(date, { hour: 'numeric', minute: '2-digit' });
const zone = (date) => new Intl.DateTimeFormat('en-US', { timeZoneName: 'long' })
  .formatToParts(date).find((part) => part.type === 'timeZoneName').value;
const isOpen = (date) => date > today && date.getDay() % 6 !== 0;
const addMonths = (n) => new Date(month.getFullYear(), month.getMonth() + n, 1);

const lastMonth = new Date(today.getFullYear(), today.getMonth() + MONTHS_AHEAD, 1);

function firstOpenDay() {
  const day = new Date(today.getFullYear(), today.getMonth(), today.getDate() + 1);
  while (!isOpen(day)) day.setDate(day.getDate() + 1);
  return day;
}

function showCalendar() {
  const year = month.getFullYear();
  const m = month.getMonth();
  const daysInMonth = new Date(year, m + 1, 0).getDate();
  const cells = Array.from({ length: daysInMonth }, (_, i) => {
    const date = new Date(year, m, i + 1);
    const pressed = date.toDateString() === chosen.toDateString();
    return `<button type="button" data-day="${i + 1}" aria-label="${longDay(date)}" aria-pressed="${pressed}"
      ${i === 0 ? `style="grid-column-start: ${date.getDay() + 1}"` : ''} ${isOpen(date) ? '' : 'disabled'}>${i + 1}</button>`;
  });

  picker.innerHTML = `
    <div class="book-columns">
      <section aria-label="Choose a day">
        <div class="book-month">
          <h2 aria-live="polite">${format(month, { month: 'long', year: 'numeric' })}</h2>
          <button type="button" data-move="-1" aria-label="Previous month" ${month <= new Date(today.getFullYear(), today.getMonth(), 1) ? 'disabled' : ''}>←</button>
          <button type="button" data-move="1" aria-label="Next month" ${month >= lastMonth ? 'disabled' : ''}>→</button>
        </div>
        <div class="book-days">
          ${['S', 'M', 'T', 'W', 'T', 'F', 'S'].map((d) => `<span aria-hidden="true">${d}</span>`).join('')}
          ${cells.join('')}
        </div>
      </section>
      <section class="book-times" aria-label="Choose a time">
        <h2>${format(chosen, { weekday: 'short', month: 'short', day: 'numeric' })}</h2>
        <div>${TIMES.map((hour) => {
          const time = new Date(chosen.getFullYear(), chosen.getMonth(), chosen.getDate(), hour);
          return `<button type="button" data-hour="${hour}">${clock(time)}</button>`;
        }).join('')}</div>
      </section>
    </div>
    <p class="book-zone">Times are in your time zone: ${zone(chosen)}</p>`;
}

function showConfirm() {
  picker.innerHTML = `
    <section class="book-confirm">
      <h2 tabindex="-1">${longDay(chosen)} at ${clock(chosen)}</h2>
      <p class="book-zone">${zone(chosen)}</p>
      <label for="name">Your name</label>
      <input id="name" autocomplete="name">
      <div class="book-send">
        <a class="button" data-send="email">Email this request</a>
        <a class="button" data-send="text">Text this request</a>
      </div>
      <p>This opens a message to Amanda with your time filled in. Press send, and she’ll reply to confirm.</p>
      <button type="button" class="book-back" data-back>Pick another time</button>
    </section>`;
  picker.querySelector('#name').addEventListener('input', updateLinks);
  updateLinks();
  picker.querySelector('h2').focus();
}

function updateLinks() {
  const name = picker.querySelector('#name').value.trim();
  const body = encodeURIComponent(
    `Hi Amanda, I’d like to book a first conversation on ${longDay(chosen)} at ${clock(chosen)} (${zone(chosen)}). Does that work for you?${name ? `\n\n${name}` : ''}`);
  const subject = encodeURIComponent('First conversation with Human Agency');
  picker.querySelector('[data-send="email"]').href = `mailto:${EMAIL}?subject=${subject}&body=${body}`;
  picker.querySelector('[data-send="text"]').href = `sms:${PHONE}?&body=${body}`;
}

picker.addEventListener('click', (event) => {
  const button = event.target.closest('button');
  if (!button) return;
  const { day, hour, move } = button.dataset;
  if (move) {
    month = addMonths(Number(move));
    showCalendar();
    (picker.querySelector(`[data-move="${move}"]:not(:disabled)`) || picker.querySelector('[data-move]:not(:disabled)')).focus();
  } else if (day) {
    chosen = new Date(month.getFullYear(), month.getMonth(), Number(day));
    showCalendar();
    picker.querySelector(`[data-day="${day}"]`).focus();
  } else if (hour) {
    chosen.setHours(Number(hour));
    showConfirm();
  } else if ('back' in button.dataset) {
    showCalendar();
    picker.querySelector('[aria-pressed="true"]').focus();
  }
});

chosen = firstOpenDay();
month = new Date(chosen.getFullYear(), chosen.getMonth(), 1);
showCalendar();
