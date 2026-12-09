/* Rainlight Garage: zoom-through intro, pond ripple hero (WebGL), service preview, road progress */
(() => {
  const root = document.documentElement;
  const RM = root.classList.contains('rm');
  const $ = (s, c = document) => c.querySelector(s);
  const $$ = (s, c = document) => Array.from(c.querySelectorAll(s));
  const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));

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

  /* ---------- services: preview (desktop) and accordion (phone) ---------- */
  const rows = $$('.svc__row'), pimg = $('.svc__pimg'), pcap = $('.svc__pcap');
  const wide = matchMedia('(min-width: 900px)');
  let curRow = rows[0];
  const showRow = row => {
    if (row === curRow) return;
    curRow.classList.remove('is-on'); row.classList.add('is-on'); curRow = row;
    pcap.textContent = row.querySelector('.svc__code').textContent + ' / ' + row.querySelector('.svc__name').textContent;
    if (window.gsap && !RM) {
      gsap.timeline()
        .to(pimg, { clipPath: 'inset(0 0 100% 0)', duration: 0.28, ease: 'power2.in' })
        .add(() => { pimg.src = row.dataset.img; })
        .fromTo(pimg, { clipPath: 'inset(100% 0 0 0)', scale: 1.12 }, { clipPath: 'inset(0% 0 0 0)', scale: 1, duration: 0.7, ease: 'expo.out' });
    } else pimg.src = row.dataset.img;
  };
  rows[0].classList.add('is-on');
  rows.forEach(row => {
    const btn = row.querySelector('.svc__btn');
    row.addEventListener('pointerenter', () => { if (wide.matches) showRow(row); });
    btn.addEventListener('focus', () => { if (wide.matches) showRow(row); });
    btn.addEventListener('click', () => {
      if (wide.matches) { showRow(row); return; }
      const open = !row.classList.contains('is-open');
      rows.forEach(r => { r.classList.remove('is-open'); r.querySelector('.svc__btn').setAttribute('aria-expanded', 'false'); });
      if (open) { row.classList.add('is-open'); btn.setAttribute('aria-expanded', 'true'); }
      if (window.ScrollTrigger) ScrollTrigger.refresh();
    });
  });

  /* ================= POND RIPPLE (WebGL) ================= */
  const media = $('.hero__media'), heroImg = $('.hero__img'), canvas = $('.hero__gl');
  const gl = canvas.getContext('webgl', { antialias: false, alpha: false, preserveDrawingBuffer: true });
  const N = 20;
  const VS = 'attribute vec2 a;varying vec2 vUv;void main(){vUv=a*.5+.5;gl_Position=vec4(a,0.,1.);}';
  const FS = `precision highp float;
uniform sampler2D uTex;uniform vec2 uRes;uniform float uImgAsp;uniform vec2 uFocus;uniform float uTime;uniform vec4 uDrops[${N}];uniform float uMin;
varying vec2 vUv;
vec2 cover(vec2 uv){float ca=uRes.x/uRes.y;vec2 s=ca>uImgAsp?vec2(1.,uImgAsp/ca):vec2(ca/uImgAsp,1.);
 vec2 o=(1.-s)*uFocus;return uv*s+o;}
void main(){
 vec2 px=vUv*uRes;vec2 disp=vec2(0.);float hs=0.;
 float spd=uMin*.42;float wl=uMin*.05;float k=6.2831/wl;
 for(int i=0;i<${N};i++){
  vec4 d=uDrops[i];float age=uTime-d.z;
  if(d.w<=0.||age<0.||age>4.5)continue;
  vec2 dv=px-d.xy;float r=length(dv)+.001;
  float x=r-age*spd;
  float env=exp(-x*x/(2.*wl*wl*1.3))*exp(-age*.9)*d.w*smoothstep(0.,.15,age);
  env*=1./(1.+r/(uMin*.6));
  disp+=dv/r*cos(x*k)*env;hs+=sin(x*k)*env;}
 float floorW=mix(.55,1.,smoothstep(.62,.32,vUv.y));
 disp*=floorW;hs*=floorW;
 vec2 off=disp*uMin*.018/uRes;
 vec2 uv=vec2(vUv.x,1.-vUv.y)+vec2(off.x,-off.y);
 vec3 col=texture2D(uTex,cover(uv)).rgb;
 float lit=dot(disp,normalize(vec2(-.55,.8)));
 col+=vec3(.62,.92,.9)*max(lit,0.)*.32;
 col*=1.-max(-lit,0.)*.22;
 col+=vec3(.75,.95,1.)*pow(max(lit,0.),3.)*.35;
 gl_FragColor=vec4(col,1.);}`;

  let U = {}, tex = null, glReady = false;
  const drops = new Float32Array(N * 4); let di = 0;
  let t0 = performance.now(), lastInput = -10, glOn = true;
  const now = () => (performance.now() - t0) / 1000;
  let CW = 1, CH = 1, scale = 1;

  /* compile off the main thread where the browser allows it (KHR_parallel_shader_compile);
     nothing touches the program until it reports done, so no frame blocks on the compile */
  let prog = null, glBad = false;
  const shaders = [], PCX = gl && gl.getExtension('KHR_parallel_shader_compile');
  function initGL() {
    if (!gl || !heroImg.naturalWidth) return false;
    const sh = (type, src) => { const s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s); shaders.push(s); return s; };
    prog = gl.createProgram();
    gl.attachShader(prog, sh(gl.VERTEX_SHADER, VS)); gl.attachShader(prog, sh(gl.FRAGMENT_SHADER, FS));
    gl.linkProgram(prog);
    return true;
  }
  function finishGL() {
    if (glReady || glBad || !prog) return glReady;
    if (PCX && !gl.getProgramParameter(prog, PCX.COMPLETION_STATUS_KHR)) return false;
    if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) { glBad = true; shaders.forEach(s => console.error(gl.getShaderInfoLog(s))); return false; }
    gl.useProgram(prog);
    const buf = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, buf);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    const loc = gl.getAttribLocation(prog, 'a'); gl.enableVertexAttribArray(loc); gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
    ['uTex', 'uRes', 'uImgAsp', 'uFocus', 'uTime', 'uDrops', 'uMin'].forEach(k => U[k] = gl.getUniformLocation(prog, k));
    tex = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, tex);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, heroImg);
    gl.uniform1i(U.uTex, 0);
    gl.uniform1f(U.uImgAsp, heroImg.naturalWidth / heroImg.naturalHeight);
    gl.uniform2f(U.uFocus, 0.5, 0.62);
    resizeGL();
    canvas.classList.add('is-on');
    glReady = true;
    return true;
  }
  function resizeGL() {
    if (!gl) return;
    const r = media.getBoundingClientRect();
    CW = r.width; CH = r.height;
    scale = Math.min(devicePixelRatio || 1, 1.5) * (innerWidth < 700 ? 0.9 : 1);
    canvas.width = Math.round(CW * scale); canvas.height = Math.round(CH * scale);
    gl.viewport(0, 0, canvas.width, canvas.height);
  }
  function addDrop(cx, cy, s = 1) {
    if (!glReady) return;
    const r = media.getBoundingClientRect();
    const x = (cx - r.left) * scale, y = (r.height - (cy - r.top)) * scale;
    drops.set([x, y, now(), s], di * 4); di = (di + 1) % N;
  }
  function drawGL() {
    if (!glOn || !finishGL()) return;
    const t = now();
    if (t - lastInput > 2.6) {
      lastInput = t - 0.6;
      const r = media.getBoundingClientRect();
      addDrop(r.left + r.width * (0.25 + Math.random() * 0.5), r.top + r.height * (0.6 + Math.random() * 0.3), 0.8);
    }
    gl.uniform2f(U.uRes, canvas.width, canvas.height);
    gl.uniform1f(U.uMin, Math.min(canvas.width, canvas.height));
    gl.uniform1f(U.uTime, t);
    gl.uniform4fv(U.uDrops, drops);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  }

  /* pointer: a drop every ~36px of travel, a big one on tap */
  let lx = -999, ly = -999;
  media.addEventListener('pointermove', e => {
    if (Math.hypot(e.clientX - lx, e.clientY - ly) < 36) return;
    lx = e.clientX; ly = e.clientY; lastInput = now();
    addDrop(e.clientX, e.clientY, e.pointerType === 'mouse' ? 0.45 : 0.6);
  });
  media.addEventListener('pointerdown', e => { lastInput = now(); addDrop(e.clientX, e.clientY, 1.5); });

  /* recorder hooks */
  window.__ripple = (x, y, s = 1.5) => { lastInput = now(); addDrop(x, y, s); };
  window.__rippleDrag = (pts, dur = 1.2) => {
    const o = { i: 0 }; let last = null;
    gsap.to(o, {
      i: pts.length - 1, duration: dur, ease: 'sine.inOut',
      onUpdate: () => {
        const k = Math.floor(o.i), f = o.i - k, A = pts[k], B = pts[Math.min(k + 1, pts.length - 1)];
        const x = A[0] + (B[0] - A[0]) * f, y = A[1] + (B[1] - A[1]) * f;
        if (!last || Math.hypot(x - last[0], y - last[1]) > 30) { last = [x, y]; lastInput = now(); addDrop(x, y, 0.65); }
      }
    });
  };

  const startGL = () => {
    if (initGL()) {
      addEventListener('resize', resizeGL);
      if (RM || !window.gsap) {
        const once = () => { if (!glBad && !finishGL()) return requestAnimationFrame(once); drawGL(); };
        once();
      } else gsap.ticker.add(drawGL);
    }
  };

  if (RM || !window.gsap) {
    if (heroImg.complete) startGL(); else heroImg.addEventListener('load', startGL, { once: true });
    window.__ready = Promise.resolve();
    return;
  }

  gsap.registerPlugin(ScrollTrigger);
  // one refresh, ours, once fonts and the hero image are in (skips the second full refresh on window load)
  ScrollTrigger.config({ autoRefreshEvents: 'visibilitychange,DOMContentLoaded,resize' });
  const lenis = new Lenis({ lerp: 0.1, smoothWheel: true });
  window.__lenis = lenis;
  lenis.on('scroll', ScrollTrigger.update);
  gsap.ticker.add(t => lenis.raf(t * 1000));
  gsap.ticker.lagSmoothing(0);
  lenis.stop();
  scrollTo(0, 0);

  $$('a[href^="#"]').forEach(a => a.addEventListener('click', e => {
    const id = a.getAttribute('href'); if (id.length < 2) return;
    const t = $(id); if (!t) return;
    e.preventDefault(); lenis.scrollTo(id === '#top' ? 0 : t, { duration: 1.5 });
  }));

  ScrollTrigger.create({ trigger: '.hero', start: 'top top', end: 'bottom top', onToggle: s => { glOn = s.isActive; } });

  /* ---------- nav and bar ---------- */
  const nav = $('.nav'), bar = $('.bar'), hero = $('.hero');
  let lastY = 0;
  lenis.on('scroll', ({ scroll }) => {
    const end = hero.offsetHeight - 60;
    nav.classList.toggle('is-solid', scroll > end);
    if (scroll > 80 && scroll > lastY + 2) nav.classList.add('is-hidden');
    if (scroll < lastY - 2) nav.classList.remove('is-hidden');
    const book = $('#book').getBoundingClientRect().top;
    bar.classList.toggle('is-on', scroll > hero.offsetHeight * 0.8 && book > innerHeight * 0.4);
    lastY = scroll;
  });

  /* ---------- reveals ---------- */
  gsap.from('.services__head > *', { y: 40, opacity: 0, stagger: 0.1, duration: 1.1, ease: 'expo.out', scrollTrigger: { trigger: '.services', start: 'top 75%' } });
  gsap.from('.svc__row', { y: 30, opacity: 0, stagger: 0.06, duration: 0.9, ease: 'expo.out', scrollTrigger: { trigger: '.svc', start: 'top 85%' } });
  gsap.fromTo('.band__img', { yPercent: -8 }, { yPercent: 8, ease: 'none', scrollTrigger: { trigger: '.band', start: 'top bottom', end: 'bottom top', scrub: true } });
  gsap.from('.band__big', { yPercent: 20, opacity: 0, duration: 1.2, ease: 'expo.out', scrollTrigger: { trigger: '.band', start: 'top 70%' } });
  gsap.from('.band__facts li', { y: 20, opacity: 0, stagger: 0.07, duration: 0.8, ease: 'expo.out', scrollTrigger: { trigger: '.band__facts', start: 'top 92%' } });
  gsap.from('.q', { y: 50, opacity: 0, stagger: 0.12, duration: 1, ease: 'expo.out', scrollTrigger: { trigger: '.words', start: 'top 75%' } });
  gsap.from('.book .h2', { yPercent: 30, opacity: 0, duration: 1.1, ease: 'expo.out', scrollTrigger: { trigger: '.book', start: 'top 75%' } });

  /* road: line fills and the dot travels with scroll */
  gsap.timeline({ scrollTrigger: { trigger: '.road', start: 'top 65%', end: 'bottom 65%', scrub: true } })
    .to('.road__fill', { scaleY: 1, ease: 'none', duration: 1 }, 0)
    .fromTo('.road__dot', { top: '0%' }, { top: '100%', ease: 'none', duration: 1 }, 0);
  $$('.road__list li').forEach(li => gsap.from(li, { x: 30, opacity: 0, duration: 0.9, ease: 'expo.out', scrollTrigger: { trigger: li, start: 'top 80%' } }));

  /* footer: the reflection moves like water */
  const turb = $('.wet__t');
  if (turb) {
    const o = { f: 0 };
    gsap.to(o, { f: 1, duration: 6, repeat: -1, ease: 'none', onUpdate: () => {
      const a = o.f * Math.PI * 2;
      turb.setAttribute('baseFrequency', `${(0.012 + Math.sin(a) * 0.003).toFixed(4)} ${(0.09 + Math.cos(a) * 0.02).toFixed(4)}`);
    } });
  }

  /* ---------- zoom-through intro ---------- */
  const door = $('.door'), doorImg = $('.door__img');
  const fontsReady = Promise.race([
    Promise.all([document.fonts.load('800 100px Bricolage'), document.fonts.load('500 12px JBMono')]),
    new Promise(r => setTimeout(r, 2500))
  ]);
  const dec = im => im.decode ? im.decode().catch(() => {}) : Promise.resolve();
  window.__ready = new Promise(resolve => {
    Promise.all([fontsReady, dec(heroImg), dec(doorImg)]).then(() => {
      startGL();
      ScrollTrigger.refresh();
      gsap.timeline({ onComplete: () => { door.remove(); lenis.start(); resolve(); } })
        .fromTo(doorImg, { scale: 1.06 }, { scale: 1.0, duration: 0.5, ease: 'power1.out' })
        .to('.door__cap', { opacity: 0, duration: 0.3 }, 0.35)
        .to(doorImg, { scale: 9, duration: 1.35, ease: 'expo.in' }, 0.45)
        .to(door, { opacity: 0, duration: 0.35, ease: 'power1.in' }, 1.5)
        .fromTo('.hero__media', { scale: 1.25 }, { scale: 1, duration: 1.6, ease: 'expo.out' }, 1.45)
        .from('.hero__line', { yPercent: 110, opacity: 0, stagger: 0.1, duration: 1.2, ease: 'expo.out' }, 1.55)
        .from('.hero__copy .eyebrow, .hero__text, .hero__cta, .nav, .hero__hint', { y: 16, opacity: 0, stagger: 0.06, duration: 0.9, ease: 'expo.out' }, 1.75)
        .add(() => { const r = media.getBoundingClientRect(); addDrop(r.left + r.width * 0.5, r.top + r.height * 0.78, 1.6); lastInput = now(); }, 1.6);
    });
  });
})();
