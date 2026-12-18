import { PORTFOLIO, pictureHTML } from './media.js';
import { setupTabs, crossfade } from './ui.js';

// ---------- occasion tabs ----------
const SERVICES = {
  graduations: {
    title: 'Graduations', photo: '10-graduation-caps-balloon-garland', type: 'graduation', price: '$500',
    desc: 'From the backyard grad party to the big hall celebration, we style a space that’s as proud of them as you are.',
    bullets: ['Balloon garlands in school colors', 'Photo backdrop with custom name or year signage', 'Themed tablescapes, place cards and centerpieces'],
  },
  birthdays: {
    title: 'Birthdays', photo: '14-sweetheart-table-gold-thrones', type: 'birthday', price: '$500',
    desc: 'Milestones deserve a moment. Think statement walls, throne chairs, monogrammed details and a table everyone wants a photo of.',
    bullets: ['Themed backdrops and statement walls', 'Long-table styling with florals and candlelight', 'Monogrammed programs, menus and lampshades'],
  },
  'baby-showers': {
    title: 'Baby Showers', photo: '21-basketball-shower-place-setting', type: 'baby-shower', price: '$500',
    desc: 'Playful, personal and photo-ready. We turn your theme into a full experience, from the welcome sign to the last place card.',
    bullets: ['Custom welcome signage and chair stickers', 'Themed centerpieces and tablescapes', 'Balloon garlands and dessert-table styling'],
  },
  proposals: {
    title: 'Proposals', photo: '18-marry-me-marquee-letters', type: 'proposal', price: '$1,000',
    desc: 'You bring the ring, we bring the setting. Romantic, private and ready the moment you walk in.',
    bullets: ['Light-up Marry Me marquee letters', 'Rose-framed and draped heart backdrops', 'Candles, petals and balloons for the big reveal'],
  },
  weddings: {
    title: 'Weddings', photo: '05-wedding-menu-green-table', type: 'wedding', price: '$1,500',
    desc: 'Elegant, layered tables and the custom details your guests will remember, styled to your palette from ceremony to reception.',
    bullets: ['Sweetheart and head-table styling', 'Wax-sealed menus and printed programs', 'Statement florals and centerpieces'],
  },
};
const tabs = document.querySelector('[data-service-tabs]');
const panel = document.querySelector('[data-service-panel]');
const altFor = (src) => PORTFOLIO.find((p) => p.src === src)?.alt ?? '';
const { select } = setupTabs(tabs, (tab) => {
  const s = SERVICES[tab.dataset.service];
  panel.setAttribute('aria-labelledby', tab.id);
  crossfade(panel, () => {
    panel.querySelector('[data-svc-media]').innerHTML = pictureHTML(s.photo, altFor(s.photo), '(min-width: 900px) 600px, 100vw');
    panel.querySelector('[data-svc-title]').textContent = s.title;
    panel.querySelector('[data-svc-desc]').textContent = s.desc;
    panel.querySelector('[data-svc-price]').textContent = s.price;
    panel.querySelector('[data-svc-bullets]').innerHTML = s.bullets.map((b) => `<li>${b}</li>`).join('');
    panel.querySelector('[data-svc-link]').href = `/inquire/?type=${s.type}`;
  }, 180);
});
const initial = new URLSearchParams(location.search).get('occasion');
const initialTab = initial && tabs.querySelector(`[data-service="${initial}"]`);
if (initialTab) select(initialTab);

// ---------- add-on builder ----------
const extras = document.querySelector('[data-extras]');
const list = document.querySelector('[data-extras-list]');
const count = document.querySelector('[data-extras-count]');
const label = document.querySelector('[data-extras-label]');
const go = document.querySelector('[data-extras-go]');
const chips = [...extras.querySelectorAll('[data-addon]')];

function renderExtras() {
  const picked = chips.filter((c) => c.getAttribute('aria-pressed') === 'true').map((c) => c.dataset.addon);
  count.textContent = picked.length;
  label.textContent = picked.length === 1 ? 'extra picked' : 'extras picked';
  list.innerHTML = picked.length
    ? picked.map((p) => `<li>${p.replace(/&/g, '&amp;')}</li>`).join('')
    : '<li class="empty">Nothing yet. Tap a few!</li>';
  go.href = picked.length ? `/inquire/?addons=${encodeURIComponent(picked.join(','))}` : '/inquire/';
}
extras.addEventListener('click', (e) => {
  const chip = e.target.closest('[data-addon]');
  if (!chip) return;
  chip.setAttribute('aria-pressed', String(chip.getAttribute('aria-pressed') !== 'true'));
  renderExtras();
});
document.querySelector('[data-extras-clear]').addEventListener('click', () => {
  chips.forEach((c) => c.setAttribute('aria-pressed', 'false'));
  renderExtras();
});
renderExtras();

// ---------- FAQ: one open at a time ----------
const faqButtons = [...document.querySelectorAll('[data-faq] .faq__btn')];
faqButtons.forEach((btn) => btn.addEventListener('click', () => {
  const opening = btn.getAttribute('aria-expanded') !== 'true';
  faqButtons.forEach((b) => {
    const on = opening && b === btn;
    b.setAttribute('aria-expanded', String(on));
    document.getElementById(b.getAttribute('aria-controls')).hidden = !on;
  });
}));
