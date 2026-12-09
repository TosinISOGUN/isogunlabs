/* The flowers, and one renderer that every section shares.
   The bouquet lives on a 600 x 760 board that is scaled to whatever box holds it. */
(() => {
  // w,h: image pixels. jx,jy: where the stem joins. size: width on the board
  const K = {
    'peony':        { name: 'Pink peony',        price: 6.5, w: 516, h: 306, jx: .488, jy: .928, size: 178, petal: '#dd9db4' },
    'white-peony':  { name: 'White peony',       price: 6.5, w: 520, h: 430, jx: .447, jy: .95,  size: 158, petal: '#efe8d8' },
    'sunflower':    { name: 'Sunflower',         price: 4.2, w: 520, h: 491, jx: .493, jy: .522, size: 162, petal: '#e9b21c' },
    'rose':         { name: 'Red rose',          price: 3.8, w: 439, h: 520, jx: .369, jy: .755, size: 116, petal: '#7d0f1d' },
    'blush-rose':   { name: 'Blush rose',        price: 3.6, w: 520, h: 467, jx: .561, jy: .767, size: 132, petal: '#eca4b1' },
    'gerbera':      { name: 'Gerbera',           price: 3.0, w: 520, h: 516, jx: .487, jy: .498, size: 134, petal: '#e98aa6' },
    'blush-tulip':  { name: 'Blush tulip',       price: 2.8, w: 272, h: 242, jx: .386, jy: .938, size: 96,  petal: '#ead0c4' },
    'red-tulip':    { name: 'Red tulip',         price: 2.4, w: 218, h: 356, jx: .546, jy: .902, size: 68,  petal: '#e02218' },
    'yellow-tulip': { name: 'Yellow tulip',      price: 2.4, w: 152, h: 286, jx: .382, jy: .99,  size: 60,  petal: '#f4cd0c' },
    'eucalyptus':   { name: 'Eucalyptus',        price: 1.8, w: 317, h: 520, jx: .686, jy: .988, size: 150, petal: '#93a888', green: true },
    'sprig':        { name: 'Silver dollar gum', price: 1.8, w: 240, h: 520, jx: .72,  jy: .946, size: 112, petal: '#93a888', green: true }
  };
  const TIE_FEE = 4;
  const BIG = 1.18;
  const PAPERS = {
    kraft: { name: 'Brown kraft', a: '#c9a273', b: '#b78c5b', c: '#d8b78c' },
    white: { name: 'Butcher white', a: '#f6f3ea', b: '#e2ddcf', c: '#fffdf7' },
    sage:  { name: 'Sage', a: '#a9bba0', b: '#8fa486', c: '#c0cfb8' },
    poppy: { name: 'Poppy', a: '#d9573a', b: '#bb4128', c: '#e8775c' },
    none:  { name: 'No paper' }
  };
  const RIBBONS = { '#c8402a': 'Poppy red', '#1f3d2b': 'Bottle green', '#e9b949': 'Mustard', '#31407a': 'Ink blue', '#f4efe2': 'Cream' };

  const subs = new Set();
  const state = {
    stems: [], paper: 'kraft', ribbon: '#c8402a', tied: false, tying: 0, note: '', uid: 0,
    on: fn => subs.add(fn),
    emit: why => subs.forEach(fn => fn(why)),
    add(k, from) { if (this.stems.length >= 21) return false; this.stems.push({ uid: ++this.uid, k, from }); this.emit('add'); return true; },
    remove(uid) { const i = this.stems.findIndex(s => s.uid === uid); if (i < 0) return null; const [s] = this.stems.splice(i, 1); this.tied = false; this.emit('remove'); return s; },
    set(list) { this.stems = list.map(k => ({ uid: ++this.uid, k })); this.tied = false; this.emit('set'); },
    price() { return this.stems.length ? this.stems.reduce((a, s) => a + K[s.k].price, TIE_FEE) : 0; }
  };

  const NS = 'http://www.w3.org/2000/svg';
  const svg = (cls, inner = '') => { const s = document.createElementNS(NS, 'svg'); s.setAttribute('class', cls); s.setAttribute('viewBox', '0 0 600 760'); s.setAttribute('aria-hidden', 'true'); s.innerHTML = inner; return s; };
  const lerp = (a, b, t) => a + (b - a) * t;
  const seeded = n => { const x = Math.sin(n * 91.7) * 43758.5; return x - Math.floor(x); };

  // positions on a tilted dome, golden angle apart, so every new stem finds a gap
  function arrange(stems, spin) {
    const out = new Map();
    const flowers = stems.filter(s => !K[s.k].green).sort((a, b) => K[b.k].size - K[a.k].size || a.uid - b.uid);
    const greens = stems.filter(s => K[s.k].green);
    const n = flowers.length;
    const R = n < 2 ? 0 : Math.min(176, 30 + 38 * Math.sqrt(n));
    flowers.forEach((s, i) => {
      const r = n < 2 ? 0 : R * Math.sqrt((i + .45) / n), th = i * 2.39996 + spin;
      const x = r * Math.cos(th), d = r * Math.sin(th), up = 1 - Math.pow(r / (R || 1), 2);
      out.set(s.uid, { x: 300 + x, y: 262 - 56 * up + d * .52, d, rot: (x / 190) * 30 + (seeded(s.uid) - .5) * 12, s: 1 + d / 900 });
    });
    greens.forEach((s, i) => {
      const th = i * 2.39996 + spin + 2.6, r = Math.max(112, R + 34);
      const x = r * Math.cos(th), d = r * Math.sin(th) * .45;
      out.set(s.uid, { x: 300 + x, y: 232 + d * .5, d: d - 90, rot: (x / 190) * 46, s: 1 });
    });
    return out;
  }

  function make(host, opts = {}) {
    const mode = opts.mode || 'hand';
    const own = opts.stems || null; // a fixed bouquet (the ready-made ones)
    const board = document.createElement('div'); board.className = 'bq bq-' + mode;
    const back = svg('bq-back', '<g class="paper"><path class="pa" d="M62 262 L168 168 L246 204 L322 146 L420 196 L538 252 L346 668 L254 668 Z"/><path class="pc" d="M168 168 L246 204 L228 330 Z"/><path class="pc" d="M420 196 L538 252 L384 340 Z"/></g>');
    const lines = svg('bq-stems');
    const heads = document.createElement('div'); heads.className = 'bq-heads';
    const front = svg('bq-front',
      '<g class="paper"><path class="pb" d="M98 346 L352 506 L338 672 L262 672 Z"/><path class="pa" d="M504 330 L246 522 L262 672 L338 672 Z"/><path class="pc" d="M504 330 L246 522 L252 560 Z"/></g>' +
      '<g class="twine-band"><path d="M262 514 Q300 530 338 514 M262 523 Q300 539 338 523"/></g>' +
      '<g class="ribbon"><path class="band" pathLength="1" d="M250 520 Q300 546 350 520"/><g class="bow"><path d="M300 534 C268 500 214 494 220 530 C224 560 270 554 300 534 C330 500 386 494 380 530 C376 560 330 554 300 534 Z"/><path class="tail" d="M296 536 C282 576 262 598 244 632 L262 628 L268 646 C284 608 298 574 306 540 Z"/><path class="tail" d="M304 536 C322 574 340 592 362 618 L344 620 L342 640 C322 606 306 576 294 540 Z"/><circle cx="300" cy="534" r="13"/></g></g>');
    const vase = svg('bq-vase');
    const card = document.createElement('p'); card.className = 'bq-card';
    board.append(back, lines, heads);
    if (mode === 'vase') board.append(vase); else board.append(front, card);
    host.append(board);

    const items = new Map();
    let spin = opts.spin || 0, wilt = 0, raf = 0, last = 0, scale = 1;
    const rm = document.documentElement.classList.contains('rm');

    function fit() {
      const w = host.clientWidth, h = host.clientHeight; if (!w || !h) return;
      const crop = mode === 'vase' ? [600, 700] : [540, 620];
      scale = Math.min(w / crop[0], h / crop[1]);
      board.style.transform = `translate(${(w - 600 * scale) / 2}px, ${h - (mode === 'vase' ? 735 : 676) * scale}px) scale(${scale})`;
    }
    new ResizeObserver(fit).observe(host); fit();

    const tieAt = () => mode === 'vase' ? { x: 300, y: 540, end: 704, pull: .2 } : { x: 300, y: 522, end: 690, pull: .08 };

    function draw(it) {
      const k = K[it.k], c = it.cur, T = tieAt();
      const wd = k.size * BIG * c.s, ht = wd * k.h / k.w;
      const side = c.x < 300 ? -1 : 1, flop = .35 + seeded(it.uid * 3) * .65, w = wilt * flop;
      const x = c.x + side * w * 26, y = c.y + w * 78;
      const jy = y + (k.jy - .5) * ht * (k.green ? 1 : .86);
      it.el.style.width = wd + 'px';
      it.el.style.transform = `translate(${x - k.jx * wd}px, ${jy - k.jy * ht}px) rotate(${c.rot + side * w * 62}deg)`;
      const px = T.x + (x - T.x) * T.pull, cx = lerp(x, T.x, .55), cy = lerp(jy, T.y, .42) - w * 40;
      const ex = T.x - (x - T.x) * (mode === 'vase' ? .22 : .2);
      if (it.leaf) {
        const t = .42 + seeded(it.uid * 7) * .2, u = 1 - t;
        const lx = u * u * x + 2 * u * t * cx + t * t * px, ly = u * u * jy + 2 * u * t * cy + t * t * T.y;
        const way = seeded(it.uid * 5) < .5 ? -1 : 1;
        it.leaf.setAttribute('transform', `translate(${lx} ${ly}) rotate(${way * (38 + w * 90) + (x - T.x) * .12}) scale(${.8 + seeded(it.uid * 11) * .5})`);
      }
      it.path.setAttribute('d', `M${x} ${jy} Q${cx} ${cy} ${px} ${T.y} L${ex} ${T.end - seeded(it.uid) * 26}`);
    }

    function style() {
      for (const it of items.values()) it.el.style.filter = wilt > .02 ? `saturate(${1 - wilt * .55}) sepia(${wilt * .5}) brightness(${1 - wilt * .12})` : '';
    }

    function tick(now) {
      const dt = Math.min(.05, (now - last) / 1000 || .016); last = now;
      let busy = false;
      for (const it of items.values()) {
        const c = it.cur, t = it.to;
        if (it.t < 1) {
          it.t = Math.min(1, it.t + dt / .95);
          const e = it.t < .5 ? 4 * it.t ** 3 : 1 - Math.pow(-2 * it.t + 2, 3) / 2;
          c.x = lerp(it.from.x, t.x, e); c.y = lerp(it.from.y, t.y, e) - Math.sin(Math.PI * it.t) * it.lift;
          c.rot = lerp(it.from.rot, t.rot, e); c.s = lerp(it.from.s, t.s, e);
          busy = true;
          if (it.t === 1) it.el.style.zIndex = it.z;
        } else {
          const a = rm ? 1 : Math.min(1, dt * 9);
          for (const p of ['x', 'y', 'rot', 's']) { const d = t[p] - c[p]; if (Math.abs(d) > .004) { c[p] += d * a; if (Math.abs(d) > .2) busy = true; } }
        }
        draw(it);
      }
      raf = busy ? requestAnimationFrame(tick) : 0;
    }
    const kick = () => { if (!raf) { last = performance.now(); raf = requestAnimationFrame(tick); } };

    // bouquets further down the page are only built when you get near them
    let live = mode === 'hand' || !window.IntersectionObserver;
    if (!live) {
      const io = new IntersectionObserver(es => { if (es.some(e => e.isIntersecting)) { io.disconnect(); live = true; fit(); sync(); } }, { rootMargin: '80% 0px' });
      io.observe(host);
    }

    function sync() {
      if (!live) return;
      const stems = own || state.stems;
      const at = arrange(stems, spin);
      const keep = new Set(stems.map(s => s.uid));
      for (const [uid, it] of items) if (!keep.has(uid)) { it.el.remove(); it.path.remove(); if (it.leaf) it.leaf.remove(); items.delete(uid); }
      for (const s of stems) {
        const to = at.get(s.uid), k = K[s.k], z = Math.round(300 + to.d);
        let it = items.get(s.uid);
        if (!it) {
          const el = document.createElement('img'); el.src = `img/${s.k}.webp`; el.alt = ''; el.draggable = false; el.className = 'head';
          el.style.transformOrigin = `${k.jx * 100}% ${k.jy * 100}%`;
          el.dataset.uid = s.uid;
          const path = document.createElementNS(NS, 'path'); path.setAttribute('class', k.green ? 'stem g' : 'stem');
          heads.append(el); lines.append(path);
          let leaf = null;
          if (!k.green) { leaf = document.createElementNS(NS, 'path'); leaf.setAttribute('class', 'leaf'); leaf.setAttribute('d', 'M0 0 C -19 -18 -17 -52 0 -76 C 17 -52 19 -18 0 0 Z M0 0 L0 -58'); lines.append(leaf); }
          it = { uid: s.uid, k: s.k, el, path, leaf, cur: { ...to }, t: 1, lift: 0, from: null };
          if (s.from && opts.fly && !rm) {
            const r = board.getBoundingClientRect();
            it.from = { x: (s.from.left + s.from.width / 2 - r.left) / scale, y: (s.from.top + s.from.height / 2 - r.top) / scale, rot: 0, s: Math.max(.3, s.from.width / scale / (k.size * BIG)) };
            it.cur = { ...it.from }; it.t = 0; it.lift = 130;
          } else if (!rm) it.cur = { x: to.x, y: to.y + 60, rot: to.rot, s: to.s * .6 };
          items.set(s.uid, it);
        }
        it.to = to; it.z = z; it.el.style.zIndex = it.t < 1 ? 999 : z;
      }
      board.classList.toggle('none', !stems.length);
      style(); kick();
      if (rm) for (const it of items.values()) { it.cur = { ...it.to }; draw(it); }
    }

    function dress() {
      const paper = own ? opts.paper : mode === 'vase' || mode === 'hand' ? 'none' : state.paper;
      const p = PAPERS[paper] || PAPERS.none;
      board.classList.toggle('papered', !!p.a);
      if (p.a) { board.style.setProperty('--pa', p.a); board.style.setProperty('--pb', p.b); board.style.setProperty('--pc', p.c); }
      board.style.setProperty('--rib', own ? opts.ribbon : state.ribbon);
      const tied = own ? true : mode !== 'hand' && state.tied;
      board.classList.toggle('tied', tied);
      board.style.setProperty('--tie', tied ? 1 : mode === 'hand' ? 0 : state.tying);
      card.textContent = own || mode === 'hand' ? '' : state.note;
    }

    if (opts.turn) {
      let down = null, moved = 0;
      host.addEventListener('pointerdown', e => { down = { x: e.clientX, spin }; moved = 0; });
      addEventListener('pointermove', e => {
        if (!down) return;
        moved = Math.max(moved, Math.abs(e.clientX - down.x));
        if (moved > 6) { spin = down.spin + (e.clientX - down.x) * .014; host.classList.add('turning'); sync(); }
      });
      const up = () => { down = null; host.classList.remove('turning'); };
      addEventListener('pointerup', up); addEventListener('pointercancel', up);
      host.addEventListener('click', e => {
        const uid = +(e.target.dataset && e.target.dataset.uid);
        if (moved <= 6 && uid && opts.onPick) opts.onPick(uid, e.target);
      });
    }

    if (!own) state.on(() => { sync(); dress(); });
    sync(); dress();

    return {
      board, vase, sync, dress,
      wilt(w) { wilt = w; style(); for (const it of items.values()) draw(it); },
      turn(a) { spin += a; sync(); },
      headBox(uid) { const it = items.get(uid); return it && it.el.getBoundingClientRect(); }
    };
  }

  window.Stem = { K, PAPERS, RIBBONS, TIE_FEE, state, make, euro: n => '€' + n.toFixed(2) };
})();
