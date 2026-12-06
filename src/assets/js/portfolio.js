import { PORTFOLIO, pictureHTML } from './media.js';
import { swapAnimate, onSwipe, trapFocus } from './ui.js';

const SLUGS = ['all', 'graduations', 'birthdays', 'baby-showers', 'proposals-weddings', 'holidays'];
const filters = document.querySelector('[data-filters]');
const status = document.querySelector('[data-filter-status]');
const items = [...document.querySelectorAll('.masonry__item')];
let current = 'all';

function visibleIndexes() {
  return items.filter((li) => !li.hidden).map((li) => Number(li.querySelector('.tile').dataset.index));
}

function applyFilter(slug, { push = false, animate = true } = {}) {
  current = SLUGS.includes(slug) ? slug : 'all';
  filters.querySelectorAll('[data-filter]').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.filter === current)));
  items.forEach((li) => {
    const show = current === 'all' || li.dataset.category === current;
    const was = !li.hidden;
    li.hidden = !show;
    if (show && animate && !was) swapAnimate(li);
  });
  const count = visibleIndexes().length;
  const label = filters.querySelector(`[data-filter="${current}"]`).firstChild.textContent.trim();
  status.textContent = `Showing ${count} ${count === 1 ? 'photo' : 'photos'}${current === 'all' ? '' : ` in ${label}`}`;
  const url = new URL(location.href);
  if (current === 'all') url.searchParams.delete('category');
  else url.searchParams.set('category', current);
  history[push ? 'pushState' : 'replaceState']({ category: current }, '', url);
}

filters.addEventListener('click', (e) => {
  const btn = e.target.closest('[data-filter]');
  if (btn) applyFilter(btn.dataset.filter, { push: true });
});
window.addEventListener('popstate', () => applyFilter(new URLSearchParams(location.search).get('category') || 'all', { animate: false }));
applyFilter(new URLSearchParams(location.search).get('category') || 'all', { animate: false });

// ---------- lightbox ----------
const lb = document.querySelector('[data-lightbox]');
const figure = lb.querySelector('[data-lb-figure]');
const counter = lb.querySelector('[data-lb-counter]');
const caption = lb.querySelector('[data-lb-caption]');
const category = lb.querySelector('[data-lb-category]');
const cta = lb.querySelector('[data-lb-cta]');
const TYPE_FOR = { graduations: 'graduation', birthdays: 'birthday', 'baby-showers': 'baby-shower', 'proposals-weddings': 'proposal', holidays: 'holiday' };
let order = [];
let pos = 0;
let opener = null;

function render() {
  const item = PORTFOLIO[order[pos]];
  figure.innerHTML = pictureHTML(item.src, item.alt, '(min-width: 1000px) 1000px, 100vw') +
    `<figcaption class="visually-hidden">${item.alt}</figcaption>`;
  swapAnimate(figure);
  counter.textContent = `${pos + 1} / ${order.length}`;
  caption.textContent = item.title || item.alt;
  category.textContent = item.category;
  cta.href = `/inquire/?type=${TYPE_FOR[item.slug]}`;
}
function open(index, tile) {
  order = visibleIndexes();
  pos = Math.max(0, order.indexOf(index));
  opener = tile;
  lb.hidden = false;
  document.body.style.overflow = 'hidden';
  render();
  lb.querySelector('[data-lb-close]').focus();
}
function close() {
  lb.hidden = true;
  document.body.style.overflow = '';
  figure.innerHTML = '';
  opener?.focus();
}
const step = (d) => { pos = (pos + d + order.length) % order.length; render(); };

document.querySelector('[data-masonry]').addEventListener('click', (e) => {
  const tile = e.target.closest('.tile');
  if (tile) open(Number(tile.dataset.index), tile);
});
lb.querySelector('[data-lb-close]').addEventListener('click', close);
lb.querySelector('[data-lb-prev]').addEventListener('click', () => step(-1));
lb.querySelector('[data-lb-next]').addEventListener('click', () => step(1));
lb.addEventListener('click', (e) => { if (e.target === lb || e.target.classList.contains('lightbox__stage')) close(); });
lb.addEventListener('keydown', (e) => {
  if (e.key === 'Escape') close();
  else if (e.key === 'ArrowLeft') step(-1);
  else if (e.key === 'ArrowRight') step(1);
  else trapFocus(lb, e);
});
onSwipe(lb, { left: () => step(1), right: () => step(-1) });
