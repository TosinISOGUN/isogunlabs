/* "Your line": a washing line that sags under what is in the bag. */
window.createLine = function createLine({ root, rm, getBag, remove, restore, changeSize }) {
  const $ = (s, c = root) => c.querySelector(s);
  const el = (tag, cls, html) => { const n = document.createElement(tag); if (cls) n.className = cls; if (html != null) n.innerHTML = html; return n; };
  const wash = $('.wash'), ropes = $('.wash__ropes'), layer = $('.wash__items'), basket = $('.basket'), pile = $('.basket__pile');
  const items = new Map();   // key -> state
  const down = [];           // entries taken down, kept in the basket
  let order = [], W = 0, perRow = 6, rowH = 360, base = 240, rows = 1;
  let visible = false, running = false, last = 0, t = 0, wind = 1, gust = 0, away = false, held = null;

  function measure() {
    W = wash.clientWidth;
    perRow = W < 600 ? 3 : W < 1000 ? 4 : 6;
    base = W < 600 ? 176 : 262;
    rowH = base + 118;
  }

  // height of one rope at x: a little sag of its own, plus a dip under every item
  function ropeY(row, x) {
    let y = 40 + row * rowH + 14 * 4 * (x / W) * (1 - x / W);
    for (const it of items.values()) {
      if (it.row !== row || it.falling || it.x < 0 || it.x > W) continue;
      const a = Math.min(x, it.x), b = Math.max(x, it.x);
      y += (it.weight * (W < 600 ? 13 : 22) + it.pull * .45) * 4 * a * (W - b) / (W * W);
    }
    return y;
  }

  function targets() {
    rows = Math.max(1, Math.ceil(order.length / perRow));
    order.forEach((key, i) => {
      const it = items.get(key);
      const row = Math.floor(i / perRow), inRow = Math.min(perRow, order.length - row * perRow);
      const slot = Math.min(W / inRow, W < 600 ? W / 2.4 : 250);
      it.row = row;
      it.tx = away ? W + 220 + i * 40 : W / 2 + (i - row * perRow - (inRow - 1) / 2) * slot;
      const h = base * it.rel, w = Math.min(h * it.ar, slot * .9);
      it.w = w; it.h = w / it.ar;
      it.el.style.width = w + 'px';
      it.el.style.setProperty('--h', it.h + 'px');
    });
    wash.style.height = (rows * rowH + 40) + 'px';
  }

  function make(entry) {
    const node = el('div', 'peg-item peg-item--' + entry.kind);
    node.innerHTML = `
      <div class="peg-item__swing">
        <div class="peg-item__grab" tabindex="0" role="button" aria-label="${entry.name}. Drag to move, pull down to take off. Press Delete to take off.">
          <img src="${entry.img}" alt="" draggable="false">
        </div>
        <i class="peg"></i><i class="peg"></i>
      </div>
      <div class="swingtag">
        <b>${entry.name}</b>
        <span><button type="button" class="swingtag__size" aria-label="Change size"></button> €${entry.price}</span>
        <button type="button" class="swingtag__off" aria-label="Take down ${entry.name}">&times;</button>
      </div>`;
    layer.append(node);
    const img = node.querySelector('img');
    const it = { key: entry.key, entry, el: node, swing: node.querySelector('.peg-item__swing'), tag: node.querySelector('.swingtag'), x: W / 2, tx: W / 2, vx: 0, a: 0, va: 0, dy: -260, vy: 0, pull: 0, row: 0, rel: entry.rel, ar: .6, w: 100, h: 160, weight: entry.rel, falling: false, fresh: true };
    img.addEventListener('load', () => { it.ar = img.naturalWidth / img.naturalHeight; targets(); wake(); if (rm) place(); });
    node.querySelector('.swingtag__off').addEventListener('click', () => takeDown(it.key));
    node.querySelector('.swingtag__size').addEventListener('click', () => { changeSize(it.key); it.va += 40; wake(); });
    const grab = node.querySelector('.peg-item__grab');
    grab.addEventListener('pointerdown', e => {
      e.preventDefault();
      const r = wash.getBoundingClientRect();
      held = { it, id: e.pointerId, ox: e.clientX - r.left - it.x, sy: e.clientY, moved: false };
      grab.setPointerCapture(e.pointerId);
      node.classList.add('is-held');
      wake();
    });
    grab.addEventListener('pointermove', e => {
      if (!held || held.it !== it) return;
      const r = wash.getBoundingClientRect();
      const x = Math.max(20, Math.min(W - 20, e.clientX - r.left - held.ox));
      const pull = Math.max(0, e.clientY - held.sy);
      if (Math.abs(x - it.x) > 3 || pull > 6) held.moved = true;
      it.va -= (x - it.x) * 1.1;
      it.x = it.tx = x;
      it.pull = Math.min(190, pull);
      const off = it.pull > limit();
      node.classList.toggle('is-loose', off);
      basket.classList.toggle('is-open', off);
      reorder(it);
      wake();
      if (rm) place();
    });
    const release = () => {
      if (!held || held.it !== it) return;
      const moved = held.moved;
      held = null;
      node.classList.remove('is-held', 'is-loose');
      basket.classList.remove('is-open');
      if (it.pull > limit()) return takeDown(it.key);
      it.pull = 0;
      if (!moved) it.va += 90 * (Math.random() > .5 ? 1 : -1);
      targets(); wake(); if (rm) place();
    };
    grab.addEventListener('pointerup', release);
    grab.addEventListener('pointercancel', release);
    grab.addEventListener('keydown', e => {
      if (e.key === 'Delete' || e.key === 'Backspace') { e.preventDefault(); takeDown(it.key); }
      if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') {
        e.preventDefault();
        const i = order.indexOf(it.key), j = i + (e.key === 'ArrowLeft' ? -1 : 1);
        if (j < 0 || j >= order.length) return;
        [order[i], order[j]] = [order[j], order[i]];
        targets(); wake(); if (rm) place();
      }
    });
    return it;
  }
  const limit = () => (W < 600 ? 64 : 96);

  // dragging past a neighbour swaps places with it
  function reorder(it) {
    const i = order.indexOf(it.key);
    for (const d of [-1, 1]) {
      const o = items.get(order[i + d]);
      if (o && o.row === it.row && (d < 0 ? it.x < o.tx : it.x > o.tx)) {
        [order[i], order[i + d]] = [order[i + d], order[i]];
        const keep = it.x;
        targets();
        it.x = it.tx = keep;
        return;
      }
    }
  }

  function takeDown(key) {
    const it = items.get(key);
    if (!it || it.falling) return;
    down.unshift(it.entry);
    if (down.length > 6) down.pop();
    const finish = () => { remove(key); drawBasket(); };
    if (rm) return finish();
    it.falling = true; it.vy = 60; it.pull = 0;
    it.el.classList.add('is-falling');
    basket.classList.add('is-open');
    wake();
    setTimeout(() => { basket.classList.remove('is-open'); finish(); }, 620);
  }

  function drawBasket() {
    const inBag = new Set(getBag().map(b => b.key));
    const list = down.filter(b => !inBag.has(b.key));
    pile.replaceChildren(...list.map(entry => {
      const b = el('button', '', `<img src="${entry.img}" alt="">`);
      b.type = 'button';
      b.setAttribute('aria-label', `Peg the ${entry.name.toLowerCase()} back up`);
      b.addEventListener('click', () => { restore(entry); drawBasket(); });
      return b;
    }));
    basket.classList.toggle('is-full', list.length > 0);
    $('.basket__say').textContent = list.length ? 'Tap one to peg it back up.' : 'Pull a piece down to drop it in here.';
  }

  function sync() {
    const bag = getBag(), keys = new Set(bag.map(b => b.key));
    for (const [key, it] of items) if (!keys.has(key)) { it.el.remove(); items.delete(key); }
    order = order.filter(k => keys.has(k));
    for (const entry of bag) {
      let it = items.get(entry.key);
      if (!it) { it = make(entry); items.set(entry.key, it); order.push(entry.key); away = false; }
      it.entry = entry;
      it.el.querySelector('.swingtag__size').textContent = entry.size;
    }
    measure(); targets();
    for (const it of items.values()) if (it.fresh) { it.x = it.tx; it.fresh = false; if (rm) it.dy = 0; }
    wash.classList.toggle('is-empty', !bag.length);
    drawBasket();
    wake(); if (rm || !visible) place();
  }

  function place() {
    for (const it of items.values()) {
      const y = it.falling ? it.fy : ropeY(it.row, Math.max(0, Math.min(W, it.x)));
      if (!it.falling) it.fy = y;
      const drop = it.dy + (it.falling ? 0 : it.pull);
      it.el.style.transform = `translate(${(it.x - it.w / 2).toFixed(1)}px, ${(y + drop).toFixed(1)}px)`;
      it.swing.style.transform = `rotate(${it.a.toFixed(2)}deg)`;
      it.tag.style.rotate = (-it.a * .6).toFixed(2) + 'deg';
    }
    let d = '';
    for (let r = 0; r < rows; r++) {
      for (let i = 0; i <= 64; i++) {
        const x = W * i / 64;
        const y = ropeY(r, x) + Math.sin(i / 6 + t * 5 + r) * gust * 5 * Math.sin(Math.PI * i / 64);
        d += (i ? 'L' : 'M') + x.toFixed(1) + ' ' + y.toFixed(1);
      }
    }
    ropes.setAttribute('viewBox', `0 0 ${W} ${rows * rowH + 40}`);
    ropes.firstElementChild.setAttribute('d', d);
  }

  function step(now) {
    const dt = Math.min(.032, (now - last) / 1000); last = now; t += dt;
    gust *= Math.pow(.25, dt);
    let n = 0;
    for (const it of items.values()) {
      n++;
      if (it.falling) { it.vy += 2600 * dt; it.dy += it.vy * dt; it.a += 90 * dt; continue; }
      if (away) { it.x = Math.min(it.tx, it.x + 430 * dt); it.vx = 0; it.va += 70 * dt; }
      else if (!held || held.it !== it) { it.vx += (it.tx - it.x) * 60 * dt; it.vx *= Math.pow(.0009, dt); it.x += it.vx * dt; it.va -= it.vx * .5 * dt * 9; }
      // drop in with a bounce
      it.vy += (-it.dy * 90 - it.vy * 8) * dt; it.dy += it.vy * dt;
      // swing: gravity, damping, and whatever the weather is doing
      const breeze = Math.sin(t * 1.3 + n * 1.7) * 9 * wind + Math.sin(t * 3.1 + n) * 5 * wind + gust * 210;
      it.va += (-30 * it.a - 1.8 * it.va + breeze) * dt;
      it.a = Math.max(-32, Math.min(32, it.a + it.va * dt));
    }
    place();
    if (visible && (n || gust > .02)) requestAnimationFrame(step); else running = false;
  }
  function wake() {
    if (rm || running || !visible) return;
    running = true; last = performance.now();
    requestAnimationFrame(step);
  }

  // a hand passing through stirs whatever it touches
  let px = null;
  wash.addEventListener('pointermove', e => {
    const r = wash.getBoundingClientRect(), x = e.clientX - r.left, y = e.clientY - r.top;
    if (px != null && !held) {
      const dx = x - px;
      for (const it of items.values()) {
        if (Math.abs(x - it.x) < it.w / 2 && y > it.fy && y < it.fy + it.h) it.va += Math.max(-26, Math.min(26, dx * 1.2));
      }
      wake();
    }
    px = x;
  });
  wash.addEventListener('pointerleave', () => { px = null; });

  new IntersectionObserver(es => {
    const now = es[0].isIntersecting;
    if (now && !visible) for (const it of items.values()) { it.dy = rm ? 0 : -200 - Math.random() * 160; it.vy = 0; }
    visible = now;
    if (now) { measure(); targets(); wake(); place(); }
  }, { rootMargin: '-80px 0px' }).observe(wash);
  addEventListener('resize', () => { measure(); targets(); for (const it of items.values()) it.x = it.tx; wake(); place(); });

  return {
    sync,
    breeze() { gust = 1; for (const it of items.values()) it.va += 60 + Math.random() * 60; wake(); },
    weather(k) { wind = { bright: 1, rain: 2.6, frost: .25 }[k]; wake(); },
    // reel everything along the line and into the shop
    sendIn() { away = true; targets(); gust = .6; wake(); if (rm) { for (const it of items.values()) it.x = it.tx; place(); } },
    bringBack() { away = false; targets(); wake(); if (rm) { for (const it of items.values()) it.x = it.tx; place(); } }
  };
};
