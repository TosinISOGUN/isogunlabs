(() => {
  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const el = (tag, cls, html) => { const n = document.createElement(tag); if (cls) n.className = cls; if (html != null) n.innerHTML = html; return n; };
  const root = document.documentElement, rm = root.classList.contains('rm');
  const gs = window.gsap, ST = window.ScrollTrigger;
  if (gs && ST) gs.registerPlugin(ST);

  let lenis;
  if (!rm && window.Lenis && matchMedia('(pointer: fine)').matches) {
    lenis = window.__lenis = new window.Lenis({ lerp: .1 });
    lenis.on('scroll', () => ST && ST.update());
    gs.ticker.add(t => lenis.raf(t * 1000));
    gs.ticker.lagSmoothing(0);
    $$('a[href^="#"]').forEach(a => a.addEventListener('click', e => { const t = $(a.getAttribute('href')); if (t) { e.preventDefault(); lenis.scrollTo(t); } }));
  }

  const W = 1200, H = 364;
  const car = new Image();
  const rnd = i => { const x = Math.sin(i * 127.1 + 31.7) * 43758.5453; return x - Math.floor(x); };
  const canvas = (w = W, h = H) => { const c = el('canvas'); c.width = w; c.height = h; return c; };
  const dot = (g, x, y, r, fill) => { g.fillStyle = fill; g.beginPath(); g.arc(x, y, r, 0, Math.PI * 2); g.fill(); };
  const clipToCar = c => { const g = c.getContext('2d'); g.globalCompositeOperation = 'destination-in'; g.drawImage(car, 0, 0, W, H); g.globalCompositeOperation = 'source-over'; };

  /* ---------- dirt, swirls ---------- */
  function dust(c) {
    const g = c.getContext('2d'); g.clearRect(0, 0, W, H);
    g.fillStyle = 'rgba(158,146,124,.72)'; g.fillRect(0, 0, W, H);
    for (let i = 0; i < 3200; i++) dot(g, rnd(i) * W, rnd(i + 9000) * H, .5 + rnd(i + 3) * 2.2, i % 3 ? 'rgba(112,98,76,.55)' : 'rgba(214,204,184,.7)');
    clipToCar(c);
  }
  function mud(c) {
    const g = c.getContext('2d'); g.clearRect(0, 0, W, H);
    g.fillStyle = 'rgba(122,96,62,.38)'; g.fillRect(0, 0, W, H);
    for (let i = 0; i < 900; i++) {
      const y = H - Math.pow(rnd(i + 11), 1.9) * H * .86;
      dot(g, rnd(i) * W, y, 3 + rnd(i + 22) * 17 * (y / H), `rgba(${74 + rnd(i + 5) * 40},${52 + rnd(i + 6) * 26},30,${.55 + rnd(i + 7) * .42})`);
    }
    for (let i = 0; i < 1600; i++) dot(g, rnd(i + 70) * W, rnd(i + 71) * H, .8 + rnd(i + 72) * 3, 'rgba(70,48,26,.8)');
    clipToCar(c);
  }
  function swirls(c) {
    const g = c.getContext('2d'); g.clearRect(0, 0, W, H);
    g.fillStyle = 'rgba(190,196,204,.34)'; g.fillRect(0, 0, W, H);
    g.lineWidth = 1;
    for (let i = 0; i < 700; i++) {
      const x = rnd(i) * W, y = rnd(i + 50) * H, r = 8 + rnd(i + 99) * 34, a = rnd(i + 7) * 6.3;
      g.strokeStyle = `rgba(255,255,255,${.2 + rnd(i + 4) * .45})`;
      g.beginPath(); g.arc(x, y, r, a, a + 1.2 + rnd(i + 8) * 2); g.stroke();
    }
    clipToCar(c);
  }
  function brush(g, x, y, r) {
    const grad = g.createRadialGradient(x, y, r * .35, x, y, r);
    grad.addColorStop(0, 'rgba(0,0,0,1)'); grad.addColorStop(1, 'rgba(0,0,0,0)');
    g.globalCompositeOperation = 'destination-out';
    dot(g, x, y, r, grad);
    g.globalCompositeOperation = 'source-over';
  }
  const probe = canvas(150, 46), pg = probe.getContext('2d', { willReadFrequently: true });
  const amount = c => { pg.clearRect(0, 0, 150, 46); pg.drawImage(c, 0, 0, 150, 46); const d = pg.getImageData(0, 0, 150, 46).data; let s = 0; for (let i = 3; i < d.length; i += 4) s += d[i]; return s; };
  const at = (cv, e) => { const r = cv.getBoundingClientRect(); return [(e.clientX - r.left) / r.width * cv.width, (e.clientY - r.top) / r.height * cv.height]; };
  function paintable(cv, stroke) {
    let down = false, last = null;
    const move = e => {
      const p = at(cv, e);
      const from = last || p, steps = Math.max(1, Math.ceil(Math.hypot(p[0] - from[0], p[1] - from[1]) / 18));
      for (let i = 1; i <= steps; i++) stroke(from[0] + (p[0] - from[0]) * i / steps, from[1] + (p[1] - from[1]) * i / steps);
      last = p;
    };
    cv.addEventListener('pointerdown', e => { e.preventDefault(); down = true; last = null; try { cv.setPointerCapture(e.pointerId); } catch (_) { } move(e); });
    cv.addEventListener('pointermove', e => down && move(e));
    const up = () => down = false;
    cv.addEventListener('pointerup', up); cv.addEventListener('pointercancel', up);
  }

  /* ---------- hero: write in the dust ---------- */
  const hc = $('#dusty'), hg = hc.getContext('2d'), film = canvas(), fg = film.getContext('2d');
  const drawHero = () => { hg.clearRect(0, 0, W, H); hg.drawImage(car, 0, 0, W, H); hg.drawImage(film, 0, 0); };
  function write(progress) {
    const word = 'clean me';
    const n = Math.round(word.length * progress);
    fg.save(); fg.globalCompositeOperation = 'destination-out';
    fg.font = '46px Salt, cursive'; fg.lineWidth = 3; fg.strokeStyle = fg.fillStyle = '#000';
    fg.translate(470, 232); fg.rotate(-.05);
    fg.fillText(word.slice(0, n), 0, 0); fg.strokeText(word.slice(0, n), 0, 0);
    fg.restore(); drawHero();
  }
  paintable(hc, (x, y) => { brush(fg, x, y, 17); drawHero(); });
  $('#redust').onclick = () => { dust(film); drawHero(); };

  /* ---------- the wash bay ---------- */
  const STAGES = [
    { name: 'Rinse', help: 'Drag over the car to blast the mud off.', done: 'Grit gone. Now we can touch it.' },
    { name: 'Snow foam', help: 'Drag to cover her in foam. Be generous.', done: 'Buried. Let it dwell.' },
    { name: 'Wash mitt', help: 'Wipe the foam away with the mitt.', done: 'Clean. But look closely: swirls.' },
    { name: 'Polish', help: 'Work the machine over the paint until the haze lifts.', done: 'That is the colour you paid for.' },
    { name: 'Coat', help: 'Tap the car to throw water at it. Watch it run.', done: 'It will not stick. That is the coating.' }
  ];
  const jc = $('#job'), jg = jc.getContext('2d');
  const mudL = canvas(), foamL = canvas(), swirlL = canvas();
  let stage = 0, full = 1, finished = false, spray = [], drops = [], thrown = 0, glint = -1, looping = false, onScreen = false, check = 0;
  STAGES.forEach(s => $('#steps').append(el('li', '', s.name)));
  function setStage(n) {
    stage = n; finished = false; thrown = 0;
    const s = STAGES[n];
    $('#stageName').textContent = s.name; $('#stageHelp').textContent = s.help;
    $$('#steps li').forEach((li, i) => { li.classList.toggle('done', i < n); i === n ? li.setAttribute('aria-current', 'step') : li.removeAttribute('aria-current'); });
    $('#next').disabled = true; $('#next').textContent = n === 4 ? 'Wash another' : 'Next stage';
    full = n === 0 ? amount(mudL) : n === 1 ? amount(carMask) * .8 : n === 2 ? amount(foamL) : n === 3 ? amount(swirlL) : 1;
    progress(0); drawJob();
  }
  const carMask = canvas();
  function reset() { mud(mudL); swirls(swirlL); foamL.getContext('2d').clearRect(0, 0, W, H); drops = []; spray = []; setStage(0); }
  function progress(p) {
    const v = Math.max(0, Math.min(100, Math.round(p * 100)));
    $('#pct').textContent = v; $('#fill').style.width = v + '%';
  }
  function measure() {
    if (finished) return;
    let p = 0;
    if (stage === 0) p = (1 - amount(mudL) / full) / .88;
    if (stage === 1) p = amount(foamL) / full / .86;
    if (stage === 2) p = (1 - amount(foamL) / full) / .88;
    if (stage === 3) p = (1 - amount(swirlL) / full) / .85;
    if (stage === 4) p = thrown / 12;
    progress(p);
    if (p >= 1) complete();
  }
  function complete() {
    finished = true; progress(1);
    if (stage === 0 || stage === 2) (stage === 0 ? mudL : foamL).getContext('2d').clearRect(0, 0, W, H);
    if (stage === 3) { swirlL.getContext('2d').clearRect(0, 0, W, H); glint = 0; }
    $('#stageHelp').textContent = STAGES[stage].done;
    $('#next').disabled = false;
    $$('#steps li')[stage].classList.add('done');
    drawJob(); run();
  }
  function foamBlob(x, y) {
    const g = foamL.getContext('2d');
    for (let i = 0; i < 12; i++) {
      const a = Math.random() * 6.3, d = Math.sqrt(Math.random()) * 52, r = 6 + Math.random() * 17, px = x + Math.cos(a) * d, py = y + Math.sin(a) * d;
      const grad = g.createRadialGradient(px - r * .3, py - r * .3, 1, px, py, r);
      grad.addColorStop(0, 'rgba(255,255,255,1)'); grad.addColorStop(.75, 'rgba(238,244,249,.97)'); grad.addColorStop(1, 'rgba(190,208,222,0)');
      dot(g, px, py, r, grad);
    }
    g.globalCompositeOperation = 'destination-in'; g.drawImage(carMask, 0, 0); g.globalCompositeOperation = 'source-over';
  }
  function work(x, y) {
    if (stage === 0) { brush(mudL.getContext('2d'), x, y, 62); jet(x, y, '150,205,240'); }
    else if (stage === 1) { foamBlob(x, y); jet(x, y, '255,255,255'); }
    else if (stage === 2) { brush(foamL.getContext('2d'), x, y, 56); jet(x, y, '255,255,255', 2); }
    else if (stage === 3) { brush(swirlL.getContext('2d'), x, y, 50); jet(x, y, '255,190,90', 2); }
    else throwWater(x, y);
    if (!check) check = setTimeout(() => { check = 0; measure(); }, 90);
    drawJob(); run();
  }
  function jet(x, y, rgb, n = 7) {
    if (rm) return;
    for (let i = 0; i < n; i++) { const a = Math.random() * 6.3, v = 2 + Math.random() * 6; spray.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 1, life: 1, rgb, r: 1.5 + Math.random() * 3 }); }
    if (spray.length > 260) spray.splice(0, spray.length - 260);
  }
  function throwWater(x, y) {
    if (drops.length > 340) return;
    thrown++;
    for (let i = 0; i < 26; i++) drops.push({ x: x + (Math.random() - .5) * 200, y: y + (Math.random() - .5) * 90, r: 1.6 + Math.random() * 5.5, hold: 30 + Math.random() * 110, v: 0 });
    jet(x, y, '150,205,240', 14);
  }
  const hit = canvas(150, 46), hitg = hit.getContext('2d', { willReadFrequently: true });
  let hitData;
  const onCar = (x, y) => { const i = ((Math.max(0, Math.min(45, y / H * 46 | 0))) * 150 + Math.max(0, Math.min(149, x / W * 150 | 0))) * 4 + 3; return hitData[i] > 100; };
  function drawJob() {
    jg.clearRect(0, 0, W, H);
    jg.drawImage(car, 0, 0, W, H);
    if (stage >= 0 && stage <= 3) jg.drawImage(swirlL, 0, 0);
    if (stage === 0) jg.drawImage(mudL, 0, 0);
    jg.drawImage(foamL, 0, 0);
    if (glint >= 0) {
      const g2 = canvas(), g = g2.getContext('2d'), x = glint * (W + 400) - 200;
      const grad = g.createLinearGradient(x - 130, 0, x + 130, 80);
      grad.addColorStop(0, 'rgba(255,255,255,0)'); grad.addColorStop(.5, 'rgba(255,255,255,.75)'); grad.addColorStop(1, 'rgba(255,255,255,0)');
      g.fillStyle = grad; g.fillRect(0, 0, W, H); clipToCar(g2); jg.drawImage(g2, 0, 0);
    }
    for (const d of drops) {
      jg.fillStyle = 'rgba(40,20,0,.3)'; jg.beginPath(); jg.ellipse(d.x + 1.5, d.y + 2, d.r, d.r * (1 + d.v * .15), 0, 0, 7); jg.fill();
      jg.fillStyle = 'rgba(220,242,255,.5)'; jg.beginPath(); jg.ellipse(d.x, d.y, d.r, d.r * (1 + d.v * .15), 0, 0, 7); jg.fill();
      dot(jg, d.x - d.r * .35, d.y - d.r * .4, d.r * .28, '#fff');
    }
    for (const s of spray) dot(jg, s.x, s.y, s.r, `rgba(${s.rgb},${s.life})`);
  }
  function tick() {
    for (const s of spray) { s.x += s.vx; s.y += s.vy; s.vy += .25; s.life -= .045; }
    spray = spray.filter(s => s.life > 0);
    for (const d of drops) { if (d.hold > 0) d.hold--; else { d.v += .22; d.y += d.v; d.x += d.v * .12; } }
    drops = drops.filter(d => d.y < H && (d.hold > 0 || onCar(d.x, d.y)));
    if (glint >= 0) { glint += .022; if (glint > 1) glint = -1; }
    drawJob();
    if (onScreen && (spray.length || drops.length || glint >= 0)) requestAnimationFrame(tick); else looping = false;
  }
  function run() { if (!looping && !rm) { looping = true; requestAnimationFrame(tick); } }
  new IntersectionObserver(es => es.forEach(e => { onScreen = e.isIntersecting; if (onScreen) run(); })).observe(jc);
  paintable(jc, work);
  $('#next').onclick = () => { if (stage === 4) { reset(); return; } drops = []; setStage(stage + 1); };
  let auto = 0;
  $('#skip').onclick = () => {
    if (finished || auto) return;
    const s = stage;
    if (rm) { if (s === 1) { for (let x = 60; x < W; x += 60) for (let y = 40; y < H; y += 60) foamBlob(x, y); } complete(); return; }
    let i = 0;
    auto = setInterval(() => {
      const x = (i % 20) * 62 + 30, row = (i / 20 | 0), y = 70 + row * 76 + Math.sin(i) * 18;
      if (stage !== s || finished || row > 3) { clearInterval(auto); auto = 0; if (stage === s && !finished) complete(); return; }
      work(Math.floor(i / 20) % 2 ? W - x : x, y); work((Math.floor(i / 20) % 2 ? W - x : x) + 30, y + 30); i++;
    }, 28);
  };
  $$('.ends button').forEach(b => b.onclick = () => {
    $('#pan').classList.toggle('front', b.dataset.end === 'front');
    $$('.ends button').forEach(x => x.setAttribute('aria-pressed', x === b));
  });

  /* ---------- half and half ---------- */
  function halves() {
    const b = $('#before').getContext('2d'), a = $('#after').getContext('2d');
    const sw = canvas(), d = canvas();
    swirls(sw); dust(d);
    b.drawImage(car, 0, 0, W, H); b.drawImage(sw, 0, 0); b.globalAlpha = .55; b.drawImage(d, 0, 0); b.globalAlpha = 1;
    a.drawImage(car, 0, 0, W, H);
    const g2 = canvas(), g = g2.getContext('2d');
    const grad = g.createLinearGradient(0, 0, W, H * 1.6);
    [[.18, 0], [.26, .5], [.3, 0], [.55, 0], [.62, .35], [.7, 0]].forEach(([s, v]) => grad.addColorStop(s, `rgba(255,255,255,${v})`));
    g.fillStyle = grad; g.fillRect(0, 0, W, H); clipToCar(g2);
    a.globalCompositeOperation = 'soft-light'; a.drawImage(g2, 0, 0); a.globalCompositeOperation = 'source-over'; a.globalAlpha = .45; a.drawImage(g2, 0, 0);
  }
  const split = $('#split'), line = $('#line');
  line.addEventListener('input', () => split.style.setProperty('--x', line.value + '%'));

  /* ---------- the torch ---------- */
  const pc = $('#panel'), p = pc.getContext('2d');
  const scratches = Array.from({ length: 520 }, (_, i) => ({ x: rnd(i + 1) * 900, y: rnd(i + 2) * 700, r: 14 + rnd(i + 3) * 46, a: rnd(i + 4) * 6.3, left: 1 }));
  let lamp = null, polishing = false;
  function paintPanel() {
    p.globalCompositeOperation = 'source-over';
    const base = p.createLinearGradient(0, 0, 900, 700);
    base.addColorStop(0, '#2a0d02'); base.addColorStop(.45, '#7c2b05'); base.addColorStop(.5, '#a9420c'); base.addColorStop(.58, '#5a1e04'); base.addColorStop(1, '#1d0901');
    p.fillStyle = base; p.fillRect(0, 0, 900, 700);
    p.strokeStyle = 'rgba(0,0,0,.45)'; p.lineWidth = 5; p.beginPath(); p.moveTo(-10, 540); p.bezierCurveTo(250, 440, 600, 430, 910, 280); p.stroke();
    if (!lamp) return;
    const [lx, ly] = lamp;
    const glow = p.createRadialGradient(lx, ly, 6, lx, ly, 250);
    glow.addColorStop(0, 'rgba(255,255,255,.95)'); glow.addColorStop(.1, 'rgba(255,236,210,.5)'); glow.addColorStop(1, 'rgba(255,170,90,0)');
    p.globalCompositeOperation = 'screen'; dot(p, lx, ly, 250, glow); p.globalCompositeOperation = 'source-over';
    p.lineWidth = 2;
    for (const s of scratches) {
      if (!s.left) continue;
      const d = Math.hypot(s.x - lx, s.y - ly);
      if (d > 230) continue;
      // swirls catch light where they run across the beam
      const mid = Math.atan2(ly - s.y, lx - s.x) + Math.PI / 2;
      p.strokeStyle = `rgba(255,246,230,${Math.min(1, (1 - d / 230) * 1.7) * s.left})`;
      p.beginPath(); p.arc(s.x, s.y, s.r, mid - .8, mid + .8); p.stroke();
    }
    dot(p, lx, ly, 13, '#fff');
  }
  function lampNote() {
    const gone = scratches.filter(s => !s.left).length;
    $('#lampNote').textContent = gone > 430 ? 'Mirror. You can shave in it.' : gone ? `${gone} swirls polished out.` : 'There they are. Hold still to polish.';
  }
  const aim = e => { lamp = at(pc, e); paintPanel(); lampNote(); };
  pc.addEventListener('pointerdown', e => { e.preventDefault(); polishing = true; try { pc.setPointerCapture(e.pointerId); } catch (_) { } aim(e); polishStep(); });
  pc.addEventListener('pointermove', aim);
  const stop = () => polishing = false;
  pc.addEventListener('pointerup', stop); pc.addEventListener('pointercancel', stop);
  function polishStep() {
    if (!polishing) return;
    for (const s of scratches) if (s.left && Math.hypot(s.x - lamp[0], s.y - lamp[1]) < 130) s.left = Math.max(0, s.left - (rm ? 1 : .06));
    paintPanel(); lampNote(); requestAnimationFrame(polishStep);
  }
  lamp = [330, 260]; paintPanel();

  /* ---------- the seat ---------- */
  const lc = $('#leather'), l = lc.getContext('2d'), seat = new Image();
  const grime = canvas(800, 1000), gg = grime.getContext('2d');
  const FINDS = ['a pound coin', 'half a crisp', 'one blue crayon', 'a parking ticket, 2024', 'the other glove'];
  let seatFull = 1, seatCheck = 0, found = 0, seatDone = false;
  const small = canvas(80, 100), smg = small.getContext('2d', { willReadFrequently: true });
  const sAmount = () => { smg.clearRect(0, 0, 80, 100); smg.drawImage(grime, 0, 0, 80, 100); const d = smg.getImageData(0, 0, 80, 100).data; let s = 0; for (let i = 3; i < d.length; i += 4) s += d[i]; return s; };
  function drawSeat() {
    const r = Math.max(800 / seat.width, 1000 / seat.height);
    l.drawImage(seat, (800 - seat.width * r) / 2, (1000 - seat.height * r) / 2, seat.width * r, seat.height * r);
    l.drawImage(grime, 0, 0);
  }
  function soil() {
    gg.clearRect(0, 0, 800, 1000);
    gg.fillStyle = 'rgba(104,82,52,.62)'; gg.fillRect(0, 0, 800, 1000);
    for (let i = 0; i < 40; i++) dot(gg, rnd(i + 200) * 800, rnd(i + 300) * 1000, 18 + rnd(i + 400) * 70, 'rgba(62,36,14,.42)');
    for (let i = 0; i < 700; i++) { gg.fillStyle = i % 3 ? '#caa465' : '#6d4a22'; gg.fillRect(rnd(i + 600) * 800, rnd(i + 700) * 1000, 3 + rnd(i) * 6, 2 + rnd(i + 1) * 5); }
    seatFull = sAmount();
  }
  paintable(lc, (x, y) => {
    if (!seat.complete || !seat.naturalWidth) return;
    brush(gg, x, y, 78); drawSeat();
    if (!seatCheck) seatCheck = setTimeout(() => {
      seatCheck = 0;
      const v = Math.min(100, Math.round((1 - sAmount() / seatFull) / .9 * 100));
      $('#seatPct').textContent = v;
      while (found < FINDS.length && v >= (found + 1) * 18) $('#found').append(el('li', '', 'found: ' + FINDS[found++]));
      if (v >= 100 && !seatDone) { seatDone = true; gg.clearRect(0, 0, 800, 1000); drawSeat(); }
    }, 100);
  });
  new IntersectionObserver((es, o) => es.forEach(e => {
    if (!e.isIntersecting) return; o.disconnect();
    seat.onload = () => { soil(); drawSeat(); }; seat.src = 'img/leather.webp';
  }), { rootMargin: '600px' }).observe(lc);

  /* ---------- packages ---------- */
  const SIZES = [['Hatchback', 1], ['Saloon or coupé', 1.15], ['SUV or van', 1.35]];
  const PACKS = [['The Rinse', ['Snow foam and two bucket wash', 'Wheels and arches', 'Glass inside and out'], 45], ['The Reset', ['Everything in the Rinse', 'Clay bar and machine polish', 'Seats, carpets, leather'], 180], ['The Mirror', ['Everything in the Reset', 'Two stage paint correction', 'Ceramic coating'], 420]];
  const EXTRAS = [['Pet hair', 20], ['Engine bay', 30], ['Headlight restore', 40]];
  const pick = { size: 1, pack: 1, extras: new Set() };
  const press = (b, host, on) => host.append(Object.assign(b, { type: 'button', onclick: () => { on(); quote(); } }));
  SIZES.forEach(([n], i) => press(el('button', '', n), $('#sizes'), () => pick.size = i));
  PACKS.forEach(([n, list], i) => press(el('button', 'pack', `<h3>${n}</h3><div>${list.map(x => `<span>${x}</span>`).join('')}</div><b></b>`), $('#packs'), () => pick.pack = i));
  EXTRAS.forEach(([n, c], i) => press(el('button', '', `${n} +£${c}`), $('#extras'), () => pick.extras.has(i) ? pick.extras.delete(i) : pick.extras.add(i)));
  const round = v => Math.round(v / 5) * 5;
  function quote() {
    $$('#sizes button').forEach((b, i) => b.setAttribute('aria-pressed', i === pick.size));
    $$('#packs .pack').forEach((b, i) => { b.setAttribute('aria-pressed', i === pick.pack); $('b', b).textContent = '£' + round(PACKS[i][2] * SIZES[pick.size][1]); });
    $$('#extras button').forEach((b, i) => b.setAttribute('aria-pressed', pick.extras.has(i)));
    const total = round(PACKS[pick.pack][2] * SIZES[pick.size][1]) + [...pick.extras].reduce((a, i) => a + EXTRAS[i][1], 0);
    $('#quoteText').textContent = `${PACKS[pick.pack][0]}, ${SIZES[pick.size][0].toLowerCase()}, from`;
    $('#quote').textContent = '£' + total;
  }
  quote();

  /* ---------- booking ---------- */
  let day = 'Sat';
  ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].forEach(d => {
    const b = el('button', '', d); b.type = 'button'; b.setAttribute('aria-pressed', d === day);
    b.onclick = () => { day = d; $$('#days button').forEach(x => x.setAttribute('aria-pressed', x === b)); };
    $('#days').append(b);
  });
  $('#form').addEventListener('submit', e => {
    e.preventDefault();
    const n = $('#name').value.trim(), t = $('#phone').value.replace(/\D/g, '');
    $('#sent').textContent = !n || t.length < 7 ? 'A name and a phone number, please.' : `Got it, ${n}. We will ring to confirm ${day}.`;
  });

  /* ---------- scroll ---------- */
  const bar = () => $('.top').classList.toggle('stuck', scrollY > 40);
  addEventListener('scroll', bar, { passive: true }); bar();
  if (!rm && gs) {
    gs.fromTo('.photo-break img', { scale: 1.22, yPercent: -5 }, { scale: 1.04, yPercent: 5, ease: 'none', scrollTrigger: { trigger: '.photo-break', start: 'top bottom', end: 'bottom top', scrub: true } });
    gs.to('.hero .floor', { xPercent: 14, ease: 'none', scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: true } });
    gs.from('.words figure', { x: i => i % 2 ? 140 : -140, opacity: 0, duration: .8, ease: 'power3.out', stagger: .15, scrollTrigger: { trigger: '.words', start: 'top 78%' } });
    gs.from('.gallery figure', { y: 90, opacity: 0, stagger: .12, duration: .7, ease: 'power3.out', scrollTrigger: { trigger: '.gallery', start: 'top 80%' } });
    const demo = { v: 8 };
    gs.to(demo, { v: 50, duration: 1.4, ease: 'power3.inOut', scrollTrigger: { trigger: '.split', start: 'top 70%' }, onStart: () => { }, onUpdate: () => { line.value = demo.v; split.style.setProperty('--x', demo.v + '%'); } });
  }

  /* ---------- reveal: the shutter goes up ---------- */
  const shutter = $('.shutter');
  const done = () => { root.classList.remove('shut'); shutter.remove(); window.__ready = true; };
  const loaded = new Promise((res, rej) => { car.onload = res; car.onerror = rej; car.src = 'img/car.webp'; });
  const salt = document.fonts ? document.fonts.load('46px Salt').then(() => document.fonts.ready) : Promise.resolve();
  Promise.all([loaded, salt]).then(() => {
    const m = carMask.getContext('2d'); m.drawImage(car, 0, 0, W, H);
    hitg.drawImage(car, 0, 0, 150, 46); hitData = hitg.getImageData(0, 0, 150, 46).data;
    dust(film); drawHero(); reset(); halves();
    const scrawl = () => { const o = { p: 0 }; gs.to(o, { p: 1, duration: 1.1, ease: 'none', onUpdate: () => write(o.p) }); };
    if (rm || !gs || !root.classList.contains('shut') || scrollY > 60) { write(1); done(); return; }
    gs.timeline({ delay: .35 })
      .to('.door', { y: 10, duration: .12 })
      .to('.door', { yPercent: -103, duration: 1, ease: 'power3.inOut' })
      .from('.hero .floor', { x: '-70vw', duration: 1.1, ease: 'power3.out' }, '-=.75')
      .from('.hero h1', { y: 80, opacity: 0, duration: .7, ease: 'power3.out' }, '-=.8')
      .from('.hero-foot', { opacity: 0, duration: .4 }, '-=.3')
      .add(done).add(scrawl, '+=.1');
  }).catch(done);
  addEventListener('load', () => ST && ST.refresh());
})();
