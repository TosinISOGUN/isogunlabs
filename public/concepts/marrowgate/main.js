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

  /* ---------- cloth ---------- */
  const CLOTHS = [
    { name: 'Midnight navy', hex: '#2b3b6b', note: 'Worsted. Goes everywhere you do.' },
    { name: 'Oxblood', hex: '#7c2a30', note: 'For the man who will be asked about it.' },
    { name: 'Bottle green', hex: '#2e5444', note: 'Quiet indoors, rich in daylight.' },
    { name: 'Charcoal', hex: '#4a4a4e', note: 'The first suit most people should own.' },
    { name: 'Tobacco', hex: '#84582f', note: 'Flannel with a brushed face.' },
    { name: 'Camel', hex: '#c39a63', note: 'Warm, soft and a little vain.' },
    { name: 'Chalk white', hex: '#ece8df', note: 'Summer only. Mind the red wine.' }
  ];
  const WEAVES = ['Plain', 'Pinstripe', 'Chalk stripe', 'Windowpane', 'Herringbone'];
  const state = { c: 0, w: 1, lapel: 'Peak', buttons: 'Double breasted', pocket: 'Flap', lining: 'Burnt orange', initials: '' };

  function tile(ci, wi) {
    const T = 240, c = el('canvas'); c.width = c.height = T;
    const g = c.getContext('2d'), light = ci >= 5;
    const line = a => light ? `rgba(70,40,20,${a})` : `rgba(240,236,224,${a})`;
    g.fillStyle = CLOTHS[ci].hex; g.fillRect(0, 0, T, T);
    // twill grain
    g.lineWidth = 1;
    for (let i = -T; i < T; i += 4) { g.strokeStyle = i % 8 ? 'rgba(0,0,0,.13)' : 'rgba(255,255,255,.07)'; g.beginPath(); g.moveTo(i, 0); g.lineTo(i + T, T); g.stroke(); }
    const w = WEAVES[wi];
    if (w === 'Pinstripe') { g.fillStyle = line(.55); for (let x = 5; x < T; x += 16) g.fillRect(x, 0, 1.5, T); }
    if (w === 'Chalk stripe') { for (let x = 10; x < T; x += 30) { g.fillStyle = line(.34); g.fillRect(x - 1.5, 0, 6, T); g.fillStyle = line(.36); g.fillRect(x, 0, 3, T); } }
    if (w === 'Windowpane') { g.fillStyle = line(.5); for (let x = 20; x < T; x += 60) { g.fillRect(x, 0, 2, T); g.fillRect(0, x, T, 2); } }
    if (w === 'Herringbone') {
      g.lineWidth = 2.2;
      for (let col = 0; col < 10; col++) {
        const x = col * 24, dir = col % 2 ? 1 : -1;
        g.save(); g.beginPath(); g.rect(x, 0, 24, T); g.clip();
        for (let y = -30; y < T + 30; y += 7) { g.strokeStyle = y % 14 ? line(.3) : 'rgba(0,0,0,.35)'; g.beginPath(); g.moveTo(x, y); g.lineTo(x + 24, y + dir * 20); g.stroke(); }
        g.restore();
      }
    }
    return c;
  }
  let current = tile(state.c, state.w), currentURL = current.toDataURL();

  /* ---------- the man ---------- */
  const suits = $$('canvas.suit');
  const man = new Image(), mask = new Image();
  const layer = el('canvas'); layer.width = 540; layer.height = 1560;
  const lg = layer.getContext('2d');
  let ready = false, wipe = { p: 0 };
  function dress() {
    lg.globalCompositeOperation = 'source-over';
    lg.fillStyle = lg.createPattern(current, 'repeat'); lg.fillRect(0, 0, 540, 1560);
    lg.globalCompositeOperation = 'multiply'; lg.drawImage(man, 0, 0, 540, 1560);
    // lift mid tones so the folds read
    lg.globalCompositeOperation = 'soft-light'; lg.globalAlpha = .55; lg.drawImage(man, 0, 0, 540, 1560); lg.globalAlpha = 1;
    lg.globalCompositeOperation = 'destination-in'; lg.drawImage(mask, 0, 0, 540, 1560);
  }
  let prev = null;
  const seen = new Set();
  const watch = new IntersectionObserver(es => { es.forEach(e => e.isIntersecting ? seen.add(e.target) : seen.delete(e.target)); show(); }, { rootMargin: '200px' });
  suits.forEach(c => watch.observe(c));
  function show() {
    if (!ready) return;
    const h = 1560 * wipe.p;
    suits.forEach(cv => {
      if (!seen.has(cv)) return;
      const g = cv.getContext('2d');
      g.clearRect(0, 0, 540, 1560);
      g.drawImage(man, 0, 0, 540, 1560);
      if (prev && wipe.p < 1) g.drawImage(prev, 0, 0);
      if (h > 1) g.drawImage(layer, 0, 0, 720, h, 0, 0, 720, h);
    });
  }
  function change(animate) {
    current = tile(state.c, state.w); currentURL = current.toDataURL();
    if (ready) {
      if (!prev) { prev = el('canvas'); prev.width = 540; prev.height = 1560; }
      const pg = prev.getContext('2d'); pg.clearRect(0, 0, 540, 1560); if (wipe.p > 0) pg.drawImage(layer, 0, 0);
      dress();
      if (animate && !rm && gs) { gs.killTweensOf(wipe); gs.fromTo(wipe, { p: 0 }, { p: 1, duration: .8, ease: 'power2.inOut', onUpdate: show }); }
      else { wipe.p = 1; show(); }
    }
    paintBolt(); paintJacket(); docket();
    $('#clothImg').setAttribute('href', currentURL);
    $('.rail-name').textContent = `${CLOTHS[state.c].name}, ${WEAVES[state.w].toLowerCase()}`;
    $('#boltName').textContent = `${CLOTHS[state.c].name} ${WEAVES[state.w].toLowerCase()}`;
    $('#boltNote').textContent = CLOTHS[state.c].note;
    $$('[data-swatches] button').forEach(b => b.setAttribute('aria-pressed', +b.dataset.i === state.c));
    $$('#weaves button').forEach((b, i) => b.setAttribute('aria-pressed', i === state.w));
  }

  $$('[data-swatches]').forEach(host => CLOTHS.forEach((c, i) => {
    const b = el('button', 'swatch'); b.type = 'button'; b.dataset.i = i; b.setAttribute('aria-label', c.name);
    b.style.backgroundImage = `url(${tile(i, 4).toDataURL()})`;
    b.onclick = () => { state.c = i; change(true); };
    host.append(b);
  }));
  WEAVES.forEach((w, i) => { const b = el('button', '', w); b.type = 'button'; b.onclick = () => { state.w = i; change(true); }; $('#weaves').append(b); });

  /* ---------- bolt and loupe ---------- */
  const bc = $('#bolt'), bg = bc.getContext('2d');
  function paintBolt() {
    bg.fillStyle = bg.createPattern(current, 'repeat'); bg.fillRect(0, 0, 1200, 760);
    // folds
    const fold = bg.createLinearGradient(0, 0, 1200, 0);
    [[0, .4], [.12, 0], [.24, .28], [.36, -.14], [.52, .22], [.68, -.1], [.8, .34], [1, 0]].forEach(([s, a]) => fold.addColorStop(s, a >= 0 ? `rgba(0,0,0,${a})` : `rgba(255,255,255,${-a})`));
    bg.fillStyle = fold; bg.fillRect(0, 0, 1200, 760);
    const lp = $('#loupe'); lp.style.backgroundImage = `url(${currentURL})`; lp.style.backgroundSize = '960px';
  }
  const loupe = $('#loupe'), bolt = $('.bolt');
  const look = e => {
    const r = bc.getBoundingClientRect();
    const x = Math.max(0, Math.min(r.width, e.clientX - r.left)), y = Math.max(0, Math.min(r.height, e.clientY - r.top));
    loupe.style.left = x + 'px'; loupe.style.top = y + 'px';
    loupe.style.backgroundPosition = `${-x * 4}px ${-y * 4}px`;
  };
  bolt.addEventListener('pointermove', look); bolt.addEventListener('pointerdown', look);

  /* ---------- measure ---------- */
  const M = [
    { k: 'chest', label: 'Chest', min: 34, max: 50, v: 40, el: '#mChest' },
    { k: 'waist', label: 'Waist', min: 28, max: 46, v: 33, el: '#mWaist' },
    { k: 'sleeve', label: 'Sleeve', min: 30, max: 38, v: 33, el: '#mSleeve' },
    { k: 'leg', label: 'Inside leg', min: 28, max: 36, v: 31, el: '#mLeg' }
  ];
  const meas = Object.fromEntries(M.map(m => [m.k, m.v]));
  M.forEach(m => {
    const row = el('div', 'tape-row', `<label for="t-${m.k}">${m.label}</label><input type="range" id="t-${m.k}" min="${m.min}" max="${m.max}" step="0.5" value="${m.v}"><output for="t-${m.k}">${m.v}"</output>`);
    $('#tapes').append(row);
    const inp = $('input', row), out = $('output', row);
    const set = () => {
      meas[m.k] = +inp.value; out.textContent = inp.value + '"';
      inp.style.setProperty('--p', (inp.value - m.min) / (m.max - m.min) * 100 + '%');
      shapeForm(); shapePiece(); docket();
    };
    inp.addEventListener('input', () => { set(); $$('#form .marks path').forEach(p => p.classList.toggle('hot', '#' + p.id === m.el)); });
    inp.style.setProperty('--p', (m.v - m.min) / (m.max - m.min) * 100 + '%');
  });
  function shapeForm() {
    const c = meas.chest * 3.1, w = meas.waist * 2.9, hip = Math.max(w + 14, c - 6);
    const L = x => 200 - x, R = x => 200 + x;
    const sh = c * .62 + 14;
    $('#formBody').setAttribute('d', `M184 66h32v36C${R(30)} 108 ${R(sh - 14)} 110 ${R(sh)} 134C${R(sh + 6)} 160 ${R(c / 2 + 6)} 168 ${R(c / 2)} 196C${R(c / 2 - 2)} 232 ${R(w / 2)} 248 ${R(w / 2)} 282C${R(w / 2)} 312 ${R(hip / 2)} 336 ${R(hip / 2)} 392H${L(hip / 2)}C${L(hip / 2)} 336 ${L(w / 2)} 312 ${L(w / 2)} 282C${L(w / 2)} 248 ${L(c / 2 - 2)} 232 ${L(c / 2)} 196C${L(c / 2 + 6)} 168 ${L(sh + 6)} 160 ${L(sh)} 134C${L(sh - 14)} 110 ${L(30)} 108 184 102Z`);
    $('#formSeam').setAttribute('d', `M200 102V392M${L(c / 4)} 130C${L(c / 4 + 10)} 220 ${L(w / 4 - 8)} 300 ${L(hip / 4)} 392M${R(c / 4)} 130C${R(c / 4 + 10)} 220 ${R(w / 4 - 8)} 300 ${R(hip / 4)} 392`);
    $('#mChest').setAttribute('d', `M${L(c / 2)} 196Q200 216 ${R(c / 2)} 196`);
    $('#mWaist').setAttribute('d', `M${L(w / 2)} 282Q200 298 ${R(w / 2)} 282`);
    $('#mSleeve').setAttribute('d', `M${R(sh + 6)} 138Q${R(sh + 40)} 240 ${R(sh + 28)} ${138 + meas.sleeve * 7.4}`);
    $('#mLeg').setAttribute('d', `M${L(14)} 396L${L(22)} ${396 + meas.leg * 6.6}`);
    const drop = meas.chest - meas.waist;
    $('#formNote').textContent = drop >= 9 ? 'big drop. we will suppress the waist.' : drop <= 2 ? 'a generous middle. long clean line, then.' : meas.sleeve >= 35.5 ? 'long arms. half an inch of cuff, please.' : 'a fine block. we can work with this.';
  }

  /* ---------- cutting table ---------- */
  const chalk = $('#chalkLine'), cutLine = $('#cutLine'), shears = $('#shears'), piece = $('#piece'), pat = $('#pattern');
  let pts = [], at = 0, total = 0, cutting = false, auto = 0;
  const N = 160;
  function shapePiece() {
    const c = (meas.chest - 42) * 7, w = (meas.waist - 35) * 7;
    const d = `M250 70L330 52Q352 96 398 100L${470 + c / 2} 150Q${430 + c / 3} 210 ${468 + c} 262Q${420 + w} 372 ${452 + w} 440L${468 + w} 566Q320 608 168 580L${150 - w / 2} 440Q${178 - w / 2} 360 ${140 - c / 2} 262L${150 - c / 2} 150Q190 128 250 70Z`;
    chalk.setAttribute('d', d); $('#pieceFill').setAttribute('d', d);
    total = chalk.getTotalLength();
    pts = Array.from({ length: N + 1 }, (_, i) => chalk.getPointAtLength(total * i / N));
    $('#pieceText').textContent = `left front, ${meas.chest} chest`;
    resetCut();
  }
  function place(i) {
    const p = pts[i], q = pts[Math.min(N, i + 2)], o = pts[Math.max(0, i - 2)];
    shears.setAttribute('transform', `translate(${p.x} ${p.y}) rotate(${Math.atan2(q.y - o.y, q.x - o.x) * 180 / Math.PI})`);
  }
  function drawCut() {
    cutLine.setAttribute('d', at ? 'M' + pts.slice(0, at + 1).map(p => `${p.x.toFixed(1)} ${p.y.toFixed(1)}`).join('L') : '');
    place(at);
    $('#cutPct').textContent = Math.round(at / N * 100) + '%';
    if (at >= N && !piece.classList.contains('free')) {
      piece.classList.add('free'); shears.style.display = 'none';
      $('#cutHelp').textContent = 'Clean. That is your left front. Only nineteen pieces to go.';
    }
  }
  function resetCut() {
    cancelAnimationFrame(auto); at = 0; cutting = false;
    piece.classList.remove('free'); shears.style.display = '';
    $('#cutHelp').textContent = 'Drag the shears along the chalk line, all the way round.';
    drawCut();
  }
  const toSvg = e => { const r = pat.getBoundingClientRect(); return [(e.clientX - r.left) / r.width * 600, (e.clientY - r.top) / r.height * 640]; };
  function follow(e) {
    const [x, y] = toSvg(e);
    let best = -1;
    for (let i = at + 1; i <= Math.min(N, at + 14); i++) if (Math.hypot(pts[i].x - x, pts[i].y - y) < 52) best = i;
    if (best > at) { at = best; drawCut(); }
  }
  pat.addEventListener('pointerdown', e => { e.preventDefault(); cancelAnimationFrame(auto); cutting = true; pat.setPointerCapture(e.pointerId); follow(e); });
  pat.addEventListener('pointermove', e => cutting && follow(e));
  pat.addEventListener('pointerup', () => cutting = false); pat.addEventListener('pointercancel', () => cutting = false);
  $('#autoCut').onclick = () => {
    if (rm) { at = N; drawCut(); return; }
    cancelAnimationFrame(auto);
    const from = at >= N ? (resetCut(), 0) : at, t0 = performance.now();
    const step = now => { at = Math.min(N, from + Math.round((now - t0) / 18)); drawCut(); if (at < N) auto = requestAnimationFrame(step); };
    auto = requestAnimationFrame(step);
  };
  $('#reCut').onclick = resetCut;

  /* ---------- the details ---------- */
  const LININGS = { 'Burnt orange': '#c4561d', 'Peacock': '#14707a', 'Plum': '#5e2756', 'Old gold': '#a87f26' };
  const OPTS = [['lapel', 'Lapel', ['Notch', 'Peak', 'Shawl']], ['buttons', 'Front', ['Two button', 'One button', 'Double breasted']], ['pocket', 'Pockets', ['Flap', 'Jetted', 'Patch']], ['lining', 'Lining', Object.keys(LININGS)]];
  OPTS.forEach(([k, label, vals]) => {
    const f = el('fieldset', 'opt', `<legend>${label}</legend><div></div>`);
    vals.forEach(v => {
      const b = el('button', '', v); b.type = 'button'; b.setAttribute('aria-pressed', state[k] === v);
      b.onclick = () => {
        state[k] = v; $$('button', f).forEach(x => x.setAttribute('aria-pressed', x === b));
        if (k === 'lining') openJacket(true); else openJacket(false);
        paintJacket(); docket();
      };
      $('div', f).append(b);
    });
    $('#options').append(f);
  });
  const jacket = $('#jacket');
  function paintJacket() {
    const lin = LININGS[state.lining], db = state.buttons === 'Double breasted';
    const cross = db ? 44 : 0, vY = db ? 330 : state.buttons === 'One button' ? 350 : 300;
    const lapel = s => {
      const x = n => 250 + s * n;
      if (state.lapel === 'Shawl') return `M${x(52)} 62C${x(112)} 120 ${x(92)} 220 ${x(-cross + 2)} ${vY}C${x(10)} 230 ${x(24)} 150 ${x(40)} 66Z`;
      if (state.lapel === 'Peak') return `M${x(52)} 60L${x(76)} 116L${x(120)} 92L${x(92)} 156L${x(-cross + 2)} ${vY}L${x(34)} 72Z`;
      return `M${x(52)} 60L${x(86)} 122L${x(64)} 132L${x(100)} 148L${x(-cross + 2)} ${vY}L${x(34)} 72Z`;
    };
    const front = s => {
      const x = n => 250 + s * n;
      return `M${x(52)} 56L${x(150)} 88Q${x(168)} 150 ${x(158)} 240Q${x(138)} 330 ${x(156)} 400L${x(166)} 540Q${x(80)} 556 ${x(db ? -50 : 4)} 540L${x(-cross)} ${vY}L${x(38)} 70Z`;
    };
    const sleeve = s => { const x = n => 250 + s * n; return `M${x(146)} 90Q${x(200)} 110 ${x(206)} 190L${x(232)} 478L${x(178)} 490L${x(150)} 240Z`; };
    const pocket = s => {
      const x = n => 250 + s * n, a = x(66), b = x(138), l = Math.min(a, b);
      if (state.pocket === 'Patch') return `<path d="M${l} 404h72v66q-36 22-72 0z" fill="none" stroke="#0d0b09" stroke-width="2.5"/>`;
      if (state.pocket === 'Jetted') return `<path d="M${l} 410h72" stroke="#0d0b09" stroke-width="5"/>`;
      return `<path d="M${l - 2} 402h76v26q-38 6-76 0z" fill="url(#jc)" stroke="#0d0b09" stroke-width="2.5"/>`;
    };
    const btn = (x, y) => `<circle cx="${x}" cy="${y}" r="9" fill="#2a1d12" stroke="#c9b48c" stroke-width="1.5"/>`;
    const buttons = db ? btn(206, 348) + btn(206, 424) + btn(290, 348) + btn(290, 424) : state.buttons === 'One button' ? btn(250, 362) : btn(250, 314) + btn(250, 384);
    const side = (s, cls) => `<g class="front ${cls}"><path d="${front(s)}" fill="url(#jc)" stroke="#0d0b09" stroke-width="2.5"/><path d="${lapel(s)}" fill="url(#jc)" stroke="#0d0b09" stroke-width="2.5"/><path d="${lapel(s)}" fill="rgba(255,255,255,.07)"/>${pocket(s)}</g>`;
    jacket.innerHTML = `<defs><pattern id="jc" patternUnits="userSpaceOnUse" width="170" height="170"><image href="${currentURL}" width="170" height="170"/></pattern></defs>
      <path d="${sleeve(-1)}" fill="url(#jc)" stroke="#0d0b09" stroke-width="2.5"/><path d="${sleeve(1)}" fill="url(#jc)" stroke="#0d0b09" stroke-width="2.5"/>
      <path d="M198 56Q250 34 302 56L400 88Q418 150 408 240Q388 330 406 400L416 540Q250 570 84 540L94 400Q112 330 92 240Q82 150 100 88Z" fill="${lin}" stroke="#0d0b09" stroke-width="2.5"/>
      <path d="M198 56Q250 34 302 56L286 130Q250 150 214 130Z" fill="url(#jc)"/>
      <path d="M150 190V520M350 190V520M250 150V552" stroke="rgba(255,255,255,.18)" stroke-width="22" fill="none"/>
      <path d="M288 262h74" stroke="#0d0b09" stroke-width="4"/>
      <text class="mono" x="325" y="305">${state.initials.replace(/[<>&"]/g, '')}</text>
      ${side(-1, 'l')}${side(1, 'r')}
      <g class="btns">${buttons}</g>`;
    $('.btns', jacket).style.opacity = jacket.classList.contains('open') ? 0 : 1;
  }
  function openJacket(open) {
    if (jacket.classList.contains('open') === open) return;
    jacket.classList.toggle('open', open);
    const b = $('#openJacket'); b.setAttribute('aria-pressed', open); b.textContent = open ? 'Close the jacket' : 'Open the jacket';
    const g = $('.btns', jacket); if (g) g.style.opacity = open ? 0 : 1;
  }
  $('#openJacket').onclick = () => openJacket(!jacket.classList.contains('open'));
  $('#initials').addEventListener('input', e => {
    state.initials = e.target.value.toUpperCase();
    $('.mono', jacket).textContent = state.initials;
    openJacket(true); docket();
  });

  /* ---------- docket ---------- */
  function docket() {
    const price = 1450 + state.c * 0 + (state.w === 4 || state.w === 3 ? 120 : 0) + (state.buttons === 'Double breasted' ? 140 : 0) + (state.initials ? 25 : 0);
    const rows = [['Cloth', CLOTHS[state.c].name], ['Weave', WEAVES[state.w]], ['Front', state.buttons], ['Lapel', state.lapel], ['Pockets', state.pocket], ['Lining', state.lining], ['Measure', `${meas.chest} / ${meas.waist}`]];
    if (state.initials) rows.push(['Initials', state.initials]);
    $('#docket').innerHTML = rows.map(([a, b]) => `<div><dt>${a}</dt><dd>${b.replace(/[<>&"]/g, '')}</dd></div>`).join('');
    $('#price').textContent = '£' + price.toLocaleString('en-GB');
  }

  $('#bookForm').addEventListener('submit', e => {
    e.preventDefault();
    const name = $('#name').value.trim(), mail = $('#email').value.trim();
    if (!name || !/^\S+@\S+\.\S+$/.test(mail)) { $('#sent').textContent = 'A name and a working email, please.'; return; }
    $('#sent').textContent = `Thank you, ${name}. We will write with two times to choose from.`;
  });
  new IntersectionObserver((es, o) => es.forEach(e => {
    if (!e.isIntersecting) return; o.disconnect();
    const n = $('#notes'); if (!n.value) n.value = `${CLOTHS[state.c].name} ${WEAVES[state.w].toLowerCase()}, ${state.buttons.toLowerCase()}, ${state.lapel.toLowerCase()} lapel, ${state.lining.toLowerCase()} lining.`;
  }), { rootMargin: '0px 0px -20% 0px' }).observe($('#bookForm'));

  /* ---------- thread down the page ---------- */
  const run = $('.thread-run'), tp = $('#threadPath'), tg = $('#threadGhost');
  let tlen = 0;
  function sew() {
    const r = run.getBoundingClientRect(), W = r.width, H = r.height;
    const arts = $$('article', run);
    let d = `M${W / 2} -50`, y = -50, x = W / 2;
    arts.forEach((a, i) => {
      const ny = a.offsetTop + a.offsetHeight / 2, nx = W / 2 + (i % 2 ? -1 : 1) * W * (W < 700 ? .38 : .05);
      d += `C${x} ${y + (ny - y) * .55} ${nx} ${ny - (ny - y) * .55} ${nx} ${ny}`;
      x = nx; y = ny;
    });
    d += `C${x} ${y + 120} ${W / 2} ${H - 60} ${W / 2} ${H}`;
    tp.setAttribute('d', d); tg.setAttribute('d', d);
    tlen = tp.getTotalLength();
    tp.style.strokeDasharray = tlen; stitch();
  }
  function stitch() {
    if (rm) { tp.style.strokeDashoffset = 0; return; }
    const r = run.getBoundingClientRect();
    const p = Math.max(0, Math.min(1, (innerHeight * .72 - r.top) / r.height));
    tp.style.strokeDashoffset = tlen * (1 - p);
  }
  addEventListener('resize', sew);

  /* ---------- statement ---------- */
  const say = $('#say');
  say.innerHTML = say.textContent.split(' ').map(w => `<span>${w}</span>`).join(' ');
  const words = $$('span', say);
  function light() {
    const r = say.getBoundingClientRect();
    const p = (innerHeight * .85 - r.top) / (r.height + innerHeight * .3);
    words.forEach((w, i) => w.classList.toggle('on', rm || i / words.length < p));
  }

  /* ---------- tape footer ---------- */
  const clip = $('.tape-clip');
  let drag = null;
  clip.addEventListener('pointerdown', e => { if (e.pointerType !== 'mouse' || e.target.closest('a')) return; drag = [e.clientX, clip.scrollLeft]; clip.classList.add('dragging'); clip.setPointerCapture(e.pointerId); });
  clip.addEventListener('pointermove', e => { if (drag) clip.scrollLeft = drag[1] - (e.clientX - drag[0]); });
  const drop = () => { drag = null; clip.classList.remove('dragging'); };
  clip.addEventListener('pointerup', drop); clip.addEventListener('pointercancel', drop);

  const onScroll = () => { $('.top').classList.toggle('stuck', scrollY > 40); light(); stitch(); };
  addEventListener('scroll', onScroll, { passive: true });

  shapeForm(); shapePiece(); change(false);

  if (!rm && gs) {
    gs.fromTo('.photo-break img', { scale: 1.22, yPercent: -5 }, { scale: 1.04, yPercent: 5, ease: 'none', scrollTrigger: { trigger: '.photo-break', start: 'top bottom', end: 'bottom top', scrub: true } });
    gs.to('.giant span:first-child', { xPercent: -30, ease: 'none', scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: true } });
    gs.to('.giant span:last-child', { xPercent: 30, ease: 'none', scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: true } });
    gs.from('.labels figure', { y: -80, opacity: 0, stagger: .14, duration: .9, ease: 'back.out(1.5)', scrollTrigger: { trigger: '.labels', start: 'top 75%' } });
    gs.from('.pane.left', { rotationY: 88, duration: 1.2, ease: 'power3.out', scrollTrigger: { trigger: '.glass-row', start: 'top 75%' } });
    gs.from('.pane.right', { rotationY: -88, duration: 1.2, ease: 'power3.out', scrollTrigger: { trigger: '.glass-row', start: 'top 75%' } });
    $$('.thread-run figure').forEach(f => gs.from(f, { y: 70, opacity: 0, duration: .8, ease: 'power3.out', scrollTrigger: { trigger: f, start: 'top 85%' } }));
    gs.fromTo('#tapeStrip', { x: 220 }, { x: 0, ease: 'none', scrollTrigger: { trigger: '.tape-foot', start: 'top bottom', end: 'bottom bottom', scrub: true } });
  }

  /* ---------- reveal ---------- */
  const curtain = $('.curtain');
  const done = () => { root.classList.remove('curtained'); curtain.remove(); window.__ready = true; };
  const load = (img, src) => new Promise((res, rej) => { img.onload = res; img.onerror = rej; img.src = src; });
  Promise.all([load(man, 'img/man.webp'), load(mask, 'img/mask.webp'), document.fonts ? document.fonts.ready : 0]).then(() => {
    ready = true; dress();
    sew(); onScroll();
    if (rm || !gs || !root.classList.contains('curtained') || scrollY > 60) { wipe.p = 1; show(); done(); return; }
    show();
    gs.timeline({ delay: .3 })
      .to('.curtain i', { scaleX: .06, duration: 1.15, ease: 'power3.inOut' })
      .from('.giant span', { xPercent: i => i ? -60 : 60, opacity: 0, duration: 1, ease: 'power3.out' }, '-=.8')
      .from('.hero-man', { y: 60, duration: 1, ease: 'power3.out' }, '<')
      .to('.curtain i', { xPercent: i => i ? 100 : -100, duration: .5, ease: 'power2.in' }, '-=.55')
      .from('.hero-copy > *, .rail', { y: 24, opacity: 0, stagger: .08, duration: .5 }, '-=.3')
      .add(done)
      .fromTo(wipe, { p: 0 }, { p: 1, duration: 1.5, ease: 'power2.inOut', onUpdate: show }, '+=.15');
  }).catch(done);
  addEventListener('load', () => { sew(); ST && ST.refresh(); });
})();
