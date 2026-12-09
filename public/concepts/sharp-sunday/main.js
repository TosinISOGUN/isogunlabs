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
  const rnd = i => { const x = Math.sin(i * 53.17 + 9.4) * 43758.5453; return x - Math.floor(x); };
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const canvas = (w, h) => { const c = el('canvas'); c.width = w; c.height = h; return c; };

  /* ---------- the head ----------
     Coordinates are those of the photo at 1000 wide. The canvas adds 200px of headroom above it. */
  const W = 1000, H = 1300, TOP = 200;
  const HAIR = [[232, 392], [214, 270], [244, 158], [318, 90], [420, 58], [500, 52], [582, 60], [662, 92], [722, 170], [740, 272], [724, 392], [700, 372], [690, 262], [642, 204], [562, 180], [500, 176], [420, 182], [342, 206], [296, 266], [266, 378]];
  const BEARD = [[248, 505], [276, 566], [330, 628], [402, 668], [498, 690], [598, 668], [668, 620], [710, 548], [722, 505], [708, 640], [686, 722], [620, 800], [500, 846], [390, 814], [308, 728], [262, 642]];
  const STACHE = [[404, 586], [440, 562], [500, 554], [560, 564], [592, 598], [546, 584], [500, 590], [452, 584]];
  const inside = (poly, x, y) => { let c = false; for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) { const [xi, yi] = poly[i], [xj, yj] = poly[j]; if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) c = !c; } return c; };

  const strands = [];
  function grow(poly, count, kind, seed) {
    const xs = poly.map(p => p[0]), ys = poly.map(p => p[1]);
    const x0 = Math.min(...xs), x1 = Math.max(...xs), y0 = Math.min(...ys), y1 = Math.max(...ys);
    let made = 0, i = 0;
    while (made < count && i < count * 20) {
      const x = x0 + rnd(seed + i * 2) * (x1 - x0), y = y0 + rnd(seed + i * 2 + 1) * (y1 - y0); i++;
      if (!inside(poly, x, y)) continue;
      made++;
      let dx, dy, max;
      if (kind === 'hair') { dx = x - 482; dy = y - 372; dy -= 40; max = 78 + rnd(i + 5) * 40 + (y < 150 ? 24 : 0) - (y > 300 ? 36 : 0); }
      else if (kind === 'beard') { dx = (x - 486) * .55; dy = y - 470; max = 36 + rnd(i + 7) * 30 + Math.max(0, y - 640) * .34; }
      else { dx = (x - 498) * 1.6; dy = 26; max = 14 + rnd(i + 9) * 12; }
      const d = Math.hypot(dx, dy) || 1; dx /= d; dy /= d;
      dx += (rnd(i + 11) - .5) * .35; dy += (rnd(i + 13) - .5) * .35;
      // coil points along the strand, computed once
      const pts = [x, y + TOP], amp = kind === 'stache' ? 2.6 : 3.4 + rnd(i + 15) * 3, phase = rnd(i + 17) * 6.3, freq = .5 + rnd(i + 19) * .25;
      const steps = Math.ceil(max / 5) + 8;
      for (let s = 1; s <= steps; s++) {
        const t = s * 5, w = Math.sin(t * freq + phase) * amp, w2 = Math.cos(t * freq + phase) * amp * .55;
        pts.push(x + dx * (t + w2) - dy * w, y + TOP + dy * (t + w2) + dx * w + (kind === 'beard' ? t * t * .0016 : 0));
      }
      strands.push({ x, y, dx, dy, max, len: max, kind, pts, shade: i % 11 === 0 ? 2 : i % 3 === 0 ? 1 : 0 });
    }
  }
  grow(HAIR, 1500, 'hair', 1); grow(BEARD, 760, 'beard', 5000); grow(STACHE, 110, 'stache', 9000);

  const man = new Image();
  const shaved = canvas(W, H), sh = shaved.getContext('2d');
  const hairMask = canvas(W, H);
  {
    const g = hairMask.getContext('2d');
    g.fillStyle = '#000'; g.filter = 'blur(7px)';
    [HAIR, BEARD, STACHE].forEach(p => { g.beginPath(); p.forEach(([x, y], i) => g[i ? 'lineTo' : 'moveTo'](x, y + TOP)); g.closePath(); g.fill(); g.lineWidth = 14; g.stroke(); });
  }
  let skin = '#4c4a4c';

  const SHADES = ['#131112', '#26211f', '#463d37'];
  function drawHair(g, list) {
    g.lineCap = 'round'; g.lineJoin = 'round';
    SHADES.forEach((colour, k) => {
      g.strokeStyle = colour; g.lineWidth = k === 2 ? 2.4 : 5;
      g.beginPath();
      for (const s of list) {
        if (s.shade !== k || s.len < 2) continue;
        const n = Math.min(s.pts.length / 2, Math.ceil(s.len / 5) + 1);
        g.moveTo(s.pts[0], s.pts[1]);
        for (let i = 1; i < n; i++) g.lineTo(s.pts[i * 2], s.pts[i * 2 + 1]);
      }
      g.stroke();
    });
  }
  function cape(g) {
    const y = v => v + TOP;
    g.save();
    g.beginPath(); g.moveTo(318, y(866)); g.quadraticCurveTo(500, y(960), 682, y(866));
    g.bezierCurveTo(790, y(900), 940, y(950), 1030, y(1110)); g.lineTo(-30, y(1110)); g.bezierCurveTo(60, y(950), 210, y(900), 318, y(866)); g.closePath();
    g.fillStyle = '#1d3a7a'; g.fill(); g.clip();
    g.strokeStyle = 'rgba(251,246,236,.5)'; g.lineWidth = 3;
    for (let x = -200; x < 1200; x += 34) { g.beginPath(); g.moveTo(500 + (x - 500) * .45, y(840)); g.lineTo(x, y(1110)); g.stroke(); }
    const fold = g.createLinearGradient(0, 0, W, 0);
    [[0, .35], [.28, 0], [.4, .25], [.55, 0], [.72, .22], [1, .4]].forEach(([s, a]) => fold.addColorStop(s, `rgba(0,0,0,${a})`));
    g.fillStyle = fold; g.fillRect(0, 0, W, H);
    g.restore();
    g.strokeStyle = '#fbf6ec'; g.lineWidth = 20; g.lineCap = 'round';
    g.beginPath(); g.moveTo(318, y(868)); g.quadraticCurveTo(500, y(962), 682, y(868)); g.stroke();
  }
  function portrait(g, list, withShave) {
    g.clearRect(0, 0, W, H);
    g.drawImage(man, 0, TOP, 1000, 1100);
    if (withShave) g.drawImage(shaved, 0, 0);
    drawHair(g, list);
    cape(g);
  }

  /* ---------- tools ---------- */
  const TOOLS = [
    { id: 'long', name: 'Scissors', note: 'a light trim', len: 46, r: 60 },
    { id: 'g3', name: 'Guard 3', note: 'neat and full', len: 24, r: 52 },
    { id: 'g1', name: 'Guard 1', note: 'tight', len: 0, r: 46 },
    { id: 'foil', name: 'Foil', note: 'skin fade', len: 0, r: 40, shave: .16 },
    { id: 'razor', name: 'Razor', note: 'cut a line', len: 0, r: 9, shave: 1 }
  ];
  let tool = TOOLS[1];
  TOOLS.forEach(t => {
    const b = el('button', 'tool', `<b>${t.name}</b><span>${t.note}</span>`); b.type = 'button';
    b.setAttribute('aria-pressed', t === tool);
    b.onclick = () => { tool = t; $$('.tool').forEach(x => x.setAttribute('aria-pressed', x === b)); draw(); };
    $('#tools').append(b);
  });

  const cv = $('#head'), g = cv.getContext('2d');
  let falling = [], settled = [], lastT = 0, cut = 0, cursor = null, pending = false, down = false, lastPt = null, touched = false;
  const clippings = [];
  function draw() {
    if (pending) return;
    pending = true;
    requestAnimationFrame(() => {
      pending = false;
      const now = performance.now(), dt = Math.min(.05, (now - (lastT || now)) / 1000); lastT = now;
      portrait(g, strands, true);
      const curl = f => { g.save(); g.translate(f.x, f.y); g.rotate(f.a); g.strokeStyle = SHADES[f.shade]; g.lineWidth = 5; g.lineCap = 'round'; g.beginPath(); g.arc(0, 0, f.r, 0, 3.6); g.stroke(); g.restore(); };
      settled.forEach(curl);
      for (const f of falling) { curl(f); f.vy += 2200 * dt; f.y += f.vy * dt; f.x += f.vx * dt; f.a += 6 * dt; if (f.y >= f.land) { f.y = f.land; f.done = true; if (settled.length < 260) settled.push(f); } }
      falling = falling.filter(f => !f.done);
      if (cursor) drawTool();
      if (falling.length) draw(); else lastT = 0;
    });
  }
  function drawTool() {
    const [x, y] = cursor;
    g.save(); g.translate(x, y);
    g.strokeStyle = '#fbf6ec'; g.lineWidth = 4; g.setLineDash([10, 8]); g.beginPath(); g.arc(0, 0, tool.r, 0, 7); g.stroke(); g.setLineDash([]);
    g.rotate(-.5);
    g.strokeStyle = '#17181c'; g.lineWidth = 5;
    if (tool.id === 'long') {
      g.strokeStyle = '#e7e9ee'; g.lineWidth = 11; g.beginPath(); g.moveTo(-40, -22); g.lineTo(70, 40); g.moveTo(-40, 22); g.lineTo(70, -40); g.stroke();
      g.strokeStyle = '#b52a25'; g.lineWidth = 12; g.beginPath(); g.arc(88, 52, 20, 0, 7); g.stroke(); g.beginPath(); g.arc(88, -52, 20, 0, 7); g.stroke();
    } else if (tool.id === 'razor') {
      g.fillStyle = '#e7e9ee'; g.beginPath(); g.roundRect(0, -6, 96, 30, 6); g.fill(); g.stroke(); g.fillStyle = '#17181c'; g.beginPath(); g.roundRect(80, 22, 96, 18, 9); g.fill();
    } else {
      g.fillStyle = '#e7e9ee'; g.beginPath(); g.moveTo(-34, 4); for (let i = 0; i < 8; i++) { g.lineTo(-34 + i * 9 + 3, -14); g.lineTo(-34 + i * 9 + 8, 4); } g.lineTo(40, 24); g.lineTo(-34, 24); g.closePath(); g.fill(); g.stroke();
      g.fillStyle = tool.id === 'foil' ? '#c9a24a' : '#b52a25'; g.beginPath(); g.roundRect(-36, 24, 78, 140, [10, 10, 36, 36]); g.fill(); g.stroke();
      g.fillStyle = '#fbf6ec'; g.font = '30px Alfa, serif'; g.textAlign = 'center'; g.fillText(tool.id === 'g3' ? '3' : tool.id === 'g1' ? '1' : '0', 3, 100);
    }
    g.restore();
  }
  function shaveAt(x, y) {
    const t = canvas(W, H), c = t.getContext('2d');
    const grad = c.createRadialGradient(x, y, tool.r * (tool.id === 'razor' ? .7 : .1), x, y, tool.r);
    grad.addColorStop(0, skin); grad.addColorStop(1, 'rgba(76,74,76,0)');
    c.fillStyle = grad; c.beginPath(); c.arc(x, y, tool.r, 0, 7); c.fill();
    c.globalCompositeOperation = 'destination-in'; c.drawImage(hairMask, 0, 0);
    sh.globalAlpha = tool.shave; sh.drawImage(t, 0, 0); sh.globalAlpha = 1;
  }
  function trim(s, len, spawn) {
    if (s.len <= len) return 0;
    const lost = s.len - len;
    if (spawn && lost > 12 && !rm && falling.length < 120 && Math.random() < .35) {
      const i = Math.min(s.pts.length / 2 - 1, Math.ceil(s.len / 5));
      const x = s.pts[i * 2], y = s.pts[i * 2 + 1];
      // land on the cape: its top edge dips in the middle, so aim below it
      falling.push({ x, y, vx: (Math.random() - .5) * 260, vy: -Math.random() * 200, a: Math.random() * 6, r: 6 + Math.random() * 9, shade: s.shade, land: Math.max(y + 20, TOP + 960 + Math.random() * 130) });
    }
    s.len = len; cut += lost; return lost;
  }
  function cutAt(x, y) {
    let hit = 0;
    for (const s of strands) {
      // the nearest point of the visible strand decides how short it can go
      const n = Math.min(s.pts.length / 2, Math.ceil(s.len / 5) + 1);
      for (let i = 0; i < n; i += 2) {
        const dx = s.pts[i * 2] - x, dy = s.pts[i * 2 + 1] - y;
        if (dx * dx + dy * dy < tool.r * tool.r) { hit += trim(s, tool.id === 'razor' ? 0 : tool.len, true); break; }
      }
    }
    if (tool.shave) shaveAt(x, y);
    if (hit || tool.shave) { touched = true; buzzHit(); }
  }
  const at = e => { const r = cv.getBoundingClientRect(); return [(e.clientX - r.left) / r.width * W, (e.clientY - r.top) / r.height * H]; };
  function stroke(p) {
    const from = lastPt || p, n = Math.max(1, Math.ceil(Math.hypot(p[0] - from[0], p[1] - from[1]) / (tool.id === 'razor' ? 6 : 26)));
    for (let i = 1; i <= n; i++) cutAt(from[0] + (p[0] - from[0]) * i / n, from[1] + (p[1] - from[1]) * i / n);
    lastPt = p;
  }
  cv.addEventListener('pointerdown', e => { e.preventDefault(); if (auto) return; down = true; lastPt = null; try { cv.setPointerCapture(e.pointerId); } catch (_) { } cursor = at(e); buzz(true); stroke(cursor); draw(); });
  cv.addEventListener('pointermove', e => { cursor = at(e); if (down) stroke(cursor); draw(); });
  const up = e => { if (!down) { if (e.type === 'pointerleave') { cursor = null; draw(); } return; } down = false; buzz(false); if (e.pointerType !== 'mouse') cursor = null; report(); draw(); };
  cv.addEventListener('pointerup', up); cv.addEventListener('pointercancel', up); cv.addEventListener('pointerleave', up);

  const total = () => strands.reduce((a, s) => a + s.max, 0);
  const progress = () => 1 - strands.reduce((a, s) => a + s.len, 0) / total();
  function report(msg) {
    const p = progress();
    $('#status').textContent = msg || (!touched ? 'Untouched. Bold of him.' : p < .12 ? 'A nibble. Keep going.' : p < .35 ? 'There is a face in there.' : p < .62 ? 'He is starting to trust you.' : p < .85 ? 'Looking dangerous.' : 'Sharp. Sunday sharp.');
    pile();
  }

  /* ---------- clipper sound ---------- */
  let ac, gain, soundOn = false;
  function buzz(on) {
    if (!soundOn || !ac) return;
    gain.gain.setTargetAtTime(on ? .05 : 0, ac.currentTime, .03);
  }
  function buzzHit() { if (soundOn && ac) { gain.gain.setTargetAtTime(.12, ac.currentTime, .01); gain.gain.setTargetAtTime(down ? .05 : 0, ac.currentTime + .08, .05); } }
  $('#sound').onclick = e => {
    soundOn = !soundOn;
    const C = window.AudioContext || window.webkitAudioContext;
    if (soundOn && !ac && C) {
      ac = new C(); gain = ac.createGain(); gain.gain.value = 0;
      const f = ac.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = 1400;
      [[118, 'sawtooth'], [121, 'square']].forEach(([hz, type]) => { const o = ac.createOscillator(); o.type = type; o.frequency.value = hz; o.connect(f); o.start(); });
      f.connect(gain); gain.connect(ac.destination);
    }
    if (ac) { ac.resume(); if (!soundOn) gain.gain.value = 0; }
    e.target.setAttribute('aria-pressed', soundOn); e.target.textContent = `Clipper sound: ${soundOn ? 'on' : 'off'}`;
  };

  /* ---------- styles off the wall ---------- */
  // each style says how long a strand may stay, and where the skin fade goes
  const toLine = (s, y) => s.dy < -.15 ? clamp((s.y - y) / -s.dy, 0, s.max) : 0;
  const toDome = (s, rx, ry) => { let L = 0; while (L < s.max && ((s.x + s.dx * L - 482) / rx) ** 2 + ((s.y + s.dy * L - 330) / ry) ** 2 < 1) L += 4; return L; };
  const STYLES = [
    { name: 'Low fade', hair: s => s.y > 270 && Math.abs(s.x - 482) > 170 ? 0 : 16, beard: s => s.y > 680 ? 18 : 6, fade: 300, say: 'The low fade. Never wrong.' },
    { name: 'High top', hair: s => Math.abs(s.x - 482) > 188 || s.y > 215 ? 0 : toLine({ ...s, dy: Math.min(s.dy, -.72), max: 150 }, -22), beard: () => 8, fade: 262, tall: true, say: 'High top. Somebody call the nineties.' },
    { name: 'Round', hair: s => toDome(s, 300, 322), beard: s => toBeard(s, 34), fade: 0, say: 'Shaped up and round as a halo.' },
    { name: 'Clean face', hair: s => s.max, beard: () => 0, fade: 0, face: true, say: 'All the hair, none of the beard.' },
    { name: 'Full beard', hair: () => 0, beard: s => s.max * .85, fade: 330, say: 'Short up top, serious below.' }
  ];
  const toBeard = (s, keep) => Math.min(s.max, keep);
  let auto = 0;
  function regrow(done) {
    const start = strands.map(s => s.len);
    sh.clearRect(0, 0, W, H); falling = []; settled = [];
    const finish = () => { strands.forEach(s => { s.len = s.max; }); cut = 0; touched = false; draw(); pile(true); done && done(); };
    if (rm) { finish(); return; }
    const t0 = performance.now();
    const step = now => { const p = clamp((now - t0) / 600, 0, 1); strands.forEach((s, i) => s.len = start[i] + (s.max - start[i]) * p); draw(); if (p < 1) requestAnimationFrame(step); else finish(); };
    requestAnimationFrame(step);
  }
  function fadeSides(line, both) {
    const keep = tool;
    tool = { r: 62, shave: .22, id: 'foil' };
    for (let y = line; y <= 400; y += 24) { const strength = clamp((y - line) / 90, .15, 1); tool.shave = .3 * strength; shaveAt(268, y + TOP); shaveAt(706, y + TOP); }
    tool = keep;
  }
  function wear(style) {
    if (auto) return;
    auto = 1; $$('#styles button').forEach(b => b.disabled = true);
    $('#status').textContent = 'Sit still.';
    regrow(() => {
      // targets for tall styles may be longer than what grew, so let those strands reach
      const goal = strands.map(s => {
        if (style.tall && s.kind === 'hair' && Math.abs(s.x - 482) < 190 && s.y <= 215) return reach(s, -22);
        return Math.max(0, s.kind === 'hair' ? style.hair(s) : style.beard(s));
      });
      const finish = () => {
        strands.forEach((s, i) => { cut += Math.max(0, s.len - goal[i]); s.len = goal[i]; });
        if (style.fade) fadeSides(style.fade);
        if (style.face) shaveFace();
        auto = 0; touched = true; cursor = null; $$('#styles button').forEach(b => b.disabled = false);
        buzz(false); report(style.say); draw();
      };
      if (rm) { finish(); return; }
      const t0 = performance.now(); down = true; buzz(true);
      const step = now => {
        const p = clamp((now - t0) / 2200, 0, 1);
        const edge = p * 5, row = Math.min(4, edge | 0), f = edge - row;
        const x = 170 + (row % 2 ? 1 - f : f) * 640, y = TOP + 80 + row * 170;
        cursor = [x, y];
        strands.forEach((s, i) => { const sy = s.y + TOP; if (sy < y - 85 || (sy < y + 85 && (row % 2 ? s.x > x : s.x < x))) trim(s, goal[i], true); });
        draw();
        if (p < 1) requestAnimationFrame(step); else { down = false; finish(); }
      };
      requestAnimationFrame(step);
    });
  }
  function reach(s, line) {
    // stand the strand up and give it enough length to meet a flat top
    s.dx = (s.x - 482) / 1400 + (rnd(s.x | 0) - .5) * .12; s.dy = -1;
    const L = s.y - line, steps = Math.ceil(L / 5) + 2;
    s.pts = [s.x, s.y + TOP];
    for (let i = 1; i <= steps; i++) { const t = i * 5; s.pts.push(s.x + s.dx * t + Math.sin(t * .6 + s.x) * 4.5, s.y + TOP - t + Math.cos(t * .6 + s.x) * 2); }
    s.stood = true; s.len = L;
    return L;
  }
  const original = strands.map(s => ({ dx: s.dx, dy: s.dy, pts: s.pts }));
  function sitDown() { strands.forEach((s, i) => { if (s.stood) { Object.assign(s, original[i]); s.stood = false; s.len = Math.min(s.len, s.max); } }); }
  function shaveFace() {
    const t = canvas(W, H), c = t.getContext('2d');
    c.filter = 'blur(10px)'; c.fillStyle = skin;
    c.beginPath(); BEARD.forEach(([x, y], i) => c[i ? 'lineTo' : 'moveTo'](x, y + TOP)); c.closePath(); c.fill();
    sh.globalAlpha = .62; sh.drawImage(t, 0, 0); sh.globalAlpha = 1;
  }
  STYLES.forEach(st => { const b = el('button', '', st.name); b.type = 'button'; b.onclick = () => { sitDown(); wear(st); }; $('#styles').append(b); });
  $('#regrow').onclick = () => { if (auto) return; sitDown(); regrow(() => report('Six weeks later. Here we go again.')); };

  /* ---------- the floor ---------- */
  const fc = $('#tiles'), f = fc.getContext('2d');
  // phones get a tall floor so every edge is in reach of the broom
  const FW = innerWidth < 700 ? 720 : 1200, FH = innerWidth < 700 ? 880 : 560;
  fc.width = FW; fc.height = FH;
  const hairs = canvas(FW, FH), hg = hairs.getContext('2d');
  let curls = [], onFloor = 0, broom = null, sweeping = false, check = 0;
  function pile(reset) {
    if (sweeping) return;
    const want = reset ? 140 : clamp(140 + Math.round(cut / 90), 140, 1100);
    if (!reset && want <= onFloor) return;
    if (reset) curls = [];
    for (let i = curls.length; i < want; i++) {
      const a = rnd(i + 3) * 6.3, d = Math.pow(rnd(i + 4), .75);
      curls.push({ x: FW / 2 + Math.cos(a) * d * FW * .43, y: FH / 2 + Math.sin(a) * d * FH * .39, r: 7 + rnd(i + 5) * 16, a: rnd(i + 6) * 6.3, shade: i % 9 === 0 ? 2 : i % 2 });
    }
    onFloor = want;
    paintCurls();
    $('#swept').textContent = 0; drawFloor();
  }
  function paintCurls() {
    hg.clearRect(0, 0, FW, FH); hg.lineCap = 'round';
    for (const c of curls) { hg.strokeStyle = SHADES[c.shade]; hg.lineWidth = c.shade === 2 ? 2.5 : 4.5; hg.beginPath(); hg.arc(c.x, c.y, c.r, c.a, c.a + 3.8); hg.stroke(); }
  }
  function drawFloor() {
    for (let x = 0; x < FW / 80; x++) for (let y = 0; y < FH / 80; y++) { f.fillStyle = (x + y) % 2 ? '#e8e1d2' : '#cfe3da'; f.fillRect(x * 80, y * 80, 80, 80); }
    f.drawImage(hairs, 0, 0);
    if (!broom) return;
    f.save(); f.translate(broom[0], broom[1]); f.rotate(broom[2] || 0);
    f.strokeStyle = '#8a5a2b'; f.lineWidth = 18; f.lineCap = 'round'; f.beginPath(); f.moveTo(-20, -10); f.lineTo(-240, -260); f.stroke();
    f.fillStyle = '#b52a25'; f.strokeStyle = '#17181c'; f.lineWidth = 5; f.beginPath(); f.roundRect(-26, -90, 52, 180, 12); f.fill(); f.stroke();
    f.strokeStyle = '#c99a4a'; f.lineWidth = 4; for (let i = -80; i <= 80; i += 9) { f.beginPath(); f.moveTo(26, i); f.lineTo(66, i + (i % 2 ? 5 : -3)); f.stroke(); }
    f.restore();
  }
  const fat = e => { const r = fc.getBoundingClientRect(); return [(e.clientX - r.left) / r.width * FW, (e.clientY - r.top) / r.height * FH]; };
  function sweep(p) {
    const prev = broom || p, dx = p[0] - prev[0], dy = p[1] - prev[1], d = Math.hypot(dx, dy);
    broom = [p[0], p[1], d > 4 ? Math.atan2(dy, dx) : prev[2] || 0];
    if (d > 1) {
      const ux = dx / d, uy = dy / d;
      for (const c of curls) {
        const rx = c.x - p[0], ry = c.y - p[1], ahead = rx * ux + ry * uy, side = Math.abs(rx * -uy + ry * ux);
        if (side < 100 && ahead < 60 && ahead > -30 - d) { const push = 62 - ahead; c.x += ux * push; c.y += uy * push; c.a += .4; }
      }
      curls = curls.filter(c => c.x > -10 && c.x < FW + 10 && c.y > -10 && c.y < FH + 10);
      paintCurls();
      if (!check) check = setTimeout(() => { check = 0; const left = curls.length / onFloor; const v = Math.round(clamp((1 - left) / .97, 0, 1) * 100); $('#swept').textContent = v; }, 100);
    }
    drawFloor();
  }
  let sweepDown = false;
  fc.addEventListener('pointerdown', e => { e.preventDefault(); sweepDown = true; sweeping = true; broom = null; try { fc.setPointerCapture(e.pointerId); } catch (_) { } sweep(fat(e)); });
  fc.addEventListener('pointermove', e => sweepDown && sweep(fat(e)));
  const lift = () => sweepDown = false;
  fc.addEventListener('pointerup', lift); fc.addEventListener('pointercancel', lift);

  /* ---------- the strop ---------- */
  const leather = $('#leather'), razor = $('#razor');
  let pos = .5, dir = 0, run = 0, strokes = 0, holding = false;
  const EDGE = ['Dull as a butter knife.', 'Again. Spine first.', 'There is a whisper of an edge.', 'Getting keen.', 'It would take the hair off your arm.', 'Sharp enough. Put it down gently.'];
  function slide(p) {
    p = clamp(p, 0, 1);
    const d = p - pos; pos = p;
    razor.style.left = `calc(110px + ${p} * (100% - 220px))`;
    razor.setAttribute('aria-valuenow', Math.round(p * 100));
    if (!d) return;
    const now = Math.sign(d);
    if (now !== dir) { if (run > .45) { strokes++; sharpen(); } dir = now; run = 0; razor.classList.toggle('flip', now < 0); }
    run += Math.abs(d);
    if (run > .7 && !razor.dataset.counted) { razor.dataset.counted = 1; }
  }
  function sharpen() {
    const v = clamp(strokes / 10, 0, 1);
    $('#edgeFill').style.width = v * 100 + '%';
    $('#edgeNote').textContent = EDGE[Math.min(5, Math.floor(v * 5))];
  }
  const sx = e => { const r = leather.getBoundingClientRect(); return (e.clientX - r.left - 110) / (r.width - 220); };
  razor.addEventListener('pointerdown', e => { e.preventDefault(); holding = true; try { razor.setPointerCapture(e.pointerId); } catch (_) { } });
  razor.addEventListener('pointermove', e => holding && slide(sx(e)));
  const letGo = () => holding = false;
  razor.addEventListener('pointerup', letGo); razor.addEventListener('pointercancel', letGo);
  razor.addEventListener('keydown', e => { if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') { e.preventDefault(); slide(pos + (e.key === 'ArrowRight' ? .25 : -.25)); } });

  /* ---------- the mirror ---------- */
  const before = $('#before').getContext('2d'), after = $('#after').getContext('2d');
  const full = canvas(W, H), fg = full.getContext('2d');
  const crop = (to, src) => { to.clearRect(0, 0, 500, 560); to.drawImage(src, 40, 0, 920, 1030, 0, 0, 500, 560); };
  let walkedIn = false;
  function mirror() {
    if (!walkedIn) {
      const fresh = strands.map((s, i) => ({ ...s, ...original[i], len: s.max }));
      portrait(fg, fresh, false); crop(before, full); walkedIn = true;
    }
    portrait(fg, strands, true); crop(after, full);
    const p = progress();
    $('#verdict').textContent = !touched ? 'Same man. Scroll back up and pick up the clippers.' : p < .35 ? 'A tidy up. Subtle work.' : p < .8 ? 'That is a proper haircut.' : 'He is not going to recognise himself.';
  }
  new IntersectionObserver(es => es.forEach(e => e.isIntersecting && mirror()), { rootMargin: '100px' }).observe($('.mirrors'));
  new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { sweeping = false; broom = null; pile(); drawFloor(); } }), { rootMargin: '100px' }).observe(fc);

  /* ---------- booking and sign ---------- */
  let barber = 'Ray', slot = '11:30';
  [['Ray', 'fades'], ['Nia', 'designs'], ['Big Lou', 'beards']].forEach(([n, k]) => {
    const b = el('button', '', `<b>${n}</b>${k}`); b.type = 'button'; b.setAttribute('aria-pressed', n === barber);
    b.onclick = () => { barber = n; $$('#barbers button').forEach(x => x.setAttribute('aria-pressed', x === b)); };
    $('#barbers').append(b);
  });
  ['9:30', '11:30', '1:00', '3:15', '5:45'].forEach(t => {
    const b = el('button', '', t); b.type = 'button'; b.setAttribute('aria-pressed', t === slot);
    b.onclick = () => { slot = t; $$('#slots button').forEach(x => x.setAttribute('aria-pressed', x === b)); };
    $('#slots').append(b);
  });
  $('#form').addEventListener('submit', e => { e.preventDefault(); const n = $('#name').value.trim(); $('#sent').textContent = n ? `Done, ${n}. ${barber} has you at ${slot}.` : 'Tell us your name first.'; });
  $('#sign').onclick = e => { const b = e.currentTarget; b.setAttribute('aria-pressed', b.getAttribute('aria-pressed') !== 'true'); };

  /* ---------- scroll ---------- */
  const bar = () => $('.top').classList.toggle('stuck', scrollY > 40);
  addEventListener('scroll', bar, { passive: true }); bar();
  if (!rm && gs) {
    gs.fromTo('.photo-break img', { scale: 1.22, yPercent: -5 }, { scale: 1.04, yPercent: 5, ease: 'none', scrollTrigger: { trigger: '.photo-break', start: 'top bottom', end: 'bottom top', scrub: true } });
    gs.from('.menu li', { x: i => i % 2 ? 90 : -90, opacity: 0, stagger: .08, duration: .6, ease: 'power3.out', scrollTrigger: { trigger: '.menu ul', start: 'top 80%' } });
    gs.from('.room figure', { y: 140, opacity: 0, stagger: .12, duration: .8, ease: 'power3.out', scrollTrigger: { trigger: '.room', start: 'top 80%' } });
    gs.from('.words figure', { scale: .7, rotation: i => (i - 1) * 9, opacity: 0, stagger: .1, duration: .7, ease: 'back.out(1.7)', scrollTrigger: { trigger: '.words', start: 'top 78%' } });
  }

  /* ---------- reveal: the pole parts ---------- */
  const screen = $('.pole-screen');
  const done = () => { root.classList.remove('poled'); screen.remove(); window.__ready = true; };
  const loaded = new Promise((res, rej) => { man.onload = res; man.onerror = rej; man.src = 'img/man.webp'; });
  const fonts = document.fonts ? document.fonts.ready : Promise.resolve();
  Promise.all([loaded, fonts]).then(() => {
    const s = canvas(1000, 1100), c = s.getContext('2d'); c.drawImage(man, 0, 0);
    const d = c.getImageData(470, 232, 60, 40).data; let r = 0, gg = 0, b = 0, n = 0;
    for (let i = 0; i < d.length; i += 4) { r += d[i]; gg += d[i + 1]; b += d[i + 2]; n++; }
    skin = `rgb(${r / n | 0},${gg / n | 0},${b / n | 0})`;
    draw(); pile(true);
    if (rm || !gs || !root.classList.contains('poled') || scrollY > 60) { done(); return; }
    gs.timeline({ delay: .7 })
      .to('.pole-screen p', { scale: 0, duration: .35, ease: 'back.in(2)' })
      .to('.pole-screen i', { xPercent: i => i ? 101 : -101, duration: .8, ease: 'power3.inOut' }, '-=.05')
      .from('.seat', { y: 260, duration: .9, ease: 'back.out(1.2)' }, '-=.55')
      .from('.tile-sun', { scale: 0, duration: .8, ease: 'back.out(1.6)' }, '<')
      .from('.intro > *', { x: -60, opacity: 0, stagger: .08, duration: .45 }, '-=.6')
      .from('.tool, .styles button', { x: 60, opacity: 0, stagger: .035, duration: .4 }, '<')
      .add(done);
  }).catch(done);
  addEventListener('load', () => ST && ST.refresh());
})();
