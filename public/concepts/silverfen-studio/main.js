(() => {
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const el = (tag, cls, html) => { const e = document.createElement(tag); if (cls) e.className = cls; if (html != null) e.innerHTML = html; return e; };
  const root = document.documentElement;
  const rm = root.classList.contains('rm');
  const gs = window.gsap;
  if (gs && window.ScrollTrigger) gs.registerPlugin(window.ScrollTrigger);
  let lenis = null;
  if (!rm && window.Lenis && matchMedia('(pointer: fine)').matches) {
    lenis = new window.Lenis({ lerp: .11, anchors: true });
    window.__lenis = lenis;
    lenis.on('scroll', () => window.ScrollTrigger.update());
    gs.ticker.add(t => lenis.raf(t * 1000)); gs.ticker.lagSmoothing(0);
  }

  /* ---------- the roll ---------- */
  const SCENES = [
    { k: 'window', name: 'Window, 4pm', pos: '50% 62%', f: 64, alt: 'A woman beside a tall window in late light' },
    { k: 'petals', name: 'Petals, outside the church', pos: '50% 38%', f: 38, alt: 'A couple laughing under thrown petals' },
    { k: 'dusk', name: 'Portobello, last light', pos: '50% 55%', f: 82, alt: 'A family silhouetted on wet sand at sunset' },
    { k: 'umbrella', name: 'Rain, Leith Walk', pos: '50% 45%', f: 30, alt: 'Someone under a clear umbrella at night' },
    { k: 'kite', name: 'Low tide, long shadows', pos: '50% 40%', f: 71, alt: 'A family walking towards the sun with a kite' },
    { k: 'confetti', name: 'Confetti, one chance', pos: '50% 35%', f: 22, alt: 'Newlyweds laughing through confetti' },
    { k: 'profile', name: 'One window, one face', pos: '55% 32%', f: 55, alt: 'A woman in profile, lit from one side' },
    { k: 'yellow', name: 'Yellow dress', pos: '62% 40%', f: 90, alt: 'A woman in a yellow dress by white curtains' }
  ];
  const shots = [];
  let at = 0;
  const scene = $('#scene'), focus = $('#focus'), view = $('#view');
  function sharpness() {
    const off = Math.abs(+focus.value - SCENES[at].f);
    const sharp = off <= 6;
    scene.style.filter = sharp ? 'none' : `blur(${Math.min(16, (off - 4) * .34).toFixed(1)}px)`;
    view.classList.toggle('locked', sharp);
    $('#focusState').textContent = sharp ? 'sharp' : off < 20 ? 'nearly' : 'soft';
    return sharp ? 0 : off;
  }
  focus.addEventListener('input', sharpness);
  // dragging across the picture turns the ring too
  let grab = null;
  view.addEventListener('pointerdown', e => { grab = { x: e.clientX, v: +focus.value }; });
  addEventListener('pointermove', e => { if (!grab) return; focus.value = grab.v + (e.clientX - grab.x) / view.clientWidth * 120; sharpness(); });
  addEventListener('pointerup', () => grab = null); addEventListener('pointercancel', () => grab = null);

  function load(i) {
    const s = SCENES[i];
    scene.src = `img/${s.k}.webp`; scene.alt = s.alt; scene.style.objectPosition = s.pos;
    $('#sceneName').textContent = s.name;
    focus.value = s.f > 50 ? s.f - 26 : s.f + 26; sharpness();
  }
  let busy = false;
  function shoot() {
    if (busy) return;
    if (shots.length >= 12) { $('#shotNote').textContent = 'End of the roll. Off to the darkroom.'; return; }
    busy = true;
    const s = SCENES[at], off = sharpness();
    shots.push({ k: s.k, pos: s.pos, name: s.name, blur: off ? Math.min(4, off * .08) : 0 });
    $('#frameN').textContent = String(shots.length).padStart(2, '0');
    $('#shotNote').textContent = off ? `Frame ${shots.length}, a little soft. Soft ones are sometimes the good ones.` : `Frame ${shots.length}, sharp.`;
    refresh();
    const f = $('#flash');
    f.classList.add('on'); setTimeout(() => f.classList.remove('on'), 90);
    if (!rm) {
      const print = el('div', 'flying', `<img src="img/${s.k}.webp" alt="" style="object-position:${s.pos};filter:blur(${shots.at(-1).blur}px)">`);
      const v = view.getBoundingClientRect(), c = $('.counter').getBoundingClientRect();
      Object.assign(print.style, { left: v.left + v.width * .2 + 'px', top: v.top + v.height * .15 + 'px', width: v.width * .6 + 'px', height: v.height * .6 + 'px' });
      document.body.append(print);
      gs.to(print, { x: c.left - (v.left + v.width * .2), y: c.top - (v.top + v.height * .15), scale: .08, rotation: 12, transformOrigin: '0 0', duration: .8, delay: .25, ease: 'power3.in', onComplete: () => print.remove() });
    }
    setTimeout(() => { at = (at + 1) % SCENES.length; load(at); busy = false; }, rm ? 100 : 520);
  }
  $('#shoot').addEventListener('click', shoot);
  window.__shoot = () => { focus.value = SCENES[at].f; sharpness(); shoot(); };

  // frames used later: yours first, topped up with mine
  const DEFAULTS = [0, 1, 2, 6, 4, 5].map(i => ({ k: SCENES[i].k, pos: SCENES[i].pos, name: SCENES[i].name, blur: 0, mine: true }));
  const roll = () => shots.length >= 3 ? shots : shots.concat(DEFAULTS.slice(0, 6 - shots.length));

  /* ---------- aperture ---------- */
  const STOPS = ['f/1.4', 'f/2', 'f/2.8', 'f/4', 'f/5.6', 'f/8', 'f/11', 'f/16'];
  const BLUR = [16, 12, 9, 6, 4, 2, 1, 0];
  const leaves = $('#leaves');
  for (let i = 0; i < 8; i++) leaves.insertAdjacentHTML('beforeend', `<g transform="rotate(${i * 45})"><path class="leaf" d="M0 -56 A56 56 0 0 1 39.6 -39.6 L0 -16 Z"/></g>`);
  function stop(i) {
    $('#fOut').textContent = STOPS[i];
    $('#apStage').style.setProperty('--b', BLUR[i] + 'px');
    const r = 40 - i * 4.8;
    $$('.leaf', leaves).forEach(p => p.setAttribute('d', `M0 -56 A56 56 0 0 1 39.6 -39.6 L${(r * .7).toFixed(1)} ${(-r * .2).toFixed(1)} L${(-r * .25).toFixed(1)} ${(-r).toFixed(1)} Z`));
  }
  $('#fstop').addEventListener('input', e => stop(+e.target.value));
  stop(0);

  /* ---------- shutter speed rain ---------- */
  const SPEEDS = [
    ['1/1000', 3, 'Every drop hangs in the air like a bead.'],
    ['1/250', 12, 'Short strokes. This is what your eye thinks it sees.'],
    ['1/60', 34, 'The rain draws lines, the walker stays put.'],
    ['1/15', 90, 'Long silver threads. Hold your breath.'],
    ['1/4', 220, 'The rain becomes weather. Use a wall to lean on.']
  ];
  const cv = $('#rain'), cx = cv.getContext('2d');
  let len = SPEEDS[1][1], want = len, running = false, drops = [];
  function size() {
    const r = cv.getBoundingClientRect(); const k = Math.min(1.5, devicePixelRatio || 1);
    cv.width = r.width * k; cv.height = r.height * k;
    drops = Array.from({ length: Math.round(cv.width * cv.height / 3800) }, () => ({ x: Math.random() * cv.width * 1.2, y: Math.random() * cv.height, v: .6 + Math.random() * .7 }));
  }
  function paint() {
    len += (want - len) * .12;
    cx.clearRect(0, 0, cv.width, cv.height);
    cx.strokeStyle = `rgba(235,240,232,${Math.max(.2, .75 - len / 380)})`; cx.lineCap = 'round'; cx.lineWidth = Math.max(1.2, cv.width / 420);
    cx.beginPath();
    for (const d of drops) {
      const L = len * d.v * (cv.height / 900);
      cx.moveTo(d.x, d.y); cx.lineTo(d.x - L * .14, d.y + L + .5);
      d.y += cv.height * .006 * d.v * (want < 6 ? .35 : 1.4); d.x -= cv.height * .0009 * d.v;
      if (d.y > cv.height) { d.y = -L; d.x = Math.random() * cv.width * 1.2; }
    }
    cx.stroke();
    if (running && !rm) requestAnimationFrame(paint);
  }
  new IntersectionObserver(es => es.forEach(e => {
    if (e.isIntersecting && !running) { if (!drops.length) size(); running = true; paint(); } else if (!e.isIntersecting) running = false;
  })).observe(cv);
  addEventListener('resize', () => { if (drops.length) size(); });
  SPEEDS.forEach(([label, L, note], i) => {
    const b = el('button', null, label); b.type = 'button'; b.setAttribute('aria-pressed', i === 1);
    b.onclick = () => { want = L; if (rm) { len = L; paint(); } $$('#speeds button').forEach(x => x.setAttribute('aria-pressed', x === b)); $('#speedNote').textContent = note; };
    $('#speeds').append(b);
  });
  $('#speedNote').textContent = SPEEDS[1][2];

  /* ---------- hour of the day ---------- */
  const SKY = [
    [7, 'Early and blue. Quiet, cold hands, empty beach.', [130, 160, 210], .55, .86, .8],
    [10, 'Clean morning light. Good for people who squint less.', [220, 230, 240], .15, 1.05, .95],
    [13, 'Noon. Hard shadows. I will move you into the shade.', [255, 255, 255], .05, 1.18, .85],
    [16.5, 'The light starts to lean in. Warm on skin.', [255, 200, 130], .35, 1.04, 1.1],
    [19, 'Golden hour. Everyone looks like they have been on holiday.', [255, 148, 50], .6, .98, 1.35],
    [21, 'Blue hour. Stay close, move slowly.', [60, 70, 140], .72, .58, .8]
  ];
  function hour(h) {
    let i = SKY.findIndex(s => s[0] >= h); if (i < 1) i = 1;
    const a = SKY[i - 1], b = SKY[i], t = Math.max(0, Math.min(1, (h - a[0]) / (b[0] - a[0])));
    const mix = (x, y) => x + (y - x) * t;
    const box = $('#lightPhoto');
    box.style.setProperty('--wash', `rgb(${a[2].map((c, n) => Math.round(mix(c, b[2][n]))).join(',')})`);
    box.style.setProperty('--wo', mix(a[3], b[3]).toFixed(2));
    box.style.setProperty('--br', mix(a[4], b[4]).toFixed(2));
    box.style.setProperty('--sat', mix(a[5], b[5]).toFixed(2));
    const p = (h - 7) / 14;
    $('#sun').style.left = (6 + p * 88) + '%'; $('#sun').style.top = (46 - Math.sin(p * Math.PI) * 40) + '%';
    $('#hourOut').textContent = `${String(Math.floor(h)).padStart(2, '0')}:${h % 1 ? '30' : '00'}`;
    $('#hourNote').textContent = (t < .5 ? a : b)[1];
  }
  $('#hour').addEventListener('input', e => hour(+e.target.value));
  hour(18);

  /* ---------- darkroom ---------- */
  let trays = [], trayKey = '';
  function buildTrays() {
    const picks = roll().slice(-3);
    const key = picks.map(p => p.k + p.blur).join();
    if (key === trayKey) return; trayKey = key;
    const host = $('#trays'); host.innerHTML = '';
    trays = picks.map((s, n) => {
      const li = el('li', 'tray');
      li.innerHTML = `<div class="print"><img src="img/${s.k}.webp" alt="Print ${n + 1}: ${s.name}" style="object-position:${s.pos};filter:grayscale(1) contrast(1.08) blur(${s.blur}px)"><canvas width="240" height="300" aria-hidden="true"></canvas></div><p>${s.name}</p>`;
      host.append(li);
      const c = $('canvas', li), g = c.getContext('2d');
      g.fillStyle = '#e9dfd2'; g.fillRect(0, 0, 240, 300);
      let rubbed = 0, done = false, last = null;
      const finish = () => { if (done) return; done = true; li.classList.add('done'); };
      c.addEventListener('pointermove', e => {
        if (done) return;
        const r = c.getBoundingClientRect(), x = (e.clientX - r.left) / r.width * 240, y = (e.clientY - r.top) / r.height * 300;
        g.globalCompositeOperation = 'destination-out';
        const grad = g.createRadialGradient(x, y, 4, x, y, 46); grad.addColorStop(0, 'rgba(0,0,0,.35)'); grad.addColorStop(1, 'rgba(0,0,0,0)');
        g.fillStyle = grad; g.fillRect(x - 46, y - 46, 92, 92);
        if (last) rubbed += Math.min(40, Math.hypot(x - last[0], y - last[1]));
        last = [x, y];
        if (rubbed > 1100) finish();
      });
      c.addEventListener('pointerleave', () => last = null);
      return finish;
    });
  }
  $('#developAll').onclick = () => trays.forEach((f, i) => setTimeout(f, i * 350));

  /* ---------- contact sheet ---------- */
  const keepers = new Set();
  const loupe = $('#loupe');
  function buildSheet() {
    const list = $('#contact'); list.innerHTML = '';
    const frames = roll();
    for (let i = 0; i < 12; i++) {
      const s = frames[i];
      const li = el('li');
      if (!s) { li.innerHTML = `<span class="blank">not shot yet</span><small>${i + 1}</small>`; list.append(li); continue; }
      const b = el('button'); b.type = 'button'; b.setAttribute('aria-pressed', keepers.has(i)); b.setAttribute('aria-label', `Frame ${i + 1}, ${s.name}. Mark as a keeper`);
      b.innerHTML = `<img src="img/${s.k}.webp" alt="" loading="lazy" style="object-position:${s.pos};filter:blur(${s.blur * .5}px)"><svg viewBox="0 0 120 90" preserveAspectRatio="none" aria-hidden="true"><path pathLength="1" d="M18 20C46 2 98 6 110 34C122 66 80 86 46 83C14 80 2 60 10 38C16 20 40 10 70 11"/></svg>`;
      b.onclick = () => { keepers.has(i) ? keepers.delete(i) : keepers.add(i); b.setAttribute('aria-pressed', keepers.has(i)); marked(); };
      b.onpointermove = e => {
        if (e.pointerType !== 'mouse') return;
        const img = $('img', b), r = img.getBoundingClientRect(), t = loupe.parentElement.getBoundingClientRect();
        loupe.style.backgroundImage = `url(img/${s.k}.webp)`;
        loupe.style.backgroundPosition = `${(e.clientX - r.left) / r.width * 100}% ${(e.clientY - r.top) / r.height * 100}%`;
        loupe.style.transform = `translate(${e.clientX - t.left - 95}px, ${e.clientY - t.top - 95}px)`;
        loupe.classList.add('on');
      };
      b.onpointerleave = () => loupe.classList.remove('on');
      li.append(b, el('small', null, `${i + 1}${s.mine ? ' · mine' : ''}`)); list.append(li);
    }
  }
  function marked() {
    const n = [...keepers].sort((a, b) => a - b).map(i => i + 1);
    $('#sheetNote').textContent = n.length ? `Keeping frame${n.length > 1 ? 's' : ''} ${n.join(', ')}.` : 'Nothing circled yet.';
    buildThumbs(); writeNote();
  }

  /* ---------- wall ---------- */
  let wallPick = null;
  function buildThumbs() {
    const frames = roll();
    const ids = keepers.size ? [...keepers] : frames.map((_, i) => i).slice(0, 4);
    const host = $('#thumbs'); host.innerHTML = '';
    if (!ids.includes(wallPick)) wallPick = ids[ids.length - 1];
    ids.slice(-6).forEach(i => {
      const s = frames[i]; if (!s) return;
      const b = el('button', null, `<img src="img/${s.k}.webp" alt="" loading="lazy" style="object-position:${s.pos}">`); b.type = 'button';
      b.setAttribute('aria-label', s.name); b.setAttribute('aria-pressed', i === wallPick);
      b.onclick = () => { wallPick = i; $$('button', host).forEach(x => x.setAttribute('aria-pressed', x === b)); hang(); };
      host.append(b);
    });
    hang();
  }
  function hang() {
    const s = roll()[wallPick] || DEFAULTS[0];
    const img = $('#hungImg'); img.src = `img/${s.k}.webp`; img.style.objectPosition = s.pos;
  }
  const choose = (host, fn) => $$('button', host).forEach(b => b.addEventListener('click', () => { $$('button', host).forEach(x => x.setAttribute('aria-pressed', x === b)); fn(b); }));
  choose($('#frames'), b => $('#hung').dataset.frame = b.dataset.v);
  choose($('#sizes'), b => { $('#room').style.setProperty('--size', b.dataset.v); $('#printPrice').textContent = b.dataset.p; });

  function refresh() { buildSheet(); buildThumbs(); writeNote(); trayStale = true; }
  let trayStale = true;
  new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting && trayStale) { trayStale = false; buildTrays(); } }), { rootMargin: '40% 0px' }).observe($('#darkroom'));

  /* ---------- sessions ---------- */
  $$('.pack').forEach(p => {
    const btn = $('button', p), fan = $('.fan', p);
    p.dataset.pics.split(',').forEach((k, i) => fan.insertAdjacentHTML('beforeend', `<img src="img/${k}.webp" alt="" loading="lazy" style="--i:${i - 1}">`));
    btn.onclick = () => {
      const open = btn.getAttribute('aria-expanded') !== 'true';
      $$('.pack > button').forEach(b => b.setAttribute('aria-expanded', 'false'));
      $$('.pack').forEach(x => x.classList.remove('open'));
      btn.setAttribute('aria-expanded', open); p.classList.toggle('open', open);
      if (open) { const i = $$('.pack').indexOf(p); const k = $$('#kinds button'); k.forEach((b, n) => b.setAttribute('aria-pressed', n === i)); kind = k[i].textContent; writeNote(); }
    };
  });
  $$('.post').forEach(p => p.onclick = () => p.setAttribute('aria-pressed', p.getAttribute('aria-pressed') !== 'true'));

  /* ---------- booking ---------- */
  let kind = 'Portrait', month = '';
  const NAMES = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
  const now = new Date();
  for (let i = 1; i <= 6; i++) {
    const m = NAMES[(now.getMonth() + i) % 12];
    const b = el('button', null, m); b.type = 'button'; b.setAttribute('aria-pressed', i === 1); if (i === 1) month = m;
    $('#months').append(b);
  }
  choose($('#months'), b => { month = b.textContent; writeNote(); });
  choose($('#kinds'), b => { kind = b.textContent; writeNote(); });
  let typed = false;
  $('#msg').addEventListener('input', () => typed = true);
  function writeNote() {
    if (typed || !month) return;
    const n = [...keepers].sort((a, b) => a - b).map(i => i + 1);
    $('#msg').value = `A ${kind.toLowerCase()} session in ${month}.` +
      (shots.length ? ` I shot ${shots.length} frame${shots.length > 1 ? 's' : ''} on your page.` : '') +
      (n.length ? ` I circled ${n.join(', ')}, that is the feeling I am after.` : '');
  }
  $('#form').addEventListener('submit', e => {
    e.preventDefault();
    const name = $('#name').value.trim();
    $('#sent').textContent = `${name ? name + ', you' : 'You'} are pencilled in for ${month}. Mara will write to confirm the day.`;
  });
  buildSheet(); buildThumbs(); writeNote(); $('#sheetNote').textContent = 'Nothing circled yet.';

  /* ---------- footer film ---------- */
  const strip = $('#strip'), pull = $('#pull');
  const pulled = p => { const w = strip.parentElement.clientWidth; strip.style.transform = `translateX(${-(1 - p) * Math.min(w, strip.scrollWidth) * .72}px)`; strip.dataset.p = p; if (p > .99) strip.style.transform = 'none'; slide(p); };
  function slide(p) { const over = strip.scrollWidth - strip.parentElement.clientWidth; if (over > 0 && p > .5) strip.style.transform = `translateX(${-over * (p - .5) * 2}px)`; else if (over > 0) strip.style.transform = `translateX(${-(.5 - p) * strip.parentElement.clientWidth * 1.4}px)`; }
  pull.addEventListener('input', () => pulled(pull.value / 100));
  if (rm) { pull.value = 50; pulled(.5); } else pulled(0);
  new IntersectionObserver((es, io) => es.forEach(e => {
    if (!e.isIntersecting || rm) return; io.disconnect();
    const o = { p: 0 };
    gs.to(o, { p: .5, duration: 1.6, ease: 'power2.out', onUpdate: () => { pull.value = o.p * 100; pulled(o.p); } });
  }), { threshold: .4 }).observe($('.reel-row'));

  /* ---------- movement ---------- */
  const lit = $('.lit');
  lit.innerHTML = lit.textContent.trim().split(/\s+/).map(w => `<span>${w}</span>`).join(' ');
  if (!rm && gs) {
    gs.to('.lit span', { opacity: 1, stagger: .1, ease: 'none', scrollTrigger: { trigger: '.say', start: 'top 72%', end: 'center 42%', scrub: true } });
    gs.from('.pack', { y: 80, opacity: 0, stagger: .12, duration: .9, ease: 'power3.out', scrollTrigger: { trigger: '.packs', start: 'top 80%' } });
    gs.fromTo('.about img', { scale: 1.18 }, { scale: 1, ease: 'none', scrollTrigger: { trigger: '.about', start: 'top bottom', end: 'bottom top', scrub: true } });
    gs.from('.post', { y: 60, rotation: i => (i - 1) * 12, opacity: 0, stagger: .12, duration: 1, ease: 'back.out(1.4)', scrollTrigger: { trigger: '.notes', start: 'top 80%' } });
  }

  const bar = () => $('.top').classList.toggle('solid-bar', scrollY > 60);
  addEventListener('scroll', bar, { passive: true }); bar();

  /* ---------- reveal: the iris opens ---------- */
  const iris = $('.iris');
  const blades = $('.blades', iris);
  for (let i = 0; i < 8; i++) blades.insertAdjacentHTML('beforeend', `<line x1="10" y1="0" x2="60" y2="42" transform="rotate(${i * 45})"/>`);
  const done = () => { root.classList.remove('shut'); iris.remove(); window.__ready = true; };
  load(0);
  const ready = Promise.all([document.fonts ? document.fonts.ready : 0, scene.decode ? scene.decode().catch(() => {}) : 0]);
  ready.then(() => {
    if (rm || !gs || !root.classList.contains('shut') || scrollY > 60) { done(); return; }
    gs.timeline({ delay: .3, onComplete: done })
      .to('.iris p', { opacity: 0, duration: .3, delay: .35 })
      .fromTo(['.ap', blades], { scale: .02, rotation: 0, svgOrigin: '0 0' }, { scale: 3, rotation: 70, svgOrigin: '0 0', duration: .5, ease: 'power2.out' }, '<')
      .to(['.ap', blades], { scale: 11, rotation: 130, svgOrigin: '0 0', duration: .7, ease: 'power3.in' })
      .from(focus, { value: 0, duration: .01 }, '-=.4')
      .from('.hud > *', { y: 30, opacity: 0, stagger: .08, duration: .6, ease: 'power3.out' }, '-=.45');
  });
  addEventListener('load', () => window.ScrollTrigger && window.ScrollTrigger.refresh());
})();
