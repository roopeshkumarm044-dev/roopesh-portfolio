// Tell CSS that JavaScript is working (enables scroll animations)
document.documentElement.classList.add('js');

const nav = document.getElementById('nav');
const menuBtn = document.getElementById('menu-btn');

// ----- Mobile menu -----
function setMenu(open) {
  nav.classList.toggle('open', open);
  menuBtn.setAttribute('aria-expanded', open);
  menuBtn.textContent = open ? '✕' : '☰';
}
menuBtn.addEventListener('click', () => setMenu(!nav.classList.contains('open')));
nav.addEventListener('click', (e) => {
  if (e.target.tagName === 'A') setMenu(false);
});

// ----- Swipe left to open the menu (from screen edge), right to close -----
let startX = 0;
let startY = 0;
document.addEventListener('touchstart', (e) => {
  startX = e.touches[0].clientX;
  startY = e.touches[0].clientY;
}, { passive: true });

document.addEventListener('touchend', (e) => {
  const dx = e.changedTouches[0].clientX - startX;
  const dy = e.changedTouches[0].clientY - startY;
  // Ignore short or mostly vertical movements (normal scrolling)
  if (Math.abs(dx) < 60 || Math.abs(dx) < Math.abs(dy)) return;
  if (dx > 0) setMenu(false);
  else if (startX > window.innerWidth - 40) setMenu(true);
}, { passive: true });

// ----- Ripple effect on every button -----
document.querySelectorAll('.btn').forEach((button) => {
  button.addEventListener('click', (e) => {
    const box = button.getBoundingClientRect();
    const size = Math.max(box.width, box.height) * 2;
    const ripple = document.createElement('span');
    // Keyboard clicks have no mouse position, so use the centre
    const x = e.clientX ? e.clientX - box.left : box.width / 2;
    const y = e.clientY ? e.clientY - box.top : box.height / 2;
    ripple.className = 'ripple';
    ripple.style.width = ripple.style.height = size + 'px';
    ripple.style.left = x - size / 2 + 'px';
    ripple.style.top = y - size / 2 + 'px';
    button.appendChild(ripple);
    ripple.addEventListener('animationend', () => ripple.remove());
  });
});

// ----- "Run query" shows the rows one by one -----
const result = document.getElementById('result');
result.querySelectorAll('tr').forEach((row, i) => {
  row.style.transitionDelay = i * 0.15 + 's';
});
document.getElementById('run').addEventListener('click', () => {
  result.classList.add('show');
});

// ----- Show or hide project details -----
const detailsBtn = document.getElementById('details-btn');
detailsBtn.addEventListener('click', () => {
  const open = document.getElementById('details').classList.toggle('open');
  detailsBtn.setAttribute('aria-expanded', open);
  // Change only the text, so the ripple stays
  detailsBtn.firstChild.textContent = open ? 'Hide details' : 'Show details';
});

// ----- Drag the skills row with a mouse (touch swipe works natively) -----
const row = document.querySelector('.swipe');
let dragging = false;
let lastX = 0;
row.addEventListener('pointerdown', (e) => {
  if (e.pointerType !== 'mouse') return;
  dragging = true;
  lastX = e.clientX;
  row.classList.add('dragging');
});
window.addEventListener('pointermove', (e) => {
  if (!dragging) return;
  row.scrollLeft -= e.clientX - lastX;
  lastX = e.clientX;
});
window.addEventListener('pointerup', () => {
  dragging = false;
  row.classList.remove('dragging');
});

// ----- Reveal sections as they scroll into view -----
const revealObserver = new IntersectionObserver((entries) => {
  entries.forEach((entry) => {
    if (entry.isIntersecting) entry.target.classList.add('visible');
  });
}, { threshold: 0.15 });
document.querySelectorAll('.reveal').forEach((el) => revealObserver.observe(el));

// ----- Progress bar and active navigation link -----
function onScroll() {
  const max = document.documentElement.scrollHeight - window.innerHeight;
  const done = max > 0 ? window.scrollY / max : 0;
  document.getElementById('progress').style.transform = `scaleX(${done})`;

  let current = 'home';
  document.querySelectorAll('main section').forEach((section) => {
    if (section.getBoundingClientRect().top < window.innerHeight / 3) current = section.id;
  });
  if (done > 0.99) current = 'contact';

  nav.querySelectorAll('a').forEach((link) => {
    link.classList.toggle('active', link.getAttribute('href') === '#' + current);
  });
}
window.addEventListener('scroll', onScroll, { passive: true });
onScroll();

// ----- Current year in the footer -----
document.getElementById('year').textContent = new Date().getFullYear();