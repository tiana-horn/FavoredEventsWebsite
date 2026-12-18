// Four-step inquiry quiz. One <form>; steps only show/hide fieldsets so everything posts together.
const form = document.getElementById('inquiry');
const fields = form.elements;
const card = document.querySelector('[data-form-card]');
const steps = [...form.querySelectorAll('[data-step]')];
const pills = [...card.querySelectorAll('[data-goto]')];
const progress = card.querySelector('[data-progress]');
const backBtn = form.querySelector('[data-back]');
const nextBtn = form.querySelector('[data-next]');
const sendBtn = form.querySelector('[data-send]');
const errorBox = document.getElementById('form-error');
const success = document.getElementById('form-success');
const TOTAL = steps.length;
let current = 1;
let reached = 1;

const today = () => {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
};
fields.event_date.min = today();

// ---------- errors ----------
function setError(input, errorEl, message) {
  if (input) input.setAttribute('aria-invalid', 'true');
  errorEl.textContent = message;
  errorEl.hidden = false;
}
function clearError(input) {
  input.removeAttribute('aria-invalid');
  const id = input.getAttribute('aria-describedby');
  if (id) document.getElementById(id).hidden = true;
}
form.addEventListener('input', (e) => {
  if (e.target.getAttribute('aria-invalid') === 'true') clearError(e.target);
  if (e.target.name === 'event_type') {
    document.getElementById('err-event_type').hidden = true;
    document.getElementById('occasion-group').removeAttribute('aria-invalid');
  }
  if (current === TOTAL) renderSummary();
});

// Returns the first invalid field for a step (and shows its error), or null when valid.
function validate(step) {
  const invalid = [];
  if (step === 1) {
    if (!form.querySelector('input[name="event_type"]:checked')) {
      const group = document.getElementById('occasion-group');
      group.setAttribute('aria-invalid', 'true');
      document.getElementById('err-event_type').hidden = false;
      invalid.push(form.querySelector('input[name="event_type"]'));
    }
  }
  if (step === 2) {
    const date = fields.event_date;
    const err = document.getElementById('err-event_date');
    if (!date.value) { setError(date, err, 'Pick your event date'); invalid.push(date); }
    else if (date.value < today()) { setError(date, err, 'That date has already passed. Pick an upcoming date'); invalid.push(date); }
    const guests = fields.guest_count;
    if (!guests.value) { setError(guests, document.getElementById('err-guest_count'), 'Choose your guest count'); invalid.push(guests); }
  }
  if (step === 3) {
    const link = fields.inspiration_link;
    if (link.value.trim() && !link.validity.valid) {
      setError(link, document.getElementById('err-inspiration_link'), 'Enter a full link, starting with https://');
      invalid.push(link);
    }
  }
  if (step === 4) {
    const name = fields.name;
    const email = fields.email;
    if (!name.value.trim()) { setError(name, document.getElementById('err-name'), 'Tell us your name'); invalid.push(name); }
    const emailOk = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email.value.trim());
    if (!emailOk) {
      setError(email, document.getElementById('err-email'), email.value.trim() ? 'Enter a valid email, like you@example.com' : 'Enter your email so we can reply');
      invalid.push(email);
    }
  }
  return invalid[0] || null;
}

// ---------- step navigation ----------
function show(step, { focus = true } = {}) {
  current = step;
  reached = Math.max(reached, step);
  steps.forEach((fs) => { fs.hidden = Number(fs.dataset.step) !== step; });
  progress.style.width = `${(step / TOTAL) * 100}%`;
  pills.forEach((p) => {
    const n = Number(p.dataset.goto);
    p.disabled = n > reached;
    p.classList.toggle('is-done', n < step || (n <= reached && n !== step));
    if (n === step) p.setAttribute('aria-current', 'step');
    else p.removeAttribute('aria-current');
  });
  backBtn.hidden = step === 1;
  nextBtn.hidden = step === TOTAL;
  sendBtn.hidden = step !== TOTAL;
  errorBox.hidden = true;
  if (step === TOTAL) renderSummary();
  if (focus) {
    const fs = steps[step - 1];
    fs.focus({ preventScroll: true });
    const top = card.getBoundingClientRect().top;
    if (top < 0 || top > window.innerHeight * 0.6) card.scrollIntoView({ block: 'start', behavior: 'smooth' });
  }
}
function next() {
  const bad = validate(current);
  if (bad) { bad.focus(); return; }
  show(current + 1);
}
nextBtn.addEventListener('click', next);
backBtn.addEventListener('click', () => show(current - 1));
pills.forEach((p) => p.addEventListener('click', () => {
  const target = Number(p.dataset.goto);
  if (target === current) return;
  if (target > current) {
    for (let s = current; s < target; s++) {
      const bad = validate(s);
      if (bad) { show(s); bad.focus(); return; }
    }
  }
  show(target);
}));

// ---------- summary ----------
function summaryText() {
  const type = form.querySelector('input[name="event_type"]:checked')?.value || 'Occasion not picked';
  const extras = form.querySelectorAll('input[name="services"]:checked').length;
  const colors = [...form.querySelectorAll('input[name="colors"]:checked')].map((c) => c.value);
  return [
    type,
    `${extras} ${extras === 1 ? 'extra' : 'extras'}`,
    colors.length ? colors.join(', ') : 'Colors open',
  ].join(' · ');
}
function renderSummary() {
  card.querySelector('[data-summary-text]').textContent = summaryText();
}

// ---------- prefill from URL (?type=, ?addons=) ----------
const params = new URLSearchParams(location.search);
const type = params.get('type');
if (type) {
  const radio = form.querySelector(`input[name="event_type"][data-slug="${CSS.escape(type)}"]`);
  if (radio) radio.checked = true;
}
const ADDON_TO_SERVICE = {
  'draped backdrop': 'Backdrop & draping',
  'floral centerpieces': 'Centerpieces & florals',
};
const addons = (params.get('addons') || '').split(',').map((s) => s.trim()).filter(Boolean);
if (addons.length) {
  const chipGroup = form.querySelector('input[name="services"]').closest('.check-chips');
  addons.forEach((addon) => {
    const value = ADDON_TO_SERVICE[addon.toLowerCase()] || addon;
    let box = [...form.querySelectorAll('input[name="services"]')].find((i) => i.value.toLowerCase() === value.toLowerCase());
    if (!box) {
      // Extras from the Services page that aren't in the standard list get their own chip.
      const label = document.createElement('label');
      label.className = 'check-chip';
      label.innerHTML = '<input type="checkbox" name="services"><span></span>';
      box = label.querySelector('input');
      box.value = value;
      label.querySelector('span').textContent = value;
      chipGroup.append(label);
    }
    box.checked = true;
  });
}

// ---------- submit ----------
form.addEventListener('submit', async (e) => {
  e.preventDefault();
  if (current < TOTAL) { next(); return; }
  for (let s = 1; s <= TOTAL; s++) {
    const bad = validate(s);
    if (bad) { if (s !== current) show(s); bad.focus(); return; }
  }
  const summary = summaryText();
  errorBox.hidden = true;
  sendBtn.disabled = true;
  sendBtn.textContent = 'Sending…';
  try {
    // Bots fill the hidden honeypot; skip sending but act like it worked.
    if (!fields._gotcha.value) {
      const res = await fetch(form.action, { method: 'POST', body: new FormData(form), headers: { Accept: 'application/json' } });
      if (!res.ok) throw new Error(`Formspree responded ${res.status}`);
    }
    form.hidden = true;
    card.querySelector('.js-only').hidden = true;
    success.querySelector('[data-success-summary]').textContent = summary;
    success.hidden = false;
    success.querySelector('#success-title').focus();
  } catch (err) {
    console.error(err);
    errorBox.hidden = false;
  } finally {
    sendBtn.disabled = false;
    sendBtn.textContent = 'Send it ✦';
  }
});

document.querySelector('[data-restart]').addEventListener('click', () => {
  form.reset();
  form.querySelectorAll('[aria-invalid]').forEach((el) => el.removeAttribute('aria-invalid'));
  reached = 1;
  success.hidden = true;
  form.hidden = false;
  card.querySelector('.js-only').hidden = false;
  show(1);
});

show(1, { focus: false });
