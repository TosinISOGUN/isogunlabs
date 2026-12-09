/* Sloe and Silk: one afternoon told hour by hour. Curtain wipe, stacked sticky cards with tilt, a fogged mirror, a slip that prints */
(() => {
  const root = document.documentElement;
  const RM = root.classList.contains('rm');
  const $ = (s, c = document) => c.querySelector(s);
  const $$ = (s, c = document) => Array.from(c.querySelectorAll(s));
  const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
  const fine = matchMedia('(hover: hover) and (pointer: fine)').matches;
  let lenis = null;

  $('.yr').textContent = new Date().getFullYear();
  if ('scrollRestoration' in history) history.scrollRestoration = 'manual';

  /* ================= what the visitor chose ================= */
  const MOODS = {
    quiet: { name: 'a quiet one', lines: ['We keep the questions short, then let you be.', 'Lights down. No talking unless you start it.', 'One question, one mirror, done.', 'Eyes closed is allowed. We only need the hands.', 'We tell you what we are doing in a sentence.', 'The dryer does all the talking.'] },
    chatty: { name: 'a chatty one', lines: ['Tell us everything. Start with your week.', 'Talk until the mask sets, then you have to stop.', 'Strong opinions about brows are welcome.', 'The best gossip happens at the nail table.', 'Bring photos. Bring the story behind the photos.', 'We shout over the dryer. It is part of the charm.'] },
    fresh: { name: 'a fresh start', lines: ['Show us what you are tired of.', 'A clean slate, starting with your skin.', 'A small change in shape does a surprising amount.', 'Try the colour you always talk yourself out of.', 'If you want it all off, we will check twice and then do it.', 'The first look at the new you, brushed out.'] }
  };
  const DRINKS = {
    mint: { name: 'mint tea', fill: '#a9b77a', hot: true, line: 'Mint, in the big cup. Careful, it is hot.' },
    black: { name: 'black tea', fill: '#9a4f22', hot: true, line: 'Black tea. Milk on the side, because everyone has views.' },
    coffee: { name: 'coffee', fill: '#4a2a1c', hot: true, line: 'Coffee. A bold choice before lying very still.' },
    lemon: { name: 'iced lemon water', fill: '#e9da8c', hot: false, line: 'Lemon over ice. Very sensible.' }
  };
  const SHADES = {
    'Sloe': 'Sloe. The house colour, and a very good Thursday.',
    'Bare silk': 'Bare silk. Your hands, on a good day.',
    'Beach rose': 'Beach rose. Somebody is going to ask about it.',
    'Harbor fog': 'Harbor fog. Quiet, and very Portland.',
    'Kettle red': 'Kettle red. For people with plans.',
    'Late August': 'Late August. Hold on to summer a bit longer.'
  };
  const state = { mood: 'quiet', drink: null, shade: 'Sloe', shadePicked: false, svc: [] };
  const wants = $('.form textarea');
  let typed = false;

  function paint() {
    const M = MOODS[state.mood];
    document.body.dataset.mood = state.mood;
    $$('.moods button').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.mood === state.mood)));
    $$('[data-line]').forEach(el => { el.textContent = M.lines[el.dataset.line]; });
    $('.r-mood').textContent = M.name;
    $('.r-drink').textContent = state.drink ? DRINKS[state.drink].name : 'still deciding';
    $('.r-shade').textContent = state.shade;
    $('.r-svc').innerHTML = state.svc.length ? state.svc.map(s => `<li>${s}</li>`).join('') : '<li>Nothing added yet</li>';
    const n = state.svc.length;
    $('.services__count').textContent = n === 0 ? 'Nothing added yet.' : n === 1 ? 'One thing. A short, lovely visit.' : n < 4 ? `${n} things. That is an afternoon.` : `${n} things. Clear your evening too.`;
    if (!typed) {
      const parts = [`I would like ${M.name}.`];
      if (n) parts.push(`Services: ${state.svc.join(', ').toLowerCase()}.`);
      if (state.drink) parts.push(`${DRINKS[state.drink].name.replace(/^./, c => c.toUpperCase())}, please.`);
      if (state.shadePicked) parts.push(`Polish: ${state.shade}.`);
      wants.value = parts.join(' ');
    }
  }
  wants.addEventListener('input', () => { typed = true; });
  $$('.moods button').forEach(b => b.addEventListener('click', () => { state.mood = b.dataset.mood; paint(); }));

  const cup = $('.cup');
  $$('.drinks button').forEach(b => b.addEventListener('click', () => {
    const d = DRINKS[b.dataset.drink];
    state.drink = b.dataset.drink;
    $$('.drinks button').forEach(x => x.setAttribute('aria-pressed', String(x === b)));
    $('.cup__liq').style.fill = d.fill;
    cup.classList.add('is-full'); cup.classList.toggle('is-hot', d.hot);
    $('.drink__line').textContent = d.line;
    paint();
  }));

  $$('.bottles button').forEach(b => b.addEventListener('click', () => {
    state.shade = b.dataset.shade; state.shadePicked = true;
    $$('.bottles button').forEach(x => x.setAttribute('aria-pressed', String(x === b)));
    root.style.setProperty('--shade', b.style.getPropertyValue('--c'));
    $('.shade__line').textContent = SHADES[state.shade];
    paint();
  }));

  $$('.lists button').forEach(b => b.addEventListener('click', () => {
    const s = b.dataset.svc, on = !state.svc.includes(s);
    b.setAttribute('aria-pressed', String(on));
    state.svc = on ? state.svc.concat(s) : state.svc.filter(x => x !== s);
    paint();
  }));

  /* ---------- the gift card ---------- */
  $('.gift__in input').addEventListener('input', e => { $('.gcard__name').textContent = e.target.value.trim() || 'somebody tired'; });
  const gcard = $('.gcard'), gin = $('.gcard__in');
  const tilt = (el, host, amt) => {
    host.addEventListener('pointermove', e => {
      const r = host.getBoundingClientRect();
      el.style.setProperty('--ry', ((e.clientX - r.left) / r.width - 0.5) * amt + 'deg');
      el.style.setProperty('--rx', (0.5 - (e.clientY - r.top) / r.height) * amt + 'deg');
    });
    host.addEventListener('pointerleave', () => { el.style.setProperty('--rx', '0deg'); el.style.setProperty('--ry', '0deg'); });
  };
  if (!RM) tilt(gin, gcard, 16);

  /* ---------- the fogged mirror ---------- */
  const glass = $('.glass'), canvas = $('canvas', glass), ctx = canvas.getContext('2d'), mimg = $('img', glass), msg = $('.mirror__msg');
  let last = null, wiped = 0, fogged = false, auto = 0;
  const COLS = 12, ROWS = 16, seen = new Set();

  function fog() {
    const w = glass.clientWidth, h = glass.clientHeight, d = Math.min(devicePixelRatio || 1, 2);
    if (!w || !mimg.complete || !mimg.naturalWidth) return;
    canvas.width = w * d; canvas.height = h * d;
    ctx.setTransform(d, 0, 0, d, 0, 0);
    ctx.globalCompositeOperation = 'source-over';
    const k = Math.max(w / mimg.naturalWidth, h / mimg.naturalHeight), iw = mimg.naturalWidth * k, ih = mimg.naturalHeight * k;
    ctx.filter = 'blur(16px)';
    ctx.drawImage(mimg, (w - iw) / 2 - 20, (h - ih) / 2 - 20, iw + 40, ih + 40);
    ctx.filter = 'none';
    ctx.fillStyle = 'rgba(232,230,232,.74)'; ctx.fillRect(0, 0, w, h);
    let seed = 7; const rnd = () => (seed = (seed * 48271) % 2147483647) / 2147483647;
    for (let i = 0; i < 260; i++) {
      const x = rnd() * w, y = rnd() * h, r = 0.8 + rnd() * rnd() * 5;
      ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.fillStyle = 'rgba(120,110,125,.22)'; ctx.fill();
      ctx.beginPath(); ctx.arc(x - r * 0.3, y - r * 0.3, r * 0.45, 0, 7); ctx.fillStyle = 'rgba(255,255,255,.85)'; ctx.fill();
    }
    wiped = 0; seen.clear(); fogged = true; glass.classList.remove('is-clear'); msg.textContent = '';
  }
  function wipe(x, y) {
    const w = glass.clientWidth, h = glass.clientHeight, r = w * 0.11;
    ctx.globalCompositeOperation = 'destination-out';
    ctx.lineCap = 'round'; ctx.lineWidth = r * 2; ctx.strokeStyle = '#000';
    ctx.beginPath(); ctx.moveTo(last ? last.x : x, last ? last.y : y); ctx.lineTo(x + 0.1, y); ctx.stroke();
    last = { x, y };
    for (let c = 0; c < COLS; c++) for (let q = 0; q < ROWS; q++) if (Math.hypot((c + 0.5) * w / COLS - x, (q + 0.5) * h / ROWS - y) < r) seen.add(c * 100 + q);
    wiped = seen.size / (COLS * ROWS);
    if (wiped > 0.5) { glass.classList.add('is-clear'); msg.textContent = 'There you are.'; }
    else if (wiped > 0.15) msg.textContent = 'Keep going.';
  }
  const at = e => { const r = canvas.getBoundingClientRect(); return [(e.clientX - r.left) * glass.clientWidth / r.width, (e.clientY - r.top) * glass.clientHeight / r.height]; };
  canvas.addEventListener('pointerdown', e => { last = null; wipe(...at(e)); });
  canvas.addEventListener('pointermove', e => { if (e.pointerType === 'mouse' || e.pressure > 0 || e.buttons) wipe(...at(e)); });
  ['pointerup', 'pointerleave', 'pointercancel'].forEach(t => canvas.addEventListener(t, () => { last = null; }));
  $('.wipe').addEventListener('click', () => {
    if (!fogged) fog();
    cancelAnimationFrame(auto); last = null;
    const t0 = performance.now(), w = glass.clientWidth, h = glass.clientHeight;
    const step = now => {
      const p = clamp((now - t0) / 1800);
      wipe(w * (0.5 + 0.44 * Math.sin(p * Math.PI * 9)), h * (0.1 + 0.82 * p));
      if (p < 1) auto = requestAnimationFrame(step); else { glass.classList.add('is-clear'); msg.textContent = 'There you are.'; }
    };
    auto = requestAnimationFrame(step);
  });
  $('.refog').addEventListener('click', () => { cancelAnimationFrame(auto); fog(); });
  new IntersectionObserver((es, o) => es.forEach(e => {
    if (!e.isIntersecting) return;
    o.disconnect();
    mimg.loading = 'eager';
    mimg.complete && mimg.naturalWidth ? fog() : mimg.addEventListener('load', fog, { once: true });
  }), { rootMargin: '600px' }).observe(glass);

  /* ---------- the quiet room zoom ---------- */
  const roomImg = $('.room__view img');
  const roomIO = new IntersectionObserver(es => es.forEach(e => {
    if (!e.isIntersecting || RM) return;
    roomImg.style.transformOrigin = `${e.target.dataset.x}% ${e.target.dataset.y}%`;
    roomImg.style.transform = 'scale(1.9)';
  }), { rootMargin: '-55% 0px -30% 0px' });
  $$('.room__notes article').forEach(a => roomIO.observe(a));

  /* ---------- menu, form ---------- */
  const menuBtn = $('.nav__menu'), menu = $('#menu');
  const setMenu = open => { menu.hidden = !open; menuBtn.setAttribute('aria-expanded', String(open)); menuBtn.textContent = open ? 'Close' : 'Menu'; document.body.style.overflow = open ? 'hidden' : ''; if (lenis) open ? lenis.stop() : lenis.start(); };
  menuBtn.addEventListener('click', () => setMenu(menu.hidden));
  $$('#menu a').forEach(a => a.addEventListener('click', () => setMenu(false)));
  addEventListener('keydown', e => { if (e.key === 'Escape' && !menu.hidden) setMenu(false); });
  const form = $('.form');
  form.addEventListener('submit', e => { e.preventDefault(); if (!form.checkValidity()) { form.reportValidity(); return; } $('.form__ok').hidden = false; form.querySelector('button').disabled = true; });

  /* ---------- the afternoon clock, phone bar ---------- */
  const clockT = $('.clock__t'), hHand = $('.clock__h'), mHand = $('.clock__m'), bar = $('.bar'), booking = $('#book');
  /* each stop on the page has a time printed on it; the clock runs between them */
  const stops = $$('[data-time]'), stack = $('.stack'), allCards = $$('.card');
  const topOf = el => {
    const i = allCards.indexOf(el);
    if (i < 0) return el.getBoundingClientRect().top + scrollY;
    const step = el.offsetHeight + (parseFloat(getComputedStyle(allCards[0]).marginBottom) || 0);
    return stack.getBoundingClientRect().top + scrollY + i * step;
  };
  const timeAt = p => {
    let y0 = 0, t0 = 0;
    for (const el of stops) {
      const y1 = topOf(el), t1 = Number(el.dataset.time);
      if (p < y1) return t0 + (t1 - t0) * clamp((p - y0) / Math.max(1, y1 - y0));
      y0 = y1; t0 = t1;
    }
    return t0;
  };
  const onScroll = y => {
    const mins = Math.round(timeAt(y + innerHeight * 0.45) / 5) * 5;
    const h = 2 + Math.floor(mins / 60), m = mins % 60;
    clockT.textContent = h + ':' + String(m).padStart(2, '0');
    hHand.style.transform = `rotate(${h * 30 + m / 2}deg)`;
    mHand.style.transform = `rotate(${m * 6}deg)`;
    bar.classList.toggle('is-on', y > innerHeight * 0.9 && booking.getBoundingClientRect().top > innerHeight * 0.5);
  };

  /* the sentence, word by word */
  const say = $('.say__text');
  say.innerHTML = say.textContent.split(' ').map(w => `<span>${w}</span>`).join(' ');

  paint(); onScroll(0);

  const fontsReady = Promise.race([Promise.all([document.fonts.load('400 80px Bodoni'), document.fonts.load('italic 400 80px Bodoni'), document.fonts.load('400 19px Garamond')]), new Promise(r => setTimeout(r, 2500))]);
  const heroImg = $('.hero__img img');
  const imgReady = Promise.race([heroImg.decode ? heroImg.decode().catch(() => {}) : Promise.resolve(), new Promise(r => setTimeout(r, 2500))]);

  if (RM) {
    Promise.all([fontsReady, imgReady]).then(() => root.classList.add('is-in'));
    addEventListener('scroll', () => onScroll(scrollY), { passive: true });
    window.__ready = Promise.all([fontsReady, imgReady]);
    return;
  }

  gsap.registerPlugin(ScrollTrigger);
  ScrollTrigger.config({ autoRefreshEvents: 'visibilitychange,DOMContentLoaded,resize' });
  lenis = new Lenis({ lerp: 0.1, smoothWheel: true });
  window.__lenis = lenis;
  lenis.on('scroll', ScrollTrigger.update);
  gsap.ticker.add(t => lenis.raf(t * 1000));
  gsap.ticker.lagSmoothing(0);
  lenis.stop();
  scrollTo(0, 0);

  const words = $$('span', say);
  gsap.set(words, { opacity: 0.14 });
  ScrollTrigger.create({ trigger: say, start: 'top 82%', end: 'bottom 45%', onUpdate: s => { const n = Math.round(s.progress * words.length); words.forEach((w, i) => { w.style.opacity = i < n ? 1 : 0.14; }); } });

  const up = (targets, trigger, extra) => gsap.from(targets, Object.assign({ y: 50, opacity: 0, duration: 1.1, stagger: 0.09, ease: 'expo.out', scrollTrigger: { trigger, start: 'top 80%' } }, extra));
  $$('.head').forEach(h => up(h.children, h));
  up('.drinks button', '.drinks', { y: 24 });

  /* cards settle back and lean as the next one lands on them */
  const cards = $$('.card');
  cards.forEach((c, i) => {
    const next = cards[i + 1];
    if (next) gsap.to($('.card__s', c), { scale: 0.92, rotate: i % 2 ? 1.6 : -1.6, ease: 'none', scrollTrigger: { trigger: next, start: 'top 85%', end: () => 'top ' + (90 + (i + 1) * 12), scrub: true, invalidateOnRefresh: true } });
    gsap.fromTo($('img', c), { scale: 1.25 }, { scale: 1, ease: 'none', scrollTrigger: { trigger: c, start: 'top bottom', end: 'top 20%', scrub: true } });
    if (fine) {
      const t = $('.card__t', c);
      c.addEventListener('pointermove', e => { const r = t.getBoundingClientRect(); gsap.to(t, { rotationY: ((e.clientX - r.left) / r.width - 0.5) * 7, rotationX: (0.5 - (e.clientY - r.top) / r.height) * 7, duration: 0.5, ease: 'power2.out' }); });
      c.addEventListener('pointerleave', () => gsap.to(t, { rotationX: 0, rotationY: 0, duration: 0.8, ease: 'power3.out' }));
    }
  });

  gsap.from('.glass', { y: 90, opacity: 0, duration: 1.3, ease: 'expo.out', scrollTrigger: { trigger: '.mirror', start: 'top 65%' } });
  gsap.from('.nail', { scaleY: 0, transformOrigin: '50% 100%', duration: 0.9, stagger: 0.12, ease: 'expo.out', scrollTrigger: { trigger: '.hand', start: 'top 75%' } });
  up('.bottles button', '.bottles', { y: 30, stagger: 0.07 });
  $$('.lists > div').forEach(d => up($$('h3, li', d), d, { y: 30, stagger: 0.06 }));

  gsap.fromTo('.drift__col--a', { y: 0 }, { y: () => -($('.drift__col--a').scrollHeight - $('.drift').offsetHeight), ease: 'none', scrollTrigger: { trigger: '.drift', start: 'top bottom', end: 'bottom top', scrub: true, invalidateOnRefresh: true } });
  gsap.fromTo('.drift__col--b', { y: 0 }, { y: () => $('.drift__col--b').scrollHeight - $('.drift').offsetHeight, ease: 'none', scrollTrigger: { trigger: '.drift', start: 'top bottom', end: 'bottom top', scrub: true, invalidateOnRefresh: true } });
  gsap.from('.drift__word', { opacity: 0, scale: 0.85, duration: 1.2, ease: 'expo.out', scrollTrigger: { trigger: '.drift', start: 'top 45%' } });

  up('details', '.rules');
  up('.quotes figure', '.quotes');
  gsap.from('.gcard__in', { rotationY: -100, opacity: 0, duration: 1.5, ease: 'expo.out', clearProps: 'transform', scrollTrigger: { trigger: '.gift', start: 'top 65%' } });
  up('.form', '.booking');
  gsap.fromTo('.receipt', { yPercent: -100 }, { yPercent: 0, ease: 'none', scrollTrigger: { trigger: '.paper', start: 'top 92%', end: 'bottom bottom', scrub: true } });

  $$('a[href^="#"]').forEach(a => a.addEventListener('click', e => {
    const id = a.getAttribute('href'); if (id.length < 2) return;
    const t = $(id); if (!t) return;
    e.preventDefault(); lenis.start(); lenis.scrollTo(id === '#top' ? 0 : t, { duration: 1.6 });
  }));
  lenis.on('scroll', ({ scroll }) => onScroll(scroll));

  window.__ready = new Promise(resolve => {
    Promise.all([fontsReady, imgReady]).then(() => {
      root.classList.add('is-in');
      ScrollTrigger.refresh();
      gsap.timeline({ onComplete: () => { lenis.start(); resolve(); } })
        .to('.curtain--l', { xPercent: -101, scaleX: 0.55, duration: 1.7, ease: 'expo.inOut' }, 0.15)
        .to('.curtain--r', { xPercent: 101, scaleX: 0.55, duration: 1.7, ease: 'expo.inOut' }, 0.15)
        .from('.hero__img img', { scale: 1.25, duration: 2.2, ease: 'expo.out' }, 0.5)
        .from('.hero__copy > .kicker, .hero h1, .hero__sub', { y: 40, opacity: 0, duration: 1.1, stagger: 0.12, ease: 'expo.out' }, 0.95)
        .from('.moods button, .hero__copy > .btn', { y: 24, opacity: 0, duration: 0.8, stagger: 0.07, ease: 'expo.out' }, 1.4)
        .set('.curtain', { display: 'none' });
    });
  });
})();
