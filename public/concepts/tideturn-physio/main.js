/* Tideturn Physio: word slide reveal, a recovery-plan booklet whose pages turn in 3D on scroll or drag, a tear-off appointment card */
(() => {
  const root = document.documentElement;
  const RM = root.classList.contains('rm');
  const $ = (s, c = document) => c.querySelector(s);
  const $$ = (s, c = document) => Array.from(c.querySelectorAll(s));
  const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
  const sstep = (a, b, x) => { const t = clamp((x - a) / (b - a)); return t * t * (3 - 2 * t); };

  $('.yr').textContent = new Date().getFullYear();
  if ('scrollRestoration' in history) history.scrollRestoration = 'manual';

  /* ---------- menu ---------- */
  const menuBtn = $('.nav__menu'), menu = $('#menu');
  const setMenu = open => {
    menu.hidden = !open; menuBtn.setAttribute('aria-expanded', String(open));
    menuBtn.textContent = open ? 'Close' : 'Menu'; document.body.style.overflow = open ? 'hidden' : '';
  };
  menuBtn.addEventListener('click', () => setMenu(menu.hidden));
  $$('#menu a').forEach(a => a.addEventListener('click', () => setMenu(false)));
  addEventListener('keydown', e => { if (e.key === 'Escape' && !menu.hidden) setMenu(false); });

  /* ---------- form (nothing is sent) ---------- */
  const form = $('.form');
  form.addEventListener('submit', e => {
    e.preventDefault();
    if (!form.checkValidity()) { form.reportValidity(); return; }
    $('.form__ok').hidden = false; form.querySelector('button').disabled = true;
  });

  /* ---------- word masks (keeps <em>) ---------- */
  function split(el) {
    const sr = document.createElement('span'); sr.className = 'sr'; sr.textContent = el.textContent.replace(/\s+/g, ' ').trim();
    const walk = node => {
      Array.from(node.childNodes).forEach(n => {
        if (n.nodeType === 1) { walk(n); return; }
        if (n.nodeType !== 3) return;
        const frag = document.createDocumentFragment();
        n.textContent.split(/(\s+)/).forEach(part => {
          if (!part) return;
          if (/^\s+$/.test(part)) { frag.appendChild(document.createTextNode(' ')); return; }
          const m = document.createElement('span'); m.className = 'wm'; m.setAttribute('aria-hidden', 'true');
          const i = document.createElement('span'); i.textContent = part; m.appendChild(i); frag.appendChild(m);
        });
        n.replaceWith(frag);
      });
    };
    walk(el); el.prepend(sr);
    return $$('.wm > span', el);
  }
  const sets = RM ? [] : $$('[data-slide]').map(el => ({ el, words: split(el) }));
  sets.forEach(s => gsap.set(s.words, { xPercent: -105 }));

  /* ================= THE BOOKLET ================= */
  const book = $('.book'), leaves = $$('.leaf'), N = leaves.length;
  const faces = leaves.map(l => $$('.leaf__face', l));
  const countEl = $('.plan__count b'), btns = $$('.plan__btn');
  let P = 0;
  function render(p) {
    P = clamp(p, 0, N);
    leaves.forEach((leaf, i) => {
      const t = sstep(0.12, 0.88, P - i);
      const ang = t * 180;
      leaf.style.setProperty('--r', ang.toFixed(2));
      leaf.style.zIndex = ang < 90 ? 10 - i : 20 + i;
      const sh = (Math.sin(t * Math.PI) * 0.9).toFixed(3);
      faces[i].forEach(f => f.style.setProperty('--sh', sh));
    });
    const page = Math.min(N, Math.round(P)) + 1;
    countEl.textContent = page;
    btns[0].disabled = P < 0.5; btns[1].disabled = P > N - 0.5;
  }
  render(0);

  /* ---------- reduced motion: buttons and drag set the page directly ---------- */
  let goPage, dragTo, pin = null, lenis = null;
  const pinLen = () => pin ? pin.end - pin.start : 0;
  const pToScroll = p => pin.start + (0.05 + (p / N) * 0.9) * pinLen();
  const scrollToP = s => clamp(((s - pin.start) / pinLen() - 0.05) / 0.9) * N;

  if (RM) {
    goPage = k => render(clamp(Math.round(k), 0, N));
    dragTo = p => render(p);
  } else {
    goPage = k => { k = clamp(Math.round(k), 0, N); lenis.scrollTo(pToScroll(k), { duration: 1.1, easing: t => 1 - Math.pow(1 - t, 3) }); };
    dragTo = p => lenis.scrollTo(pToScroll(clamp(p, 0, N)), { immediate: true, force: true });
  }
  btns.forEach(b => b.addEventListener('click', () => goPage(Math.round(P) + Number(b.dataset.dir))));
  window.__pageTo = k => goPage(k);

  /* drag a page: horizontal movement turns it, vertical still scrolls */
  let drag = null;
  book.addEventListener('pointerdown', e => {
    if (e.button !== 0) return;
    drag = { x: e.clientX, y: e.clientY, p: P, on: false, id: e.pointerId };
  });
  addEventListener('pointermove', e => {
    if (!drag || e.pointerId !== drag.id) return;
    const dx = e.clientX - drag.x, dy = e.clientY - drag.y;
    if (!drag.on) {
      if (Math.abs(dx) > 8 && Math.abs(dx) > Math.abs(dy)) { drag.on = true; book.classList.add('is-drag'); try { book.setPointerCapture(e.pointerId); } catch (_) {} }
      else if (Math.abs(dy) > 10) { drag = null; return; }
      else return;
    }
    const pw = book.querySelector('.leaf').offsetWidth || 300;
    dragTo(drag.p - dx / pw);
  });
  const endDrag = () => {
    if (!drag) return;
    const was = drag.on; drag = null; book.classList.remove('is-drag');
    if (was) goPage(Math.round(P));
  };
  addEventListener('pointerup', endDrag); addEventListener('pointercancel', endDrag);
  book.addEventListener('dragstart', e => e.preventDefault());

  /* ---------- ready gates ---------- */
  const fontsReady = Promise.race([
    Promise.all([document.fonts.load('700 100px Bricolage'), document.fonts.load('400 18px "Source Serif"'), document.fonts.load('italic 400 18px "Source Serif"')]),
    new Promise(r => setTimeout(r, 2500))
  ]);
  const heroImg = $('.hero__img img');
  const imgReady = Promise.race([heroImg.decode ? heroImg.decode().catch(() => {}) : Promise.resolve(), new Promise(r => setTimeout(r, 2500))]);

  gsap.registerPlugin(ScrollTrigger);
  ScrollTrigger.config({ autoRefreshEvents: 'visibilitychange,DOMContentLoaded,resize' });
  const nav = $('.nav'), bar = $('.bar'), booking = $('#book');

  if (RM) {
    Promise.all([fontsReady, imgReady]).then(() => root.classList.add('is-in'));
    addEventListener('scroll', () => {
      nav.classList.toggle('is-solid', scrollY > 40);
      bar.classList.toggle('is-on', scrollY > innerHeight * 0.8 && booking.getBoundingClientRect().top > innerHeight * 0.5);
    }, { passive: true });
    window.__ready = Promise.all([fontsReady, imgReady]);
    return;
  }

  /* ================= scroll ================= */
  lenis = new Lenis({ lerp: 0.1, smoothWheel: true });
  window.__lenis = lenis;
  lenis.on('scroll', ScrollTrigger.update);
  gsap.ticker.add(t => lenis.raf(t * 1000));
  gsap.ticker.lagSmoothing(0);
  lenis.stop();
  scrollTo(0, 0);

  $$('a[href^="#"]').forEach(a => a.addEventListener('click', e => {
    const id = a.getAttribute('href'); if (id.length < 2) return;
    const t = $(id); if (!t) return;
    e.preventDefault(); lenis.scrollTo(id === '#top' ? 0 : t, { duration: 1.6, offset: id === '#top' ? 0 : -60 });
  }));

  /* reveals above the pin first, then the pin, then everything below it */
  const slideIn = (words, trigger) => gsap.to(words, { xPercent: 0, duration: 1, stagger: 0.06, ease: 'expo.out', scrollTrigger: { trigger, start: 'top 82%' } });
  sets.slice(1).forEach(s => { if (s.el.closest('.treat')) slideIn(s.words, s.el); });
  gsap.from('.rows li', { y: 40, opacity: 0, duration: 1, stagger: 0.1, ease: 'expo.out', scrollTrigger: { trigger: '.rows', start: 'top 80%' } });
  gsap.from('.treat__img', { clipPath: 'inset(0% 100% 0% 0% round 18px)', duration: 1.3, ease: 'expo.inOut', scrollTrigger: { trigger: '.treat__img', start: 'top 85%' } });

  pin = ScrollTrigger.create({
    trigger: '.plan', start: 'top top', end: () => '+=' + Math.round(innerHeight * N * 0.75), pin: true,
    onUpdate: s => render(scrollToP(s.scroll()))
  });
  gsap.from('.book', { y: 80, rotateX: 18, opacity: 0, duration: 1.3, ease: 'expo.out', scrollTrigger: { trigger: '.plan', start: 'top 70%' } });

  sets.forEach(s => { if (!s.el.closest('.treat') && !s.el.closest('.hero')) slideIn(s.words, s.el); });
  gsap.from('.how__img', { clipPath: 'inset(0% 0% 0% 100% round 22px)', duration: 1.4, ease: 'expo.inOut', scrollTrigger: { trigger: '.how', start: 'top 70%' } });
  gsap.from('.how__copy p:not(.label)', { y: 30, opacity: 0, duration: 1, stagger: 0.1, ease: 'expo.out', scrollTrigger: { trigger: '.how__copy', start: 'top 75%' } });
  gsap.from('.q', { y: 50, opacity: 0, duration: 1, stagger: 0.1, ease: 'expo.out', scrollTrigger: { trigger: '.words__grid', start: 'top 82%' } });
  gsap.from('.form', { y: 50, opacity: 0, duration: 1.1, ease: 'expo.out', scrollTrigger: { trigger: '.booking', start: 'top 70%' } });
  gsap.from('.ticket', { y: 90, rotate: -2, opacity: 0, duration: 1.3, ease: 'expo.out', scrollTrigger: { trigger: '.foot', start: 'top 85%' } });
  const phone = matchMedia('(max-width: 759px)').matches;
  gsap.fromTo('.ticket__stub', { rotate: 0, x: 0, y: 0 }, { rotate: phone ? -2.5 : 4, x: phone ? 0 : 10, y: phone ? 8 : 6, ease: 'none', scrollTrigger: { trigger: '.foot', start: 'top 40%', end: 'bottom bottom', scrub: true } });

  let lastSY = 0;
  lenis.on('scroll', ({ scroll }) => {
    nav.classList.toggle('is-solid', scroll > 40);
    if (scroll > innerHeight && scroll > lastSY + 2) nav.classList.add('is-hidden');
    if (scroll < lastSY - 2) nav.classList.remove('is-hidden');
    bar.classList.toggle('is-on', scroll > innerHeight * 0.8 && booking.getBoundingClientRect().top > innerHeight * 0.5);
    lastSY = scroll;
  });

  /* ================= intro: word slide ================= */
  window.__ready = new Promise(resolve => {
    Promise.all([fontsReady, imgReady]).then(() => {
      root.classList.add('is-in');
      ScrollTrigger.refresh();
      gsap.timeline({ onComplete: () => { lenis.start(); resolve(); } })
        .from('.hero__img', { clipPath: 'inset(0% 0% 0% 100% round 0px 0px 0px 48px)', duration: 1.4, ease: 'expo.inOut' }, 0)
        .from('.hero__img img', { scale: 1.25, duration: 1.8, ease: 'expo.out' }, 0.2)
        .to(sets[0].words, { xPercent: 0, duration: 1.1, stagger: 0.07, ease: 'expo.out' }, 0.45)
        .from('.hero__tag', { x: -20, opacity: 0, duration: 0.9, ease: 'expo.out' }, 0.5)
        .from('.hero__sub, .hero__row', { y: 24, opacity: 0, duration: 1, stagger: 0.1, ease: 'expo.out' }, 0.95)
        .from('.hero__chips li', { y: 14, opacity: 0, duration: 0.7, stagger: 0.05, ease: 'expo.out' }, 1.15)
        .from('.hero__img figcaption', { y: 30, opacity: 0, duration: 1, ease: 'expo.out' }, 1.2)
        .from('.nav', { opacity: 0, duration: 0.9 }, 0.8);
    });
  });
})();
