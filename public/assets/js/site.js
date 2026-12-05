(function () {
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var hasIO = 'IntersectionObserver' in window;

  // Header gets a hairline once the page has moved. An observer on a sentinel at the top
  // of the page does this, so there is no scroll listener.
  var header = document.querySelector('.site-header');
  if (header && hasIO) {
    var sentinel = document.createElement('div');
    sentinel.setAttribute('aria-hidden', 'true');
    sentinel.style.cssText = 'position:absolute;top:0;left:0;width:1px;height:24px;pointer-events:none';
    document.body.insertBefore(sentinel, document.body.firstChild);
    new IntersectionObserver(function (e) {
      header.classList.toggle('scrolled', !e[0].isIntersecting);
    }).observe(sentinel);
  }

  // A soft highlight follows the pointer or keyboard focus across the nav links and rests on the current page.
  var links = document.querySelector('.nav-links');
  var blob = links && links.querySelector('.nav-blob');
  if (links && blob) {
    var current = links.querySelector('[aria-current="page"]');
    var moveTo = function (el) {
      if (!el) { blob.classList.remove('on'); return; }
      blob.style.setProperty('--x', el.offsetLeft + 'px');
      blob.style.setProperty('--w', el.offsetWidth + 'px');
      blob.classList.add('on');
    };
    links.querySelectorAll('a').forEach(function (a) {
      // A link inside the Services dropdown keeps the highlight on the Services link itself.
      var target = a.closest('.mega') ? a.closest('.nav-item').querySelector(':scope > a') : a;
      a.addEventListener('mouseenter', function () { moveTo(target); });
      a.addEventListener('focus', function () { moveTo(target); });
    });
    // The pointer can pass from the Services link down into its dropdown without leaving the nav.
    var megaEl = links.querySelector('.mega');
    if (megaEl) megaEl.addEventListener('mouseenter', function () { moveTo(megaEl.parentNode.querySelector(':scope > a')); });
    links.addEventListener('mouseleave', function () { moveTo(current); });
    links.addEventListener('focusout', function () { moveTo(current); });
    moveTo(current);
    window.addEventListener('resize', function () { moveTo(current); });
  }

  // Escape closes the Services dropdown when keyboard focus is inside it.
  document.addEventListener('keydown', function (e) {
    if (e.key !== 'Escape') return;
    var item = document.querySelector('.nav-item.has-menu');
    if (item && item.contains(document.activeElement)) { document.activeElement.blur(); item.classList.add('closed'); }
  });
  var menuItem = document.querySelector('.nav-item.has-menu');
  if (menuItem) {
    ['mouseleave', 'focusout'].forEach(function (ev) { menuItem.addEventListener(ev, function () { menuItem.classList.remove('closed'); }); });

    // The picture card beside the list follows the item under the pointer or keyboard focus.
    // Pictures are fetched only once the menu is first opened, so no page pays for them up front.
    var cards = Array.prototype.slice.call(menuItem.querySelectorAll('.mp'));
    var mega = menuItem.querySelector('.mega');
    var firstSlug = mega.querySelector('.mega-item').getAttribute('data-preview');
    var show = function (slug) {
      cards.forEach(function (c) {
        var on = c.getAttribute('data-for') === slug;
        c.classList.toggle('on', on);
        var img = c.querySelector('img');
        if (on && img && img.getAttribute('data-src')) { img.src = img.getAttribute('data-src'); img.removeAttribute('data-src'); }
      });
    };
    if (cards[0]) cards[0].classList.add('on');
    var servicesLink = menuItem.querySelector(':scope > a');
    ['mouseenter', 'focus'].forEach(function (ev) { servicesLink.addEventListener(ev, function () { show(firstSlug); }); });
    var pick = function (e) {
      var item = e.target.closest && e.target.closest('.mega-item');
      if (item) show(item.getAttribute('data-preview'));
    };
    mega.addEventListener('mouseover', pick);
    mega.addEventListener('focusin', pick);
    if (links) links.addEventListener('mouseleave', function () { if (cards[0]) show(firstSlug); });
  }

  // Full-screen menu on small screens
  var openBtn = document.querySelector('.menu-btn');
  var sheet = document.getElementById('menu-sheet');
  if (openBtn && sheet) {
    var closeBtn = sheet.querySelector('.sheet-close');
    var setOpen = function (open) {
      sheet.classList.toggle('open', open);
      document.body.classList.toggle('sheet-open', open);
      openBtn.setAttribute('aria-expanded', open ? 'true' : 'false');
      if (open) { sheet.removeAttribute('inert'); closeBtn.focus(); }
      else { sheet.setAttribute('inert', ''); openBtn.focus({ preventScroll: true }); }
    };
    sheet.setAttribute('inert', '');
    openBtn.addEventListener('click', function () { setOpen(true); });
    closeBtn.addEventListener('click', function () { setOpen(false); });
    var tg = sheet.querySelector('.sheet-toggle'), sub = document.getElementById('sheet-services');
    if (tg && sub) tg.addEventListener('click', function () {
      var o = tg.getAttribute('aria-expanded') !== 'true';
      tg.setAttribute('aria-expanded', o); tg.setAttribute('aria-label', o ? (tg.dataset.hide || 'Hide services') : (tg.dataset.show || 'Show services')); sub.classList.toggle('open', o);
    });
    sheet.querySelectorAll('a').forEach(function (a) { a.addEventListener('click', function () { setOpen(false); }); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && sheet.classList.contains('open')) setOpen(false); });
    window.matchMedia('(min-width: 980px)').addEventListener('change', function (m) { if (m.matches) setOpen(false); });
  }

  // Reveal on scroll
  var reveals = Array.prototype.slice.call(document.querySelectorAll('.reveal'));
  if (reduce || !hasIO) {
    reveals.forEach(function (el) { el.classList.add('in'); });
  } else {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } });
    }, { threshold: 0, rootMargin: '0px 0px -8% 0px' });
    reveals.forEach(function (el) { io.observe(el); });
  }

  // Screenshot sliders (Atlassian apps)
  Array.prototype.slice.call(document.querySelectorAll('.shot-slider')).forEach(function (root) {
    var shots = Array.prototype.slice.call(root.querySelectorAll('.shot'));
    var dots = Array.prototype.slice.call(root.querySelectorAll('.shot-dots .dot'));
    if (shots.length < 2) return;
    var interval = parseInt(root.getAttribute('data-interval'), 10) || 4200;
    var i = 0, timer = null;
    var show = function (n) {
      i = (n + shots.length) % shots.length;
      shots.forEach(function (s, idx) { s.classList.toggle('active', idx === i); });
      dots.forEach(function (d, idx) { d.classList.toggle('active', idx === i); d.setAttribute('aria-selected', idx === i ? 'true' : 'false'); });
    };
    var stop = function () { if (timer) { clearInterval(timer); timer = null; } };
    var start = function () { if (reduce) return; stop(); timer = setInterval(function () { show(i + 1); }, interval); };
    dots.forEach(function (d, idx) { d.addEventListener('click', function () { show(idx); start(); }); });
    root.addEventListener('mouseenter', stop);
    root.addEventListener('mouseleave', start);
    root.addEventListener('focusin', stop);
    root.addEventListener('focusout', start);
    start();
  });

  // Blog category filter
  var blogFilters = document.querySelector('.blog-filters');
  if (blogFilters) {
    var filterButtons = Array.prototype.slice.call(blogFilters.querySelectorAll('.blog-filter'));
    var cards = Array.prototype.slice.call(document.querySelectorAll('.blog-grid .blog-card'));
    filterButtons.forEach(function (btn) {
      btn.addEventListener('click', function () {
        filterButtons.forEach(function (b) { b.classList.toggle('active', b === btn); });
        var filter = btn.getAttribute('data-filter');
        cards.forEach(function (card) {
          card.style.display = (filter === 'all' || card.getAttribute('data-category') === filter) ? '' : 'none';
        });
      });
    });
  }

  // Share bar: Instagram has no share URL, so it and "copy link" copy the post address.
  Array.prototype.slice.call(document.querySelectorAll('.share-bar')).forEach(function (bar) {
    var url = bar.getAttribute('data-share-url');
    var toast = bar.querySelector('.share-toast');
    var timer = null;
    var say = function (message) {
      if (!toast) return;
      toast.textContent = message;
      toast.classList.add('show');
      clearTimeout(timer);
      timer = setTimeout(function () { toast.classList.remove('show'); }, 2400);
    };
    var copy = function (message) {
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(url).then(function () { say(message); }, function () { say(message); });
      } else {
        var ta = document.createElement('textarea');
        ta.value = url; ta.style.cssText = 'position:fixed;opacity:0';
        document.body.appendChild(ta); ta.select();
        try { document.execCommand('copy'); } catch (e) {}
        document.body.removeChild(ta); say(message);
      }
    };
    var ig = bar.querySelector('[data-share="instagram"]');
    if (ig) ig.addEventListener('click', function () { copy(bar.getAttribute('data-msg-ig') || 'Link copied. Paste it into your bio or story.'); });
    var cp = bar.querySelector('[data-share="copy"]');
    if (cp) cp.addEventListener('click', function () { copy(bar.getAttribute('data-msg-copy') || 'Link copied'); });
  });
})();

/* Count the ways people reach out (email, phone, WhatsApp, booking), so the funnel can be measured in Google Analytics. */
(function () {
  document.addEventListener('click', function (e) {
    var a = e.target.closest && e.target.closest('a');
    if (!a || typeof window.gtag !== 'function') return;
    var href = a.getAttribute('href') || '';
    var method = a.getAttribute('data-track');
    if (!method) {
      if (href.indexOf('mailto:') === 0) method = 'email';
      else if (href.indexOf('tel:') === 0) method = 'phone';
      else if (href.indexOf('wa.me') > -1) method = 'whatsapp';
      else if (href.indexOf('cal.com') > -1) method = 'book_call';
    }
    if (method) window.gtag('event', 'contact_click', { method: method, link_url: href, page_path: location.pathname });
  });
})();

/* Recent work: previous and next buttons for the sideways rail (the scrollbar is hidden). */
(function () {
  var rail = document.querySelector('.rail');
  var btns = document.querySelectorAll('.rail-btn');
  if (!rail || !btns.length) return;
  function update() {
    var max = rail.scrollWidth - rail.clientWidth - 2;
    btns.forEach(function (b) { b.disabled = b.getAttribute('data-rail') === '-1' ? rail.scrollLeft <= 2 : rail.scrollLeft >= max; });
  }
  btns.forEach(function (b) {
    b.addEventListener('click', function () {
      var card = rail.querySelector('.proj');
      var step = card ? card.getBoundingClientRect().width + 20 : rail.clientWidth * .8;
      rail.scrollBy({ left: step * Number(b.getAttribute('data-rail')), behavior: 'smooth' });
    });
  });
  rail.addEventListener('scroll', update, { passive: true });
  window.addEventListener('resize', update);
  update();
})();

/* Language switcher: opens on click, closes on an outside click or Escape. */
(function () {
  var all = document.querySelectorAll('[data-lang]');
  if (!all.length) return;
  function close(box) { box.classList.remove('open'); var b = box.querySelector('.lang-btn'); if (b) b.setAttribute('aria-expanded', 'false'); }
  all.forEach(function (box) {
    var btn = box.querySelector('.lang-btn');
    btn.addEventListener('click', function (e) {
      e.stopPropagation();
      var open = !box.classList.contains('open');
      all.forEach(close);
      box.classList.toggle('open', open);
      btn.setAttribute('aria-expanded', open ? 'true' : 'false');
    });
  });
  document.addEventListener('click', function (e) { all.forEach(function (box) { if (!box.contains(e.target)) close(box); }); });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape') all.forEach(close); });
})();

/* hero photo tiles: each one drifts on its own heading, eases off the edges and glides back in */
(function () {
  var hero = document.querySelector('.hero');
  var tiles = hero ? [].slice.call(hero.querySelectorAll('.ht')) : [];
  if (!tiles.length || (window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches)) return;
  var W = 0, H = 0, last = 0, raf = 0, run = false;
  var items = [];
  function measure() {
    W = hero.clientWidth; H = hero.clientHeight;
    var sz = items.map(function (it) { return [it.el.offsetWidth, it.el.offsetHeight]; });
    items.forEach(function (it, i) { it.w = sz[i][0]; it.h = sz[i][1]; });
  }
  function start() {
    measure();
    var vis = tiles.filter(function (el) { return el.offsetParent !== null; });
    var rects = vis.map(function (el) { return [el.offsetLeft, el.offsetTop, el.offsetWidth, el.offsetHeight]; }); // read everything first
    vis.forEach(function (el, i) {
      var r = rects[i], ang = Math.random() * Math.PI * 2, sp = 16 + Math.random() * 20;
      items.push({ el: el, x: r[0], y: r[1], hx: r[0], hy: r[1], w: r[2], h: r[3], sp: sp, vx: Math.cos(ang) * sp, vy: Math.sin(ang) * sp });
      el.style.left = '0'; el.style.top = '0';
    });
    items.forEach(place);
    play();
  }
  function place(it) { it.el.style.transform = 'translate3d(' + it.x.toFixed(1) + 'px,' + it.y.toFixed(1) + 'px,0)'; }
  function step(t) {
    if (!run) return;
    var dt = Math.min((t - last) / 1000, 0.05); last = t;
    items.forEach(function (it) {
      // a tile roams around its own spot (so the screen stays evenly filled) and may slide up to 45% out of frame before easing back
      var minX = Math.max(-it.w * 0.45, it.hx - W * 0.3), maxX = Math.min(W - it.w * 0.55, it.hx + W * 0.3);
      var minY = Math.max(-it.h * 0.45, it.hy - H * 0.22), maxY = Math.min(H - it.h * 0.55, it.hy + H * 0.22);
      var k = Math.min(1, 2.2 * dt);
      if (it.x < minX) it.vx += (Math.abs(it.sp) * 0.9 - it.vx) * k; else if (it.x > maxX) it.vx += (-Math.abs(it.sp) * 0.9 - it.vx) * k;
      if (it.y < minY) it.vy += (Math.abs(it.sp) * 0.9 - it.vy) * k; else if (it.y > maxY) it.vy += (-Math.abs(it.sp) * 0.9 - it.vy) * k;
      it.x += it.vx * dt; it.y += it.vy * dt;
      place(it);
    });
    raf = requestAnimationFrame(step);
  }
  function play() { if (run) return; run = true; last = performance.now(); raf = requestAnimationFrame(step); }
  function pause() { run = false; cancelAnimationFrame(raf); }
  if ('IntersectionObserver' in window) new IntersectionObserver(function (e) { e[0].isIntersecting ? play() : pause(); }).observe(hero);
  document.addEventListener('visibilitychange', function () { document.hidden ? pause() : play(); });
  window.addEventListener('resize', measure);
  start();
})();

// Testimonials: the highlighter draws when a page comes into view. On the home page the reviews are a notebook that
// turns to the next page by itself. It waits while pointed at, focused or off screen, stops once the visitor chooses
// a page, and never starts for people who ask for reduced motion.
(function () {
  var spreads = Array.prototype.slice.call(document.querySelectorAll('.spread'));
  if (!spreads.length) return;
  var hasIO = 'IntersectionObserver' in window;
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var draw = function (el) { el.classList.add('drawn'); };
  var box = document.querySelector('[data-spreads]');

  if (!box) {
    var io = hasIO && new IntersectionObserver(function (entries) {
      entries.forEach(function (e) { if (e.isIntersecting) { draw(e.target); io.unobserve(e.target); } });
    }, { threshold: 0.25 });
    spreads.forEach(function (s) { if (io) io.observe(s); else draw(s); });
    return;
  }

  var nav = box.querySelector('.spread-nav');
  var pages = box.querySelector('.spread-pages');
  var tabs = Array.prototype.slice.call(box.querySelectorAll('[role="tab"]'));
  var panels = tabs.map(function (t) { return document.getElementById(t.getAttribute('aria-controls')); });
  var corner = box.querySelector('.spread-corner');
  var turn = box.querySelector('.spread-turn');
  var current = 0, seen = !hasIO, hover = false, keys = false;

  var hold = function () { box.classList.toggle('held', hover || keys || !seen); };
  var auto = function (on) { box.classList.toggle('auto', on); };
  // The page turns by folding up from its bottom corner. `t` runs from 0 (flat) to 1 (turned right over): the corner
  // travels to the mirror of itself beyond the binding, the fold line is halfway between where the corner was and
  // where it is now, and everything on the corner's side of that line is lifted off and shown folded back.
  var NS = 'http://www.w3.org/2000/svg';
  var make = function (tag, parent, attrs) {
    var el = document.createElementNS(NS, tag);
    for (var k in attrs) el.setAttribute(k, attrs[k]);
    parent.appendChild(el);
    return el;
  };
  var fold = make('svg', pages, { 'class': 'spread-fold', 'aria-hidden': 'true' });
  var defs = make('defs', fold, {});
  var gradient = function (id, stops) {
    var g = make('linearGradient', defs, { id: id, gradientUnits: 'userSpaceOnUse' });
    stops.forEach(function (s) { make('stop', g, { offset: s[0], 'stop-color': s[1], 'stop-opacity': s[2] }); });
    return g;
  };
  var paper = gradient('fold-paper', [[0, '#B9BCAF', 1], [0.1, '#E4E6DC', 1], [0.22, '#FFFFFF', 1], [0.6, '#F4F5EF', 1], [1, '#E3E5DB', 1]]);
  var shade = gradient('fold-shade', [[0, '#0D0F0B', 0.24], [0.45, '#0D0F0B', 0.06], [1, '#0D0F0B', 0]]);
  var card = make('rect', make('clipPath', defs, { id: 'fold-card' }), { rx: 20 });
  var shadow = make('path', fold, { fill: 'url(#fold-shade)', 'clip-path': 'url(#fold-card)' });
  var flap = make('path', fold, { 'class': 'flap', fill: 'url(#fold-paper)' });

  var clip = function (points, side) {
    var kept = [];
    points.forEach(function (a, i) {
      var b = points[(i + 1) % points.length], fa = side(a), fb = side(b);
      if (fa >= 0) kept.push(a);
      if ((fa >= 0) !== (fb >= 0)) { var k = fa / (fa - fb); kept.push([a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k]); }
    });
    return kept;
  };
  var outline = function (points) {
    return points.length ? 'M' + points.map(function (p) { return p[0].toFixed(1) + ' ' + p[1].toFixed(1); }).join('L') + 'Z' : '';
  };
  var line = function (g, a, b) { g.setAttribute('x1', a[0]); g.setAttribute('y1', a[1]); g.setAttribute('x2', b[0]); g.setAttribute('y2', b[1]); };
  var bend = function (page, t) {
    var W = page.offsetWidth, H = page.offsetHeight;
    var C = [W, H], P = [W - 2 * W * t, H - Math.min(H * 0.75, W * 0.55) * Math.sin(Math.PI * t)];
    var n = [C[0] - P[0], C[1] - P[1]], len = n[0] * n[0] + n[1] * n[1];
    if (len < 4) { page.style.clipPath = ''; fold.style.display = 'none'; return; }
    var M = [(C[0] + P[0]) / 2, (C[1] + P[1]) / 2];
    var side = function (q) { return (q[0] - M[0]) * n[0] + (q[1] - M[1]) * n[1]; };
    var sheet = [[0, 0], [W, 0], [W, H], [0, H]];
    var stays = clip(sheet, function (q) { return -side(q); });
    var lifted = clip(sheet, side);
    var folded = lifted.map(function (q) { var k = 2 * side(q) / len; return [q[0] - k * n[0], q[1] - k * n[1]]; });
    page.style.clipPath = stays.length > 2 ? 'polygon(' + stays.map(function (p) { return p[0].toFixed(1) + 'px ' + p[1].toFixed(1) + 'px'; }).join(',') + ')' : 'polygon(0 0,0 0,0 0)';
    fold.style.display = '';
    // As the page goes over the binding its back fades from view.
    fold.style.opacity = t > 0.9 ? Math.max(0, (1 - t) / 0.1) : 1;
    card.setAttribute('width', W);
    card.setAttribute('height', H);
    flap.setAttribute('d', outline(folded));
    shadow.setAttribute('d', outline(lifted));
    line(paper, M, P);
    line(shade, M, C);
  };

  var turning = null;
  var rest = function () {
    if (turning && turning.raf) cancelAnimationFrame(turning.raf);
    turning = null;
    pages.classList.remove('turning');
    fold.style.display = 'none';
    panels.forEach(function (p, i) {
      p.classList.remove('curl', 'under');
      p.style.clipPath = '';
      p.classList.toggle('is-on', i === current);
      if (i !== current) p.classList.remove('drawn');
    });
  };
  // Set up a turn: `top` is the page that folds, `below` the one it covers.
  var begin = function (top, below, t) {
    rest();
    panels.forEach(function (p) { p.classList.remove('is-on'); });
    below.classList.add('under');
    top.classList.add('curl');
    pages.classList.add('turning');
    turning = { top: top, t: t, raf: 0 };
    bend(top, t);
  };
  var glide = function (to, ms) {
    var run = turning, from = run.t, start = null;
    var tick = function (now) {
      if (turning !== run) return;
      if (start === null) start = now;
      var k = ms ? Math.min(1, (now - start) / ms) : 1;
      run.t = from + (to - from) * (k < 0.5 ? 2 * k * k : 1 - Math.pow(-2 * k + 2, 2) / 2);
      bend(run.top, run.t);
      if (k < 1) run.raf = requestAnimationFrame(tick);
      else { rest(); draw(panels[current]); }
    };
    run.raf = requestAnimationFrame(tick);
  };
  var mark = function (n) {
    tabs.forEach(function (t, i) { t.setAttribute('aria-selected', i === n ? 'true' : 'false'); t.tabIndex = i === n ? 0 : -1; });
    current = n;
  };
  var show = function (n, back) {
    n = (n + panels.length) % panels.length;
    if (n === current) return;
    var from = panels[current], to = panels[n];
    if (reduce) { mark(n); rest(); draw(to); return; }
    // Forwards, this page folds away and uncovers the next. Backwards, the earlier page unfolds back over it.
    if (back) begin(to, from, 1); else begin(from, to, 0);
    mark(n);
    glide(back ? 0 : 1, 1500);
  };

  box.classList.add('book');
  panels.forEach(function (p, i) { p.setAttribute('role', 'tabpanel'); p.setAttribute('aria-labelledby', tabs[i].id); });
  panels[0].classList.add('is-on');
  nav.hidden = false;
  corner.hidden = false;
  turn.hidden = false;
  if (!reduce) auto(true);
  hold();

  if (hasIO) {
    new IntersectionObserver(function (e) {
      seen = e[0].isIntersecting;
      if (seen) draw(panels[current]);
      hold();
    }, { threshold: 0.35 }).observe(pages);
  } else draw(panels[0]);

  box.addEventListener('animationend', function (e) {
    if (e.animationName === 'spread-time') show(current + 1);
  });
  pages.addEventListener('pointerenter', function (e) { if (e.pointerType === 'mouse') { hover = true; hold(); } });
  pages.addEventListener('pointerleave', function () { hover = false; hold(); });
  box.addEventListener('focusin', function (e) { keys = e.target.matches(':focus-visible'); hold(); });
  box.addEventListener('focusout', function () { keys = false; hold(); });

  tabs.forEach(function (t, i) {
    t.addEventListener('click', function () { auto(false); show(i, i < current); });
    t.addEventListener('keydown', function (e) {
      var n = e.key === 'ArrowRight' ? i + 1 : e.key === 'ArrowLeft' ? i - 1 : e.key === 'Home' ? 0 : e.key === 'End' ? tabs.length - 1 : null;
      if (n === null) return;
      e.preventDefault();
      n = (n + tabs.length) % tabs.length;
      auto(false);
      show(n, e.key === 'ArrowLeft' || e.key === 'Home');
      tabs[n].focus();
    });
  });

  var step = function (by) { auto(false); show(current + by, by < 0); };
  corner.addEventListener('click', function () { step(1); });
  turn.querySelector('.prev').addEventListener('click', function () { step(-1); });
  turn.querySelector('.next').addEventListener('click', function () { step(1); });

  // Turning by hand: drag a page with the mouse or a finger and the fold follows. Leftwards folds this page away,
  // rightwards unfolds the last one. Let go past a fifth of the way and it carries on; short of that it falls back.
  var drag = null, dragged = false;
  var finish = function (cancelled) {
    var d = drag;
    drag = null;
    pages.classList.remove('dragging');
    if (!d || !d.dir || !turning) return;
    var turned = !cancelled && d.far > 0.2;
    var end = d.dir > 0 ? (turned ? 1 : 0) : (turned ? 0 : 1);
    if (turned) mark((current + d.dir + panels.length) % panels.length);
    glide(end, reduce ? 0 : 250 + 750 * Math.abs(end - turning.t));
  };
  pages.addEventListener('pointerdown', function (e) {
    dragged = false;
    if (e.button !== 0 || e.target.closest('button')) return;
    drag = { id: e.pointerId, x: e.clientX, y: e.clientY, dir: 0, far: 0 };
  });
  pages.addEventListener('pointermove', function (e) {
    if (!drag || e.pointerId !== drag.id) return;
    var dx = e.clientX - drag.x, dy = e.clientY - drag.y;
    if (!drag.dir) {
      if (Math.abs(dx) < 10 || Math.abs(dx) < Math.abs(dy) * 1.2) return;
      auto(false);
      dragged = true;
      pages.classList.add('dragging');
      if (window.getSelection) window.getSelection().removeAllRanges();
      try { pages.setPointerCapture(e.pointerId); } catch (err) {}
      drag.dir = dx < 0 ? 1 : -1;
      var other = panels[(current + drag.dir + panels.length) % panels.length];
      if (drag.dir > 0) begin(panels[current], other, 0); else begin(other, panels[current], 1);
    }
    if (!turning) return;
    drag.far = Math.min(1, Math.max(0, (drag.dir > 0 ? -dx : dx) / (pages.offsetWidth * 0.9)));
    turning.t = drag.dir > 0 ? drag.far : 1 - drag.far;
    bend(turning.top, turning.t);
  });
  pages.addEventListener('pointerup', function (e) { if (drag && e.pointerId === drag.id) finish(false); });
  pages.addEventListener('pointercancel', function (e) { if (drag && e.pointerId === drag.id) finish(true); });
  window.addEventListener('resize', function () { if (turning && !drag) { rest(); draw(panels[current]); } });
  pages.addEventListener('dragstart', function (e) { e.preventDefault(); });
  // A drag that ends over a link must not open it.
  pages.addEventListener('click', function (e) { if (dragged) { e.preventDefault(); e.stopPropagation(); dragged = false; } }, true);
})();
