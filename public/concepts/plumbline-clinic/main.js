/* Plumbline: a story that follows the visitor's sore spot. Circle-grow reveal, an anatomy hotspot map, a plumb-line footer */
(() => {
  const root = document.documentElement;
  const RM = root.classList.contains('rm');
  const $ = (s, c = document) => c.querySelector(s);
  const $$ = (s, c = document) => Array.from(c.querySelectorAll(s));
  const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
  let lenis = null;

  $('.yr').textContent = new Date().getFullYear();
  if ('scrollRestoration' in history) history.scrollRestoration = 'manual';

  /* ================= the story's memory ================= */
  const AREAS = {
    neck: { name: 'neck', short: 'neck', when: 'looking over your shoulder', day: ['You wake on the wrong side and turn your whole body to find the clock.', 'Checking the mirrors becomes a slow, careful project.', 'By eleven your neck and the screen have stopped speaking.', 'You hold your head at an angle through dinner.', 'Three pillows later, still looking for the right one.'], plan: ['Slow turns left and right, five each, twice a day', 'Chin tucks against the back of a chair', 'Screen up to eye level, today'] },
    shoulder: { name: 'shoulder', short: 'shoulder', when: 'reaching up', day: ['Getting a T-shirt on takes a plan.', 'The seatbelt reach catches you out again.', 'You move the mouse closer and pretend that is normal.', 'The top shelf can keep whatever it has.', 'You cannot lie on that side.'], plan: ['Wall slides as high as is comfortable', 'Light band pulls with elbows by your sides', 'Sleep with a pillow under the arm'] },
    elbow: { name: 'elbow', short: 'elbow', when: 'lifting the kettle', day: ['The kettle feels heavier than yesterday.', 'The door handle gets you.', 'Typing is fine. Then suddenly it is not.', 'Carrying the shopping in the other hand.', 'A dull ache that will not pick a position.'], plan: ['Slow wrist lowers with a light weight', 'Forearm stretch, both ways', 'Carry bags palm up for a while'] },
    wrist: { name: 'wrist', short: 'wrist', when: 'opening jars', day: ['Pushing up out of bed is a bad idea.', 'Your grip on the rail is oddly polite.', 'The keyboard and your wrist disagree.', 'The jar wins.', 'You shake it out in the dark.'], plan: ['Gentle circles before the keyboard comes out', 'Squeeze a rolled towel, ten slow holds', 'A short break every half hour'] },
    back: { name: 'lower back', short: 'back', when: 'after sitting', day: ['Socks are a negotiation.', 'You climb out of the car in two stages.', 'An hour sitting, then you stand up like a deckchair.', 'You cook leaning on the counter.', 'You find one comfortable position and defend it.'], plan: ['Knees side to side on the floor, morning and night', 'Sit to stand from a chair, three sets of eight', 'A ten minute walk after lunch'] },
    hip: { name: 'hip', short: 'hip', when: 'getting out of the car', day: ['Standing on one leg for a sock is ambitious.', 'The long step off the bus.', 'You keep shifting in the chair.', 'The walk home takes the flat way.', 'Lying on that side lasts about four minutes.'], plan: ['Bridges, slow up and slow down', 'Side steps with a light band', 'Stand evenly when you queue'] },
    knee: { name: 'knee', short: 'knee', when: 'on the stairs', day: ['The first step out of bed, and your knee has an opinion.', 'You take the station stairs one at a time, studying your phone.', 'Two hours folded under the desk. Standing up is an event.', 'You go downstairs sideways and call it a choice.', 'It aches just enough to keep you looking for a position.'], plan: ['Sit to stand from a kitchen chair, three sets of eight', 'Step-ups on the bottom stair, holding the rail', 'Flat walks this week, hills next'] },
    ankle: { name: 'ankle', short: 'ankle', when: 'on the first step of the day', day: ['The first step is the worst one.', 'You walk round the cracked pavement.', 'It stiffens while you are not looking.', 'Standing to cook, mostly on the other leg.', 'Even the duvet seems heavy on it.'], plan: ['Calf raises holding the counter', 'Balance on one leg while the kettle boils', 'Roll the sole over a bottle each morning'] }
  };
  const state = { area: 'knee', tried: new Set(), tests: {} };
  const dayLine = $('.day__line');
  let dayStep = 0;

  const listWords = a => a.length < 2 ? (a[0] || 'a few things') : a.slice(0, -1).join(', ') + ' and ' + a[a.length - 1];

  function paint() {
    const A = AREAS[state.area];
    $$('[data-a]').forEach(el => { el.textContent = A[el.dataset.a]; });
    $$('.pick button').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.area === state.area)));
    $$('.parts .mine').forEach(b => { const on = b.closest('article').dataset.area === state.area; b.setAttribute('aria-pressed', String(on)); b.textContent = on ? 'Following this one' : 'This one'; });
    dayLine.textContent = A.day[dayStep];
    $('.sheet__list').innerHTML = A.plan.map(p => `<li>${p}</li>`).join('');
    $$('.tried__list').forEach(el => { el.textContent = listWords([...state.tried]); });
    $('.form select').value = state.area;
  }
  const choose = a => { state.area = a; paint(); };
  $$('.pick button').forEach(b => b.addEventListener('click', () => choose(b.dataset.area)));
  $('.form select').addEventListener('change', e => choose(e.target.value));
  $$('.parts .mine').forEach(b => b.addEventListener('click', () => choose(b.closest('article').dataset.area)));

  /* ---------- what you tried ---------- */
  $$('.flip').forEach(b => b.addEventListener('click', () => {
    const on = b.getAttribute('aria-pressed') !== 'true';
    b.setAttribute('aria-pressed', String(on));
    on ? state.tried.add(b.dataset.try) : state.tried.delete(b.dataset.try);
    const n = state.tried.size;
    $('.tried__count').textContent = ['None yet.', 'One so far.', 'Two. A familiar pair.', 'Three. Thorough.', 'All four. Respect.'][n];
    paint();
  }));

  /* ---------- movement checks ---------- */
  $$('.tests li').forEach(li => $$('button', li).forEach(b => b.addEventListener('click', () => {
    const k = li.dataset.test, v = b.dataset.v;
    state.tests[k] = v;
    $$('button', li).forEach(x => x.setAttribute('aria-pressed', String(x === b)));
    li.classList.toggle('is-easy', v === 'easy'); li.classList.toggle('is-catches', v === 'catches');
    $(`[data-note="${k}"]`).textContent = v === 'easy' ? 'moves freely' : 'catches, look closer';
    const vals = Object.values(state.tests), c = vals.filter(x => x === 'catches').length;
    $('.tests__out').textContent = vals.length < 3 ? `Written down. ${3 - vals.length} to go.` : c ? `Noted. ${c === 1 ? 'One movement catches' : c + ' movements catch'}, so that is where we would look first.` : 'All three easy. Then we would go looking for what does set it off.';
  })));

  /* ---------- the week ---------- */
  const days = $$('.days button'), weekBar = $('.days__bar i'), weekMsg = $('.days__msg');
  days.forEach(b => b.addEventListener('click', () => {
    b.setAttribute('aria-pressed', String(b.getAttribute('aria-pressed') !== 'true'));
    const n = days.filter(x => x.getAttribute('aria-pressed') === 'true').length;
    weekBar.style.transform = `scaleX(${n / 7})`;
    weekMsg.textContent = n === 0 ? 'Seven blank days. Start anywhere.' : n < 3 ? 'A start. Starts count.' : n < 5 ? 'That is a real week.' : n < 7 ? 'More than most of us manage.' : 'All seven. Bring the sheet in, we would like to see it.';
  }));

  /* ---------- menu, form ---------- */
  const menuBtn = $('.nav__menu'), menu = $('#menu');
  const setMenu = open => { menu.hidden = !open; menuBtn.setAttribute('aria-expanded', String(open)); menuBtn.textContent = open ? 'Close' : 'Chapters'; document.body.style.overflow = open ? 'hidden' : ''; if (lenis) open ? lenis.stop() : lenis.start(); };
  menuBtn.addEventListener('click', () => setMenu(menu.hidden));
  $$('#menu a').forEach(a => a.addEventListener('click', () => setMenu(false)));
  addEventListener('keydown', e => { if (e.key === 'Escape' && !menu.hidden) setMenu(false); });
  const form = $('.form');
  form.addEventListener('submit', e => { e.preventDefault(); if (!form.checkValidity()) { form.reportValidity(); return; } $('.form__ok').hidden = false; form.querySelector('button').disabled = true; });

  /* ---------- the day: a clock, a sky and a sun ---------- */
  const TIMES = ['07:10', '08:35', '11:50', '18:20', '23:05'];
  const SKY = [['#ecdcc3', '#22272a', '#f2b35e'], ['#d3e6ea', '#22272a', '#f7d36b'], ['#eef0e6', '#22272a', '#f9e08a'], ['#d98f6b', '#1d1410', '#f6c06a'], ['#1d2740', '#eef0f6', '#cfd6ea']];
  const dayView = $('.day__view'), sun = $('.day__sun'), clock = $('.day__clock'), range = $('.day__range input');
  function setDay(p) {
    const k = Math.min(4, Math.floor(p * 5));
    if (k !== dayStep || !dayView.style.getPropertyValue('--sky')) {
      dayStep = k;
      dayView.style.setProperty('--sky', SKY[k][0]); dayView.style.setProperty('--fg', SKY[k][1]); dayView.style.setProperty('--orb', SKY[k][2]);
      clock.textContent = TIMES[k]; dayLine.textContent = AREAS[state.area].day[k];
      $('.nav__where').classList.toggle('is-night', k === 4);
    }
    const w = dayView.clientWidth, h = dayView.clientHeight, s = sun.offsetWidth;
    sun.style.transform = `translate3d(${(p * (w + s) - s).toFixed(0)}px, ${(h * 0.55 - Math.sin(p * Math.PI) * h * 0.46).toFixed(0)}px, 0)`;
    range.value = Math.round(p * 100);
  }

  /* ---------- the map ---------- */
  const spots = $$('.spot'), articles = $$('.parts article'), zoom = $('.body__zoom'), tag = $('.body__tag');
  function focusArea(a) {
    spots.forEach(s => s.classList.toggle('is-on', s.dataset.area === a));
    articles.forEach(x => x.classList.toggle('is-on', x.dataset.area === a));
    const s = spots.find(x => x.dataset.area === a);
    const x = Number(s.style.getPropertyValue('--x')), y = Number(s.style.getPropertyValue('--y'));
    if (!RM) { zoom.style.transformOrigin = `${x}% ${y}%`; zoom.style.transform = 'scale(1.35)'; }
    tag.textContent = s.getAttribute('aria-label');
  }
  const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) focusArea(e.target.dataset.area); }), { rootMargin: '-55% 0px -30% 0px' });
  articles.forEach(a => io.observe(a));
  spots.forEach(s => s.addEventListener('click', () => {
    const a = s.dataset.area, el = articles.find(x => x.dataset.area === a);
    choose(a); focusArea(a);
    const offset = innerWidth < 900 ? -innerHeight * 0.58 : -innerHeight * 0.2;
    lenis ? lenis.scrollTo(el, { offset, duration: 1.2 }) : scrollTo(0, el.getBoundingClientRect().top + scrollY + offset);
  }));

  /* ---------- chapter name, progress, phone bar ---------- */
  const where = $('.nav__chap'), prog = $('.nav__prog'), bar = $('.bar'), booking = $('#book');
  const chapIO = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) where.textContent = e.target.dataset.chap; }), { rootMargin: '-45% 0px -50% 0px' });
  $$('[data-chap]').forEach(s => chapIO.observe(s));
  const onScroll = y => {
    prog.style.transform = `scaleX(${clamp(y / (root.scrollHeight - innerHeight)).toFixed(4)})`;
    bar.classList.toggle('is-on', y > innerHeight * 0.9 && booking.getBoundingClientRect().top > innerHeight * 0.5);
  };

  paint(); setDay(0);

  const fontsReady = Promise.race([Promise.all([document.fonts.load('400 80px Caslon'), document.fonts.load('italic 400 80px Caslon'), document.fonts.load('400 17px Franklin')]), new Promise(r => setTimeout(r, 2500))]);
  const heroImg = $('.hero__img img');
  const imgReady = Promise.race([heroImg.decode ? heroImg.decode().catch(() => {}) : Promise.resolve(), new Promise(r => setTimeout(r, 2500))]);

  if (RM) {
    range.addEventListener('input', () => setDay(range.value / 100));
    Promise.all([fontsReady, imgReady]).then(() => root.classList.add('is-in'));
    addEventListener('scroll', () => onScroll(scrollY), { passive: true });
    window.__ready = Promise.all([fontsReady, imgReady]);
    return;
  }

  gsap.registerPlugin(ScrollTrigger);
  ScrollTrigger.config({ autoRefreshEvents: 'visibilitychange,DOMContentLoaded,resize' });
  lenis = new Lenis({ lerp: 0.1, smoothWheel: true });
  window.__lenis = lenis;
  lenis.on('scroll', ScrollTrigger.update);
  gsap.ticker.add(t => lenis.raf(t * 1000));
  gsap.ticker.lagSmoothing(0);
  lenis.stop();
  scrollTo(0, 0);

  const dayPin = ScrollTrigger.create({ trigger: '.day__view', start: 'top top', end: () => '+=' + Math.round(innerHeight * 2.6), pin: true, onUpdate: s => setDay(clamp(s.progress * 1.04)) });
  range.addEventListener('input', () => lenis.scrollTo(dayPin.start + (range.value / 100) * 0.96 * (dayPin.end - dayPin.start), { immediate: true, force: true }));

  const up = (targets, trigger, extra) => gsap.from(targets, Object.assign({ y: 50, opacity: 0, duration: 1.1, stagger: 0.09, ease: 'expo.out', scrollTrigger: { trigger, start: 'top 80%' } }, extra));
  $$('.head').forEach(h => up(h.children, h));
  up('.flip', '.flips');
  $$('.thread li').forEach(li => gsap.from(li, { y: 30, scale: 0.8, opacity: 0, transformOrigin: li.classList.contains('me') ? '100% 100%' : '0% 100%', duration: 0.6, ease: 'back.out(1.6)', scrollTrigger: { trigger: li, start: 'top 78%', toggleActions: 'play none none reverse' } }));
  gsap.fromTo('.door__view img', { clipPath: 'inset(26% 34% 26% 34% round 300px)', scale: 1.3 }, { clipPath: 'inset(0% 0% 0% 0% round 0px)', scale: 1, ease: 'none', scrollTrigger: { trigger: '.door', start: 'top 75%', end: 'top top', scrub: true } });
  up('.door__copy > *', '.door__view', { scrollTrigger: { trigger: '.door', start: 'top 30%' } });
  up('.tests li', '.tests');
  $$('.treat').forEach(t => {
    gsap.from($('figure', t), { clipPath: 'inset(0% 0% 100% 0%)', duration: 1.3, ease: 'expo.inOut', scrollTrigger: { trigger: t, start: 'top 78%' } });
    gsap.fromTo($('img', t), { yPercent: -15 }, { yPercent: 0, ease: 'none', scrollTrigger: { trigger: t, start: 'top bottom', end: 'bottom top', scrub: true } });
    up($('div', t).children, t);
  });
  gsap.from('.sheet', { y: 120, rotate: -8, opacity: 0, duration: 1.3, ease: 'expo.out', scrollTrigger: { trigger: '.notes', start: 'top 65%' } });
  up('.sheet dl div, .sheet__plan, .sheet__sign', '.sheet', { y: 14, delay: 0.4 });
  up('.days button', '.days', { y: 30, scale: 0.6, stagger: 0.06 });
  up('details', '.faq');
  up('.quotes figure', '.quotes');
  up('.form', '.booking');
  /* the plumb line drops, then settles with a small swing */
  gsap.fromTo('.plumb__line', { scaleY: 0 }, { scaleY: 1, ease: 'none', scrollTrigger: { trigger: '.foot', start: 'top 95%', end: 'top 30%', scrub: true } });
  gsap.fromTo('.plumb__bob', { y: -486 }, { y: 0, ease: 'none', scrollTrigger: { trigger: '.foot', start: 'top 95%', end: 'top 30%', scrub: true } });
  ScrollTrigger.create({ trigger: '.foot', start: 'top 30%', onEnter: () => gsap.fromTo('.plumb__bob', { rotation: 3 }, { rotation: 0, duration: 3, ease: 'elastic.out(1, 0.15)' }) });

  $$('a[href^="#"]').forEach(a => a.addEventListener('click', e => {
    const id = a.getAttribute('href'); if (id.length < 2) return;
    const t = $(id); if (!t) return;
    e.preventDefault(); lenis.start(); lenis.scrollTo(id === '#top' ? 0 : t, { duration: 1.6 });
  }));
  lenis.on('scroll', ({ scroll }) => onScroll(scroll));

  window.__ready = new Promise(resolve => {
    Promise.all([fontsReady, imgReady]).then(() => {
      root.classList.add('is-in');
      ScrollTrigger.refresh();
      gsap.timeline({ onComplete: () => { lenis.start(); resolve(); } })
        .fromTo('.hero__img', { clipPath: 'circle(0% at 50% 50%)' }, { clipPath: 'circle(75% at 50% 50%)', duration: 1.6, ease: 'expo.inOut', clearProps: 'clipPath' }, 0)
        .from('.hero__img img', { scale: 1.3, duration: 2, ease: 'expo.out' }, 0.2)
        .from('.hero__copy > .chap, .hero__title, .hero__sub', { y: 40, opacity: 0, duration: 1.1, stagger: 0.12, ease: 'expo.out' }, 0.6)
        .from('.pick button', { scale: 0, opacity: 0, duration: 0.6, stagger: 0.05, ease: 'back.out(2)' }, 1.1)
        .from('.hero__copy > .btn', { y: 20, opacity: 0, duration: 0.8, ease: 'expo.out' }, 1.5);
    });
  });
})();
