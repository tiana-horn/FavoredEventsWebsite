// Small shared helpers for the interactive bits.
const motionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
export const reducedMotion = () => motionQuery.matches;
export const onMotionChange = (fn) => motionQuery.addEventListener('change', fn);

// Replays a CSS "is-swapping" animation on an element.
export function swapAnimate(el) {
  if (!el || reducedMotion()) return;
  el.classList.remove('is-swapping');
  void el.offsetWidth;
  el.classList.add('is-swapping');
}

// Fade out, run update, fade back in (used where content swaps under a transition).
export function crossfade(el, update, ms = 280) {
  if (reducedMotion()) { update(); return; }
  el.classList.add('is-swapping');
  setTimeout(() => {
    update();
    requestAnimationFrame(() => el.classList.remove('is-swapping'));
  }, ms);
}

// WAI-ARIA tabs with roving tabindex and arrow-key navigation.
export function setupTabs(tablist, onSelect) {
  const tabs = [...tablist.querySelectorAll('[role="tab"]')];
  const vertical = tablist.getAttribute('aria-orientation') === 'vertical';
  function select(tab, focus = false) {
    tabs.forEach((t) => {
      const on = t === tab;
      t.setAttribute('aria-selected', String(on));
      t.tabIndex = on ? 0 : -1;
    });
    if (focus) tab.focus();
    onSelect(tab, tabs.indexOf(tab));
  }
  tablist.addEventListener('click', (e) => {
    const tab = e.target.closest('[role="tab"]');
    if (tab && tab.getAttribute('aria-selected') !== 'true') select(tab);
  });
  tablist.addEventListener('keydown', (e) => {
    const i = tabs.indexOf(document.activeElement);
    if (i < 0) return;
    const next = vertical ? 'ArrowDown' : 'ArrowRight';
    const prev = vertical ? 'ArrowUp' : 'ArrowLeft';
    let to = null;
    if (e.key === next || (!vertical && e.key === 'ArrowDown')) to = (i + 1) % tabs.length;
    else if (e.key === prev || (!vertical && e.key === 'ArrowUp')) to = (i - 1 + tabs.length) % tabs.length;
    else if (e.key === 'Home') to = 0;
    else if (e.key === 'End') to = tabs.length - 1;
    if (to === null) return;
    e.preventDefault();
    select(tabs[to], true);
  });
  return { select, tabs };
}

// Horizontal swipe detection for touch devices.
export function onSwipe(el, { left, right }) {
  let x0 = null, y0 = null;
  el.addEventListener('touchstart', (e) => { x0 = e.touches[0].clientX; y0 = e.touches[0].clientY; }, { passive: true });
  el.addEventListener('touchend', (e) => {
    if (x0 === null) return;
    const dx = e.changedTouches[0].clientX - x0;
    const dy = e.changedTouches[0].clientY - y0;
    x0 = null;
    if (Math.abs(dx) < 40 || Math.abs(dx) < Math.abs(dy)) return;
    (dx < 0 ? left : right)();
  }, { passive: true });
}

// Builds pill dots for a carousel. Returns an update(index) function.
export function buildDots(container, count, label, onPick) {
  container.innerHTML = '';
  const dots = Array.from({ length: count }, (_, i) => {
    const b = document.createElement('button');
    b.type = 'button';
    b.className = 'dot';
    b.setAttribute('aria-label', `${label} ${i + 1} of ${count}`);
    b.addEventListener('click', () => onPick(i));
    container.append(b);
    return b;
  });
  return (index) => dots.forEach((d, i) => d.setAttribute('aria-current', String(i === index)));
}

// Keeps Tab focus inside a container (modal dialogs, full-screen menu).
export function trapFocus(container, e) {
  if (e.key !== 'Tab') return;
  const focusables = [...container.querySelectorAll('a[href], button:not([disabled]), input, select, textarea, [tabindex]:not([tabindex="-1"])')]
    .filter((el) => el.offsetParent !== null || el === document.activeElement);
  if (!focusables.length) return;
  const first = focusables[0];
  const last = focusables[focusables.length - 1];
  if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
  else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
}
