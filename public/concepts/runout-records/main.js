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
  const rnd = i => { const x = Math.sin(i * 77.7 + 5.1) * 43758.5453; return x - Math.floor(x); };
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));

  /* ---------- the records ---------- */
  const LPS = [
    { title: 'Night Bus Home', artist: 'The Velour Hours', price: 24, bg: '#e8472b', fg: '#fbf3df', alt: '#151210', art: 'sun', bpm: 84, root: 110, chord: [0, 3, 7, 10] },
    { title: 'Corner Store Soul', artist: 'Marlene Fontaine', price: 32, bg: '#f2b134', fg: '#151210', alt: '#14665e', art: 'rings', bpm: 96, root: 130.8, chord: [0, 4, 7, 11] },
    { title: 'Glass Elevator', artist: 'Pale Antenna', price: 19, bg: '#14665e', fg: '#fbf3df', alt: '#f2b134', art: 'bars', bpm: 112, root: 98, chord: [0, 3, 7, 12] },
    { title: 'Low Rider Lullaby', artist: 'Tito Vance Trio', price: 41, bg: '#2b2a6b', fg: '#fbf3df', alt: '#e8472b', art: 'hills', bpm: 72, root: 87.3, chord: [0, 4, 7, 10] },
    { title: 'Paper Planes at Dusk', artist: 'June & the Static', price: 22, bg: '#fbf3df', fg: '#151210', alt: '#e8472b', art: 'tri', bpm: 104, root: 146.8, chord: [0, 4, 7, 9] },
    { title: 'Motor City Rain', artist: 'Delphine Okoro', price: 28, bg: '#151210', fg: '#f2b134', alt: '#8f7be0', art: 'rain', bpm: 90, root: 103.8, chord: [0, 3, 7, 10] }
  ];
  function cover(r, label) {
    const { bg, fg, alt, art } = r;
    let s = '';
    if (art === 'sun') s = Array.from({ length: 6 }, (_, i) => `<circle cx="150" cy="185" r="${130 - i * 22}" fill="${i % 2 ? bg : fg}"/>`).join('') + `<rect y="185" width="300" height="115" fill="${alt}"/>`;
    if (art === 'rings') s = [[96, 120], [204, 120], [150, 200]].map(([x, y], i) => `<circle cx="${x}" cy="${y}" r="72" fill="none" stroke="${i === 1 ? alt : fg}" stroke-width="22"/>`).join('');
    if (art === 'bars') s = Array.from({ length: 11 }, (_, i) => `<rect x="${18 + i * 25}" y="${60 + rnd(i) * 130}" width="15" height="300" fill="${i % 3 ? fg : alt}"/>`).join('');
    if (art === 'hills') s = `<circle cx="214" cy="96" r="46" fill="${alt}"/><path d="M0 210Q80 110 160 200T300 170V300H0Z" fill="${fg}" opacity=".85"/><path d="M0 250Q110 180 200 250T300 235V300H0Z" fill="${alt}"/>`;
    if (art === 'tri') s = `<path d="M30 190L260 70L170 230Z" fill="${alt}"/><path d="M30 190L170 230L150 262Z" fill="${fg}"/><path d="M10 226Q90 250 130 215" fill="none" stroke="${fg}" stroke-width="3" stroke-dasharray="8 8"/>`;
    if (art === 'rain') s = Array.from({ length: 60 }, (_, i) => `<path d="M${rnd(i) * 320} ${40 + rnd(i + 9) * 220}l-14 34" stroke="${i % 4 ? alt : fg}" stroke-width="5" stroke-linecap="round"/>`).join('');
    const text = label ? `<circle cx="150" cy="150" r="9" fill="#151210"/>` : `<text x="16" y="34" font-family="Bungee, sans-serif" font-size="${r.title.length > 17 ? 17 : 21}" fill="${fg}" stroke="${bg}" stroke-width="5" paint-order="stroke">${r.title.replace('&', '&amp;')}</text><text x="16" y="284" font-family="Sometype, monospace" font-weight="700" font-size="15" fill="${fg}" stroke="${bg}" stroke-width="5" paint-order="stroke">${r.artist.replace('&', '&amp;')}</text>`;
    return `<svg viewBox="0 0 300 300" aria-hidden="true"><rect width="300" height="300" fill="${bg}"/>${s}${text}</svg>`;
  }

  /* ---------- sound ---------- */
  let ac, master, analyser, crackleGain, scratchGain, scratchFilter, noise, soundOn = false;
  function audio() {
    if (ac) return;
    const C = window.AudioContext || window.webkitAudioContext; if (!C) return;
    ac = new C();
    master = ac.createGain(); master.gain.value = 0;
    analyser = ac.createAnalyser(); analyser.fftSize = 512;
    master.connect(analyser); analyser.connect(ac.destination);
    noise = ac.createBuffer(1, ac.sampleRate * 2, ac.sampleRate);
    const d = noise.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    // crackle: sparse clicks
    const crackle = ac.createBuffer(1, ac.sampleRate * 3, ac.sampleRate), c = crackle.getChannelData(0);
    for (let i = 0; i < 260; i++) { const at = Math.random() * (c.length - 40) | 0, v = .2 + Math.random() * .8; for (let k = 0; k < 30; k++) c[at + k] = v * (Math.random() * 2 - 1) * (1 - k / 30); }
    const src = ac.createBufferSource(); src.buffer = crackle; src.loop = true;
    crackleGain = ac.createGain(); crackleGain.gain.value = 0; src.connect(crackleGain); crackleGain.connect(master); src.start();
    const s = ac.createBufferSource(); s.buffer = noise; s.loop = true;
    scratchFilter = ac.createBiquadFilter(); scratchFilter.type = 'bandpass'; scratchFilter.Q.value = 5;
    scratchGain = ac.createGain(); scratchGain.gain.value = 0;
    s.connect(scratchFilter); scratchFilter.connect(scratchGain); scratchGain.connect(master); s.start();
  }
  const soundBtn = $('#sound');
  function setSound(on) {
    soundOn = on; if (on) audio();
    if (!ac) return;
    if (on) ac.resume();
    master.gain.setTargetAtTime(on ? .5 : 0, ac.currentTime, .05);
    soundBtn.setAttribute('aria-pressed', on); soundBtn.textContent = on ? 'Sound on' : 'Sound off';
  }
  soundBtn.onclick = () => setSound(!soundOn);
  function tone(freq, t, len, type, vol, cut) {
    const o = ac.createOscillator(), g = ac.createGain(), f = ac.createBiquadFilter();
    o.type = type; o.frequency.setValueAtTime(freq, t); f.type = 'lowpass'; f.frequency.value = cut || 2400;
    g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol, t + .012); g.gain.exponentialRampToValueAtTime(.001, t + len);
    o.connect(f); f.connect(g); g.connect(master); o.start(t); o.stop(t + len + .05);
  }
  function kick(t) { const o = ac.createOscillator(), g = ac.createGain(); o.frequency.setValueAtTime(140, t); o.frequency.exponentialRampToValueAtTime(42, t + .14); g.gain.setValueAtTime(.9, t); g.gain.exponentialRampToValueAtTime(.001, t + .24); o.connect(g); g.connect(master); o.start(t); o.stop(t + .3); }
  function hiss(t, len, hp, vol) { const s = ac.createBufferSource(), f = ac.createBiquadFilter(), g = ac.createGain(); s.buffer = noise; f.type = 'highpass'; f.frequency.value = hp; g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(.001, t + len); s.connect(f); f.connect(g); g.connect(master); s.start(t, Math.random()); s.stop(t + len); }
  const semi = (f, n) => f * Math.pow(2, n / 12);

  /* ---------- clock: one scheduler for deck and lathe ---------- */
  let mode = null, step = 0, nextAt = 0, current = 0;
  const grid = [[1, 0, 0, 0, 0, 0, 0, 0, 1, 0, 1, 0, 0, 0, 0, 0], [0, 0, 0, 0, 1, 0, 0, 0, 0, 0, 0, 0, 1, 0, 0, 0], [1, 0, 1, 0, 1, 0, 1, 0, 1, 0, 1, 0, 1, 0, 1, 1], [1, 0, 0, 1, 0, 0, 1, 0, 0, 0, 1, 0, 0, 0, 0, 0]].map(r => r.map(Boolean));
  const BASS = [0, 0, 0, 3, 3, 3, 5, 5, 7, 7, 10, 7, 5, 5, 3, 3];
  function playStep(i, t) {
    if (mode === 'deck') {
      const r = LPS[current];
      if (i % 8 === 0) kick(t); if (i % 8 === 4) hiss(t, .16, 1500, .32); if (i % 2 === 0) hiss(t, .035, 7000, .14);
      if (i % 4 === 0 || i === 10) tone(semi(r.root, BASS[i] % 8), t, .38, 'triangle', .45, 700);
      if (i === 0 || i === 7) r.chord.forEach((n, k) => tone(semi(r.root * 2, n), t + k * .018, 1.1, 'sine', .1));
      if (i % 3 === 2) tone(semi(r.root * 4, r.chord[(i + current) % 4]), t, .22, 'triangle', .07);
    } else if (mode === 'lathe') {
      if (grid[0][i]) kick(t); if (grid[1][i]) hiss(t, .16, 1400, .4); if (grid[2][i]) hiss(t, .035, 7500, .2); if (grid[3][i]) tone(semi(55, BASS[i]), t, .24, 'sawtooth', .3, 600);
    }
  }
  setInterval(() => {
    if (!mode) return;
    const bpm = mode === 'deck' ? LPS[current].bpm : 104, dur = 60 / bpm / 4;
    if (ac && soundOn) {
      if (nextAt < ac.currentTime) nextAt = ac.currentTime + .03;
      while (nextAt < ac.currentTime + .12) { playStep(step, nextAt); const s = step; setTimeout(() => mark(s), (nextAt - ac.currentTime) * 1000); nextAt += dur; step = (step + 1) % 16; }
    } else {
      const now = performance.now() / 1000;
      if (now >= nextAt) { mark(step); step = (step + 1) % 16; nextAt = now + dur; }
    }
  }, 25);
  function start(m) { mode = m; step = 0; nextAt = 0; }

  /* ---------- deck ---------- */
  const record = $('#record'), arm = $('#arm');
  let angle = 0, playing = false, grab = null, last = 0, lastMove = 0;
  function load(i) {
    current = i;
    $('#label').innerHTML = cover(LPS[i], true);
    $('#nowTitle').textContent = LPS[i].title; $('#nowArtist').textContent = LPS[i].artist;
  }
  function setPlaying(on) {
    playing = on;
    arm.classList.toggle('on', on); arm.setAttribute('aria-pressed', on);
    arm.setAttribute('aria-label', on ? 'Lift the needle' : 'Move the needle onto the record');
    if (on) { if (mode === 'lathe') stopBeat(); setSound(true); start('deck'); } else if (mode === 'deck') mode = null;
    if (crackleGain) crackleGain.gain.value = on ? .18 : 0;
    $('#deckHint').textContent = on ? 'Now scratch it. Tap the arm to lift.' : 'Tap the arm to play. Drag the record to scratch.';
  }
  arm.onclick = () => setPlaying(!playing);
  const angleAt = e => { const r = record.parentElement.getBoundingClientRect(); return Math.atan2(e.clientY - r.top - r.height / 2, e.clientX - r.left - r.width / 2) * 180 / Math.PI; };
  record.addEventListener('pointerdown', e => {
    e.preventDefault(); grab = angleAt(e); setSound(true);
    try { record.setPointerCapture(e.pointerId); } catch (_) { }
    if (master) { mode = null; }
  });
  record.addEventListener('pointermove', e => {
    if (grab === null) return;
    const a = angleAt(e); let d = a - grab; if (d > 180) d -= 360; if (d < -180) d += 360;
    grab = a; angle += d; record.style.transform = `rotate(${angle}deg)`; lastMove = performance.now();
    if (ac) { scratchFilter.frequency.setTargetAtTime(300 + Math.min(3600, Math.abs(d) * 220), ac.currentTime, .01); scratchGain.gain.setTargetAtTime(Math.min(.9, Math.abs(d) / 7), ac.currentTime, .01); }
  });
  const release = () => { if (grab === null) return; grab = null; if (scratchGain) scratchGain.gain.setTargetAtTime(0, ac.currentTime, .03); if (playing) start('deck'); };
  record.addEventListener('pointerup', release); record.addEventListener('pointercancel', release);

  const scope = $('#scope'), sg = scope.getContext('2d'), wave = new Uint8Array(256);
  let beatPulse = 0, heroSeen = true;
  new IntersectionObserver(es => es.forEach(e => heroSeen = e.isIntersecting)).observe($('.hero'));
  function frame(now) {
    const dt = Math.min(60, now - last); last = now;
    if (playing && grab === null && !rm) { angle += dt * .2; if (heroSeen) record.style.transform = `rotate(${angle}deg)`; }
    if (scratchGain && grab !== null && now - lastMove > 70) scratchGain.gain.setTargetAtTime(0, ac.currentTime, .02);
    if (heroSeen) {
      sg.clearRect(0, 0, 600, 90);
      if (analyser && soundOn) analyser.getByteTimeDomainData(wave);
      beatPulse *= .9;
      for (let i = 0; i < 60; i++) {
        const v = analyser && soundOn ? Math.abs(wave[i * 4] - 128) / 128 : playing ? beatPulse * rnd(i + (now / 90 | 0)) : 0;
        const h = 4 + v * 160;
        sg.fillStyle = i % 5 ? '#151210' : '#e8472b'; sg.fillRect(i * 10 + 2, 45 - h / 2, 6, h);
      }
    }
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);

  /* ---------- crate ---------- */
  const bin = $('#bin');
  let at = 0; const pile = new Set();
  const cards = LPS.map((r, i) => { const c = el('div', 'lp', cover(r)); bin.append(c); c.addEventListener('click', () => { if (i !== at) { at = i; flip(); } else pullOut(); }); return c; });
  function flip() {
    cards.forEach((c, i) => {
      const d = i - at;
      c.classList.remove('out');
      if (d < 0) { c.style.transform = `translateY(${30 + d * 2}px) rotateX(${-58 - d * 2}deg)`; c.style.zIndex = 30 + i; c.style.opacity = d < -3 ? 0 : 1; }
      else { c.style.transform = `translateY(${-d * 26}px) translateZ(${-d * 46}px) rotateX(${d ? 4 : 0}deg)`; c.style.zIndex = 20 - d; c.style.opacity = 1; }
    });
    const r = LPS[at];
    $('#tag').innerHTML = `<b>${r.title.replace('&', '&amp;')}</b>${r.artist.replace('&', '&amp;')}, $${r.price}${pile.has(at) ? ', in your pile' : ''}`;
    $('#back').disabled = at === 0; $('#fwd').disabled = at === LPS.length - 1;
  }
  function pullOut() {
    cards[at].classList.add('out'); pile.add(at); load(at);
    const total = [...pile].reduce((a, i) => a + LPS[i].price, 0);
    $('#keepers').textContent = `Your pile: ${pile.size} ${pile.size === 1 ? 'record' : 'records'}, $${total}. ${LPS[at].title} is on the deck.`;
    if (playing) start('deck');
  }
  $('#back').onclick = () => { at = Math.max(0, at - 1); flip(); };
  $('#fwd').onclick = () => { at = Math.min(LPS.length - 1, at + 1); flip(); };
  $('#pull').onclick = pullOut;
  bin.addEventListener('keydown', e => { if (e.key === 'ArrowRight') $('#fwd').click(); if (e.key === 'ArrowLeft') $('#back').click(); if (e.key === 'Enter') pullOut(); });
  let sx = null;
  bin.addEventListener('pointerdown', e => sx = e.clientX);
  bin.addEventListener('pointerup', e => { if (sx === null) return; const d = e.clientX - sx; sx = null; if (Math.abs(d) > 40) $(d < 0 ? '#fwd' : '#back').click(); });
  load(0); flip();

  /* ---------- clean the record ---------- */
  const dc = $('#dusty'), d = dc.getContext('2d');
  const base = el('canvas'), dirt = el('canvas'); base.width = base.height = dirt.width = dirt.height = 700;
  const bg = base.getContext('2d'), dg = dirt.getContext('2d');
  const probe = el('canvas'); probe.width = probe.height = 70; const pg = probe.getContext('2d', { willReadFrequently: true });
  const amount = () => { pg.clearRect(0, 0, 70, 70); pg.drawImage(dirt, 0, 0, 70, 70); const a = pg.getImageData(0, 0, 70, 70).data; let s = 0; for (let i = 3; i < a.length; i += 4) s += a[i]; return s; };
  let full = 1, spinA = 0, wiping = false, lastP = null, seed = 0, check = 0, cleanV = 0;
  function press() {
    bg.fillStyle = '#12100e'; bg.beginPath(); bg.arc(350, 350, 350, 0, 7); bg.fill();
    bg.lineWidth = 1;
    for (let r = 140; r < 340; r += 4) { bg.strokeStyle = r % 48 < 4 ? '#3a332d' : '#221e1a'; bg.beginPath(); bg.arc(350, 350, r, 0, 7); bg.stroke(); }
    for (const a of [.6, 3.7]) { const g = bg.createRadialGradient(350, 350, 130, 350, 350, 345); g.addColorStop(0, 'rgba(255,255,255,.06)'); g.addColorStop(1, 'rgba(255,255,255,.2)'); bg.fillStyle = g; bg.beginPath(); bg.moveTo(350, 350); bg.arc(350, 350, 344, a, a + .5); bg.fill(); }
    bg.fillStyle = '#14665e'; bg.beginPath(); bg.arc(350, 350, 122, 0, 7); bg.fill();
    bg.fillStyle = '#fbf3df'; bg.textAlign = 'center'; bg.font = '26px Bungee, sans-serif'; bg.fillText('RUNOUT', 350, 308); bg.font = '700 17px Sometype, monospace'; bg.fillText('side A, 33 rpm', 350, 408);
    bg.fillStyle = '#f2e6cc'; bg.beginPath(); bg.arc(350, 350, 11, 0, 7); bg.fill();
  }
  function dust() {
    seed += 97; dg.clearRect(0, 0, 700, 700);
    dg.save(); dg.beginPath(); dg.arc(350, 350, 348, 0, 7); dg.clip();
    dg.fillStyle = 'rgba(176,160,128,.5)'; dg.fillRect(0, 0, 700, 700);
    for (let i = 0; i < 2600; i++) { dg.fillStyle = i % 3 ? 'rgba(214,200,170,.8)' : 'rgba(120,102,72,.7)'; dg.beginPath(); dg.arc(rnd(i + seed) * 700, rnd(i + seed + 4000) * 700, .6 + rnd(i + 2) * 2.6, 0, 7); dg.fill(); }
    dg.strokeStyle = 'rgba(232,222,196,.7)'; dg.lineWidth = 1.3;
    for (let i = 0; i < 60; i++) { const x = rnd(i + seed + 7) * 700, y = rnd(i + seed + 8) * 700; dg.beginPath(); dg.moveTo(x, y); dg.quadraticCurveTo(x + 30 * rnd(i), y - 24, x + 46 * (rnd(i + 1) - .5), y + 40 * (rnd(i + 3) - .5)); dg.stroke(); }
    dg.restore(); full = amount(); cleanV = 0; grade(0);
  }
  function grade(v) {
    cleanV = v;
    $('#grade').textContent = v >= .97 ? 'Mint. Frame it.' : v > .75 ? 'Very good plus' : v > .5 ? 'Very good' : v > .25 ? 'Good, ish' : 'Poor';
    if (crackleGain && !playing) crackleGain.gain.value = wiping ? .9 * (1 - v) + .02 : 0;
  }
  function drawClean() {
    d.clearRect(0, 0, 700, 700);
    d.save(); d.translate(350, 350); d.rotate(spinA); d.drawImage(base, -350, -350); d.drawImage(dirt, -350, -350); d.restore();
    if (lastP && wiping) { d.save(); d.translate(lastP[0], lastP[1]); d.rotate(Math.atan2(lastP[1] - 350, lastP[0] - 350)); d.fillStyle = '#e8472b'; d.strokeStyle = '#151210'; d.lineWidth = 4; d.beginPath(); d.roundRect(-70, -24, 140, 48, 14); d.fill(); d.stroke(); d.restore(); }
  }
  function wipe() {
    if (!lastP) return;
    const dx = lastP[0] - 350, dy = lastP[1] - 350, c = Math.cos(-spinA), s = Math.sin(-spinA);
    const x = 350 + dx * c - dy * s, y = 350 + dx * s + dy * c, r = Math.hypot(dx, dy), a = Math.atan2(y - 350, x - 350);
    dg.globalCompositeOperation = 'destination-out'; dg.strokeStyle = 'rgba(0,0,0,.5)'; dg.lineWidth = 120; dg.lineCap = 'round';
    dg.beginPath(); dg.arc(350, 350, Math.max(1, r), a - .2, a + .2); dg.stroke();
    dg.globalCompositeOperation = 'source-over';
  }
  function cleanLoop() {
    if (!wiping) return;
    if (!rm) spinA += .06;
    wipe(); drawClean();
    if (!check) check = setTimeout(() => { check = 0; let v = clamp((1 - amount() / full) / .86, 0, 1); if (v >= .97) { dg.clearRect(0, 0, 700, 700); v = 1; drawClean(); } grade(v); }, 120);
    requestAnimationFrame(cleanLoop);
  }
  const dp = e => { const r = dc.getBoundingClientRect(); return [(e.clientX - r.left) / r.width * 700, (e.clientY - r.top) / r.height * 700]; };
  dc.addEventListener('pointerdown', e => { e.preventDefault(); lastP = dp(e); try { dc.setPointerCapture(e.pointerId); } catch (_) { } if (soundOn) audio(); if (!wiping) { wiping = true; cleanLoop(); } });
  dc.addEventListener('pointermove', e => { if (wiping) lastP = dp(e); });
  const lift = () => { wiping = false; if (crackleGain && !playing) crackleGain.gain.value = 0; drawClean(); };
  dc.addEventListener('pointerup', lift); dc.addEventListener('pointercancel', lift);
  $('#dirty').onclick = () => { dust(); drawClean(); };

  /* ---------- lathe sequencer ---------- */
  const lathe = $('#lathe'), NS = 'http://www.w3.org/2000/svg';
  const mk = (tag, attrs) => { const n = document.createElementNS(NS, tag); Object.entries(attrs).forEach(([k, v]) => n.setAttribute(k, v)); return n; };
  const COL = ['#e8472b', '#f2b134', '#3fb6a8', '#8f7be0'], NAMES = ['Kick', 'Snare', 'Hat', 'Bass'];
  const polar = (r, a) => `${(Math.sin(a) * r).toFixed(1)} ${(-Math.cos(a) * r).toFixed(1)}`;
  lathe.append(mk('circle', { r: 248, fill: '#0b0908', stroke: '#3a332d', 'stroke-width': 3 }));
  const slots = NAMES.map((name, ring) => Array.from({ length: 16 }, (_, i) => {
    const R = 240 - ring * 40, r = R - 36, a0 = i / 16 * Math.PI * 2 + .018, a1 = (i + 1) / 16 * Math.PI * 2 - .018;
    const p = mk('path', { d: `M${polar(R, a0)}A${R} ${R} 0 0 1 ${polar(R, a1)}L${polar(r, a1)}A${r} ${r} 0 0 0 ${polar(r, a0)}Z`, class: 'slot', role: 'button', tabindex: i === 0 ? 0 : -1, 'aria-label': `${name}, step ${i + 1}`, 'aria-pressed': grid[ring][i] });
    p.style.setProperty('--c', COL[ring]);
    const toggle = () => { grid[ring][i] = !grid[ring][i]; p.setAttribute('aria-pressed', grid[ring][i]); if (grid[ring][i] && soundOn && mode !== 'lathe') { audio(); const t = ac.currentTime + .01; [() => kick(t), () => hiss(t, .16, 1400, .4), () => hiss(t, .05, 7500, .25), () => tone(semi(55, BASS[i]), t, .24, 'sawtooth', .3, 600)][ring](); } };
    p.addEventListener('click', toggle);
    p.addEventListener('keydown', e => {
      if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); toggle(); return; }
      const move = { ArrowRight: [0, 1], ArrowLeft: [0, -1], ArrowDown: [1, 0], ArrowUp: [-1, 0] }[e.key];
      if (!move) return; e.preventDefault();
      const n = slots[(ring + move[0] + 4) % 4][(i + move[1] + 16) % 16]; p.setAttribute('tabindex', -1); n.setAttribute('tabindex', 0); n.focus();
    });
    lathe.append(p); return p;
  }));
  lathe.append(mk('circle', { r: 76, fill: '#e8472b' }));
  const hubText = mk('text', { y: 7, 'text-anchor': 'middle', 'font-family': 'Bungee, sans-serif', 'font-size': 21, fill: '#151210' }); hubText.textContent = 'LACQUER'; lathe.append(hubText);
  const head = mk('line', { x1: 0, y1: -80, x2: 0, y2: -247, class: 'head' }); lathe.append(head);
  function mark(s) {
    beatPulse = s % 4 === 0 ? .5 : .24;
    if (mode !== 'lathe') return;
    head.setAttribute('transform', `rotate(${(s + .5) * 22.5})`);
    slots.forEach((ring, r) => ring.forEach((p, i) => p.classList.toggle('hit', i === s && grid[r][i])));
  }
  const playBeat = $('#playBeat');
  function stopBeat() { if (mode === 'lathe') mode = null; playBeat.setAttribute('aria-pressed', false); playBeat.textContent = 'Play my beat'; slots.flat().forEach(p => p.classList.remove('hit')); }
  playBeat.onclick = () => {
    if (mode === 'lathe') { stopBeat(); return; }
    if (playing) setPlaying(false);
    setSound(true); start('lathe');
    playBeat.setAttribute('aria-pressed', true); playBeat.textContent = 'Stop the lathe';
  };
  const repaint = () => slots.forEach((ring, r) => ring.forEach((p, i) => p.setAttribute('aria-pressed', grid[r][i])));
  $('#shuffle').onclick = () => { grid.forEach((row, r) => row.forEach((_, i) => row[i] = Math.random() < [.22, .14, .55, .28][r] || (r === 0 && i === 0) || (r === 1 && i % 8 === 4))); repaint(); };
  $('#wipeBeat').onclick = () => { grid.forEach(row => row.fill(false)); repaint(); };
  addEventListener('visibilitychange', () => { if (document.hidden && ac) ac.suspend(); else if (ac && soundOn) ac.resume(); });

  /* ---------- hold the pile ---------- */
  $('#hold').addEventListener('submit', e => {
    e.preventDefault();
    const m = $('#email').value.trim();
    $('#held').textContent = !/^\S+@\S+\.\S+$/.test(m) ? 'We need an email that works.' : pile.size ? `Held. ${pile.size} ${pile.size === 1 ? 'record' : 'records'} behind the counter till Sunday.` : 'Noted. Pull something from the crate and we will hold it.';
  });

  /* ---------- scroll ---------- */
  const bar = () => $('.top').classList.toggle('stuck', scrollY > 40);
  addEventListener('scroll', bar, { passive: true }); bar();
  if (!rm && gs) {
    gs.fromTo('.photo-break img', { scale: 1.22, yPercent: -5 }, { scale: 1.04, yPercent: 5, ease: 'none', scrollTrigger: { trigger: '.photo-break', start: 'top bottom', end: 'bottom top', scrub: true } });
    gs.from('.posters article', { y: -120, rotation: i => (i - 1) * 24, opacity: 0, stagger: .13, duration: .8, ease: 'back.out(1.6)', scrollTrigger: { trigger: '.posters', start: 'top 78%' } });
    gs.fromTo('.words figure', { rotation: -200 }, { rotation: 20, ease: 'none', scrollTrigger: { trigger: '.words', start: 'top bottom', end: 'center center', scrub: .6 } });
    gs.from('.booth figure', { y: 110, opacity: 0, stagger: .2, duration: .9, ease: 'power3.out', scrollTrigger: { trigger: '.booth', start: 'top 75%' } });
  }

  /* ---------- reveal: out of the sleeve ---------- */
  const screen = $('.sleeve-screen');
  const done = () => { root.classList.remove('sleeved'); screen.remove(); window.__ready = true; };
  const fonts = document.fonts ? document.fonts.ready : Promise.resolve();
  fonts.then(() => {
    press(); dust(); drawClean(); load(current); flip();
    if (rm || !gs || !root.classList.contains('sleeved') || scrollY > 60) { done(); return; }
    gs.timeline({ delay: .45 })
      .to('.big-sleeve', { xPercent: -102, duration: .95, ease: 'power3.inOut' })
      .from('.deck', { x: '60vw', duration: 1.1, ease: 'power3.out' }, '-=.55')
      .from('.record', { rotation: 420, duration: 1.4, ease: 'power3.out' }, '<')
      .from('.hero h1', { x: -80, opacity: 0, duration: .6, ease: 'power3.out' }, '-=.9')
      .from('.hero-copy > p', { y: 20, opacity: 0, stagger: .1, duration: .4 }, '-=.6')
      .add(done);
  });
  addEventListener('load', () => ST && ST.refresh());
})();
