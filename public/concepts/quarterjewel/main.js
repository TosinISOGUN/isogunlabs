(() => {
  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const root = document.documentElement, rm = root.classList.contains('rm');
  const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
  const ease = t => t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
  const phone = matchMedia('(max-width: 760px)'), fine = matchMedia('(pointer: fine)');

  if (root.classList.contains('opening')) setTimeout(() => root.classList.remove('opening'), 2200);

  /* GSAP, ScrollTrigger and Lenis load when first needed (at once on desktop, on first scroll on phones) */
  let gs, ST, lenis, vendorP;
  const load = src => new Promise((ok, no) => { const s = document.createElement('script'); s.src = src; s.onload = ok; s.onerror = no; document.head.appendChild(s); });
  const loadVendor = () => vendorP || (vendorP = load('vendor/gsap.min.js').then(() => load('vendor/ScrollTrigger.min.js')).then(() => {
    gs = window.gsap; ST = window.ScrollTrigger; gs.registerPlugin(ST);
    if (rm || !fine.matches) return;
    return load('vendor/lenis.min.js').then(() => {
      lenis = window.__lenis = new window.Lenis({ lerp: .1 });
      lenis.on('scroll', () => ST.update());
      gs.ticker.add(t => lenis.raf(t * 1000));
      gs.ticker.lagSmoothing(0);
    });
  }).catch(() => {}));
  if (!rm && !phone.matches) loadVendor();

  const scrollToY = y => lenis ? lenis.scrollTo(y) : scrollTo({ top: y, behavior: rm ? 'auto' : 'smooth' });
  $$('a[href^="#"]').forEach(a => a.addEventListener('click', e => {
    const t = $(a.getAttribute('href')); if (!t) return;
    e.preventDefault();
    scrollToY(t.getBoundingClientRect().top + scrollY);
  }));
  $('#yr').textContent = new Date().getFullYear();

  /* ---------- header ---------- */
  const top = $('.top');
  let lastY = scrollY;
  const head = () => {
    const y = scrollY;
    top.classList.toggle('solid', y > 20);
    top.classList.toggle('away', y > innerHeight * .8 && y > lastY + 2);
    if (y < lastY - 2) top.classList.remove('away');
    lastY = y;
  };
  addEventListener('scroll', head, { passive: true }); head();

  /* ---------- hero dial ticks ---------- */
  $('#ticks').innerHTML = Array.from({ length: 60 }, (_, i) => {
    const big = i % 5 === 0, r1 = big ? 88 : 91, a = i * 6 * Math.PI / 180;
    return `<line x1="${(100 + Math.sin(a) * r1).toFixed(2)}" y1="${(100 - Math.cos(a) * r1).toFixed(2)}" x2="${(100 + Math.sin(a) * 96).toFixed(2)}" y2="${(100 - Math.cos(a) * 96).toFixed(2)}" stroke="currentColor" stroke-width="${big ? 1.2 : .5}" opacity="${big ? .9 : .55}"/>`;
  }).join('');

  /* ---------- magnetic buttons ---------- */
  if (fine.matches && !rm) $$('.mag').forEach(b => {
    b.addEventListener('pointermove', e => {
      const r = b.getBoundingClientRect(), x = e.clientX - r.left - r.width / 2, y = e.clientY - r.top - r.height / 2;
      b.style.transform = `translate(${(x * .22).toFixed(1)}px, ${(y * .3).toFixed(1)}px)`;
    });
    b.addEventListener('pointerleave', () => { b.style.transition = 'transform .4s cubic-bezier(.2,.7,.2,1), background .2s, color .2s, border-color .2s'; b.style.transform = ''; setTimeout(() => { b.style.transition = ''; }, 400); });
  });

  /* ---------- drop-off form ---------- */
  const setChip = (name, label) => $$(`[data-name="${name}"] button`).forEach(x => x.setAttribute('aria-pressed', x.textContent === label));
  $$('.chips').forEach(box => box.addEventListener('click', e => {
    const b = e.target.closest('button'); if (!b) return;
    $$('button', box).forEach(x => x.setAttribute('aria-pressed', x === b));
  }));
  $('#form').addEventListener('submit', e => {
    e.preventDefault();
    const n = $('#name').value.trim(), make = $('#make').value.trim();
    const kind = $('[data-name="kind"] [aria-pressed="true"]').textContent.toLowerCase();
    const sym = $('[data-name="symptom"] [aria-pressed="true"]').textContent;
    const note = { "Won't wind": 'the winding', 'Stops on its own': 'why it stops', 'Due a service': 'a full service', 'Fast or slow': 'the timekeeping', 'Not sure': 'what is going on' }[sym];
    $('#sent').textContent = n
      ? `Thanks, ${n}. We have a ticket started for your ${make ? make + ' ' : ''}${kind} watch. Bring it in any day Tuesday to Saturday and we will open it and look at ${note} with you there.`
      : 'Add your first name and we will start a ticket.';
  });

  /* ---------- the loupe ---------- */
  const PARTS = [[.23, .56], [.585, .62], [.48, .69], [.71, .49]];
  const KEYS = [[0, 0], [.1, 0], [.24, 1], [.36, 1], [.5, 2], [.62, 2], [.76, 3], [1, 3]];
  const STEP_P = [.05, .3, .56, .88];
  const IW = 1600, IH = 986;
  const stage = $('.stage'), view = $('#view'), move = $('#move'), lens = $('#lens'), glass = $('#glass');
  const parts = $$('#parts li'), steps = $$('.steps button'), pins = $$('#pins i');
  let W = 0, H = 0, R = 150, Z = 2.5, rw = 0, rh = 0, bx = 0, by = 0, cur = 0, active = -1;
  let hiRes = false;

  const stateAt = p => {
    for (let j = 0; j < KEYS.length - 1; j++) {
      const [p0, a] = KEYS[j], [p1, b] = KEYS[j + 1];
      if (p <= p1) return { a, b, t: a === b ? 0 : ease(clamp((p - p0) / (p1 - p0))) };
    }
    return { a: 3, b: 3, t: 0 };
  };
  const pathAt = p => {
    const s = stateAt(p), A = PARTS[s.a], B = PARTS[s.b], k = Math.sin(Math.PI * s.t);
    return { u: A[0] + (B[0] - A[0]) * s.t, v: A[1] + (B[1] - A[1]) * s.t - .07 * k, k, s };
  };
  const setActive = j => {
    if (j === active) return; active = j;
    parts.forEach((li, k) => li.classList.toggle('on', k === j));
    steps.forEach((b, k) => b.setAttribute('aria-current', k === j));
    pins.forEach((pin, k) => pin.classList.toggle('on', k === j));
  };

  const measure = () => {
    if (phone.matches) {
      const copy = $('.b-copy').offsetHeight;
      view.style.setProperty('--vh', Math.max(220, stage.offsetHeight - copy + 30) + 'px');
    }
    const r = view.getBoundingClientRect();
    W = r.width; H = r.height;
    const s = Math.max(W / IW, H / IH) * (phone.matches ? 1.25 : 1.12);
    rw = IW * s; rh = IH * s;
    move.style.width = rw + 'px'; move.style.height = rh + 'px';
    R = phone.matches ? Math.min(W * .3, H * .34, 120) : Math.min(170, Math.max(120, W * .17));
    Z = phone.matches ? 2.3 : 2.6;
    glass.style.setProperty('--r', R + 'px');
    glass.style.backgroundSize = `${rw * Z}px ${rh * Z}px`;
  };

  /* pointer exploring (desktop) and finger dragging (phone) */
  let pointer = null, lu = null, lv = null;
  const place = (p, free) => {
    const q = pathAt(p);
    /* camera: keep the path point near the middle of the view */
    if (!free) {
      bx = clamp(W * .5 - q.u * rw, W - rw, 0);
      by = clamp(H * .5 - q.v * rh, H - rh, 0);
    }
    let u = q.u, v = q.v;
    if (free) { u = (pointer.x - bx) / rw; v = (pointer.y - by) / rh; }
    lu = lu === null ? u : lu + (u - lu) * (free ? .25 : 1);
    lv = lv === null ? v : lv + (v - lv) * (free ? .25 : 1);
    move.style.transform = `translate(${bx.toFixed(1)}px, ${by.toFixed(1)}px)`;
    const x = bx + lu * rw, y = by + lv * rh;
    const rr = free ? R : R * (1 - .12 * q.k);
    lens.style.transform = `translate(${x.toFixed(1)}px, ${y.toFixed(1)}px)`;
    glass.style.setProperty('--r', rr.toFixed(1) + 'px');
    glass.style.backgroundPosition = `${(rr - lu * rw * Z).toFixed(1)}px ${(rr - lv * rh * Z).toFixed(1)}px`;
    PARTS.forEach((P, k) => { pins[k].style.transform = `translate(${(bx + P[0] * rw).toFixed(1)}px, ${(by + P[1] * rh).toFixed(1)}px)`; });
    setActive(q.s.t < .5 ? q.s.a : q.s.b);
  };
  const draw = () => place(cur, !!pointer);
  window.__loupeTo = p => { pointer = null; cur = clamp(p); draw(); };

  let raf = 0;
  const tick = () => { raf = 0; draw(); if (pointer && (Math.abs((pointer.x - bx) / rw - lu) > .001 || Math.abs((pointer.y - by) / rh - lv) > .001)) raf = requestAnimationFrame(tick); };
  const kick = () => { if (!raf) raf = requestAnimationFrame(tick); };
  if (!rm) {
    view.addEventListener('pointermove', e => {
      if (e.pointerType !== 'mouse') return;
      const r = view.getBoundingClientRect(); pointer = { x: e.clientX - r.left, y: e.clientY - r.top }; kick();
    });
    view.addEventListener('pointerleave', e => { if (e.pointerType === 'mouse') { pointer = null; kick(); } });
    /* phones: tap anywhere on the movement to move the loupe there, until the next scroll */
    view.addEventListener('click', e => {
      if (fine.matches) return;
      const r = view.getBoundingClientRect(); pointer = { x: e.clientX - r.left, y: e.clientY - r.top }; kick();
    });
  }

  let st = null;
  steps.forEach(b => b.addEventListener('click', () => {
    const j = +b.dataset.i; pointer = null;
    if (!st) { cur = STEP_P[j]; draw(); return; }
    scrollToY(st.start + STEP_P[j] * (st.end - st.start) + 1);
  }));
  $('#pick').addEventListener('click', () => {
    setChip('symptom', parts[Math.max(active, 0)].dataset.symptom);
    scrollToY($('#drop').getBoundingClientRect().top + scrollY);
  });

  const useHiRes = () => {
    if (hiRes) return; hiRes = true;
    const img = new Image(); img.src = 'img/movement-x.webp';
    (img.decode ? img.decode() : Promise.resolve()).then(() => { glass.style.backgroundImage = `url(${img.src})`; }).catch(() => { glass.style.backgroundImage = `url(${img.src})`; });
  };

  /* ---------- footer case back ---------- */
  $('#notches').innerHTML = Array.from({ length: 6 }, (_, i) => `<rect x="190" y="2" width="20" height="16" rx="3" fill="#2b2722" transform="rotate(${i * 60} 200 200)"/>`).join('');
  const cb = $('.caseback svg'), foot = $('.foot');
  if (!rm) addEventListener('scroll', () => {
    const r = foot.getBoundingClientRect();
    if (r.top < innerHeight && r.bottom > 0) cb.style.setProperty('--rot', ((innerHeight - r.top) * .05 - 20).toFixed(2) + 'deg');
  }, { passive: true });

  /* ---------- start the loupe after first paint ---------- */
  const startLoupe = () => {
    measure(); useHiRes(); draw();
    addEventListener('resize', () => { measure(); draw(); });
    if (rm || !gs || !ST) { cur = STEP_P[3]; draw(); window.__ready = true; return; }
    st = ST.create({
      trigger: '.bench', start: 'top top', end: () => '+=' + innerHeight * 3.4, pin: '.stage', pinSpacing: true, scrub: true,
      invalidateOnRefresh: true, onUpdate: self => { cur = self.progress; pointer = null; draw(); }, onRefresh: self => { cur = self.progress; measure(); draw(); }
    });
    const target = location.hash && $(location.hash);
    if (target && target.compareDocumentPosition(stage) & Node.DOCUMENT_POSITION_PRECEDING) scrollTo(0, target.getBoundingClientRect().top + scrollY);
    window.__ready = true;
  };
  const idle = window.requestIdleCallback || (f => setTimeout(f, 200));
  const afterLoad = f => document.readyState === 'complete' ? f() : addEventListener('load', f, { once: true });
  let started = false;
  const go = () => { if (started) return; started = true; document.fonts.ready.then(() => rm ? startLoupe() : loadVendor().then(startLoupe)); };
  if (phone.matches && !rm) {
    afterLoad(() => idle(() => { if (!started) { measure(); useHiRes(); draw(); window.__ready = true; } }, { timeout: 2500 }));
    addEventListener('touchstart', go, { passive: true, once: true });
  } else afterLoad(() => idle(go, { timeout: 1500 }));
  addEventListener('scroll', go, { passive: true, once: true });
})();
