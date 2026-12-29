// Stand-in booking page. The calendar button opens a Google Calendar event with Amanda
// invited, so saving it sends the time to her calendar. It can't see when she's busy;
// her own Google booking page will.
const EMAIL = 'amandalea71@gmail.com';
const PHONE = '+15626655353';
const TIMES = [9, 10, 11, 13, 14, 15, 16]; // weekdays, on the hour
const MONTHS_AHEAD = 2;
const MINUTES = 30;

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
  const when = `${longDay(chosen)} at ${clock(chosen)}`;
  const title = 'First conversation: Amanda Miller Coaching';
  const message = encodeURIComponent(`Hi Amanda, I’d like to book a first conversation on ${when} (${zone(chosen)}).`);
  const stamp = (date) => date.toISOString().replace(/[-:]|\.\d+/g, '');
  const end = new Date(chosen.getTime() + MINUTES * 60000);
  const calendar = `https://calendar.google.com/calendar/render?action=TEMPLATE&text=${encodeURIComponent(title)}`
    + `&dates=${stamp(chosen)}/${stamp(end)}&add=${encodeURIComponent(EMAIL)}`;

  picker.innerHTML = `
    <section class="book-confirm">
      <h2 tabindex="-1">${when}</h2>
      <p class="book-zone">${zone(chosen)}</p>
      <div class="book-send">
        <a class="button" data-send="calendar" href="${calendar}" target="_blank" rel="noopener">Put it on Amanda’s calendar</a>
      </div>
      <p>Google Calendar opens with Amanda invited. Save it and send the invitation.</p>
      <div class="book-send">
        <a class="button book-second" data-send="email" href="mailto:${EMAIL}?subject=${encodeURIComponent(title)}&body=${message}">Email Amanda</a>
        <a class="button book-second" data-send="text" href="sms:${PHONE}?&body=${message}">Text Amanda</a>
      </div>
      <button type="button" class="book-back" data-back>Pick another time</button>
    </section>`;
  picker.querySelector('h2').focus();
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
