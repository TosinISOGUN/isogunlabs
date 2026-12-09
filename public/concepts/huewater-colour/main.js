/* Huewater: the colour you keep thinking about. Tile assemble, a colour bloom poured into the hair, hold-to-reveal, paint chips in the footer */
(() => {
  const root = document.documentElement;
  const RM = root.classList.contains('rm');
  const $ = (s, c = document) => c.querySelector(s);
  const $$ = (s, c = document) => Array.from(c.querySelectorAll(s));
  const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
  let lenis = null;

  $('.yr').textContent = new Date().getFullYear();
  if ('scrollRestoration' in history) history.scrollRestoration = 'manual';

  /* ---------- hero tiles go up first, so nothing flashes ---------- */
  const tiles = $('.hero__tiles');
  if (!RM) {
    const cols = innerWidth < 900 ? 5 : 10, rows = innerWidth < 900 ? 9 : 6;
    tiles.style.gridTemplate = `repeat(${rows}, 1fr) / repeat(${cols}, 1fr)`;
    const pops = ['#d9531e', '#e6317f', '#00897b', '#2456e6', '#d99a1b', '#6d2ea8'];
    tiles.innerHTML = Array.from({ length: cols * rows }, (_, i) => `<i style="background-color:${(i * 7) % 11 < 3 ? pops[(i * 5) % 6] : '#fff'};margin:-.5px"></i>`).join('');
  }

  /* ================= what the visitor picked ================= */
  const COLOURS = {
    copper: { name: 'Copper kettle', hex: '#d9531e', photo: 'copper', line: 'Copper kettle. Warm, loud in sunlight, honest indoors.' },
    rose: { name: 'Hot rose', hex: '#e6317f', photo: 'pink', line: 'Hot rose. Nobody will need you to point yourself out.' },
    teal: { name: 'Deep tide', hex: '#00897b', photo: 'teal', line: 'Deep tide. Needs a light base underneath. Worth the wait.' },
    blue: { name: 'Cobalt', hex: '#2456e6', photo: 'blue', line: 'Cobalt. Gorgeous, and it lets go slowly. Be sure.' },
    honey: { name: 'Honey', hex: '#d99a1b', photo: 'honey', line: 'Honey. The one your mum will like too.' },
    plum: { name: 'Night plum', hex: '#6d2ea8', photo: 'pink', turn: 'hue-rotate(-62deg) saturate(.85) brightness(.8)', line: 'Night plum. Looks nearly black until the sun finds it.' }
  };
  const state = { c: null, shot: false, answers: {}, patch: false };
  const note = $('.form textarea');
  let typed = false;

  const WORDS = {
    history: { virgin: 'Untouched hair, so we have a clean canvas.', box: 'Box dye can lift unevenly, so we test a strand first.', salon: 'Bring the name of your last colour if you have it.' },
    upkeep: { often: 'Six weekly visits mean we can go right up to the root.', some: 'We would blend the root so it grows out softly.', rare: 'We would keep it off the root entirely, so growing out is no drama.' },
    nerve: { peek: 'Start with a panel underneath.', half: 'Colour from mid length down.', all: 'Root to tip, in stages if your hair asks for it.' }
  };
  function paintForm() {
    if (typed) return;
    const bits = [];
    if (state.c) bits.push(`I keep thinking about ${COLOURS[state.c].name.toLowerCase()}.`);
    const q = k => { const b = $(`fieldset[data-q="${k}"] [aria-pressed="true"]`); return b ? b.textContent.toLowerCase() : null; };
    if (q('history')) bits.push(`On my hair now: ${q('history')}.`);
    if (q('upkeep')) bits.push(`I can come back: ${q('upkeep')}.`);
    if (q('nerve')) bits.push(`How far: ${q('nerve')}.`);
    if (state.patch) bits.push('Please book my patch test.');
    note.value = bits.join(' ');
  }
  note.addEventListener('input', () => { typed = true; });

  /* ================= the bloom ================= */
  const W = 1200, H = 800;
  const canvas = $('.bloom__canvas'), ctx = canvas.getContext('2d');
  const make = () => { const c = document.createElement('canvas'); c.width = W; c.height = H; return c; };
  const base = make(), held = make(), work = make(), tmp = make(), mask = make();
  const tints = {};
  /* hair outline, traced in the 1800 x 1200 photo */
  const HAIR = [
    [800,290],[835,210],[910,180],[1020,160],[1120,155],[1220,175],[1300,205],[1355,290],[1400,390],[1430,480],[1465,570],[1485,680],[1495,800],[1510,900],[1515,1000],[1500,1100],[1480,1170],[1320,1175],[1240,1090],[1200,1000],[1140,900],[1100,820],[1080,740],[1070,660],[1040,620],[1010,580],[990,540],[960,520],[920,480],[870,440],[845,400],[828,350],[825,300],[810,330],[780,390],[750,410],[760,350]
  ];
  const WISPS = [[[1000,710],[1060,645],[1100,820],[1020,800],[980,900],[820,900],[830,840],[930,800]], [[730,430],[765,410],[770,480],[740,530]]];
  const SPOT = [0.62, 0.3];
  const photo = new Image();
  let ready = false, anim = 0, view = { s: 1, x: 0, y: 0 };

  const poly = (g, pts) => { g.beginPath(); pts.forEach(([x, y], i) => g[i ? 'lineTo' : 'moveTo'](x * W / 1800, y * H / 1200)); g.closePath(); };
  function buildMask() {
    const g = mask.getContext('2d');
    const soft = (pts, blur, alpha) => { g.save(); g.shadowColor = `rgba(0,0,0,${alpha})`; g.shadowBlur = blur; g.shadowOffsetX = 3000; g.translate(-3000, 0); g.fillStyle = '#000'; poly(g, pts); g.fill(); g.restore(); };
    soft(HAIR, 16, 1);
    WISPS.forEach(p => soft(p, 26, 0.6));
  }
  function tint(key) {
    if (tints[key]) return tints[key];
    const c = make(), g = c.getContext('2d'), hex = COLOURS[key].hex;
    g.drawImage(base, 0, 0);
    g.globalCompositeOperation = 'color'; g.fillStyle = hex; g.fillRect(0, 0, W, H);
    g.globalCompositeOperation = 'multiply'; g.globalAlpha = key === 'honey' ? 0.4 : 0.62; g.fillRect(0, 0, W, H);
    g.globalAlpha = 1; g.globalCompositeOperation = 'destination-in'; g.drawImage(mask, 0, 0);
    return (tints[key] = c);
  }
  function show() {
    const cw = canvas.width, ch = canvas.height;
    ctx.drawImage(work, view.x, view.y, cw / view.s, ch / view.s, 0, 0, cw, ch);
  }
  function size() {
    const r = canvas.getBoundingClientRect(), d = Math.min(devicePixelRatio || 1, 2);
    if (!r.width || !r.height) return;
    canvas.width = Math.round(r.width * d); canvas.height = Math.round(r.height * d);
    const s = Math.max(canvas.width / W, canvas.height / H), vw = canvas.width / s, vh = canvas.height / s;
    view = { s, x: clamp(W * 0.6 - vw / 2, 0, W - vw), y: (H - vh) / 2 };
    if (ready) show();
  }
  function blob(g, cx, cy, R, seed) {
    g.beginPath();
    for (let i = 0; i <= 90; i++) {
      const a = i / 90 * Math.PI * 2;
      const k = 1 + 0.2 * Math.sin(a * 3 + seed) + 0.12 * Math.sin(a * 7 + seed * 2.3) + 0.06 * Math.sin(a * 17 + seed * 5);
      const drip = Math.pow(Math.max(0, Math.sin(a)), 6) * 0.35;
      g[i ? 'lineTo' : 'moveTo'](cx + Math.cos(a) * R * k, cy + Math.sin(a) * R * (k + drip));
    }
    g.closePath();
  }
  function pour(key, x, y) {
    if (!ready) return;
    const layer = tint(key), seed = Math.random() * 6, t0 = performance.now(), dur = RM ? 1 : 1600;
    cancelAnimationFrame(anim);
    held.getContext('2d').drawImage(work, 0, 0);
    const step = now => {
      const p = clamp((now - t0) / dur), e = 1 - Math.pow(1 - p, 3);
      const g = tmp.getContext('2d');
      g.globalCompositeOperation = 'source-over'; g.clearRect(0, 0, W, H); g.drawImage(layer, 0, 0);
      g.globalCompositeOperation = 'destination-in'; blob(g, x, y, 4 + e * 1150, seed); g.fill();
      const w = work.getContext('2d');
      w.drawImage(held, 0, 0); w.drawImage(tmp, 0, 0);
      show();
      if (p < 1) anim = requestAnimationFrame(step);
    };
    anim = requestAnimationFrame(step);
  }

  function choose(key, at) {
    const C = COLOURS[key];
    state.c = key;
    root.style.setProperty('--hue', C.hex);
    document.body.classList.add('has-shade');
    $('[data-shade-name]').textContent = C.name;
    $('[data-shade-low]').textContent = C.name.toLowerCase();
    $$('.swatches button').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.c === key)));
    $('.bloom__line').textContent = C.line;
    const img = $('.reveal__fig img');
    img.src = `img/${C.photo}-900.webp`; img.style.filter = C.turn || '';
    paintForm();
    pour(key, at ? at.x : SPOT[0] * W, at ? at.y : SPOT[1] * H);
  }
  $$('.swatches button').forEach(b => b.addEventListener('click', () => choose(b.dataset.c)));
  const order = Object.keys(COLOURS);
  canvas.addEventListener('click', e => {
    const r = canvas.getBoundingClientRect();
    const at = { x: view.x + (e.clientX - r.left) / r.width * canvas.width / view.s, y: view.y + (e.clientY - r.top) / r.height * canvas.height / view.s };
    choose(order[(order.indexOf(state.c) + 1) % order.length], at);
  });

  const bloomReady = new Promise(resolve => {
    photo.onload = () => {
      const g = base.getContext('2d');
      g.drawImage(photo, 0, 0, W, H);
      g.globalCompositeOperation = 'saturation'; g.globalAlpha = 0.9; g.fillStyle = '#808080'; g.fillRect(0, 0, W, H);
      g.globalAlpha = 1; g.globalCompositeOperation = 'source-over';
      work.getContext('2d').drawImage(base, 0, 0);
      buildMask(); ready = true; size(); resolve();
      if (state.c) pour(state.c, SPOT[0] * W, SPOT[1] * H);
    };
    photo.src = 'img/portrait-1800.webp';
  });
  addEventListener('resize', size);
  /* the first colour pours itself when the portrait comes into view */
  new IntersectionObserver((es, o) => es.forEach(e => {
    if (!e.isIntersecting) return;
    o.disconnect();
    bloomReady.then(() => { size(); if (!state.c) setTimeout(() => { if (!state.c) choose('copper'); }, 700); });
  }), { threshold: 0.7 }).observe($('.bloom__frame'));

  /* ---------- the screenshot pile: drag, or tap to pick ---------- */
  let z = 2;
  $$('.pola').forEach(el => {
    let sx = 0, sy = 0, ox = 0, oy = 0, dx = 0, dy = 0, down = false, moved = false;
    el.addEventListener('pointerdown', e => { down = true; moved = false; sx = e.clientX; sy = e.clientY; ox = dx; oy = dy; el.style.zIndex = ++z; el.setPointerCapture(e.pointerId); });
    el.addEventListener('pointermove', e => {
      if (!down) return;
      const mx = e.clientX - sx, my = e.clientY - sy;
      if (!moved && Math.hypot(mx, my) < 6) return;
      moved = true; el.classList.add('is-drag');
      dx = ox + mx; dy = oy + my; el.style.translate = `${dx}px ${dy}px`;
    });
    const end = () => { down = false; el.classList.remove('is-drag'); };
    el.addEventListener('pointerup', end); el.addEventListener('pointercancel', end);
    el.addEventListener('click', () => {
      if (moved) return;
      el.style.zIndex = ++z;
      $$('.pola').forEach(x => x.classList.toggle('is-picked', x === el));
      choose(el.dataset.c);
      $('.pile__line').textContent = `That one, then. ${COLOURS[el.dataset.c].name} is in your note.`;
    });
  });

  /* ---------- three questions ---------- */
  $$('fieldset').forEach(f => $$('button', f).forEach(b => {
    b.setAttribute('aria-pressed', 'false');
    b.addEventListener('click', () => {
      $$('button', f).forEach(x => x.setAttribute('aria-pressed', String(x === b)));
      state.answers[f.dataset.q] = b.dataset.v;
      const a = state.answers, said = ['nerve', 'upkeep', 'history'].filter(k => a[k]).map(k => WORDS[k][a[k]]);
      const left = 3 - said.length;
      $('.plan__text').textContent = said.join(' ') + (left ? ` (${left} to go.)` : '');
      paintForm();
    });
  }));

  /* ---------- patch test ---------- */
  const go = $('.patch__go'), dialFg = $('.dial__fg'), dialN = $('.dial__n'), patchMsg = $('.patch__msg');
  go.addEventListener('click', () => {
    go.disabled = true; $('.dial').classList.add('is-dabbed');
    patchMsg.textContent = 'Dabbed. Now we wait.';
    const t0 = performance.now(), dur = RM ? 1 : 3200;
    const step = now => {
      const p = clamp((now - t0) / dur);
      dialFg.style.strokeDashoffset = 1 - p;
      dialN.textContent = Math.round(48 * (1 - p));
      if (p < 1) requestAnimationFrame(step);
      else { patchMsg.textContent = 'Monday. All calm behind the ear, so Saturday is on.'; go.textContent = 'Done'; state.patch = true; paintForm(); }
    };
    requestAnimationFrame(step);
  });

  /* ---------- press and hold ---------- */
  const HOLDS = {
    wait: { time: 2600, set: p => { $('[data-hold="wait"] + .hold__msg').textContent = p === 0 ? 'Magazine, anyone?' : p < 0.4 ? 'Ten minutes. Tea arrives.' : p < 0.75 ? 'Twenty five. A strand check.' : p < 1 ? 'Nearly. Do not touch it.' : 'Time. To the basin.'; } },
    reveal: { time: 2400, set: p => { $('.reveal__fig').style.setProperty('--open', p); $('.reveal__msg').textContent = p === 0 ? 'Keep your thumb down until it is all there.' : p < 0.6 ? 'Turning the chair...' : p < 1 ? 'Nearly there...' : 'Open your eyes.'; } }
  };
  $$('.hold').forEach(btn => {
    const H_ = HOLDS[btn.dataset.hold], fill = $('.hold__fill', btn);
    let p = 0, holding = false, raf = 0, prev = 0;
    const tick = now => {
      const dt = Math.min(60, now - prev); prev = now;
      p = clamp(p + (holding ? dt / H_.time : -dt / 700));
      fill.style.transform = `scaleX(${p})`; H_.set(p);
      raf = (holding && p < 1) || (!holding && p > 0 && p < 1) ? requestAnimationFrame(tick) : 0;
    };
    const start = () => { if (p >= 1) return; holding = true; if (!raf) { prev = performance.now(); raf = requestAnimationFrame(tick); } };
    const stop = () => { if (!holding) return; holding = false; if (!raf && p < 1) { prev = performance.now(); raf = requestAnimationFrame(tick); } };
    btn.addEventListener('pointerdown', start);
    ['pointerup', 'pointerleave', 'pointercancel', 'blur'].forEach(t => btn.addEventListener(t, stop));
    btn.addEventListener('keydown', e => { if (e.key === ' ' || e.key === 'Enter') { e.preventDefault(); start(); } });
    btn.addEventListener('keyup', stop);
    btn.addEventListener('contextmenu', e => e.preventDefault());
  });

  /* ---------- six weeks ---------- */
  const range = $('.fade__range input'), chips = $$('.fade__chips i');
  const FADE = ['Day of. You will catch yourself in shop windows.', 'Week one. Still bright. A little may come off on the towel.', 'Week two. Settled, and honestly some people like it best here.', 'Week three. Softer at the ends.', 'Week four. A gloss would bring it back.', 'Week five. The root is saying hello.', 'Week six. Time to come in, or let it become something else.'];
  const setWeek = () => {
    const w = Number(range.value);
    $('.fade__range output').textContent = w;
    chips.forEach((c, i) => c.classList.toggle('is-on', i === w));
    $('.fade__line').textContent = FADE[w];
  };
  range.addEventListener('input', setWeek); setWeek();

  /* ---------- menu, form ---------- */
  const menuBtn = $('.nav__menu'), menu = $('#menu');
  const setMenu = open => { menu.hidden = !open; menuBtn.setAttribute('aria-expanded', String(open)); menuBtn.textContent = open ? 'Close' : 'Menu'; document.body.style.overflow = open ? 'hidden' : ''; if (lenis) open ? lenis.stop() : lenis.start(); };
  menuBtn.addEventListener('click', () => setMenu(menu.hidden));
  $$('#menu a').forEach(a => a.addEventListener('click', () => setMenu(false)));
  addEventListener('keydown', e => { if (e.key === 'Escape' && !menu.hidden) setMenu(false); });
  const form = $('.form');
  form.addEventListener('submit', e => { e.preventDefault(); if (!form.checkValidity()) { form.reportValidity(); return; } $('.form__ok').hidden = false; form.querySelector('button').disabled = true; });

  const bar = $('.bar'), booking = $('#book');
  const onScroll = y => bar.classList.toggle('is-on', y > innerHeight * 0.9 && booking.getBoundingClientRect().top > innerHeight * 0.5);

  const fontsReady = Promise.race([Promise.all([document.fonts.load('400 80px Shrikhand'), document.fonts.load('400 17px Chivo'), document.fonts.load('700 17px Chivo')]), new Promise(r => setTimeout(r, 2500))]);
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

  const up = (targets, trigger, extra) => gsap.from(targets, Object.assign({ y: 50, opacity: 0, duration: 1.1, stagger: 0.09, ease: 'expo.out', scrollTrigger: { trigger, start: 'top 80%' } }, extra));
  $$('.head').forEach(h => up(h.children, h));
  gsap.fromTo('.hero__img img', { yPercent: 0 }, { yPercent: 14, ease: 'none', scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: true } });
  up('.swatches button', '.swatches', { y: 20, stagger: 0.05 });
  $$('.pola').forEach((el, i) => gsap.from(el, { y: -260, rotation: i % 2 ? 25 : -25, opacity: 0, duration: 1.1, delay: i * 0.14, ease: 'back.out(1.1)', scrollTrigger: { trigger: '.pile', start: 'top 70%' } }));
  $$('fieldset').forEach(f => up($$('button', f), f, { y: 20, stagger: 0.07 }));
  up('.plan', '.plan', { y: 40 });
  gsap.from('.dial', { scale: 0.7, rotation: -40, opacity: 0, duration: 1.2, ease: 'expo.out', scrollTrigger: { trigger: '.patch', start: 'top 65%' } });
  $$('.steps li').forEach(li => {
    gsap.from($('figure', li), { clipPath: 'inset(100% 0% 0% 0% round 22px)', duration: 1.3, ease: 'expo.inOut', scrollTrigger: { trigger: li, start: 'top 75%' } });
    gsap.fromTo($('img', li), { scale: 1.3 }, { scale: 1, ease: 'none', scrollTrigger: { trigger: li, start: 'top bottom', end: 'bottom 40%', scrub: true } });
    up($('div', li).children, li);
  });
  gsap.from('.reveal__fig', { y: 90, opacity: 0, duration: 1.2, ease: 'expo.out', scrollTrigger: { trigger: '.reveal', start: 'top 65%' } });
  gsap.from('.fade__chips i', { scaleY: 0, duration: 0.9, stagger: 0.08, ease: 'back.out(1.6)', clearProps: 'transform', scrollTrigger: { trigger: '.fade__chips', start: 'top 80%' } });
  up('.care li', '.care');
  up('details', '.faq');
  up('.quotes figure', '.quotes');
  up('.form', '.booking');
  gsap.fromTo('.fan', { '--open': 0 }, { '--open': 1, ease: 'none', scrollTrigger: { trigger: '.fan', start: 'top 92%', end: 'bottom 96%', scrub: true } });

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
      gsap.timeline({ onComplete: () => { tiles.remove(); lenis.start(); resolve(); } })
        .to($$('i', tiles), { scale: 0, rotation: 90, borderRadius: '50%', duration: 0.7, ease: 'power3.in', stagger: { amount: 1.1, from: 'random' } }, 0.1)
        .from('.hero__img img', { scale: 1.2, duration: 2.4, ease: 'expo.out' }, 0.2)
        .from('.hero__glass', { y: 80, opacity: 0, duration: 1.2, ease: 'expo.out' }, 1.1);
    });
  });
})();
