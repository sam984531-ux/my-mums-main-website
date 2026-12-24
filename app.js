const form = document.querySelector('#availability-form');
const checkIn = document.querySelector('#check-in');
const checkOut = document.querySelector('#check-out');
const dialog = document.querySelector('#inquiry-dialog');
const contactForm = document.querySelector('#contact-form');
const contactStatus = document.querySelector('#contact-status');
const requestCheckIn = document.querySelector('#request-check-in');
const requestCheckOut = document.querySelector('#request-check-out');
const requestGuests = document.querySelector('#request-guests');
const selectedRoom = document.querySelector('#selected-room');
const selectedRate = document.querySelector('#selected-rate');
const menuToggle = document.querySelector('.menu-toggle');
const nav = document.querySelector('.main-nav');

const today = new Date();
const localToday = new Date(today.getTime() - today.getTimezoneOffset() * 60_000)
  .toISOString()
  .slice(0, 10);
checkIn.min = localToday;
checkOut.min = localToday;
requestCheckIn.min = localToday;
requestCheckOut.min = localToday;

document.querySelector('#year').textContent = new Date().getFullYear();

checkIn.addEventListener('change', () => {
  checkOut.min = checkIn.value || localToday;
  if (checkOut.value && checkOut.value <= checkIn.value) {
    checkOut.value = '';
  }
});

requestCheckIn.addEventListener('change', () => {
  requestCheckOut.min = requestCheckIn.value || localToday;
  requestCheckOut.setCustomValidity('');
  if (requestCheckOut.value && requestCheckOut.value <= requestCheckIn.value) {
    requestCheckOut.value = '';
  }
});

requestCheckOut.addEventListener('change', () => requestCheckOut.setCustomValidity(''));

function openRequestDialog(room, rate, dates = {}) {
  contactForm.reset();
  selectedRoom.textContent = room;
  selectedRate.textContent = rate;
  requestCheckIn.value = dates.checkIn || '';
  requestCheckOut.value = dates.checkOut || '';
  requestCheckIn.min = localToday;
  requestCheckOut.min = requestCheckIn.value || localToday;
  requestGuests.value = dates.guests || '1';
  contactStatus.hidden = true;
  contactStatus.textContent = '';
  dialog.showModal();
}

form.addEventListener('submit', (event) => {
  event.preventDefault();
  if (!form.reportValidity()) return;

  if (checkOut.value <= checkIn.value) {
    checkOut.setCustomValidity('Check-out must be after check-in.');
    checkOut.reportValidity();
    checkOut.addEventListener('change', () => checkOut.setCustomValidity(''), { once: true });
    return;
  }

  const guests = Number(document.querySelector('#guests').value);
  const rooms = Number(document.querySelector('#rooms').value);
  openRequestDialog(
    `${rooms} ${rooms === 1 ? 'room' : 'rooms'} requested at KLS Apartment`,
    'Rates depend on room type. Confirm the price with the host.',
    { checkIn: checkIn.value, checkOut: checkOut.value, guests: String(guests) },
  );
});

document.querySelectorAll('.option-request').forEach((link) => {
  link.addEventListener('click', (event) => {
    event.preventDefault();
    const option = link.closest('.apartment-option');
    const room = option.querySelector('h3').textContent.trim();
    const rate = `${option.querySelector('.option-price strong').textContent.trim()} per night`;
    openRequestDialog(room, rate);
  });
});

document.querySelector('.dialog-close').addEventListener('click', () => dialog.close());
dialog.addEventListener('click', (event) => {
  if (event.target === dialog) dialog.close();
});

contactForm.addEventListener('submit', (event) => {
  event.preventDefault();
  if (!contactForm.reportValidity()) return;

  if (requestCheckOut.value <= requestCheckIn.value) {
    requestCheckOut.setCustomValidity('Check-out must be after check-in.');
    requestCheckOut.reportValidity();
    return;
  }

  const dateFormat = new Intl.DateTimeFormat(undefined, { month: 'short', day: 'numeric', year: 'numeric' });
  const start = new Date(`${requestCheckIn.value}T12:00:00`);
  const end = new Date(`${requestCheckOut.value}T12:00:00`);
  contactStatus.textContent = `Request preview prepared for ${selectedRoom.textContent}, ${dateFormat.format(start)} to ${dateFormat.format(end)}, ${requestGuests.value} ${Number(requestGuests.value) === 1 ? 'guest' : 'guests'}. Nothing has been sent or saved.`;
  contactStatus.hidden = false;
});

contactForm.addEventListener('input', () => {
  contactStatus.hidden = true;
});

menuToggle.addEventListener('click', () => {
  const isOpen = menuToggle.getAttribute('aria-expanded') === 'true';
  menuToggle.setAttribute('aria-expanded', String(!isOpen));
  nav.classList.toggle('is-open', !isOpen);
});

nav.querySelectorAll('a').forEach((link) => {
  link.addEventListener('click', () => {
    nav.classList.remove('is-open');
    menuToggle.setAttribute('aria-expanded', 'false');
  });
});

const revealGroups = [
  ['.hero-copy', '.hero-visual', '.search-card', '.intro-content', '.gallery-heading-copy', '.apartment-pricing-copy', '.apartment-options', '.details-heading', '.location-copy', '.location-visual', '.closing-cta'],
  ['.gallery-card', '.detail-item'],
];
const revealTargets = revealGroups.flatMap((selectors) => {
  const elements = document.querySelectorAll(selectors.join(', '));
  elements.forEach((element, index) => {
    element.classList.add('reveal-on-scroll');
    element.style.setProperty('--reveal-delay', `${(index % 4) * 90}ms`);
  });
  return [...elements];
});

if (window.matchMedia('(prefers-reduced-motion: reduce)').matches || !('IntersectionObserver' in window)) {
  revealTargets.forEach((element) => element.classList.add('is-visible'));
} else {
  const revealObserver = new IntersectionObserver((entries, observer) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add('is-visible');
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.12, rootMargin: '0px 0px -32px 0px' });

  revealTargets.forEach((element) => revealObserver.observe(element));
}
