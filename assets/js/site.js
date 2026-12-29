/* Behaviour for the home page: the Product / Engineering switch, the 60-second tour,
   and the 17-second race on the engineering side. No libraries. */
(function () {
  'use strict';
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const root = document.documentElement;
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const side = () => root.dataset.side;

  const RESUME = {
    product: 'assets/resume/Pranav_Srusti_Resume.pdf',
    engineering: 'assets/resume/Pranav_Srusti_Resume_Technical.pdf'
  };

  /* ---- the switch ----
     Each section carries data-product="n" and data-engineering="n": its place on that side.
     No number means the section belongs to the other side only. */
  const main = $('#main');
  const sections = $$('[data-product], [data-engineering]', main);
  const after = $('#contact');

  function arrange() {
    const s = side();
    sections
      .filter((el) => el.dataset[s])
      .sort((a, b) => a.dataset[s] - b.dataset[s])
      .forEach((el) => main.insertBefore(el, after));
    sections.forEach((el) => { el.hidden = !el.dataset[s]; });
    $$('[data-set]').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.set === s)));
    $$('[data-cv]').forEach((a) => { a.href = RESUME[s]; });
  }

  function setSide(next) {
    if (next === side()) return;
    const line = $('.top').offsetHeight + 40;
    const here = scrollY > innerHeight * .6 && sections.find((el) => {
      const r = el.getBoundingClientRect();
      return !el.hidden && r.top <= line && r.bottom > line;
    });
    const change = () => {
      root.dataset.side = next;
      arrange();
      root.style.scrollBehavior = 'auto';
      if (here && !here.hidden) here.scrollIntoView(); else scrollTo(0, 0);
      root.style.scrollBehavior = '';
    };
    if (document.startViewTransition && !calm) document.startViewTransition(change); else change();
    try { history.replaceState(null, '', next === 'engineering' ? '?engineering' : location.pathname); } catch (e) { /* some previews don't allow it */ }
  }
  $$('[data-set]').forEach((b) => b.addEventListener('click', () => setSide(b.dataset.set)));
  arrange();
  if (location.hash && $(location.hash)) $(location.hash).scrollIntoView();

  if ($('.season-slot')) $('.season-slot').innerHTML = $('#tpl-season').innerHTML;

  /* ---- the 60-second tour ---- */
  const phone = (src, alt) => `<img class="phone" src="${src}" width="600" height="1340" alt="${alt}">`;
  const face = '<img src="assets/img/folio/portrait.webp" width="650" height="812" alt="Pranav Srusti">';
  const lastCard = (what) => ({
    pic: face,
    h: "That's the short version.",
    p: `I'm looking for a ${what} internship for Summer 2027, and I'm free from May 15 to August 20.`,
    end: true
  });
  const TOUR = {
    product: [
      { pic: phone('assets/lab/nutritrack/s13.webp', 'NutriTrack alert: iron has been slipping'), h: 'A product concept, from problem to P&L', p: "NutriTrack is a course project: an app that tells people when a nutrient is slipping, and why. I chose who it's for, priced it at $69.99 a year, planned the launch and built the five-year P&L.", to: 'nutritrack', more: 'See the decisions' },
      { pic: '<div class="t-bars"><p><b>Before</b><i style="width:100%"></i></p><p><b>After</b><i style="width:50%"></i></p></div>', h: 'Compliance turnaround, cut in half', p: "At Nutrien I wrote the PRDs and user stories for a form that replaced typing orders into the ERP. It handles about 70 work orders a week.", to: 'compliance', more: 'Read what changed' },
      { pic: $('#tpl-season').innerHTML, h: 'Leaving discounts out to make the season', p: 'Farm supplies sell in one window a year. I got stakeholders to move discounts to a second release, so the crop planning tool launched in time, with staff trained.', to: 'season', more: 'Read what happened' },
      { pic: '<img class="whole" src="assets/img/folio/sproutable-village.webp" width="1400" height="984" alt="Sproutable, a community garden app">', h: 'Three interviews, then the spec', p: 'For a team project I interviewed three community garden managers, reset our first assumptions, then wrote the spec and built the first prototype in English and Spanish.', to: 'projects', more: 'See the projects' },
      lastCard('product management')
    ],
    engineering: [
      { pic: '<div class="t-bars"><p><b>17 s</b><i style="width:100%"></i></p><p><b>4 s</b><i style="width:23.5%"></i></p></div>', h: 'From 17 seconds to 4', p: "Nutrien's farm planning app was slow to load on low-memory iPads. I fixed it with list virtualization, React render fixes and faster GraphQL calls.", to: 'speed', more: 'Feel the difference' },
      { pic: '<div class="t-bugs"><b>7+ bugs a week</b><p><i></i><i></i><i></i><i></i><i></i><i></i><i></i></p><b>1 or 2 a week</b><p><i></i><i></i></p></div>', h: 'Auto-save, rebuilt', p: 'Auto-save kept breaking. I made the case for a rewrite, shipped it on time, and recurring bugs fell from 7+ a week to 1 or 2.', to: 'rebuild', more: 'See the work' },
      { pic: '<div class="t-bars"><p><b>47%</b><i style="width:47%"></i></p><p><b>78%</b><i style="width:78%"></i></p></div>', h: 'Test coverage, 47% to 78%', p: "I raised coverage of the team's React and TypeScript package and set the testing standard for its pull requests.", to: 'work', more: 'See the work' },
      { pic: phone('assets/lab/cribcheck/app-home.webp', 'CribCheck home screen'), h: 'County records in a 24-hour hackathon', p: "CribCheck turns a tenant's photo of damage into a report. I built the lookup that adds records on lead pipes, housing violations and area blood-lead rates.", to: 'cribcheck', more: 'See how it works' },
      lastCard('software engineering')
    ]
  };

  const tour = $('#tour'), steps = $('#tour-steps'), card = $('#tour-card');
  const back = $('[data-tour-back]'), next = $('[data-tour-next]');
  let at = 0;

  function show(n) {
    const cards = TOUR[side()];
    if (n >= cards.length) return tour.close();
    at = Math.max(0, n);
    const c = cards[at];
    card.innerHTML = `<div class="tour-pic">${c.pic}</div><div class="tour-words"><h2 tabindex="-1">${c.h}</h2><p>${c.p}</p>${
      c.end
        ? `<div class="acts"><a class="btn" href="${RESUME[side()]}">Open resume</a><a class="btn line" href="mailto:pranav.srusti@gmail.com">Email me</a></div>`
        : c.to ? `<a class="more" href="#${c.to}">${c.more}</a>` : ''
    }</div>`;
    $$('button', steps).forEach((b, i) => { b.classList.toggle('done', i <= at); b.toggleAttribute('aria-current', i === at); });
    back.disabled = at === 0;
    next.textContent = c.end ? 'Read the whole page' : 'Next';
    $('h2', card).focus({ preventScroll: true });
  }
  function openTour() {
    steps.innerHTML = TOUR[side()].map((c, i) => `<button type="button" aria-label="Card ${i + 1} of ${TOUR[side()].length}"></button>`).join('');
    $$('button', steps).forEach((b, i) => b.addEventListener('click', () => show(i)));
    tour.showModal();
    show(0);
  }
  $$('[data-tour]').forEach((b) => b.addEventListener('click', openTour));
  $('[data-tour-close]').addEventListener('click', () => tour.close());
  back.addEventListener('click', () => show(at - 1));
  next.addEventListener('click', () => show(at + 1));
  tour.addEventListener('click', (e) => {
    if (e.target === tour) tour.close();
    if (e.target.closest('.more')) tour.close();
  });
  tour.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowRight') show(at + 1);
    if (e.key === 'ArrowLeft') show(at - 1);
  });
  let x0 = null;
  tour.addEventListener('touchstart', (e) => { x0 = e.touches[0].clientX; }, { passive: true });
  tour.addEventListener('touchend', (e) => {
    const dx = e.changedTouches[0].clientX - x0;
    if (Math.abs(dx) > 60) show(at + (dx < 0 ? 1 : -1));
  }, { passive: true });

  /* ---- 17 seconds to 4 ----
     Two stand-in tablets fill up in real time: one in 17 seconds, one in 4. */
  const go = $('#race-go');
  if (go) {
    const N = 12, crops = ['#7fa35b', '#c9a227', '#a8653a', '#5b8f6b', '#d9b65a'];
    const lanes = $$('.lane').map((el) => {
      const rows = $('.rows', el);
      rows.innerHTML = Array.from({ length: N }, (_, i) => `<i style="--c:${crops[(i * 3) % 5]}"><span></span></i>`).join('');
      return { secs: +el.dataset.secs, out: $('output', el), rows: $$('i', rows) };
    });
    let run = 0;
    lanes[0].rows.forEach((r) => r.classList.add('off')); /* the still picture: 4 seconds in */
    $('.rows').dataset.note = 'Still blank';
    go.addEventListener('click', () => {
      const id = ++run, t0 = performance.now();
      delete $('.rows').dataset.note;
      go.textContent = 'Start again';
      $('.race figcaption').textContent = "Running in real time. These are stand-ins, not Nutrien's app.";
      (function tick(now) {
        if (id !== run) return;
        const t = (now - t0) / 1000;
        lanes.forEach((l) => {
          const part = Math.min(1, t / l.secs);
          l.out.textContent = Math.max(0, Math.min(t, l.secs)).toFixed(1) + ' s';
          /* nothing shows for the first stretch, the way a slow page really feels */
          const shown = Math.round(Math.max(0, (part - .55) / .45) * N);
          l.rows.forEach((r, i) => r.classList.toggle('off', i >= shown));
        });
        if (t < 17) requestAnimationFrame(tick);
      }(t0));
    });
  }

}());
