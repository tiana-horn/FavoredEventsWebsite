// Flip cards: toggle aria-pressed and swap which face is exposed to assistive tech.
document.querySelectorAll('.flip-card__btn').forEach((btn) => {
  btn.addEventListener('click', () => {
    const flipped = btn.getAttribute('aria-pressed') !== 'true';
    btn.setAttribute('aria-pressed', String(flipped));
    btn.querySelector('.flip-card__front').setAttribute('aria-hidden', String(flipped));
    btn.querySelector('.flip-card__back').setAttribute('aria-hidden', String(!flipped));
  });
});
