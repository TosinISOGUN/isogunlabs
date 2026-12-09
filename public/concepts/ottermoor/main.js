(() => {
  'use strict';
  const $ = (s, c = document) => c.querySelector(s);
  const $$ = (s, c = document) => [...c.querySelectorAll(s)];
  const el = (tag, cls, html) => { const n = document.createElement(tag); if (cls) n.className = cls; if (html != null) n.innerHTML = html; return n; };
  const rm = document.documentElement.classList.contains('rm');
  const phone = () => innerWidth <= 760;
  const euro = n => '€' + n;
  let lenis = null;
  let mySize = 'M';
  gsap.registerPlugin(ScrollTrigger);

  /* ---------- data ---------- */
  // item: [name, price, x, y] where x, y place the numbered pin on the model; the cut-out of piece n is p-<look>-<n>.webp
  const LOOKS = [
    { id: 'iris', name: 'Iris', ar: 359 / 1105, note: 'Borrowed blazer energy, jeans that pool a little.', items: [
      ['Pinstripe blazer', 240, .74, .27, 2.4], ['Wide pale jean', 130, .40, .62, 2.2], ['Ribbed crop top', 55, .48, .26, 3]] },
    { id: 'teo', name: 'Teo', ar: 404 / 1200, note: 'Camel over oxblood. Dressed for a meeting, leaving for lunch.', items: [
      ['Camel overcoat', 420, .76, .38, 2.2], ['Navy straight trouser', 150, .36, .74, 3]] },
    { id: 'amara', name: 'Amara', ar: 581 / 1200, grade: 'brightness(1.14)', note: 'One long dark line from shoulder to floor.', items: [
      ['Long charcoal coat', 390, .76, .36, 2.2], ['Wide black trouser', 140, .66, .76, 2.4]] },
    { id: 'lena', name: 'Lena', ar: 445 / 1157, grade: 'brightness(.95) saturate(.93)', note: 'The red one. You saw it from across the road.', items: [
      ['Signal wrap coat', 360, .78, .27, 2.2], ['Cropped black trouser', 135, .31, .66, 2.4]] },
    { id: 'noor', name: 'Noor', ar: 387 / 1200, note: 'Rain proof, small talk proof.', items: [
      ['Storm flap trench', 395, .20, .37, 2.2], ['Lace-up boot', 190, .30, .94, 3.2]] },
    { id: 'rafa', name: 'Rafa', ar: 386 / 1107, note: 'A good shirt, left slightly undone about it.', items: [
      ['White cuff stripe shirt', 125, .50, .27, 2.4], ['Mid blue jean', 130, .56, .62, 2.3], ['Brown derby', 185, .36, .955, 3.4]] },
    { id: 'dayo', name: 'Dayo', ar: 377 / 1050, note: 'The simplest top, the trouser doing the talking.', items: [
      ['Heavy white tee', 55, .46, .21, 2.6], ['Windowpane trouser', 165, .43, .66, 2.2], ['Velvet loafer', 170, .43, .955, 3.4]] }
  ];

  const GOODS = [
    { id: 'shirt', name: 'Linen band shirt', price: 120, ar: 675 / 668, h: .46, fabric: 'Washed linen', note: 'Short sleeve, four buttons, no collar to fuss with.', tint: '#d9ded8' },
    { id: 'trench', name: 'Belted trench', price: 385, ar: 518 / 900, h: .80, fabric: 'Dense cotton twill', note: 'Wide lapels and a belt you tie, never buckle.', tint: '#e2d3bd' },
    { id: 'rose', name: 'Long rose tee', price: 70, ar: 543 / 900, h: .72, fabric: 'Soft jersey', note: 'Cut long. Half of us wear it as a dress.', tint: '#e9d3cf' },
    { id: 'indigo', name: 'Indigo straight jean', price: 145, ar: 441 / 700, h: .62, fabric: 'Rigid denim', note: 'Dark, plain and better every month you ignore it.', tint: '#cdd5df', trouser: true },
    { id: 'hoodie', name: 'Clay hood', price: 110, ar: 650 / 788, h: .62, fabric: 'Brushed fleece', note: 'No drawstrings, no front print, no problem.', tint: '#e4d2c4' },
    { id: 'mint', name: 'Sage mint jacket', price: 240, ar: 565 / 900, h: .72, fabric: 'Cotton suiting', note: 'Two buttons. Looks bold on the rail, calm on a person.', tint: '#d3e0d8' },
    { id: 'jean', name: 'Pale relaxed jean', price: 130, ar: 374 / 688, h: .62, fabric: 'Washed denim', note: 'Already soft, already the right blue.', tint: '#d6dfe6', trouser: true },
    { id: 'ochre', name: 'Ochre boxy tee', price: 60, ar: 624 / 636, h: .45, fabric: 'Heavy cotton', note: 'Short and square. Tuck nothing.', tint: '#efdcc0' },
    { id: 'blazer', name: 'Oat blazer', price: 260, ar: 598 / 777, h: .62, fabric: 'Wool blend', note: 'Shown from the back, because the back is the good part.', tint: '#e3ddd2' }
  ];
  const good = id => GOODS.find(g => g.id === id);

  const pieceImg = (look, i) => `img/p-${look.id}-${i}.webp`;
  const cropStyle = (look, i) => `background-image:url(${pieceImg(look, i)});background-size:86% 86%;background-size:contain;background-position:center`;
  const kindOf = name => /trouser|jean/i.test(name) ? 'trouser' : /boot|derby|loafer/i.test(name) ? 'shoe' : /coat|trench/i.test(name) ? 'coat' : 'top';
  const REL = { coat: 1, trouser: .94, top: .58, shoe: .3 };
  const relOf = name => /blazer|jacket/i.test(name) ? .72 : /crop top/i.test(name) ? .36 : REL[kindOf(name)];
  const goodStyle = g => `background-image:url(img/g-${g.id}.webp);background-size:contain;background-position:center`;

  /* ---------- bag ---------- */
  const bag = [];
  let line = null;
  const bagBtn = $('.nav__bag'), drawer = $('#drawer');
  const has = key => bag.some(b => b.key === key);
  const goodEntry = (g, size) => ({ key: 'g-' + g.id, name: g.name, price: g.price, style: goodStyle(g), img: `img/g-${g.id}.webp`, kind: g.trouser ? 'trouser' : 'top', rel: Math.min(1, g.h * 1.22), trouser: g.trouser, ...(size ? { size } : {}) });
  function addToBag(entry) {
    if (has(entry.key)) return false;
    bag.push({ size: mySize, ...entry });
    renderBag();
    bagBtn.classList.remove('bump'); void bagBtn.offsetWidth; bagBtn.classList.add('bump');
    return true;
  }
  function removeFromBag(key) {
    if (!$('.ticket').hidden) { $('.ticket').hidden = true; $('.hold').hidden = false; line.bringBack(); }
    const i = bag.findIndex(b => b.key === key);
    if (i < 0) return;
    bag.splice(i, 1);
    renderBag();
  }
  function renderBag() {
    $('[data-count]').textContent = bag.length;
    const total = bag.reduce((s, b) => s + b.price, 0);
    $('[data-total]').textContent = euro(total);
    $('.drawer__empty').hidden = bag.length > 0;
    $('.drawer__list').replaceChildren(...bag.map(b => {
      const li = el('li', '', `<i class="thumb" style="${b.style}"></i><span><b>${b.name}</b><small>${b.size}, ${euro(b.price)}</small></span><button type="button">Remove</button>`);
      $('button', li).addEventListener('click', () => removeFromBag(b.key));
      return li;
    }));
    if (line) line.sync();
    $('[data-yours-sub]').textContent = bag.length ? `${bag.length} ${bag.length === 1 ? 'piece' : 'pieces'} pegged up, ${euro(total)} in all.` : 'Nothing pegged up yet.';
    syncAddButtons();
  }
  function syncAddButtons() {
    $$('.look__items .add').forEach(btn => { const on = has(btn.dataset.key); btn.classList.toggle('is-done', on); btn.textContent = on ? 'Added' : 'Add'; });
    const l = LOOKS[front], all = l.items.every((_, i) => has(`${l.id}-${i}`));
    const allBtn = $('.look__all');
    allBtn.classList.toggle('is-done', all);
    allBtn.textContent = all ? 'The whole look is in' : `Add the whole look, ${euro(l.items.reduce((s, it) => s + it[1], 0))}`;
    $$('.hang').forEach(h => h.classList.toggle('is-gone', has('g-' + h.dataset.id)));
    $$('.hang').forEach(h => { $('.hang__tag', h).textContent = has('g-' + h.dataset.id) ? 'In your bag' : `${good(h.dataset.id).name}, ${euro(good(h.dataset.id).price)}`; });
    syncHeld();
    syncFlip();
  }
  const setDrawer = open => {
    drawer.hidden = !open; bagBtn.setAttribute('aria-expanded', String(open));
    if (lenis) open ? lenis.stop() : lenis.start();
    if (open) { if (!rm) gsap.fromTo(drawer, { xPercent: 100 }, { xPercent: 0, duration: .45, ease: 'power3.out' }); $('.drawer__close').focus(); }
  };
  bagBtn.addEventListener('click', () => setDrawer(drawer.hidden));
  $('.drawer__close').addEventListener('click', () => { setDrawer(false); bagBtn.focus(); });
  addEventListener('keydown', e => { if (e.key === 'Escape' && !drawer.hidden) setDrawer(false); });

  /* ---------- the line ---------- */
  const stage = $('.line__stage');
  const N = LOOKS.length;
  let front = 0;
  const models = LOOKS.map((l, i) => {
    const m = el('div', 'model');
    m.style.setProperty('--ar', l.ar);
    if (l.grade) m.style.setProperty('--grade', l.grade);
    const body = el('div', 'model__body', `<img src="img/m-${l.id}.webp" alt="${l.name} wearing ${l.items.map(it => it[0].toLowerCase()).join(', ')}" draggable="false">`);
    l.items.forEach((it, n) => {
      const p = el('button', 'pin', String(n + 1));
      p.type = 'button'; p.tabIndex = -1; p.setAttribute('aria-label', `${n + 1}, ${it[0]}`);
      p.style.left = it[2] * 100 + '%'; p.style.top = it[3] * 100 + '%';
      p.addEventListener('pointerenter', () => hot(n));
      p.addEventListener('click', e => { if (m.classList.contains('is-front')) { e.stopPropagation(); hot(n); } });
      body.append(p);
    });
    m.append(body);
    m.addEventListener('click', () => { if (!dragged && i !== front) go(i); });
    stage.append(m);
    return m;
  });
  function hot(n) {
    $$('.look__items li').forEach((li, i) => li.classList.toggle('is-on', i === n));
    $$('.pin', models[front]).forEach((p, i) => p.classList.toggle('is-on', i === n));
  }
  const rel = i => { let d = (i - front + N) % N; if (d > N / 2) d -= N; return d; };
  function slot(d) {
    const w = stage.clientWidth, a = Math.abs(d), s = Math.sign(d);
    if (phone()) {
      return { x: w * (.5 + s * [0, .36, .52, .8][a]), scale: [1, .68, .55, .45][a], blur: [0, 1.6, 3, 4][a], op: [1, .85, 0, 0][a], z: 10 - a };
    }
    const off = d < 0 ? [0, .15, .25, .33][a] : [0, .14, .22, .28][a];
    return { x: w * (.4 + s * off), scale: [1, .74, .6, .5][a], blur: [0, 1, 2.6, 4][a], op: [1, .96, .82, .62][a], z: 10 - a };
  }
  const lastRel = [];
  function layout(animate) {
    models.forEach((m, i) => {
      const d = rel(i), p = slot(d);
      const wrapped = lastRel[i] != null && Math.abs(d - lastRel[i]) > 3;
      const moved = lastRel[i] != null && d !== lastRel[i];
      lastRel[i] = d;
      m.classList.toggle('is-front', d === 0);
      $$('.pin', m).forEach(pin => { pin.tabIndex = d === 0 ? 0 : -1; pin.classList.remove('is-on'); });
      m.style.zIndex = p.z;
      m.style.filter = `blur(${p.blur}px)`;
      m.style.opacity = p.op;
      m.style.pointerEvents = p.op ? '' : 'none';
      const to = { x: p.x - m.offsetWidth / 2, scale: p.scale };
      if (!animate || rm || wrapped) {
        gsap.killTweensOf(m); gsap.set(m, to);
        if (wrapped && animate && !rm) gsap.fromTo(m, { autoAlpha: 0 }, { autoAlpha: p.op, duration: .6, clearProps: 'visibility' });
        return;
      }
      gsap.to(m, { ...to, duration: .95, ease: 'power2.inOut', overwrite: true });
      // a few small steps while they travel
      if (moved) {
        const body = $('.model__body', m);
        gsap.killTweensOf(body);
        gsap.timeline()
          .to(body, { y: -9, rotation: 1.1, duration: .16, ease: 'sine.out' })
          .to(body, { y: 0, rotation: 0, duration: .16, ease: 'sine.in' })
          .to(body, { y: -9, rotation: -1.1, duration: .16, ease: 'sine.out' })
          .to(body, { y: 0, rotation: 0, duration: .16, ease: 'sine.in' })
          .to(body, { y: -6, rotation: .7, duration: .15, ease: 'sine.out' })
          .to(body, { y: 0, rotation: 0, duration: .16, ease: 'sine.in' });
      }
    });
  }
  function fillLook(animate) {
    const l = LOOKS[front];
    $('[data-look-no]').textContent = `Look ${front + 1} of ${N}`;
    $('[data-look-name]').textContent = l.name;
    $('[data-look-note]').textContent = l.note;
    $('.look__items').replaceChildren(...l.items.map((it, n) => {
      const key = `${l.id}-${n}`;
      const li = el('li', '', `<i class="thumb" style="${cropStyle(l, n)}"></i><span><b>${it[0]}</b><small>${n + 1}. ${euro(it[1])}</small></span><button type="button" class="add" data-key="${key}" aria-label="Add ${it[0]}">Add</button>`);
      li.addEventListener('pointerenter', () => hot(n));
      $('.add', li).addEventListener('click', () => addPiece(n, $('.thumb', li)));
      return li;
    }));
    syncAddButtons();
    if (animate && !rm) gsap.fromTo('.look__name, .look__note, .look__items li', { y: 18, opacity: 0 }, { y: 0, opacity: 1, duration: .5, stagger: .06, delay: .25, ease: 'power2.out', overwrite: true });
  }
  function fly(fromEl, style) {
    if (rm) return;
    const a = fromEl.getBoundingClientRect(), b = bagBtn.getBoundingClientRect();
    const f = el('i', 'fly'); f.style.cssText = style + `;left:${a.left}px;top:${a.top}px;width:${a.width}px;height:${a.height}px`;
    document.body.append(f);
    gsap.to(f, { x: b.left + b.width / 2 - a.left - a.width / 2, duration: .8, ease: 'power1.in' });
    gsap.to(f, { y: b.top + b.height / 2 - a.top - a.height / 2, scale: .18, duration: .8, ease: 'back.in(1.4)', onComplete: () => f.remove() });
  }
  function addPiece(n, thumb) {
    const l = LOOKS[front], it = l.items[n];
    const style = cropStyle(l, n);
    if (addToBag({ key: `${l.id}-${n}`, name: it[0], price: it[1], style, img: pieceImg(l, n), kind: kindOf(it[0]), rel: relOf(it[0]) })) fly(thumb, style);
  }
  $('.look__all').addEventListener('click', () => {
    const thumbs = $$('.look__items .thumb');
    thumbs.forEach((t, n) => setTimeout(() => addPiece(n, t), rm ? 0 : n * 190));
  });
  function go(i) {
    i = (i + N) % N;
    if (i === front) return;
    front = i;
    layout(true);
    fillLook(true);
  }
  $$('[data-step]').forEach(b => b.addEventListener('click', () => go(front + +b.dataset.step)));
  stage.addEventListener('keydown', e => { if (e.key === 'ArrowRight') { e.preventDefault(); go(front + 1); } if (e.key === 'ArrowLeft') { e.preventDefault(); go(front - 1); } });
  let downX = null, dragged = false;
  stage.addEventListener('pointerdown', e => { downX = e.clientX; dragged = false; });
  addEventListener('pointerup', e => {
    if (downX == null) return;
    const dx = e.clientX - downX; downX = null;
    if (Math.abs(dx) > 44) { dragged = true; go(front + (dx < 0 ? 1 : -1)); setTimeout(() => { dragged = false; }, 50); }
  });

  /* ---------- statement, word by word ---------- */
  const say = $('.say__text');
  say.innerHTML = say.textContent.trim().split(/\s+/).map(w => `<span>${w}</span>`).join(' ');

  /* ---------- the rail ---------- */
  const track = $('.rail__track'), scroller = $('.rail__scroll'), railStage = $('.rail__stage');
  const hanger = trouser => trouser
    ? '<svg class="hanger" viewBox="0 0 130 70" aria-hidden="true"><path d="M65 30V20c0-4 9-5 9-12 0-9-18-9-18 1" fill="none" stroke="#6f6a66" stroke-width="3"/><path d="M65 28L20 56h90z" fill="none" stroke="#a97c4a" stroke-width="6" stroke-linejoin="round"/></svg>'
    : '<svg class="hanger" viewBox="0 0 130 70" aria-hidden="true"><path d="M65 32V20c0-4 9-5 9-12 0-9-18-9-18 1" fill="none" stroke="#6f6a66" stroke-width="3"/><path d="M65 30C50 40 26 48 12 55q-8 8 4 8h98q12 0 4-8C104 48 80 40 65 30z" fill="#a97c4a"/></svg>';
  const hangs = GOODS.map((g, i) => {
    const h = el('div', 'hang');
    h.dataset.id = g.id;
    h.style.left = (9 + i * 10.25) + '%';
    h.style.zIndex = String(10 - Math.abs(4 - i));
    const swing = el('div', 'hang__swing');
    const b = el('button', '', `${hanger(g.trouser)}<img src="img/g-${g.id}.webp" alt="" loading="lazy" draggable="false"><span class="hang__tag"></span>`);
    b.type = 'button';
    b.setAttribute('aria-label', `Take the ${g.name.toLowerCase()} off the rail`);
    b.style.setProperty('--drop', (g.trouser ? 54 : 34) + 'px');
    b.addEventListener('click', () => hold(g.id));
    b.addEventListener('pointerenter', () => kick(i, 16));
    swing.append(b); h.append(swing); track.append(h);
    return { el: h, swing, a: 0, v: 0, g, btn: b };
  });
  function sizeRail() {
    const H = railStage.clientHeight - 130;
    hangs.forEach(h => h.btn.style.setProperty('--h', Math.round(H * h.g.h * (phone() ? .86 : 1)) + 'px'));
  }
  // pendulum
  let swinging = false, last = 0;
  function kick(i, v) {
    if (rm) return;
    hangs[i].v += v;
    if (!swinging) { swinging = true; last = performance.now(); requestAnimationFrame(tick); }
  }
  function tick(t) {
    const dt = Math.min(.033, (t - last) / 1000); last = t;
    let live = false;
    hangs.forEach(h => {
      h.v += (-26 * h.a - 2.1 * h.v) * dt;
      h.a += h.v * dt;
      if (Math.abs(h.a) > .03 || Math.abs(h.v) > .1) live = true; else { h.a = 0; h.v = 0; }
      h.swing.style.transform = h.a ? `rotate(${h.a.toFixed(2)}deg)` : '';
    });
    if (live) requestAnimationFrame(tick); else swinging = false;
  }
  let sx = 0;
  scroller.addEventListener('scroll', () => {
    const d = scroller.scrollLeft - sx; sx = scroller.scrollLeft;
    hangs.forEach((h, i) => kick(i, Math.max(-9, Math.min(9, d * .22))));
  }, { passive: true });
  let railDrag = null, railMoved = false;
  scroller.addEventListener('pointerdown', e => { if (e.pointerType === 'mouse') { railDrag = { x: e.clientX, s: scroller.scrollLeft }; railMoved = false; } });
  addEventListener('pointermove', e => { if (!railDrag) return; const d = e.clientX - railDrag.x; if (Math.abs(d) > 5) railMoved = true; scroller.scrollLeft = railDrag.s - d; });
  addEventListener('pointerup', () => { railDrag = null; setTimeout(() => { railMoved = false; }, 30); });

  const held = $('.rail__held'), bigImg = $('.rail__big img'), addBtn = $('.rail__add'), sizesBox = $('.sizes'), shopper = $('.shopper'), backBtn = $('.rail__back');
  let holding = null, busy = false, heldSize = null;
  function syncHeld() {
    if (!holding || busy) return;
    const on = has('g-' + holding.id);
    addBtn.classList.toggle('is-done', on);
    addBtn.textContent = on ? 'Added' : 'Add to bag';
    bigImg.style.visibility = on ? 'hidden' : '';
    // once it is in the bag there is nothing to put back, only the rail to return to
    backBtn.textContent = on ? 'Back to the rail' : 'Put it back';
    backBtn.style.visibility = '';
  }
  function drawSizes() {
    const g = holding;
    const list = g.trouser ? ['28', '30', '32', '34', '36'] : ['XS', 'S', 'M', 'L', 'XL'];
    const pick = g.trouser ? { XS: '28', S: '30', M: '32', L: '34', XL: '36' }[mySize] : mySize;
    heldSize = pick;
    sizesBox.replaceChildren(...list.map(s => {
      const b = el('button', '', s); b.type = 'button'; b.setAttribute('aria-pressed', String(s === pick));
      b.addEventListener('click', () => { heldSize = s; $$('button', sizesBox).forEach(x => x.setAttribute('aria-pressed', String(x === b))); });
      return b;
    }));
  }
  function hold(id) {
    if (railMoved || busy) return;
    const g = good(id), h = hangs.find(x => x.g.id === id);
    const from = $('img', h.btn).getBoundingClientRect();
    holding = g;
    bigImg.src = `img/g-${g.id}.webp`; bigImg.alt = g.name;
    $('[data-held-fabric]').textContent = g.fabric;
    $('[data-held-name]').textContent = g.name;
    $('[data-held-price]').textContent = euro(g.price);
    $('[data-held-note]').textContent = g.note;
    drawSizes();
    held.hidden = false;
    railStage.classList.add('is-holding');
    syncHeld();
    if (rm) return;
    const place = () => {
      gsap.set(bigImg, { clearProps: 'transform' });
      const to = bigImg.getBoundingClientRect();
      gsap.fromTo(bigImg, { x: from.left + from.width / 2 - to.left - to.width / 2, y: from.top + from.height / 2 - to.top - to.height / 2, scale: from.height / to.height }, { x: 0, y: 0, scale: 1, duration: .75, ease: 'power3.inOut' });
      gsap.fromTo('.rail__info > *', { y: 20, opacity: 0 }, { y: 0, opacity: 1, duration: .45, stagger: .05, delay: .35, overwrite: true });
    };
    bigImg.decode().then(place, place);
  }
  function putBack() {
    if (!holding || busy) return;
    const i = hangs.findIndex(x => x.g.id === holding.id);
    const done = () => { held.hidden = true; railStage.classList.remove('is-holding'); gsap.set(bigImg, { clearProps: 'all' }); holding = null; kick(i, 26); };
    if (rm || has('g-' + holding.id)) return done();
    const from = bigImg.getBoundingClientRect(), to = $('img', hangs[i].btn).getBoundingClientRect();
    gsap.to(bigImg, { x: to.left + to.width / 2 - from.left - from.width / 2, y: to.top + to.height / 2 - from.top - from.height / 2, scale: to.height / from.height, duration: .65, ease: 'power3.inOut', onComplete: done });
  }
  backBtn.addEventListener('click', putBack);
  addEventListener('keydown', e => { if (e.key === 'Escape') putBack(); });

  // drag the held piece to turn it a little, as you would on its hanger
  let turn = null;
  bigImg.addEventListener('pointerdown', e => { turn = e.clientX; e.preventDefault(); });
  addEventListener('pointermove', e => { if (turn != null && !rm) gsap.to(bigImg, { rotationY: Math.max(-55, Math.min(55, (e.clientX - turn) * .35)), duration: .2, overwrite: true }); });
  addEventListener('pointerup', () => { if (turn != null) { turn = null; if (!rm) gsap.to(bigImg, { rotationY: 0, duration: 1, ease: 'elastic.out(1, .4)' }); } });

  addBtn.addEventListener('click', () => {
    if (!holding || busy || has('g-' + holding.id)) return;
    const g = holding;
    const entry = goodEntry(g, heldSize);
    if (rm) { addToBag(entry); return; }
    busy = true;
    addBtn.textContent = 'Adding';
    backBtn.style.visibility = 'hidden';
    const sr = railStage.getBoundingClientRect(), r = bigImg.getBoundingClientRect();
    const flyer = bigImg.cloneNode(); flyer.className = 'rail__flying'; flyer.removeAttribute('style');
    Object.assign(flyer.style, { left: r.left - sr.left + 'px', top: r.top - sr.top + 'px', width: r.width + 'px', height: r.height + 'px' });
    railStage.append(flyer);
    bigImg.style.visibility = 'hidden';
    gsap.set(shopper, { visibility: 'visible' });
    const bw = shopper.offsetWidth, bh = shopper.offsetHeight;
    const bagCx = shopper.offsetLeft;              // left is the centre (translate -50%)
    const bagTop = railStage.clientHeight + 20 - bh;
    const dx = bagCx - (flyer.offsetLeft + r.width / 2);
    const aboveY = bagTop - flyer.offsetTop - r.height * .55;
    const fold = Math.min(1, bw * .62 / r.width);
    gsap.timeline({ onComplete: () => { flyer.remove(); gsap.set(shopper, { visibility: 'hidden' }); busy = false; syncHeld(); } })
      .fromTo(shopper, { y: bh * 1.4 }, { y: 0, duration: .6, ease: 'back.out(1.2)' })
      .to(flyer, { x: dx, y: aboveY, scale: fold, duration: .7, ease: 'power2.inOut' }, .25)
      .to(flyer, { scaleX: fold * .8, scaleY: fold * .62, rotation: -3, duration: .3, ease: 'power1.inOut' })
      .to(flyer, { y: bagTop - flyer.offsetTop + bh * .36, scaleY: fold * .5, duration: .6, ease: 'power2.in', onUpdate: () => {
        const f = flyer.getBoundingClientRect(), mouth = shopper.getBoundingClientRect().top + bh * .335;
        flyer.style.clipPath = `inset(0 0 ${Math.max(0, Math.min(100, (f.bottom - mouth) / f.height * 100))}% 0)`;
      } })
      .set(flyer, { autoAlpha: 0 })
      .to(shopper, { scaleY: .94, scaleX: 1.04, transformOrigin: '50% 100%', duration: .12, yoyo: true, repeat: 1 })
      .call(() => { addToBag(entry); addBtn.textContent = 'Added'; addBtn.classList.add('is-done'); })
      .to(shopper, { y: bh * 1.4, duration: .55, ease: 'power2.in' }, '+=.45');
  });

  /* ---------- flip through ---------- */
  const FLIP = ['rose', 'mint', 'trench', 'hoodie', 'ochre', 'blazer'].map(good);
  const deck = $('.flip__deck'), flipSec = $('.flip');
  const cards = FLIP.map((g, i) => { const c = el('img', 'flip__card'); c.src = `img/g-${g.id}.webp`; c.alt = ''; c.loading = 'lazy'; c.width = Math.round(900 * g.ar); c.height = 900; c.style.zIndex = FLIP.length - i; c.style.height = 'auto'; c.style.width = 'auto'; deck.append(c); return c; });
  let flipAt = -1;
  function syncFlip() {
    if (flipAt < 0) return;
    const on = has('g-' + FLIP[flipAt].id), b = $('.flip__add');
    b.classList.toggle('is-done', on); b.textContent = on ? 'In your bag' : 'Add to bag';
  }
  function flipTo(p) {
    cards.forEach((c, i) => {
      const d = i - p, ph = phone();
      if (d >= 0) {
        gsap.set(c, { x: d * (ph ? 34 : 96), y: -d * (ph ? 10 : 18), z: -d * 240, rotationY: -Math.min(d, 1) * 14, opacity: Math.max(0, 1 - d * .24) });
      } else {
        gsap.set(c, { x: d * innerWidth * (ph ? 1.1 : .62), y: 0, z: 0, rotationY: -d * 55, opacity: Math.max(0, 1 + d * 1.15) });
      }
    });
    $('.flip__bar i').style.transform = `scaleX(${p / (FLIP.length - 1)})`;
    const n = Math.round(p);
    if (n === flipAt) return;
    flipAt = n;
    const g = FLIP[n];
    flipSec.style.setProperty('--tint', g.tint);
    $('[data-flip-name]').textContent = g.name;
    $('[data-flip-note]').textContent = `${g.fabric}. ${g.note}`;
    $('[data-flip-price]').textContent = euro(g.price);
    $('[data-flip-count]').textContent = `${n + 1} of ${FLIP.length}. Keep scrolling.`;
    syncFlip();
  }
  $('.flip__add').addEventListener('click', () => {
    const g = FLIP[flipAt];
    if (addToBag(goodEntry(g))) fly($('.flip__add'), goodStyle(g));
  });

  /* ---------- loupe ---------- */
  const FACTS = { trench: 'Go over the buttons and the knot. A belt that is tied, not threaded, sits differently every day.', indigo: 'Find the coin pocket and the double row of stitching. The creases you make become the ones you keep.', mint: 'Flap pockets, notched lapel, two buttons. Nothing on it that does not do a job.', ochre: 'Look at the neck rib and the shoulder seam. That is where a cheap tee gives up first.' };
  const lStage = $('.loupe__stage'), lImg = $('img', lStage), glass = $('.loupe__glass');
  let lp = { x: .5, y: .38 }, near = false;
  new IntersectionObserver((es, o) => { if (es[0].isIntersecting) { near = true; o.disconnect(); loupe(); } }, { rootMargin: '600px' }).observe(lStage);
  function loupe() {
    const w = lImg.clientWidth, h = lImg.clientHeight, size = glass.offsetWidth - 12, z = 2.6;
    const x = lp.x * w, y = lp.y * h;
    glass.style.transform = `translate(${x}px, ${y}px)`;
    if (near) glass.style.backgroundImage = `url(${lImg.getAttribute('src').replace('img/g-', 'img/z-')})`;
    glass.style.backgroundSize = `${w * z}px ${h * z}px`;
    glass.style.backgroundPosition = `${size / 2 - x * z}px ${size / 2 - y * z}px`;
  }
  const lMove = e => {
    const r = lImg.getBoundingClientRect();
    lp = { x: Math.max(.04, Math.min(.96, (e.clientX - r.left) / r.width)), y: Math.max(.04, Math.min(.96, (e.clientY - r.top) / r.height)) };
    loupe();
  };
  lStage.addEventListener('pointermove', lMove);
  lStage.addEventListener('pointerdown', lMove);
  lImg.addEventListener('load', loupe);
  $$('.loupe__tabs button').forEach(b => b.addEventListener('click', () => {
    $$('.loupe__tabs button').forEach(x => x.setAttribute('aria-pressed', String(x === b)));
    const g = good(b.dataset.g);
    lImg.src = `img/g-${g.id}.webp`; lImg.alt = g.name;
    $('[data-loupe-fact]').textContent = FACTS[g.id];
  }));
  $('[data-loupe-fact]').textContent = FACTS.trench;

  /* ---------- weather ---------- */
  const SKY = {
    bright: { who: 'rafa', say: 'Sleeves rolled, top button open. Take the stripe shirt and walk the long way.' },
    rain: { who: 'noor', say: 'Collar up. The storm flap trench goes over everything and complains about nothing.' },
    frost: { who: 'amara', say: 'The long coat, buttoned, with the widest trouser you own underneath. Nobody will know about the thermals.' }
  };
  const outside = $('.outside'), whoImg = $('.outside__who img'), goBtn = $('.outside__go');
  let sky = 'bright';
  function setSky(k, animate) {
    sky = k;
    const s = SKY[k], l = LOOKS.find(x => x.id === s.who);
    outside.dataset.sky = k;
    $('.yours').dataset.sky = k;
    $('[data-yours-sky]').textContent = { bright: 'Drying nicely, since you said it is bright.', rain: 'You said it is raining. Watch them swing.', frost: 'You said it is freezing. Nothing much is moving.' }[k];
    if (line) line.weather(k);
    $$('.skies button').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.sky === k)));
    whoImg.src = `img/m-${l.id}.webp`; whoImg.alt = `${l.name} dressed for the weather`;
    whoImg.style.filter = l.grade || '';
    $('[data-sky-say]').textContent = s.say;
    goBtn.textContent = `Bring ${l.name} to the front`;
    if (animate && !rm) gsap.fromTo(whoImg, { x: 90, opacity: 0 }, { x: 0, opacity: 1, duration: .7, ease: 'power3.out' });
  }
  $$('.skies button').forEach(b => b.addEventListener('click', () => setSky(b.dataset.sky, true)));
  goBtn.addEventListener('click', () => {
    const i = LOOKS.findIndex(x => x.id === SKY[sky].who);
    const arrive = () => go(i);
    if (lenis) lenis.scrollTo(0, { duration: 1.5, onComplete: arrive });
    else { scrollTo(0, 0); arrive(); }
  });

  /* ---------- fit ---------- */
  const range = $('.fit__height input'), fitSize = $('[data-fit-size]'), tag = $('.fit__tag'), saveBtn = $('.fit__save');
  let how = 0;
  const SIZES = ['XS', 'S', 'M', 'L', 'XL'];
  function calcFit() {
    const cm = +range.value;
    $('[data-cm]').textContent = cm + ' cm';
    const base = cm < 160 ? 0 : cm < 168 ? 1 : cm < 178 ? 2 : cm < 188 ? 3 : 4;
    const s = SIZES[Math.max(0, Math.min(4, base + how))];
    if (s !== fitSize.textContent) { fitSize.textContent = s; tag.classList.remove('swing'); void tag.offsetWidth; tag.classList.add('swing'); }
    saveBtn.textContent = 'Use this size'; saveBtn.classList.remove('is-done');
  }
  range.addEventListener('input', calcFit);
  $$('.fit__how button').forEach(b => b.addEventListener('click', () => { how = +b.dataset.how; $$('.fit__how button').forEach(x => x.setAttribute('aria-pressed', String(x === b))); calcFit(); }));
  saveBtn.addEventListener('click', () => {
    mySize = fitSize.textContent;
    const n = $('[data-mysize]'); n.hidden = false; n.textContent = 'Your size: ' + mySize;
    saveBtn.textContent = 'Saved'; saveBtn.classList.add('is-done');
    if (holding) drawSizes();
  });

  /* ---------- your line ---------- */
  const yours = $('.yours'), holdForm = $('.hold'), ticket = $('.ticket');
  line = createLine({
    root: yours, rm,
    getBag: () => bag,
    remove: removeFromBag,
    restore: entry => addToBag(entry),
    changeSize: key => {
      const b = bag.find(x => x.key === key);
      const list = b.kind === 'shoe' ? ['38', '39', '40', '41', '42', '43', '44'] : b.trouser ? ['28', '30', '32', '34', '36'] : ['XS', 'S', 'M', 'L', 'XL'];
      b.size = list[(list.indexOf(b.size) + 1) % list.length];
      renderBag();
    }
  });
  $('[data-breeze]').addEventListener('click', () => line.breeze());
  $('[data-surprise]').addEventListener('click', () => {
    const left = GOODS.filter(g => !has('g-' + g.id));
    if (left.length) addToBag(goodEntry(left[Math.floor(Math.random() * left.length)]));
  });
  const closeTicket = () => { if (ticket.hidden) return; ticket.hidden = true; holdForm.hidden = false; line.bringBack(); };
  $('button', ticket).addEventListener('click', closeTicket);
  holdForm.addEventListener('submit', e => {
    e.preventDefault();
    const f = holdForm, who = f.who.value.trim(), out = $('.hold__done');
    if (!bag.length) { out.textContent = 'Peg something up first.'; return; }
    if (!who) { out.textContent = 'Tell us your name.'; f.who.focus(); return; }
    out.textContent = '';
    line.sendIn();
    $('.ticket__for').textContent = `Held for ${who}, ${f.day.value}`;
    $('ul', ticket).replaceChildren(...bag.map(b => el('li', '', `<span>${b.name}, ${b.size}</span><span>${euro(b.price)}</span>`)));
    $('.ticket__total').textContent = `${euro(bag.reduce((s, b) => s + b.price, 0))} to pay at the rail`;
    f.hidden = true; ticket.hidden = false;
    if (!rm) gsap.fromTo(ticket, { clipPath: 'inset(0 0 100% 0)', y: -30 }, { clipPath: 'inset(0 0 0% 0)', y: 0, duration: 1.4, delay: 1.5, ease: 'steps(18)', clearProps: 'clipPath' });
  });

  /* ---------- start ---------- */
  const nav = $('.nav');
  const onScroll = () => nav.classList.toggle('is-solid', scrollY > 40);
  addEventListener('scroll', onScroll, { passive: true });

  sizeRail();
  fillLook(false);
  renderBag();
  setSky('bright', false);
  line.weather('bright');
  line.sync();
  calcFit();
  layout(false);
  flipTo(0);
  onScroll();

  let lastW = innerWidth;
  addEventListener('resize', () => {
    sizeRail(); layout(false); loupe();
    if (innerWidth !== lastW) { lastW = innerWidth; flipTo(Math.max(0, flipAt)); }
  });

  const ready = Promise.all([document.fonts.ready, ...$$('.model img').map(i => i.decode().catch(() => {}))]).then(() => { layout(false); loupe(); });

  $$('a[href^="#"]').forEach(a => a.addEventListener('click', e => {
    const id = a.getAttribute('href'), t = $(id);
    if (!t) return;
    e.preventDefault();
    if (!drawer.hidden) setDrawer(false);
    if (lenis) lenis.scrollTo(id === '#top' ? 0 : t, { duration: 1.5 });
    else t.scrollIntoView();
  }));

  if (rm) {
    // no pinning or scrubbing: the flip deck becomes a tap-through
    let n = 0;
    $('.flip__count').addEventListener('click', () => { n = (n + 1) % FLIP.length; flipTo(n); $('[data-flip-count]').textContent = `${n + 1} of ${FLIP.length}. Tap for the next.`; });
    $('[data-flip-count]').textContent = `1 of ${FLIP.length}. Tap for the next.`;
    window.__ready = ready;
    return;
  }

  if (matchMedia('(pointer: fine)').matches) {
    lenis = new Lenis({ lerp: 0.1, smoothWheel: true });
    window.__lenis = lenis;
    lenis.on('scroll', ScrollTrigger.update);
    gsap.ticker.add(t => lenis.raf(t * 1000));
    gsap.ticker.lagSmoothing(0);
  }

  // entrance: unzip the garment bag, then the line walks in
  const zip = $('.zip');
  function drawZip(p) {
    const w = zip.clientWidth, h = zip.clientHeight, c = w / 2;
    const y = p * (h + 40), g = Math.min(1, p * 1.25) * w * .3;
    $('.zip__half--l', zip).style.clipPath = `polygon(0 0, ${c - g}px 0, ${c}px ${y}px, ${c}px 100%, 0 100%)`;
    $('.zip__half--r', zip).style.clipPath = `polygon(${c + g}px 0, 100% 0, 100% 100%, ${c}px 100%, ${c}px ${y}px)`;
    const [l, r, shut] = $$('.zip__teeth path', zip);
    l.setAttribute('d', `M${c - g} 0L${c} ${y}`);
    r.setAttribute('d', `M${c + g} 0L${c} ${y}`);
    shut.setAttribute('d', `M${c} ${y}V${Math.max(y, h)}`);
    $('.zip__pull', zip).style.transform = `translateY(${y - 6}px)`;
  }
  const others = models.map((m, i) => i).filter(i => i !== front);
  const skip = scrollY > 40 || location.hash.length > 1;
  if (skip) zip.style.display = 'none';
  else { zip.style.animation = 'none'; drawZip(0); if (lenis) lenis.stop(); }
  const intro = ready.then(() => new Promise(resolve => {
    if (skip) return resolve();
    const z = { p: 0 };
    const tl = gsap.timeline({ onComplete: () => { if (lenis) lenis.start(); resolve(); } })
      .to(z, { p: 1, duration: 1.5, ease: 'power2.inOut', onUpdate: () => drawZip(z.p) }, .35)
      .to('.zip__teeth, .zip__pull', { opacity: 0, duration: .2 }, 1.8)
      .to('.zip__half--l', { xPercent: -55, duration: .7, ease: 'power3.in' }, 1.75)
      .to('.zip__half--r', { xPercent: 55, duration: .7, ease: 'power3.in' }, 1.75)
      .set(zip, { display: 'none' }, 2.46)
      .from('.line__word', { yPercent: 45, opacity: 0, duration: 1.1, ease: 'power3.out' }, 1.9)
      .from($('.model__body', models[front]), { scale: .72, y: -30, opacity: 0, transformOrigin: '50% 100%', duration: 1.1, ease: 'power3.out' }, 2.05);
    // the rest step in from the wings, nearest first
    others.sort((a, b) => Math.abs(rel(a)) - Math.abs(rel(b))).forEach((i, n) => {
      const body = $('.model__body', models[i]), at = 2.3 + n * .11;
      tl.from(body, { x: Math.sign(rel(i)) * 260, opacity: 0, duration: .95, ease: 'power2.out' }, at)
        .to(body, { y: -10, duration: .16, repeat: 5, yoyo: true, ease: 'sine.inOut' }, at);
    });
    tl.from('.model.is-front .pin', { scale: 0, opacity: 0, duration: .4, stagger: .12, ease: 'back.out(2)', clearProps: 'opacity,transform,translate,rotate,scale' }, 3.15)
      .from('.look > *, .line__lede, .line__ctl, .nav', { y: 18, opacity: 0, duration: .5, stagger: .05, clearProps: 'all' }, 3);
  }));
  window.__ready = intro;

  const words = $$('span', say);
  ScrollTrigger.create({ trigger: say, start: 'top 80%', end: 'bottom 45%', onUpdate: s => words.forEach((w, i) => w.classList.toggle('lit', i < s.progress * words.length + .5)) });

  gsap.to('.line__word', { yPercent: 38, ease: 'none', scrollTrigger: { trigger: '.line', start: 'top top', end: 'bottom top', scrub: true } });

  ScrollTrigger.create({ trigger: '.rail__stage', start: 'top 70%', once: true, onEnter: () => hangs.forEach((h, i) => setTimeout(() => kick(i, 30), i * 70)) });

  const state = { p: 0 };
  gsap.to(state, { p: FLIP.length - 1, ease: 'none', onUpdate: () => flipTo(state.p), scrollTrigger: { trigger: '.flip__pin', start: 'top top', end: () => '+=' + innerHeight * 3.4, pin: true, scrub: .5, anticipatePin: 1 } });

  gsap.timeline({ scrollTrigger: { trigger: '.knock__pin', start: 'top top', end: '+=140%', pin: true, scrub: .4, anticipatePin: 1 } })
    .fromTo('.knock__pin img', { scale: 1.25 }, { scale: 1, duration: 1, ease: 'none' }, 0)
    .to('.knock__mask', { scale: 7, duration: .8, ease: 'power3.in' }, 0)
    .to('.knock__mask', { autoAlpha: 0, duration: .25 }, .6)
    .from('.knock__after', { y: 40, opacity: 0, duration: .25 }, .75);

  gsap.fromTo('.shop__img img', { yPercent: -5 }, { yPercent: 5, ease: 'none', scrollTrigger: { trigger: '.shop', start: 'top bottom', end: 'bottom top', scrub: true } });
  $$('.said blockquote').forEach((q, i) => gsap.from(q, { x: [-60, 60, 0][i], y: 40, opacity: 0, duration: .9, ease: 'power3.out', scrollTrigger: { trigger: q, start: 'top 85%' } }));
  gsap.from('.care__label', { rotation: -5, y: -50, duration: 1.4, ease: 'elastic.out(1, .45)', scrollTrigger: { trigger: '.care', start: 'top 80%' } });

  document.fonts.ready.then(() => ScrollTrigger.refresh());
  addEventListener('load', () => ScrollTrigger.refresh());
})();
