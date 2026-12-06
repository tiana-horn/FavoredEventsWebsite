// Site-wide behavior: sticky header state, mobile menu. 
import { trapFocus } from './ui.js';

const header = document.querySelector('.site-header');
const onScroll = () => header.classList.toggle('is-scrolled', window.scrollY > 8);
onScroll();
window.addEventListener('scroll', onScroll, { passive: true });

// Mobile menu
const toggle = document.querySelector('.menu-toggle');
const menu = document.getElementById('mobile-menu');
function setMenu(open) {
  toggle.setAttribute('aria-expanded', String(open));
  menu.hidden = !open;
  document.body.classList.toggle('menu-open', open);
  if (open) menu.querySelector('a').focus();
}
toggle.addEventListener('click', () => setMenu(menu.hidden));
document.addEventListener('keydown', (e) => {
  if (menu.hidden) return;
  if (e.key === 'Escape') { setMenu(false); toggle.focus(); return; }
  trapFocus(header, e);
});
menu.addEventListener('click', (e) => { if (e.target.closest('a')) setMenu(false); });
window.matchMedia('(min-width: 820px)').addEventListener('change', (e) => { if (e.matches) setMenu(false); });

// Footer year
document.querySelectorAll('[data-year]').forEach((el) => { el.textContent = new Date().getFullYear(); });
