/* The home page: the Product / Engineering switch, the choices, the 17-second race,
   the 60-second tour and the photo row. No libraries. */
(() => {
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches,
    $ = (s) => document.querySelector(s),
    all = (s) => [...document.querySelectorAll(s)];
  const rig = $('#rig'),
    week = $('#week');
  const play = (w) => {
    rig.setAttribute('class', 'scene ' + w);
    void rig.getBoundingClientRect();
    if (!calm) rig.classList.add('run');
  };
  // choices: the reader picks, the page answers
  all('.picks').forEach((p) => {
    const why = p.nextElementSibling,
      bs = [...p.children],
      set = (b, go) => {
        bs.forEach((x) => x.setAttribute('aria-pressed', x === b));
        why.textContent = b.dataset.t;
        if (go && b.dataset.s) play(b.dataset.s);
      };
    bs.forEach((b) => (b.onclick = () => set(b, true)));
    set(bs.find((b) => b.getAttribute('aria-pressed') === 'true'));
  });
  const seg = all('.seg button'),
    show = (w) => {
      week.classList.toggle('flat', w === 'flat');
      seg.forEach((b) => b.setAttribute('aria-pressed', b.dataset.w === w));
    };
  seg.forEach((b) => (b.onclick = () => show(b.dataset.w)));
  if (!calm) {
    show('flat');
    const io = new IntersectionObserver(
      (es) =>
        es.forEach((e) => {
          if (!e.isIntersecting) return;
          io.unobserve(e.target);
          if (e.target === rig) play('A');
          else if (e.target === week) setTimeout(() => show(''), 900);
          else e.target.classList.add('go');
        }),
      { threshold: 0.55 },
    );
    [rig, week, $('.form'), $('.team').parentNode, ...all('.trio > div')].forEach((e) => io.observe(e));
  }
  // two sides of one page: /?engineering opens the second
  const root = document.documentElement,
    sideBtns = all('[data-side-to]');
  const RESUME = { product: 'assets/resume/Pranav_Srusti_Resume.pdf', engineering: 'assets/resume/Pranav_Srusti_Resume_Technical.pdf' };
  const side = (v, jump) => {
    const go = () => {
      root.dataset.side = v;
      sideBtns.forEach((b) => b.setAttribute('aria-pressed', b.dataset.sideTo === v));
      all('[data-cv]').forEach((a) => {
        a.href = RESUME[v];
      });
      if (jump) scrollTo({ top: 0, behavior: 'instant' });
      dispatchEvent(new Event('resize'));
    };
    if (jump && !calm && document.startViewTransition) document.startViewTransition(go);
    else go();
    try {
      history.replaceState(null, '', (v === 'engineering' ? '?engineering' : location.pathname) + (jump ? '' : location.hash));
    } catch (e) {
      /* previews may refuse */
    }
  };
  sideBtns.forEach((b) => (b.onclick = () => side(b.dataset.sideTo, true)));
  side(root.dataset.side);
  // a link to a section of the other side opens that side
  const toHash = () => {
    const goal = location.hash.length > 1 && document.getElementById(location.hash.slice(1)),
      only = goal && goal.closest('[data-for]');
    if (only && only.dataset.for !== root.dataset.side) {
      side(only.dataset.for);
      goal.scrollIntoView({ behavior: 'instant' });
    }
  };
  toHash();
  addEventListener('hashchange', toHash);
  // 17 seconds, for real
  const pads = all('.pad2').map((p) => ({ s: +p.dataset.secs, o: p.querySelector('output'), r: [...p.querySelectorAll('.glass i')] }));
  let turn = 0;
  const feel = () => {
    const id = ++turn,
      t0 = performance.now();
    const f = (n) => {
      if (id !== turn) return;
      const t = Math.max(0, (n - t0) / 1000);
      pads.forEach((p) => {
        p.o.textContent = Math.min(t, p.s).toFixed(1) + ' s';
        const shown = Math.round(Math.max(0, (Math.min(1, t / p.s) - 0.55) / 0.45) * p.r.length);
        p.r.forEach((x, i) => x.classList.toggle('off', i >= shown));
      });
      if (t < 17) requestAnimationFrame(f);
    };
    f(t0);
  };
  $('#feel').onclick = feel;
  const pi = new IntersectionObserver(
    (es) => {
      if (es[0].isIntersecting) {
        pi.disconnect();
        if (!calm) feel();
      }
    },
    { threshold: 0.6 },
  );
  pi.observe($('.pads'));
  const knot = $('.knot'),
    layers = (k) => {
      knot.classList.toggle('b', k === 'b');
      all('.seg2 button').forEach((x) => x.setAttribute('aria-pressed', x.dataset.k === k));
    };
  all('.seg2 button').forEach((b) => (b.onclick = () => layers(b.dataset.k)));
  if (!calm) {
    layers('b');
    const ki = new IntersectionObserver(
      (es) => {
        if (!es[0].isIntersecting) return;
        ki.disconnect();
        setTimeout(() => layers('a'), 1400);
      },
      { threshold: 0.6 },
    );
    ki.observe(knot);
  }
  $('#flag').onclick = (e) => {
    const b = e.currentTarget,
      on = b.getAttribute('aria-checked') !== 'true';
    b.setAttribute('aria-checked', on);
    b.lastElementChild.textContent = 'New feature: ' + (on ? 'on' : 'off');
  };
  // skills: pick a light, and its row says what I did there
  all('button.dot').forEach((d) => {
    const row = d.closest('tr'),
      tell = () => {
        row.querySelectorAll('.dot').forEach((x) => {
          x.classList.toggle('on', x === d);
          x.setAttribute('aria-pressed', x === d);
        });
        row.querySelector('.did2').textContent = d.dataset.t;
      };
    d.onclick = tell;
    d.onpointerenter = (e) => e.pointerType === 'mouse' && tell();
  });
  // the same test as water.ts
  const box = $('#try'),
    pipe = () => {
      const v = (h) => box.querySelector(`[data-half="${h}"] [aria-pressed="true"]`).dataset.v,
        blob = `${v('a')} ${v('b')}`,
        naive = blob.includes('LEAD'),
        lead = /\bLEAD\b/.test(blob.replace(/NON[- ]?LEAD/g, '')),
        say = (el, t, c) => {
          el.textContent = t;
          el.className = c;
        };
      say($('#naive'), naive ? 'Flags the home' + (lead ? '' : ', wrongly') : 'Not flagged', naive === lead ? 'ok' : 'bad');
      say($('#mine'), lead ? 'Lead line flagged' : blob.includes('UNKNOWN') ? 'Not flagged, shown as unknown' : 'Not flagged', 'ok');
    };
  box.querySelectorAll('[data-half] button').forEach(
    (b) =>
      (b.onclick = () => {
        [...b.parentNode.children].forEach((x) => x.setAttribute('aria-pressed', x === b));
        pipe();
      }),
  );
  pipe();
  // the sun follows the reader; the tractor follows the road
  const sun = $('#sun'),
    tr = $('#tr'),
    road = $('.road'),
    dusk = $('#dusk'),
    clamp = (v, a, b) => Math.min(b, Math.max(a, v));
  const move = () => {
    const h = document.documentElement,
      p = scrollY / Math.max(1, h.scrollHeight - innerHeight);
    sun.style.transform = `translateX(${p * (innerWidth - 18)}px)`;
    sun.classList.toggle('up', scrollY > 30);
    sun.classList.toggle('moon', dusk.getBoundingClientRect().bottom < 120);
    const r = road.getBoundingClientRect(),
      wide = innerWidth > 860,
      k = calm ? 1 : clamp(wide ? (innerHeight * 0.92 - r.top) / (innerHeight * 0.62) : (innerHeight * 0.62 - r.top) / r.height, 0, 1);
    tr.style.transform = wide ? `translateX(${k * (r.width * 0.75 - 118)}px)` : `translateY(${k * (r.height - 60)}px)`;
  };
  addEventListener('scroll', move, { passive: true });
  addEventListener('resize', move);
  move();
  // one switch at a time: the small one in the bar waits until the big one is gone
  new IntersectionObserver((es) => $('.top').classList.toggle('quiet', es[0].isIntersecting), { rootMargin: '-56px 0px 0px' }).observe(
    $('.side.lg'),
  );
  // the 60-second tour borrows its pictures from the page
  const tour = $('#tour'),
    steps = $('#tour-steps'),
    card = $('#tour-card'),
    prev = $('[data-tour-back]'),
    next = $('[data-tour-next]');
  const copy = (q) => {
      const e = $(q).cloneNode(true);
      e.removeAttribute('id');
      return e.outerHTML;
    },
    F = 'assets/img/folio/';
  const pic = (f, alt, c) => `<img class="${c}" src="${F}${f}.webp" alt="${alt}">`;
  const endCard = (what) => ({
    photo: true,
    pic: () => pic('portrait', 'Pranav Srusti', ''),
    h: "That's the short version.",
    p: `I'm looking for a ${what} internship for Summer 2027, and I'm free from May 15 to August 20.`,
    end: true,
  });
  const TOUR = {
    product: [
      {
        pic: () => pic('nutritrack-alert', 'NutriTrack alert: iron has been slipping', 'phone'),
        h: 'An app idea, from problem to price',
        p: 'NutriTrack is a course project: an app that tells people when a nutrient is slipping, and why. I chose who it is for, set the price and planned the launch.',
        to: 'nutritrack',
        more: 'See the decisions',
      },
      {
        pic: () => copy('.form'),
        h: 'Farm chemical orders in half the time',
        p: 'Crop consultants typed each order in by hand. At Nutrien I wrote the PRDs for the form that replaced that.',
        to: 'form',
        more: 'See the form',
      },
      {
        pic: () => copy('#rig').replaceAll('"op"', '"op2"').replaceAll('#op)', '#op2)'),
        h: 'Leaving discounts out to make the season',
        p: 'Farm supplies sell in one window a year. I got stakeholders to move discounts to a second release, so the planning tool launched in time. Discounts followed that same season.',
        to: 'season',
        more: 'Make the call yourself',
      },
      {
        pic: () => pic('sproutable-village', 'Sproutable, a community garden app', 'whole'),
        h: 'Three interviews, then the spec',
        p: 'For a team project I interviewed three community garden managers. We reset our assumptions, then I wrote the spec and built the first prototype.',
        to: 'projects',
        more: 'See the projects',
      },
      endCard('product management'),
    ],
    engineering: [
      {
        pic: () => copy('#ipad .race'),
        h: 'From 17 seconds to 4',
        p: "Nutrien's farm planning app was slow to load on low-memory iPads. I profiled it, then fixed it with memo, list virtualization and faster GraphQL calls.",
        to: 'speed',
        more: 'Watch both load',
      },
      {
        pic: () => copy('.knot').replace('knot b', 'knot'),
        h: 'Auto-save, rebuilt',
        p: "One lost edit or wrong total could cost us people's trust in the new app. I made the case for a rewrite in strict layers and shipped it on time. Recurring bugs fell from 7+ a week to 1 or 2.",
        to: 'autosave',
        more: 'See before and after',
      },
      {
        pic: () => copy('#week').replace('week flat', 'week'),
        h: '150 million records a day',
        p: 'At John Deere I built PySpark and Hadoop pipelines, then matched the servers to the weekly load. That saved about $20K a week in peak season.',
        to: 'servers',
        more: 'See the week',
      },
      {
        pic: () => pic('cribcheck-crack', 'A crack in a wall', 'whole'),
        h: 'County records in a 24-hour hackathon',
        p: "CribCheck turns a tenant's photos of damage into a report. I built the lookup that adds records on lead pipes, housing violations and blood-lead rates.",
        to: 'cribcheck',
        more: 'Try the pipe check',
      },
      endCard('software engineering'),
    ],
  };
  let step = 0;
  const showStep = (n) => {
    const cards = TOUR[root.dataset.side];
    if (n >= cards.length) return tour.close();
    step = Math.max(0, n);
    const c = cards[step];
    const foot = c.end
      ? `<div class="acts"><a class="btn solid" href="${RESUME[root.dataset.side]}">Open resume</a><a class="btn" href="mailto:pranav.srusti@gmail.com">Email me</a></div>`
      : `<a class="more" href="#${c.to}">${c.more}</a>`;
    card.innerHTML = `<div class="tour-pic${c.photo ? ' photo' : ''}">${c.pic()}</div><div class="tour-words"><h2 tabindex="-1">${c.h}</h2><p>${c.p}</p>${foot}</div>`;
    [...steps.children].forEach((b, i) => {
      b.classList.toggle('done', i <= step);
      b.toggleAttribute('aria-current', i === step);
    });
    prev.disabled = step === 0;
    next.textContent = c.end ? 'Read the whole page' : 'Next';
    card.querySelector('h2').focus({ preventScroll: true });
  };
  all('[data-tour]').forEach(
    (b) =>
      (b.onclick = () => {
        const n = TOUR[root.dataset.side].length;
        steps.innerHTML = Array.from({ length: n }, (_, i) => `<button type="button" aria-label="Card ${i + 1} of ${n}"></button>`).join(
          '',
        );
        [...steps.children].forEach((x, i) => {
          x.onclick = () => showStep(i);
        });
        tour.showModal();
        showStep(0);
      }),
  );
  $('[data-tour-close]').onclick = () => tour.close();
  prev.onclick = () => showStep(step - 1);
  next.onclick = () => showStep(step + 1);
  tour.onclick = (e) => {
    if (e.target === tour || e.target.closest('.more')) tour.close();
  };
  tour.onkeydown = (e) => {
    if (e.key === 'ArrowRight') showStep(step + 1);
    if (e.key === 'ArrowLeft') showStep(step - 1);
  };
  let x0 = 0;
  tour.addEventListener(
    'touchstart',
    (e) => {
      x0 = e.touches[0].clientX;
    },
    { passive: true },
  );
  tour.addEventListener(
    'touchend',
    (e) => {
      const dx = e.changedTouches[0].clientX - x0;
      if (Math.abs(dx) > 60) showStep(step + (dx < 0 ? 1 : -1));
    },
    { passive: true },
  );
  // photos
  const strip = $('#strip'),
    ul = $('#strip ul'),
    firsts = [...ul.children],
    N = firsts.length;
  // a second set, so the row can loop; screen readers and the keyboard skip it
  firsts.forEach((li) => {
    const c = li.cloneNode(true);
    c.setAttribute('aria-hidden', 'true');
    c.querySelector('button').tabIndex = -1;
    c.querySelector('img').alt = '';
    ul.append(c);
  });
  [...ul.children].forEach((li, i) => {
    li.firstElementChild.onclick = () => {
      if (!dragged) open(i % N);
    };
  });
  let pos = 0,
    over = false,
    held = calm,
    dragged = false,
    down = null,
    last = 0;
  const hold = $('#hold');
  const label = () => {
    hold.textContent = held ? 'Play' : 'Pause';
  };
  label();
  hold.onclick = () => {
    held = !held;
    label();
  };
  strip.addEventListener('pointerenter', (e) => {
    if (e.pointerType === 'mouse') over = true;
  });
  strip.addEventListener('pointerleave', () => {
    over = false;
    down = null;
  });
  strip.addEventListener('focusin', () => (over = true));
  strip.addEventListener('focusout', () => (over = false));
  strip.addEventListener('pointerdown', (e) => {
    dragged = false;
    if (e.pointerType === 'mouse') down = [e.clientX, strip.scrollLeft];
    else over = true;
  });
  strip.addEventListener('pointermove', (e) => {
    if (!down) return;
    const dx = e.clientX - down[0];
    if (Math.abs(dx) > 6) dragged = true;
    strip.scrollLeft = down[1] - dx;
  });
  addEventListener('pointerup', () => (down = null));
  strip.addEventListener('touchend', () => setTimeout(() => (over = false), 1800));
  const tick = (t) => {
    const half = ul.scrollWidth / 2 + 10,
      dt = Math.min(50, t - last);
    last = t;
    if (over || held) pos = strip.scrollLeft;
    else {
      pos += dt * 0.045;
    }
    if (pos >= half) pos -= half;
    if (Math.abs(strip.scrollLeft - pos) > 0.3) strip.scrollLeft = pos;
    requestAnimationFrame(tick);
  };
  requestAnimationFrame(tick);
  const dlg = $('#big');
  let at = 0;
  const put = (i) => {
    at = (i + N) % N;
    const li = firsts[at],
      from = li.querySelector('img'),
      im = dlg.querySelector('img'),
      cap = li.querySelector('em');
    im.src = from.src;
    im.alt = from.alt;
    dlg.querySelector('p').textContent = cap ? cap.textContent : '';
  };
  const open = (i) => {
    put(i);
    dlg.showModal();
  };
  dlg.querySelectorAll('[data-d]').forEach((b) => (b.onclick = () => put(at + +b.dataset.d)));
  dlg.querySelector('[data-x]').onclick = () => dlg.close();
  dlg.onclick = (e) => {
    if (e.target === dlg) dlg.close();
  };
  dlg.onkeydown = (e) => {
    if (e.key === 'ArrowRight') put(at + 1);
    if (e.key === 'ArrowLeft') put(at - 1);
  };
})();
