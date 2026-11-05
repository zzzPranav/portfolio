/* Case-study pages: reveal on scroll, pitch deck, and the saved lens for the resume link. */
(function () {
  'use strict';
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // resume link follows the lens chosen on the homepage
  let lens = 'product';
  try { lens = localStorage.getItem('ps-lens') || 'product'; } catch (e) { /* storage unavailable */ }
  const resume = lens === 'eng' ? 'assets/resume/Pranav_Srusti_Resume_Technical.pdf' : 'assets/resume/Pranav_Srusti_Resume.pdf';
  $$('[data-resume]').forEach((a) => { a.href = resume; });

  // reveal
  const items = $$('.reveal');
  if (!('IntersectionObserver' in window) || reduced) items.forEach((el) => el.classList.add('in'));
  else {
    const io = new IntersectionObserver((entries) => entries.forEach((en) => { if (en.isIntersecting) { en.target.classList.add('in'); io.unobserve(en.target); } }), { rootMargin: '0px 0px -8% 0px', threshold: 0.06 });
    items.forEach((el) => io.observe(el));
  }

  // pitch deck
  const deck = $('#idea-deck');
  if (deck) {
    const slides = $$('.deck-slide', deck), dots = $('#deck-dots');
    let i = 0, inView = false;
    slides.forEach((_, n) => {
      const b = document.createElement('button');
      b.type = 'button';
      b.setAttribute('aria-label', 'Go to slide ' + (n + 1) + ' of ' + slides.length);
      b.addEventListener('click', () => show(n));
      dots.append(b);
    });
    function show(n) {
      i = (n + slides.length) % slides.length;
      slides.forEach((s, k) => s.classList.toggle('is-on', k === i));
      $$('button', dots).forEach((b, k) => { b.classList.toggle('is-on', k === i); if (k === i) b.setAttribute('aria-current', 'true'); else b.removeAttribute('aria-current'); });
    }
    $$('[data-deck]', deck).forEach((b) => b.addEventListener('click', () => show(i + (b.dataset.deck === 'next' ? 1 : -1))));
    if ('IntersectionObserver' in window) new IntersectionObserver((e) => { inView = e[0].isIntersecting; }, { threshold: 0.5 }).observe(deck);
    document.addEventListener('keydown', (e) => {
      if (!inView || e.metaKey || e.ctrlKey || e.altKey) return;
      if (e.key === 'ArrowRight') show(i + 1);
      else if (e.key === 'ArrowLeft') show(i - 1);
    });
    show(0);
  }
})();
