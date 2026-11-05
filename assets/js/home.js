/* Homepage behaviour: gate -> 5-minute tour -> free roam, plus a Product / Engineering lens. */
(function () {
  'use strict';
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const body = document.body;
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  const safe = {
    get(store, k) { try { return window[store].getItem(k); } catch (e) { return null; } },
    set(store, k, v) { try { window[store].setItem(k, v); } catch (e) { /* storage unavailable */ } }
  };

  const gate = $('#gate'), tour = $('#tour'), roam = $('#roam');
  const panes = { gate, tour, roam };
  const RESUME = {
    product: 'assets/resume/Pranav_Srusti_Resume.pdf',
    eng: 'assets/resume/Pranav_Srusti_Resume_Technical.pdf'
  };

  /* ---------------- lens ---------------- */
  function setLens(lens, save = true) {
    if (!RESUME[lens]) lens = 'product';
    body.dataset.lens = lens;
    $$('[data-set-lens]').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.setLens === lens)));
    $$('[data-resume]').forEach((a) => { a.href = RESUME[lens]; });
    if (save) safe.set('localStorage', 'ps-lens', lens);
    updateTime();
  }
  $$('[data-set-lens]').forEach((b) => b.addEventListener('click', () => setLens(b.dataset.setLens)));

  /* ---------------- modes ---------------- */
  let mode = 'gate';
  function focusHeading(m) {
    const target = m === 'gate' ? $('#gate-title') : m === 'roam' ? $('#roam-title') : scenes[idx] && $('h2', scenes[idx]);
    if (target) target.focus({ preventScroll: true });
  }
  function setMode(next, opts = {}) {
    if (!panes[next]) next = 'gate';
    mode = next;
    body.dataset.mode = next;
    Object.keys(panes).forEach((k) => { panes[k].hidden = k !== next; });
    if (next !== 'roam') window.scrollTo(0, 0);
    if (next === 'tour') { if (opts.restart !== false) goTo(0, true); document.body.style.overflow = 'hidden'; }
    else document.body.style.overflow = '';
    if (next === 'roam') { observeReveals(); safe.set('sessionStorage', 'ps-mode', 'roam'); }
    else safe.set('sessionStorage', 'ps-mode', next);
    if (opts.push !== false) {
      const hash = next === 'gate' ? location.pathname + location.search : '#' + next;
      history.pushState({ mode: next }, '', hash);
    }
    if (!opts.silent) requestAnimationFrame(() => focusHeading(next));
  }
  $$('[data-go]').forEach((el) => el.addEventListener('click', () => { closeSheet(); setMode(el.dataset.go); }));

  /* ---------------- tour ---------------- */
  const scenes = $$('.scene', tour);
  const seg = $('#tour-seg');
  const prev = $('#tour-prev'), next = $('#tour-next'), stop = $('#tour-stop'), timeEl = $('#tour-time');
  let idx = 0;
  scenes.forEach((s, i) => {
    const b = document.createElement('button');
    b.type = 'button';
    b.setAttribute('aria-label', 'Go to stop ' + (i + 1) + ': ' + (s.dataset.title || ''));
    b.addEventListener('click', () => goTo(i));
    seg.append(b);
    $$('.rise', s).forEach((el, n) => el.style.setProperty('--i', n));
  });
  function updateTime() {
    if (!timeEl) return;
    const left = scenes.slice(idx).reduce((t, s) => t + (+s.dataset.secs || 30), 0);
    timeEl.textContent = idx === scenes.length - 1 ? 'Last stop' : '≈ ' + Math.max(1, Math.round(left / 60)) + ' min left';
  }
  function countUp(scene) {
    $$('.count', scene).forEach((el) => {
      const to = parseFloat(el.dataset.to), pre = el.dataset.prefix || '', suf = el.dataset.suffix || '';
      if (isNaN(to)) return;
      if (reduced) { el.textContent = pre + to + suf; return; }
      const start = performance.now(), dur = 1300;
      (function tick(now) {
        const t = Math.min(1, (now - start) / dur), e = 1 - Math.pow(1 - t, 4);
        el.textContent = pre + Math.round(to * e) + suf;
        if (t < 1) requestAnimationFrame(tick);
      })(start);
    });
  }
  function goTo(n, silent) {
    n = Math.max(0, Math.min(scenes.length - 1, n));
    const changed = n !== idx;
    idx = n;
    scenes.forEach((s, i) => {
      s.classList.toggle('is-active', i === n);
      s.classList.toggle('is-past', i < n);
      s.setAttribute('aria-hidden', String(i !== n));
      if ('inert' in s) s.inert = i !== n;
    });
    $$('button', seg).forEach((b, i) => {
      b.classList.toggle('done', i <= n);
      b.classList.toggle('now', i === n);
      if (i === n) b.setAttribute('aria-current', 'step'); else b.removeAttribute('aria-current');
    });
    tour.dataset.theme = scenes[n].dataset.theme;
    tour.style.setProperty('--scene-bg', getComputedStyle(scenes[n]).backgroundColor);
    scenes[n].scrollTop = 0;
    prev.disabled = n === 0;
    prev.toggleAttribute('disabled', n === 0);
    stop.textContent = 'Stop ' + (n + 1) + ' of ' + scenes.length + ' · ' + (scenes[n].dataset.title || '');
    next.innerHTML = n === scenes.length - 1 ? 'Free roam <i class="bi bi-arrow-up-right" aria-hidden="true"></i>' : 'Next <i class="bi bi-arrow-right" aria-hidden="true"></i>';
    updateTime();
    countUp(scenes[n]);
    if (changed && !silent) { const h = $('h2', scenes[n]); if (h) h.focus({ preventScroll: true }); }
  }
  prev.addEventListener('click', () => goTo(idx - 1));
  next.addEventListener('click', () => { if (idx === scenes.length - 1) setMode('roam'); else goTo(idx + 1); });
  document.addEventListener('keydown', (e) => {
    if (mode !== 'tour' || e.metaKey || e.ctrlKey || e.altKey) return;
    if (e.key === 'ArrowRight' || e.key === 'PageDown') { e.preventDefault(); next.click(); }
    else if (e.key === 'ArrowLeft' || e.key === 'PageUp') { e.preventDefault(); goTo(idx - 1); }
    else if (e.key === 'Escape') setMode('gate');
  });
  let tx = null, ty = null;
  tour.addEventListener('touchstart', (e) => { tx = e.touches[0].clientX; ty = e.touches[0].clientY; }, { passive: true });
  tour.addEventListener('touchend', (e) => {
    if (tx === null) return;
    const dx = e.changedTouches[0].clientX - tx, dy = e.changedTouches[0].clientY - ty;
    tx = ty = null;
    if (Math.abs(dx) > 70 && Math.abs(dx) > Math.abs(dy) * 1.6) { if (dx < 0) next.click(); else goTo(idx - 1); }
  }, { passive: true });

  /* ---------------- roam ---------------- */
  const sheet = $('#sheet'), menuOpen = $('#menu-open'), menuClose = $('#menu-close');
  function openSheet() { sheet.hidden = false; menuOpen.setAttribute('aria-expanded', 'true'); document.body.style.overflow = 'hidden'; menuClose.focus(); }
  function closeSheet() { if (sheet.hidden) return; sheet.hidden = true; menuOpen.setAttribute('aria-expanded', 'false'); document.body.style.overflow = mode === 'tour' ? 'hidden' : ''; }
  menuOpen.addEventListener('click', openSheet);
  menuClose.addEventListener('click', () => { closeSheet(); menuOpen.focus(); });
  $$('a', sheet).forEach((a) => a.addEventListener('click', closeSheet));
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape') closeSheet(); });

  let io = null;
  function observeReveals() {
    const items = $$('.reveal:not(.in)');
    if (!items.length) return;
    if (!('IntersectionObserver' in window) || reduced) { items.forEach((el) => el.classList.add('in')); return; }
    if (!io) io = new IntersectionObserver((entries) => entries.forEach((en) => { if (en.isIntersecting) { en.target.classList.add('in'); io.unobserve(en.target); } }), { rootMargin: '0px 0px -8% 0px', threshold: 0.08 });
    items.forEach((el) => io.observe(el));
  }

  // seamless marquee: duplicate the track content once
  const marquee = $('#marquee');
  if (marquee) marquee.innerHTML += marquee.innerHTML;

  if (window.GLightbox) window.GLightbox({ selector: '.glightbox' });

  /* ---------------- routing ---------------- */
  function route(initial) {
    const h = location.hash.replace('#', '');
    const t = h.match(/^tour(?:\/(\d+))?$/);
    if (t) { setMode('tour', { push: false, silent: initial }); if (t[1]) goTo(+t[1] - 1, true); return; }
    if (h === 'roam') return setMode('roam', { push: false, silent: initial });
    if (h && document.getElementById(h) && roam.contains(document.getElementById(h))) {
      setMode('roam', { push: false, silent: true });
      requestAnimationFrame(() => document.getElementById(h).scrollIntoView());
      return;
    }
    if (!h && initial && safe.get('sessionStorage', 'ps-mode') === 'roam') return setMode('roam', { push: false, silent: true });
    setMode('gate', { push: false, silent: initial });
  }
  window.addEventListener('popstate', () => route(false));
  window.addEventListener('hashchange', () => {
    const h = location.hash.replace('#', '');
    if (h && h !== 'tour' && h !== 'roam' && mode !== 'roam') route(false);
  });

  setLens(safe.get('localStorage', 'ps-lens') || 'product', false);
  route(true);
})();
