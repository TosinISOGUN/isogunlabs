(() => {
  const { K, PAPERS, RIBBONS, TIE_FEE, state, make, euro } = window.Stem;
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
    lenis.on('scroll', () => window.ScrollTrigger && window.ScrollTrigger.update());
    gs.ticker.add(t => lenis.raf(t * 1000));
    gs.ticker.lagSmoothing(0);
  }

  let toastT = 0;
  const toast = (msg, link) => {
    const t = $('#toast');
    t.innerHTML = msg + (link ? ` <a href="${link[1]}">${link[0]}</a>` : '');
    t.classList.add('on'); clearTimeout(toastT); toastT = setTimeout(() => t.classList.remove('on'), 3200);
  };

  /* ---------- buckets ---------- */
  const buckets = $('#buckets');
  const BUCKET = '<svg class="pail" viewBox="0 0 120 112" aria-hidden="true"><path class="body" d="M8 12 L20 104 Q60 116 100 104 L112 12 Q60 30 8 12Z"/><path class="rim" d="M8 12 Q60 30 112 12"/><path class="hoop" d="M12 40 Q60 56 108 40 M18 86 Q60 100 102 86"/></svg>';
  Object.entries(K).forEach(([id, k], i) => {
    const li = el('li');
    const b = el('button', 'bucket'); b.type = 'button'; b.dataset.k = id;
    b.setAttribute('aria-label', `Add ${k.name}, ${euro(k.price)}`);
    const w = Math.round(k.size * (k.green ? .5 : .46));
    const hh = w * k.h / k.w;
    // three stems fanned in the pail: [x of head, height above the floor, tilt]
    const spots = [[34, 128, -15], [88, 122, 16], [61, 150, 1]];
    const lines = spots.map(([x, y]) => `<path d="M${x} ${200 - y} Q${(x + 60) / 2} ${200 - y / 2} 60 188"/>`).join('');
    const heads = spots.map(([x, y, r], n) => {
      const jy = 200 - y + (k.green ? hh * .3 : 6);
      return `<img src="img/${id}.webp" alt="" width="${w}" height="${Math.round(hh)}" style="left:${x - k.jx * w}px;top:${jy - k.jy * hh}px;transform-origin:${k.jx * 100}% ${k.jy * 100}%;--r:${r}deg;--d:${-(i * .7 + n * 1.3).toFixed(1)}s" ${n === 2 ? 'class="lead"' : ''}>`;
    }).join('');
    b.innerHTML = `<span class="in"><svg class="sticks" viewBox="0 0 120 200" aria-hidden="true">${lines}</svg>${heads}${BUCKET}</span><span class="chalk"><b>${k.name}</b>${euro(k.price)}</span>`;
    b.addEventListener('click', () => take(id, $('.lead', b)));
    li.append(b); buckets.append(li);
  });

  function take(id, from) {
    const box = from && from.getBoundingClientRect();
    if (!state.add(id, box)) { toast('Your hands are full. Twenty one stems is the limit.'); return; }
    state.stems[state.stems.length - 1].from = null;
  }

  // a stem tapped out of the bouquet flies home to its bucket
  function putBack(uid, img) {
    const from = img.getBoundingClientRect();
    const s = state.remove(uid); if (!s) return;
    const to = $(`.bucket[data-k="${s.k}"] .lead`);
    toast(`${K[s.k].name} back in its bucket.`);
    if (rm || !to) return;
    const b = to.getBoundingClientRect();
    const ghost = el('img', 'ghost'); ghost.src = `img/${s.k}.webp`; ghost.alt = '';
    Object.assign(ghost.style, { left: from.left + 'px', top: from.top + 'px', width: from.width + 'px' });
    document.body.append(ghost);
    gs.to(ghost, { x: b.left - from.left, y: b.top - from.top, scale: b.width / from.width, transformOrigin: '0 0', duration: .7, ease: 'power2.inOut', onComplete: () => ghost.remove() });
  }

  /* ---------- the bouquet, in three places ---------- */
  const hero = make($('#heroStage'), { mode: 'hand', fly: true, turn: true, onPick: putBack });
  make($('#wrapStage'), { mode: 'wrap', turn: true, onPick: () => toast('Take stems out at the bench.', ['Go there', '#bench']) });
  make($('#bikeStage'), { mode: 'wrap' });

  const chips = $('#chips');
  function tally() {
    const n = state.stems.length, sum = euro(state.price());
    $('#count').textContent = n === 1 ? '1 stem' : `${n} stems`;
    $('#sum').textContent = sum; $('#topSum').textContent = sum; $('#topN').textContent = n;
    const by = {}; state.stems.forEach(s => (by[s.k] ||= []).push(s.uid));
    chips.innerHTML = '';
    Object.entries(by).forEach(([k, ids]) => {
      const li = el('li');
      const b = el('button', null, `<i style="background:${K[k].petal}"></i>${ids.length} ${K[k].name.toLowerCase()} <span aria-hidden="true">×</span>`);
      b.type = 'button'; b.setAttribute('aria-label', `${ids.length} ${K[k].name.toLowerCase()}, remove one`);
      b.onclick = () => state.remove(ids[ids.length - 1]);
      li.append(b); chips.append(li);
    });
    if (!n) chips.innerHTML = '<li class="hint">Your hands are empty. Tap a bucket.</li>';
    else chips.insertAdjacentHTML('beforeend', `<li class="hint">includes ${euro(TIE_FEE)} for tying</li>`);
  }
  state.on(tally); tally();

  const MIXES = [
    ['peony', 'blush-rose', 'blush-rose', 'white-peony', 'blush-tulip', 'eucalyptus', 'sprig'],
    ['sunflower', 'sunflower', 'yellow-tulip', 'yellow-tulip', 'red-tulip', 'eucalyptus', 'sprig'],
    ['rose', 'rose', 'rose', 'white-peony', 'red-tulip', 'sprig', 'sprig'],
    ['gerbera', 'gerbera', 'peony', 'blush-tulip', 'blush-tulip', 'yellow-tulip', 'eucalyptus']
  ];
  let mix = 0, filling = 0;
  function pour(list, gap = 170) {
    clearInterval(filling); state.set([]);
    const q = [...list];
    if (rm) { state.set(q); return; }
    filling = setInterval(() => { const k = q.shift(); if (!k) { clearInterval(filling); return; } take(k, $(`.bucket[data-k="${k}"] .lead`)); }, gap);
  }
  $('#surprise').onclick = () => pour(MIXES[mix++ % MIXES.length]);
  $('#empty').onclick = () => { clearInterval(filling); state.set([]); };

  /* ---------- wrap, ribbon, bow, card ---------- */
  const swatches = (host, list, key, paint) => {
    list.forEach(([v, name]) => {
      const b = el('button', 'sw'); b.type = 'button'; b.title = name; b.setAttribute('aria-label', name);
      b.style.setProperty('--c', paint(v)); if (v === 'none') b.classList.add('off');
      b.setAttribute('aria-pressed', state[key] === v);
      b.onclick = () => { state[key] = v; $$('.sw', host).forEach(x => x.setAttribute('aria-pressed', x === b)); state.emit(key); };
      host.append(b);
    });
  };
  swatches($('#papers'), Object.entries(PAPERS).map(([v, p]) => [v, p.name]), 'paper', v => PAPERS[v].a || 'transparent');
  swatches($('#ribbons'), Object.entries(RIBBONS), 'ribbon', v => v);

  const tie = $('#tie'), tieLabel = $('#tieLabel');
  let holdT = 0, holding = false;
  const paintTie = () => {
    tie.style.setProperty('--p', state.tied ? 1 : state.tying);
    tie.classList.toggle('done', state.tied);
    tieLabel.textContent = state.tied ? 'Tied. Tap to undo' : holding ? 'Keep holding' : 'Press and hold to tie the bow';
  };
  state.on(paintTie);
  function pull() {
    cancelAnimationFrame(holdT); let last = performance.now();
    const step = now => {
      const dt = (now - last) / 1000; last = now;
      state.tying = Math.max(0, Math.min(1, state.tying + (holding ? dt / .9 : -dt / .35)));
      if (state.tying >= 1) { state.tied = true; holding = false; state.tying = 0; state.emit('tied'); return; }
      state.emit('tying');
      if (holding || state.tying > 0) holdT = requestAnimationFrame(step);
    };
    holdT = requestAnimationFrame(step);
  }
  let undone = false;
  const press = () => {
    if (!state.stems.length) { toast('Pick a stem first.', ['To the bench', '#bench']); return; }
    if (state.tied) { state.tied = false; undone = true; state.emit('tied'); return; }
    if (rm) { state.tied = true; state.emit('tied'); return; }
    holding = true; pull(); paintTie();
  };
  const release = () => { if (holding) { holding = false; paintTie(); } };
  tie.addEventListener('pointerdown', e => { e.preventDefault(); press(); });
  addEventListener('pointerup', release); addEventListener('pointercancel', release);
  tie.addEventListener('keydown', e => { if ((e.key === 'Enter' || e.key === ' ') && !e.repeat) { e.preventDefault(); press(); } });
  tie.addEventListener('keyup', release);
  tie.addEventListener('contextmenu', e => e.preventDefault());
  $('#note').addEventListener('input', e => { state.note = e.target.value; state.emit('note'); });

  /* ---------- the ride ---------- */
  const houses = (host, count, seed) => {
    const tones = ['#e7c9a0', '#c96f4e', '#9fb7c4', '#efe6cf', '#d9a441', '#7f9c86', '#d98f86', '#b9c7d6'];
    let x = 0, out = '';
    for (let i = 0; i < count; i++) {
      const w = 110 + ((i * 47 + seed * 31) % 70), h = 150 + ((i * 83 + seed * 17) % 150), c = tones[(i * 3 + seed) % tones.length];
      const cols = w > 145 ? 3 : 2, rows = Math.floor((h - 70) / 56);
      let win = '';
      for (let r = 0; r < rows; r++) for (let q = 0; q < cols; q++) {
        const wx = x + 16 + q * ((w - 32 - 24) / (cols - 1)), wy = 340 - h + 26 + r * 56;
        win += `<rect x="${wx}" y="${wy}" width="24" height="36" rx="${(i + seed) % 2 ? 12 : 2}" fill="#33473d"/><rect x="${wx - 4}" y="${wy + 36}" width="32" height="4" fill="#fbf6e9"/>`;
      }
      out += `<rect x="${x}" y="${340 - h}" width="${w - 4}" height="${h}" fill="${c}"/><path d="M${x - 4} ${340 - h}L${x + w / 2} ${340 - h - 26}L${x + w} ${340 - h}Z" fill="#a4482f"/>${win}<rect x="${x + w / 2 - 17}" y="292" width="30" height="48" rx="15" fill="#6b3b2a"/>`;
      x += w;
    }
    host.innerHTML = `<svg width="${x}" height="340" viewBox="0 0 ${x} 340" aria-hidden="true">${out}</svg>`;
  };
  houses($('#townFar'), 24, 2); houses($('#townNear'), 22, 5);

  const stops = $$('#stops li');
  const wheels = $$('.wheel');
  const ride = $('#ride');
  const drive = p => {
    const vw = innerWidth;
    const near = $('#townNear svg'), far = $('#townFar svg');
    near.style.transform = `translateX(${-p * (near.width.baseVal.value - vw)}px)`;
    far.style.transform = `translateX(${-p * (far.width.baseVal.value - vw) * .45}px)`;
    wheels.forEach(w => w.setAttribute('transform', `rotate(${p * 2600} ${w.dataset.cx} ${w.dataset.cy})`));
    const i = Math.min(stops.length - 1, Math.floor(p * stops.length));
    stops.forEach((s, n) => s.classList.toggle('on', n === i));
    $('#bike').style.setProperty('--bob', `${Math.sin(p * 90) * 3}px`);
    $('#bike').style.setProperty('--tilt', `${i === 2 ? -4 : 0}deg`);
  };
  if (!rm && gs) {
    window.ScrollTrigger.create({ trigger: ride, start: 'top top', end: 'bottom bottom', onUpdate: s => drive(s.progress), onRefresh: s => drive(s.progress) });
  } else { stops.forEach(s => s.classList.add('on')); }

  /* ---------- nine days ---------- */
  const home = make($('#homeStage'), { mode: 'vase' });
  const VASES = {
    jar:  { name: 'Jam jar',   out: 'M236 500 H364 V524 Q404 540 404 580 V702 Q404 728 378 728 H222 Q196 728 196 702 V580 Q196 540 236 524 Z', fill: 'rgba(255,255,255,.22)', line: '#8aa39c', clear: true },
    jug:  { name: 'Clay jug',  out: 'M240 502 H368 L352 536 Q420 590 400 668 Q388 728 300 728 Q212 728 200 668 Q180 590 248 536 Z', fill: '#b9623f', line: '#8f4428', handle: 'M386 580 Q456 584 436 640 Q424 676 390 668' },
    tall: { name: 'Tall glass', out: 'M244 470 H356 L344 728 H256 Z', fill: 'rgba(214,232,240,.28)', line: '#7796a6', clear: true }
  };
  let vaseKey = 'jar', day = 1, trimmed = 0, fresh = 0;
  const NOTES = [
    'Day one. Everything stands up and shows off.',
    'Day two. The tulips are still growing. They do that.',
    'Day three. The water wants changing.',
    'Day four. Buds are opening, a few heads are leaning.',
    'Day five. A first petal on the table. Trim an inch off the stems.',
    'Day six. Pull out anything soft and keep the rest.',
    'Day seven. The roses have gone quiet. The gum has not noticed.',
    'Day eight. Move the survivors to a smaller jar.',
    'Day nine. Dry the eucalyptus, thank the others.'
  ];
  function drawVase() {
    const v = VASES[vaseKey];
    const murk = Math.max(0, day - 1 - fresh) / 8;
    const water = v.clear ? `<g clip-path="url(#vc)"><rect x="150" y="566" width="300" height="180" fill="rgb(${150 + murk * 20 | 0},${190 - murk * 40 | 0},${200 - murk * 110 | 0})" opacity="${.3 + murk * .35}"/><path d="M150 566h300" stroke="#fff" stroke-width="3" opacity=".7"/></g>` : '';
    home.vase.innerHTML = `<defs><clipPath id="vc"><path d="${v.out}"/></clipPath></defs><ellipse cx="300" cy="730" rx="150" ry="12" fill="rgba(30,42,34,.18)"/>${v.handle ? `<path d="${v.handle}" fill="none" stroke="${v.line}" stroke-width="16" stroke-linecap="round"/>` : ''}<path d="${v.out}" fill="${v.fill}" stroke="${v.line}" stroke-width="4"/>${water}<path d="M222 596 V690" stroke="#fff" stroke-width="9" stroke-linecap="round" opacity=".5"/>`;
  }
  const wiltNow = () => Math.max(0, Math.min(1, (day - 2 - trimmed * 1.4 - fresh * .5) / 7));
  const petals = [];
  function drop(n) {
    if (rm || !state.stems.length) return;
    const stage = $('#homeStage');
    for (let i = 0; i < n; i++) {
      const s = state.stems[Math.random() * state.stems.length | 0];
      if (K[s.k].green) continue;
      const p = el('i', 'petal'); p.style.background = K[s.k].petal;
      const x = 25 + Math.random() * 50;
      p.style.left = x + '%'; p.style.top = (22 + Math.random() * 22) + '%';
      stage.append(p); petals.push(p);
      gs.to(p, { y: () => stage.clientHeight * .97 - p.offsetTop, x: (Math.random() - .5) * 150, rotation: Math.random() * 500, duration: 1.4 + Math.random(), ease: 'power1.in', delay: i * .12 });
    }
    while (petals.length > 26) petals.shift().remove();
  }
  function setDay(d) {
    const was = day; day = d;
    if (d < was) { trimmed = Math.min(trimmed, d > 4 ? 1 : 0); fresh = Math.min(fresh, d - 1); if (d < 4) petals.splice(0).forEach(p => p.remove()); }
    $('#dayOut').textContent = d; $('#dayNote').textContent = NOTES[d - 1];
    $('#day').style.setProperty('--f', (d - 1) / 8);
    home.wilt(wiltNow()); drawVase();
    if (d > was && d >= 5) drop((d - 4) * 2);
  }
  $('#day').addEventListener('input', e => setDay(+e.target.value));
  const care = (msg) => {
    home.wilt(wiltNow()); drawVase(); $('#dayNote').textContent = msg;
    if (!rm) gs.fromTo(home.board.querySelector('.bq-heads'), { y: 14 }, { y: 0, duration: .9, ease: 'elastic.out(1,.4)' });
  };
  $('#trim').onclick = () => {
    if (trimmed >= 2) { $('#dayNote').textContent = 'Any shorter and they will need a teacup.'; return; }
    trimmed++; care('Snip, on the slant. Watch the heads lift.');
  };
  $('#water').onclick = () => { fresh = day - 1; care('Clean glass, cool water. Much better.'); };
  Object.entries(VASES).forEach(([key, v]) => {
    const b = el('button', null, `<svg viewBox="180 460 270 280" aria-hidden="true"><path d="${v.out}" fill="${v.fill}" stroke="${v.line}" stroke-width="10"/></svg><span>${v.name}</span>`);
    b.type = 'button'; b.setAttribute('aria-pressed', key === vaseKey);
    b.onclick = () => { vaseKey = key; $$('#vases button').forEach(x => x.setAttribute('aria-pressed', x === b)); drawVase(); };
    $('#vases').append(b);
  });
  state.on(w => { if (w === 'add' || w === 'remove' || w === 'set') home.wilt(wiltNow()); });
  setDay(1);

  /* ---------- the season wheel ---------- */
  const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
  const SEASON = [
    [['eucalyptus', 'sprig', 'rose', 'red-tulip'], 'Quiet month. Lots of green, tulips under glass.'],
    [['red-tulip', 'yellow-tulip', 'rose', 'sprig'], 'Roses everywhere for one week.'],
    [['yellow-tulip', 'blush-tulip', 'red-tulip', 'eucalyptus'], 'Tulips by the armful.'],
    [['blush-tulip', 'red-tulip', 'white-peony', 'gerbera'], 'The first peonies, still shy.'],
    [['peony', 'white-peony', 'blush-rose', 'eucalyptus'], 'Peony weeks. Come early.'],
    [['peony', 'blush-rose', 'rose', 'gerbera'], 'Garden roses at full volume.'],
    [['sunflower', 'gerbera', 'blush-rose', 'sprig'], 'Sunflowers arrive, taller than the door.'],
    [['sunflower', 'gerbera', 'rose', 'eucalyptus'], 'Hot. We keep the buckets in the shade.'],
    [['sunflower', 'blush-rose', 'gerbera', 'sprig'], 'The second flush of roses.'],
    [['rose', 'gerbera', 'sunflower', 'eucalyptus'], 'Rust, red and the last of the yellow.'],
    [['rose', 'blush-rose', 'eucalyptus', 'sprig'], 'Gum branches and slow roses.'],
    [['rose', 'white-peony', 'sprig', 'eucalyptus'], 'White, red and silver green.']
  ];
  const dial = $('#dial');
  const ring = el('div', 'ring');
  MONTHS.forEach((m, i) => {
    const b = el('button', null, `<span>${m.slice(0, 3)}</span>`); b.type = 'button'; b.dataset.m = m;
    b.style.setProperty('--a', i * 30 + 'deg'); b.onclick = () => pick(i);
    ring.append(b);
  });
  dial.append(ring);
  let month = -1, angle = 0;
  function pick(i) {
    i = ((i % 12) + 12) % 12;
    if (month >= 0) { let d = i - month; if (d > 6) d -= 12; if (d < -6) d += 12; angle -= d * 30; } else angle = -i * 30;
    month = i;
    ring.style.setProperty('--spin', angle + 'deg');
    $$('button', ring).forEach((b, n) => b.setAttribute('aria-pressed', n === i));
    $('#month').textContent = MONTHS[i]; $('#monthNote').textContent = SEASON[i][1];
    const host = $('#inSeason'); host.innerHTML = '';
    SEASON[i][0].forEach((k, n) => {
      const li = el('li'); li.style.setProperty('--n', n);
      const b = el('button', null, `<span><img src="img/${k}.webp" alt="" loading="lazy" width="${K[k].w}" height="${K[k].h}"></span><b>${K[k].name}</b><em>${euro(K[k].price)}</em>`);
      b.type = 'button';
      b.onclick = () => { if (state.add(k)) toast(`${K[k].name} added.`, ['See the bouquet', '#bench']); else toast('Your hands are full.'); };
      li.append(b); host.append(li);
    });
  }
  let drag = null;
  const angleAt = e => { const r = dial.getBoundingClientRect(); return Math.atan2(e.clientY - r.top - r.height / 2, e.clientX - r.left - r.width / 2) * 180 / Math.PI; };
  dial.addEventListener('pointerdown', e => { drag = angleAt(e); });
  addEventListener('pointermove', e => {
    if (drag === null) return;
    let d = angleAt(e) - drag; if (d > 180) d -= 360; if (d < -180) d += 360;
    if (Math.abs(d) >= 22) { pick(month - Math.sign(d)); drag = angleAt(e); }
  });
  addEventListener('pointerup', () => drag = null); addEventListener('pointercancel', () => drag = null);
  pick(4);

  /* ---------- ready made ---------- */
  const READY = [
    ['Sunday lunch', 1, 'sage', '#e9b949'],
    ['Say it plainly', 2, 'white', '#c8402a'],
    ['Pink on purpose', 0, 'kraft', '#1f3d2b'],
    ['Window sill', 3, 'poppy', '#f4efe2']
  ];
  READY.forEach(([name, m, paper, ribbon], i) => {
    const li = el('li');
    const stage = el('div', 'ready-stage');
    const price = MIXES[m].reduce((a, k) => a + K[k].price, TIE_FEE);
    const b = el('button', 'btn', 'Put it in my hands'); b.type = 'button';
    li.append(stage, el('h3', null, name), el('p', null, `${MIXES[m].length} stems, ${euro(price)}`), b);
    $('#ready').append(li);
    make(stage, { mode: 'wrap', stems: MIXES[m].map((k, n) => ({ uid: 9000 + i * 20 + n, k })), paper, ribbon, spin: i });
    b.onclick = () => {
      clearInterval(filling);
      state.paper = paper; state.ribbon = ribbon;
      state.set(MIXES[m]); state.tied = true; state.emit('tied');
      $$('#papers .sw').forEach((x, n) => x.setAttribute('aria-pressed', Object.keys(PAPERS)[n] === paper));
      $$('#ribbons .sw').forEach((x, n) => x.setAttribute('aria-pressed', Object.keys(RIBBONS)[n] === ribbon));
      toast(`${name} is in your hands.`, ['Send it', '#send']);
    };
  });

  /* ---------- send ---------- */
  make($('#sendStage'), { mode: 'wrap' });
  const form = $('#form'), slip = $('#slip'), sendStage = $('#sendStage');
  form.addEventListener('submit', e => {
    e.preventDefault();
    if (!state.stems.length) { toast('There is nothing to send yet.', ['Pick stems', '#bench']); return; }
    state.tied = true; state.emit('tied');
    const to = $('#to').value.trim() || 'someone lovely';
    const when = form.elements.when.value, bike = form.elements.how.value === 'bike';
    $('#slipTo').textContent = `For ${to}, ${when}, ${bike ? 'by bike' : 'waiting at the counter'}.`;
    const by = {}; state.stems.forEach(s => by[s.k] = (by[s.k] || 0) + 1);
    $('#slipList').innerHTML = Object.entries(by).map(([k, n]) => `<li><span>${n} × ${K[k].name}</span><span>${euro(n * K[k].price)}</span></li>`).join('') + `<li><span>Paper, ribbon and tying</span><span>${euro(TIE_FEE)}</span></li>`;
    $('#slipTotal').textContent = euro(state.price());
    $('#slipNote').textContent = state.note;
    const show = () => {
      form.hidden = true; slip.hidden = false;
      if (!rm) gs.fromTo('.slip-paper', { clipPath: 'inset(0 0 100% 0)', y: -24 }, { clipPath: 'inset(0 0 0% 0)', y: 0, duration: 1.1, ease: 'steps(14)' });
    };
    if (rm) { show(); return; }
    gs.timeline({ onComplete: show })
      .to(sendStage, { rotation: -7, y: 14, duration: .25, ease: 'power1.out' })
      .to(sendStage, { x: () => innerWidth, y: -90, rotation: 28, duration: .75, ease: 'power2.in' });
  });
  $('#again').onclick = () => {
    slip.hidden = true; form.hidden = false;
    if (!rm) gs.fromTo(sendStage, { x: -innerWidth, y: 0, rotation: -14 }, { x: 0, rotation: 0, duration: .9, ease: 'power3.out' });
    else if (gs) gs.set(sendStage, { clearProps: 'all' });
  };

  /* ---------- footer packet ---------- */
  $('#shake').onclick = () => {
    if (rm) { toast('Seeds everywhere.'); return; }
    const p = $('#packet');
    gs.fromTo(p, { rotation: -6 }, { rotation: 0, duration: 1, ease: 'elastic.out(1.4,.25)' });
    const r = p.getBoundingClientRect();
    for (let i = 0; i < 34; i++) {
      const s = el('i', 'seed'); s.style.left = r.left + r.width * (.25 + Math.random() * .5) + 'px'; s.style.top = r.top + 8 + 'px';
      document.body.append(s);
      gs.timeline({ delay: Math.random() * .35, onComplete: () => s.remove() })
        .to(s, { x: (Math.random() - .5) * 120, y: -30 - Math.random() * 60, duration: .3, ease: 'power1.out' })
        .to(s, { x: '+=' + (Math.random() - .5) * 160, y: innerHeight - r.top, rotation: Math.random() * 400, duration: .9, ease: 'power2.in' });
    }
  };

  /* ---------- statement ---------- */
  const lit = $('.lit');
  lit.innerHTML = lit.textContent.trim().split(/\s+/).map(w => `<span>${w}</span>`).join(' ');
  if (!rm && gs) gs.to('.lit span', { opacity: 1, stagger: .1, ease: 'none', scrollTrigger: { trigger: '.say', start: 'top 72%', end: 'center 40%', scrub: true } });

  /* ---------- other movement ---------- */
  if (!rm && gs) {
    gs.utils.toArray('.tag').forEach((t, i) => gs.from(t, { y: -70, rotation: (i - 1) * 14 + 6, opacity: 0, duration: 1.3, ease: 'elastic.out(1,.55)', scrollTrigger: { trigger: '.tags', start: 'top 75%' }, delay: i * .12 }));
    gs.utils.toArray('.shop-pics figure').forEach((f, i) => gs.fromTo(f, { y: 40 + i * 45 }, { y: -20 - i * 25, ease: 'none', scrollTrigger: { trigger: '.shop', start: 'top bottom', end: 'bottom top', scrub: true } }));
    gs.from('.ready-row li', { y: 90, opacity: 0, stagger: .12, duration: .9, ease: 'power3.out', scrollTrigger: { trigger: '.ready-row', start: 'top 80%' } });
  }

  /* ---------- the reveal: untie the parcel, then three stems hop into your hands ---------- */
  const parcel = $('.parcel');
  const first = ['peony', 'blush-rose', 'eucalyptus', 'white-peony', 'blush-tulip'];
  const done = () => { root.classList.remove('wrapped'); parcel.remove(); window.__ready = true; };
  const fonts = document.fonts ? document.fonts.ready : Promise.resolve();
  fonts.then(() => {
    if (rm || !gs || !root.classList.contains('wrapped') || scrollY > 60) { state.set(first); done(); return; }
    if (lenis) lenis.stop();
    gs.timeline({ delay: .35 })
      .to('.parcel-tag', { y: -12, rotation: -8, duration: .3, ease: 'power1.out' })
      .to('.parcel-tag', { y: innerHeight, rotation: 50, duration: .55, ease: 'power2.in' })
      .to('.t-h', { scaleX: 0, duration: .45, ease: 'power3.in' }, '-=.45')
      .to('.t-v', { scaleY: 0, duration: .45, ease: 'power3.in' }, '<.05')
      .to('.f-l', { rotationY: -104, duration: .8, ease: 'power2.in' }, '-=.05')
      .to('.f-r', { rotationY: 104, duration: .8, ease: 'power2.in' }, '<.06')
      .to('.f-t', { rotationX: 104, duration: .8, ease: 'power2.in' }, '<.2')
      .to('.f-b', { rotationX: -104, duration: .8, ease: 'power2.in' }, '<.06')
      .from('.bench-copy > *', { y: 40, opacity: 0, stagger: .1, duration: .8, ease: 'power3.out' }, '-=.55')
      .from('.buckets li', { y: 140, opacity: 0, stagger: .05, duration: .7, ease: 'back.out(1.4)' }, '<')
      .add(() => { done(); if (lenis) lenis.start(); pour(first, 190); }, '-=.2');
  });
  addEventListener('load', () => window.ScrollTrigger && window.ScrollTrigger.refresh());
})();
