const menu = document.querySelector('.menu');
const navigation = document.querySelector('nav');
const header = document.querySelector('header');
const backToTop = document.querySelector('.up');

function setMenuOpen(open) {
  navigation.classList.toggle('open', open);
  menu.setAttribute('aria-expanded', open);
  menu.textContent = open ? 'Close' : 'Menu';
}

menu.addEventListener('click', () => setMenuOpen(!navigation.classList.contains('open')));
document.addEventListener('click', event => {
  if (!menu.contains(event.target)) setMenuOpen(false);
});

document.addEventListener('keydown', event => {
  if (event.key === 'Escape' && navigation.classList.contains('open')) {
    setMenuOpen(false);
    menu.focus();
  }
});

function updateScrollState() {
  backToTop.classList.toggle('show', window.scrollY > 165);
  header.classList.toggle('raised', window.scrollY > 5);
}

window.addEventListener('scroll', updateScrollState, { passive: true });
updateScrollState();
