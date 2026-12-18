import { IMAGES, PORTFOLIO, pictureHTML } from './media.js';
import { reducedMotion, onMotionChange, swapAnimate, crossfade, setupTabs, onSwipe, buildDots } from './ui.js';

const altFor = (src) => PORTFOLIO.find((p) => p.src === src)?.alt ?? '';

// ---------- hero slideshow ----------
const show = document.querySelector('[data-slideshow]');
if (show) {
  const slides = [...show.querySelectorAll('.slide')];
  const word = document.querySelector('[data-hero-word]');
  const INTERVAL = 4500;
  let index = 0;
  let timer = null;
  let paused = false;

  const updateDots = buildDots(show.querySelector('[data-dots]'), slides.length, 'Show photo', (i) => go(i, true));

  function go(i, user = false) {
    index = (i + slides.length) % slides.length;
    slides.forEach((s, n) => {
      s.classList.toggle('is-active', n === index);
      s.setAttribute('aria-hidden', String(n !== index));
    });
    word.textContent = slides[index].dataset.word;
    swapAnimate(word);
    updateDots(index);
    if (user) restart();
  }
  function start() {
    stop();
    if (paused || reducedMotion()) return;
    timer = setInterval(() => go(index + 1), INTERVAL);
  }
  function stop() { clearInterval(timer); timer = null; }
  function restart() { start(); }

  show.querySelector('[data-prev]').addEventListener('click', () => go(index - 1, true));
  show.querySelector('[data-next]').addEventListener('click', () => go(index + 1, true));
  show.addEventListener('mouseenter', () => { paused = true; stop(); });
  show.addEventListener('mouseleave', () => { paused = false; start(); });
  show.addEventListener('focusin', () => { paused = true; stop(); });
  show.addEventListener('focusout', (e) => { if (!show.contains(e.relatedTarget)) { paused = false; start(); } });
  onSwipe(show, { left: () => go(index + 1, true), right: () => go(index - 1, true) });
  onMotionChange(start);
  document.addEventListener('visibilitychange', () => (document.hidden ? stop() : start()));
  updateDots(0);
  start();
}

// ---------- occasion picker ----------
const OCCASIONS = {
  graduations: {
    photos: ['10-graduation-caps-balloon-garland', '03-math-theme-backdrop-centerpiece', '02-graduation-diploma-table'],
    title: 'Caps off to <span class="script">you</span>',
    blurb: 'Hanging caps, balloon garlands in school colors, diploma place cards and a backdrop made for the group photo. Your grad worked hard, and the party should show it.',
    type: 'graduation',
  },
  birthdays: {
    photos: ['09-vinyl-record-wall-30th', '14-sweetheart-table-gold-thrones-cropped', '16-long-table-ivy-centerpieces-cropped'],
    title: 'Another year, <span class="script">iconic</span>',
    blurb: 'Vinyl record walls, gold throne chairs, lush long tables and monogrammed everything. Whether it’s your 1st or your 50th, we make the milestone feel like one.',
    type: 'birthday',
  },
  'baby-showers': {
    photos: ['22-basketball-centerpiece', '21-basketball-shower-place-setting', '17-born-to-ball-chair-sticker'],
    title: 'Welcome, <span class="script">little one</span>',
    blurb: 'Themes as fun as the parents-to-be, down to the custom chair stickers, painted centerpieces and menu cards. Born to Ball? Born to be favored.',
    type: 'baby-shower',
  },
  proposals: {
    photos: ['18-marry-me-marquee-letters', '19-pink-heart-proposal-backdrop', '07-sage-drape-photo-backdrop'],
    title: 'The big <span class="script">question</span>',
    blurb: 'Light-up marquee letters, heart backdrops and a sea of roses. You handle the ring, we’ll handle the moment they’ll never forget.',
    type: 'proposal',
  },
  weddings: {
    photos: ['15-green-gold-table-setting', '05-wedding-menu-green-table', '13-tall-hydrangea-centerpiece'],
    title: 'Happily <span class="script">ever after</span>',
    blurb: 'Wax-sealed menus, layered table settings and statement florals. Elegant details for the day you’ve been dreaming about.',
    type: 'wedding',
  },
  holidays: {
    photos: ['24-holiday-hallway-lights', '25-holiday-velvet-lounge', '26-holiday-floating-ornament'],
    title: 'Deck the <span class="script">halls</span>',
    blurb: 'Glowing light tunnels, velvet-draped lounges, snowy pines and ornaments that float mid-air. Holiday parties that feel like stepping into a winter wonderland.',
    type: 'holiday',
  },
};
const pickerTabs = document.querySelector('[data-picker-tabs]');
if (pickerTabs) {
  const panel = document.querySelector('[data-picker]');
  const polaroids = document.querySelector('[data-polaroids]');
  const copy = document.querySelector('[data-picker-copy]');
  const figures = [...polaroids.children];
  const sizes = ['(min-width: 900px) 330px, 56vw', '(min-width: 900px) 330px, 56vw', '(min-width: 900px) 290px, 48vw'];

  // Warm the cache for the other occasions once the page is idle.
  const warm = () => Object.values(OCCASIONS).flatMap((o) => o.photos).forEach((src) => {
    const img = new Image();
    img.sizes = sizes[0];
    img.srcset = IMAGES[src].widths.map((w) => `/images/${src}-${w}.webp ${w}w`).join(', ');
  });
  setTimeout(() => (window.requestIdleCallback || setTimeout)(warm), 2500);

  setupTabs(pickerTabs, (tab) => {
    const o = OCCASIONS[tab.dataset.occasion];
    panel.setAttribute('aria-labelledby', tab.id);
    const update = () => {
      figures.forEach((fig, i) => { fig.innerHTML = pictureHTML(o.photos[i], altFor(o.photos[i]), sizes[i]); });
      copy.querySelector('[data-picker-title]').innerHTML = o.title;
      copy.querySelector('[data-picker-blurb]').textContent = o.blurb;
      copy.querySelector('[data-picker-link]').href = `/inquire/?type=${o.type}`;
    };
    if (reducedMotion()) return update();
    polaroids.classList.add('is-swapping');
    crossfade(copy, () => { update(); requestAnimationFrame(() => polaroids.classList.remove('is-swapping')); });
  });
}

// ---------- process steps ----------
const STEPS = [
  ['Tell us the vibe', 'Fill out the quick inquiry quiz with your date, guest count, colors and any inspiration you love. Screenshots welcome, Pinterest boards encouraged.'],
  ['We design the look', 'We hop on a consultation call, then send a look-book and quote: backdrop, balloons, florals, tablescape and every little custom detail.'],
  ['We set it all up', 'On the day, we arrive early, build everything on site and do a final walk-through so it’s picture-perfect before your first guest walks in.'],
  ['You celebrate', 'You enjoy every minute with your people. When the party’s over, we break it all down and pack it out. No cleanup for you.'],
];
const stepTabs = document.querySelector('[data-steps]');
if (stepTabs) {
  const card = document.querySelector('[data-step-card]');
  setupTabs(stepTabs, (tab, i) => {
    card.setAttribute('aria-labelledby', tab.id);
    card.querySelector('[data-step-num]').textContent = String(i + 1).padStart(2, '0');
    card.querySelector('[data-step-title]').textContent = STEPS[i][0];
    card.querySelector('[data-step-text]').textContent = STEPS[i][1];
    swapAnimate(card);
  });
}

// ---------- reviews ----------
const REVIEWS = [
  ["Tiana took the time to get into the details of what I wanted — finding creative ways to bring my vision to life, and it turned out absolutely fabulous. Favored Events made my birthday décor look so elegant and classy; every detail was perfect. She even stayed after the event to make sure everything was spotless and in tip-top shape. Her professionalism, creativity, and dedication truly stood out. It was truly Eden on earth for my 30th birthday! Highly recommend Favored Events for any special occasion!", "Sarah F. · 30th birthday"],
  ["The wedding of our dreams! Favored Events truly exceeded every expectation! Tiana went above and beyond to bring our vision to life — from the stunning bouquets, corsages, and boutonnieres to the breathtaking floral arrangements made with over 500 flowers. The beautifully draped photography backdrop looked so classy and elegant, and the welcome mirror adorned with flowers was the perfect touch. The table settings with each of the guests’ names on their menu made everyone feel welcome. Every detail was thoughtful, romantic, and absolutely gorgeous. Our guests couldn’t stop talking about how beautiful everything was. We’re so grateful to Tiana for making our wedding day look like a dream come true!", "Bryanna H. · Wedding"],
  ["Favored Events nailed my graduation party decor! Tiana had the most creative ideas: she hung graduation caps from the ceiling so it looked like everyone was tossing them in the air (so cool!) and even made custom table runners that looked like real diplomas with my name on them. Every detail was on theme and so well thought out. 10/10 would recommend her for any celebration!", "Maame A. · Graduation"],
  ["Absolutely stunning and so creative! Favored Events did an incredible job decorating my residency graduation party! I graduated from Pathology residency, and Tiana designed the floral arrangements using real test tubes and flasks dipped in soft pink paint as vases — such a thoughtful and unique touch that tied perfectly to my profession. Every detail was elegant, intentional, and beautifully executed. If you’re looking for someone who combines creativity, professionalism, and true attention to detail, Favored Events is the one to call!", "Ife F. · Residency graduation"],
];
const reviews = document.querySelector('[data-reviews]');
if (reviews) {
  const fig = reviews.querySelector('[data-review]');
  let index = 0;
  const updateDots = buildDots(reviews.querySelector('[data-dots]'), REVIEWS.length, 'Show review', (i) => go(i));
  function go(i) {
    index = (i + REVIEWS.length) % REVIEWS.length;
    fig.querySelector('[data-review-quote]').textContent = REVIEWS[index][0];
    fig.querySelector('[data-review-by]').textContent = REVIEWS[index][1];
    swapAnimate(fig);
    updateDots(index);
  }
  reviews.querySelector('[data-prev]').addEventListener('click', () => go(index - 1));
  reviews.querySelector('[data-next]').addEventListener('click', () => go(index + 1));
  onSwipe(fig, { left: () => go(index + 1), right: () => go(index - 1) });
  updateDots(0);
}
