/* =========================================================
   GR CCTV · «Ojo de Luna» — comportamiento
   Sin librerías: JS nativo + canvas 2D. Si algo falla, el HTML/CSS se ve completo.
   ========================================================= */
window.__grOk = true;

/* ► Número de WhatsApp (único lugar donde vive). Formato: 52 + 10 dígitos. */
const WHATSAPP_NUMBER = '526145472495';

(() => {
  'use strict';

  const root = document.documentElement;
  const $ = (s, c = document) => c.querySelector(s);
  const $$ = (s, c = document) => Array.from(c.querySelectorAll(s));
  const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
  const smooth = (t) => t * t * (3 - 2 * t);
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const finePointer = window.matchMedia('(pointer: fine)').matches;
  const pinned = !reduced && 'IntersectionObserver' in window;
  if (pinned) root.classList.add('pinned');

  /* ---------- WhatsApp ---------- */
  if (!WHATSAPP_NUMBER) {
    root.classList.add('no-wa');
  } else {
    $$('[data-wa]').forEach((a) => {
      a.href = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(a.dataset.wa)}`;
      a.target = '_blank';
      a.rel = 'noopener';
    });
  }

  /* ---------- Cargador «Calibrando lente» ---------- */
  const loader = $('#loader');
  const pctEl = $('[data-loader-pct]');
  const msgEl = $('[data-loader-msg]');
  const LOAD_MS = 1700;
  let loaderDone = false;
  const t0 = performance.now();
  const msgs = [[0, 'Calibrando lente…'], [0.4, 'Enlazando señal 4G…'], [0.8, 'Visión nocturna lista']];
  function loaderStep(now) {
    if (loaderDone) return;
    const t = clamp((now - t0) / LOAD_MS);
    const e = 1 - Math.pow(1 - t, 2);
    if (pctEl) pctEl.textContent = String(Math.round(e * 100)).padStart(3, '0');
    if (msgEl) { for (const [at, txt] of msgs) if (t >= at) msgEl.textContent = txt; }
    if (t < 1) requestAnimationFrame(loaderStep);
  }
  requestAnimationFrame(loaderStep);
  function finishLoader() {
    if (loaderDone) return;
    loaderDone = true;
    if (pctEl) pctEl.textContent = '100';
    root.classList.add('ready');
    if (loader) {
      loader.classList.add('is-done');
      setTimeout(() => { loader.style.display = 'none'; }, 700);
    }
  }
  setTimeout(finishLoader, 1900);
  setTimeout(() => root.classList.add('ready'), 2400);

  /* ---------- Lente: se reutiliza el SVG del hero ---------- */
  const heroLens = $('[data-lens-src]');
  if (heroLens) $$('[data-lens]').forEach((el) => { el.innerHTML = heroLens.innerHTML; });

  /* ---------- Contadores ---------- */
  function countUp(el) {
    if (el._counted) return;
    el._counted = true;
    const target = parseFloat(el.dataset.count);
    if (reduced || isNaN(target)) return;
    const dur = 1400;
    const s = performance.now();
    (function tick(now) {
      const t = clamp((now - s) / dur);
      const e = 1 - Math.pow(1 - t, 3);
      el.textContent = Math.round(target * e).toLocaleString('es-MX');
      if (t < 1) requestAnimationFrame(tick);
      else el.textContent = target.toLocaleString('es-MX');
    })(s);
  }

  /* ---------- Revelados (IntersectionObserver + respaldo por geometría) ---------- */
  const pending = new Set($$('[data-reveal]'));
  function reveal(el) {
    if (!pending.has(el)) return;
    pending.delete(el);
    el.classList.add('is-in');
    if (el.matches('[data-count]')) countUp(el);
    $$('[data-count]', el).forEach(countUp);
  }
  if ('IntersectionObserver' in window) {
    const io = new IntersectionObserver((entries) => {
      entries.forEach((en) => { if (en.isIntersecting) { reveal(en.target); io.unobserve(en.target); } });
    }, { threshold: 0.12, rootMargin: '0px 0px -8% 0px' });
    pending.forEach((el) => io.observe(el));
  }
  function revealInView() {
    if (!pending.size) return;
    const h = window.innerHeight;
    pending.forEach((el) => {
      const r = el.getBoundingClientRect();
      if (r.top < h * 0.96 && r.bottom > 0) reveal(el);
    });
  }
  if (reduced) pending.forEach(reveal);
  setTimeout(revealInView, 2000);
  setTimeout(revealInView, 3500);
  window.addEventListener('load', revealInView);

  /* ---------- Reloj REC del hero y timecodes ---------- */
  const clockEl = $('[data-clock]');
  function tickClock() {
    if (clockEl) clockEl.textContent = new Date().toLocaleTimeString('es-MX', { hour12: false });
  }
  tickClock();
  setInterval(tickClock, 1000);
  const pad = (n) => String(n).padStart(2, '0');
  const fmtTc = (s) => `${pad(Math.floor(s / 3600) % 100)}:${pad(Math.floor(s / 60) % 60)}:${pad(s % 60)}`;
  const tcEls = $$('[data-tc]');
  const cellTc = $$('[data-cell-tc]');
  let sec = 0;
  function tickTc() {
    sec++;
    tcEls.forEach((e) => { e.textContent = fmtTc(sec); });
    cellTc.forEach((e, i) => { e.textContent = fmtTc(sec + i * 137 + 3600 * (i + 1)); });
  }
  tickTc();
  if (!reduced) setInterval(tickTc, 1000);

  /* ---------- Elementos de las secciones pineadas ---------- */
  const hero = $('#hero');
  const nav = $('#nav');
  const ticker = $('.ticker');
  const story = $('#dia');
  const storyStage = $('.story__stage');
  const beats = $$('.beat');
  const dots = $$('.dots li');
  const hourHand = $('.clock__hour');
  const minHand = $('.clock__min');
  const timeEl = $('[data-time]');
  const anat = $('#anatomia');
  const anatScene = $('.anat__scene');
  const anatZoom = $('.anat__zoom');
  const hotspots = $$('.pin');
  const acards = $$('.acard');
  const linkPath = $('.anat__links path');
  const kit = $('#kit');
  const kitTrack = $('.kit__track');
  const phoneSec = $('#celular');
  const how = $('#como-funciona');
  const plan = $('.plan');
  const steps = $$('.step');
  const pinEls = $$('[data-pin]');

  const hot = [[29, 35], [91, 5], [27, 82], [50, 55]];
  let storyBeat = -1, anatIdx = -1, howStep = -1;

  function setStory(p) {
    const b = Math.min(3, Math.floor(p * 4));
    const t = 1 + p * 21.5;
    const h = Math.floor(t);
    const m = Math.floor((t - h) * 60);
    if (timeEl) timeEl.textContent = `${pad(h)}:${pad(m)}`;
    if (hourHand) hourHand.setAttribute('transform', `rotate(${(t % 12) * 30} 150 150)`);
    if (minHand) minHand.setAttribute('transform', `rotate(${(t % 1) * 360} 150 150)`);
    if (b !== storyBeat) {
      storyBeat = b;
      storyStage.dataset.beat = b;
      beats.forEach((el, i) => el.classList.toggle('is-active', i === b));
      dots.forEach((el, i) => el.classList.toggle('on', i === b));
    }
  }

  function drawLink(i) {
    if (!linkPath || window.innerWidth < 1024) return;
    const sr = anatScene.getBoundingClientRect();
    const pr = hotspots[i].getBoundingClientRect();
    const cr = acards[i].getBoundingClientRect();
    const left = acards[i].classList.contains('acard--l');
    const px = pr.left + pr.width / 2 - sr.left;
    const py = pr.top + pr.height / 2 - sr.top;
    const cx = (left ? cr.right : cr.left) - sr.left;
    const cy = cr.top + cr.height / 2 - sr.top;
    const mx = (px + cx) / 2;
    linkPath.setAttribute('d', `M${px} ${py} C${mx} ${py}, ${mx} ${cy}, ${cx} ${cy}`);
    linkPath.style.transition = 'none';
    linkPath.style.strokeDashoffset = '1';
    linkPath.getBoundingClientRect();
    linkPath.style.transition = '';
    linkPath.style.strokeDashoffset = '0';
  }
  let linkTimer = 0;
  function setAnat(i) {
    if (i === anatIdx) return;
    anatIdx = i;
    hotspots.forEach((el, k) => el.classList.toggle('is-active', k === i));
    acards.forEach((el, k) => el.classList.toggle('is-active', k === i));
    anatZoom.style.setProperty('--ox', hot[i][0] + '%');
    anatZoom.style.setProperty('--oy', hot[i][1] + '%');
    anatZoom.style.setProperty('--z', window.innerWidth < 1024 ? '1.35' : '1.45');
    clearTimeout(linkTimer);
    linkTimer = setTimeout(() => drawLink(i), 900);
  }

  function setHow(p) {
    const s = Math.min(3, Math.floor(p * 4));
    if (s === howStep) return;
    howStep = s;
    steps.forEach((el, i) => el.classList.toggle('is-active', i === s));
    for (let n = 1; n <= 4; n++) plan.classList.toggle('has-' + n, s >= n - 1);
    how.classList.toggle('is-done', s === 3);
  }

  /* ---------- Bucle único de scroll ---------- */
  let lastY = -1, skew = 0, navY = 0, heroSettled = false, lastP = '';
  const docEl = document.documentElement;
  let ticking = true;

  function frame() {
    const y = window.scrollY || window.pageYOffset;
    const dy = lastY < 0 ? 0 : y - lastY;
    const moved = y !== lastY;
    lastY = y;
    const vh = window.innerHeight;

    if (moved) {
      const max = docEl.scrollHeight - vh;
      root.style.setProperty('--sp', max > 0 ? (y / max).toFixed(4) : 0);

      // navegación: se oculta al bajar, reaparece al subir
      if (nav && !root.classList.contains('menu-open')) {
        if (y > 200 && y > navY + 4) nav.classList.add('is-hidden');
        else if (y < navY - 4 || y < 120) nav.classList.remove('is-hidden');
      }
      navY = y;

      // hero
      if (hero && !reduced) {
        const hh = hero.offsetHeight;
        if (y < hh * 1.2) {
          heroSettled = false;
          root.style.setProperty('--hp', clamp(y / (hh * 0.8)).toFixed(3));
          root.style.setProperty('--hy', Math.round(y));
        } else if (!heroSettled) {
          heroSettled = true;
          root.style.setProperty('--hp', 1);
          root.style.setProperty('--hy', Math.round(hh));
        }
      }

      // secciones pineadas
      if (pinned) {
        pinEls.forEach((el) => {
          const r = el.getBoundingClientRect();
          if (r.bottom < -vh || r.top > vh * 2) return;
          const span = r.height - vh;
          const p = span > 0 ? clamp(-r.top / span) : 0;
          el.style.setProperty('--p', p.toFixed(4));
          if (el === story) setStory(p);
          else if (el === anat) setAnat(Math.min(3, Math.floor(p * 4)));
          else if (el === kitTrack) {
            const e = smooth(clamp(p / 0.8));
            el.style.setProperty('--e', e.toFixed(4));
            kit.classList.toggle('tags-on', p > 0.7);
          } else if (el === phoneSec) {
            el.style.setProperty('--e', smooth(clamp(p / 0.7)).toFixed(4));
            phoneSec.classList.toggle('on', p > 0.3);
          } else if (el === how) setHow(p);
        });
      }
      revealInView();
    }

    // sesgo del ticker según la velocidad de scroll
    if (ticker) {
      const target = clamp(dy * 0.2, -6, 6);
      skew += (target - skew) * 0.12;
      if (Math.abs(skew) < 0.01) skew = 0;
      const s = skew.toFixed(2);
      if (s !== lastP) { ticker.style.setProperty('--vel', s); lastP = s; }
    }
    if (ticking) requestAnimationFrame(frame);
  }
  if (pinned) {
    setStory(0); setAnat(0);
    if (plan) { howStep = -1; setHow(0); }
  }
  requestAnimationFrame(frame);
  window.addEventListener('resize', () => { lastY = -1; if (anatIdx >= 0) drawLink(anatIdx); }, { passive: true });
  setTimeout(() => { if (pinned && anatIdx >= 0) drawLink(anatIdx); }, 2600);

  /* ---------- Menú móvil ---------- */
  const burger = $('.nav__burger');
  const menu = $('#menu');
  function setMenu(open) {
    root.classList.toggle('menu-open', open);
    if (burger) { burger.setAttribute('aria-expanded', open); burger.setAttribute('aria-label', open ? 'Cerrar menú' : 'Abrir menú'); }
    if (menu) menu.setAttribute('aria-hidden', !open);
    if (open && nav) nav.classList.remove('is-hidden');
  }
  if (burger) burger.addEventListener('click', () => setMenu(!root.classList.contains('menu-open')));
  $$('#menu a').forEach((a) => a.addEventListener('click', () => setMenu(false)));
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape') setMenu(false); });
  window.addEventListener('resize', () => { if (window.innerWidth >= 1024) setMenu(false); }, { passive: true });

  /* ---------- Enlace activo del menú ---------- */
  if ('IntersectionObserver' in window) {
    const links = $$('.nav__links a');
    const map = new Map(links.map((a) => [a.getAttribute('href').slice(1), a]));
    const nio = new IntersectionObserver((entries) => {
      entries.forEach((en) => {
        if (en.isIntersecting) {
          links.forEach((l) => l.classList.remove('is-active'));
          const l = map.get(en.target.id);
          if (l) l.classList.add('is-active');
        }
      });
    }, { rootMargin: '-45% 0px -50% 0px' });
    map.forEach((_, id) => { const s = document.getElementById(id); if (s) nio.observe(s); });
  }

  /* ---------- Hogar vs Negocio ---------- */
  const panels = $$('.panel');
  let panelInteracted = false, panelIdx = 0, panelVisible = false;
  function setPanel(i) {
    panelIdx = i;
    panels.forEach((p, k) => {
      p.classList.toggle('is-active', k === i);
      const t = $('.panel__tab', p);
      if (t) t.setAttribute('aria-expanded', k === i);
    });
  }
  panels.forEach((p, k) => {
    const tab = $('.panel__tab', p);
    tab.addEventListener('click', () => { panelInteracted = true; setPanel(k); });
    if (finePointer) p.addEventListener('mouseenter', () => { if (window.innerWidth >= 900) { panelInteracted = true; setPanel(k); } });
  });
  if (panels.length && !reduced) {
    if ('IntersectionObserver' in window) {
      new IntersectionObserver((en) => { panelVisible = en[0].isIntersecting; }).observe($('.panels'));
    } else panelVisible = true;
    setInterval(() => { if (!panelInteracted && panelVisible && !document.hidden) setPanel((panelIdx + 1) % panels.length); }, 6000);
  }

  /* ---------- Spotlight, tilt 3D y botón magnético ---------- */
  document.addEventListener('pointermove', (e) => {
    const s = e.target.closest && e.target.closest('.spot');
    if (s) {
      const r = s.getBoundingClientRect();
      const x = e.clientX - r.left, y = e.clientY - r.top;
      s.style.setProperty('--mx', x + 'px');
      s.style.setProperty('--my', y + 'px');
      if (finePointer && s.classList.contains('tilt')) {
        s.style.setProperty('--ry', ((x / r.width - 0.5) * 12).toFixed(2) + 'deg');
        s.style.setProperty('--rx', (-(y / r.height - 0.5) * 12).toFixed(2) + 'deg');
      }
    }
  }, { passive: true });
  $$('.tilt').forEach((t) => t.addEventListener('pointerleave', () => { t.style.setProperty('--rx', '0deg'); t.style.setProperty('--ry', '0deg'); }));
  if (finePointer && !reduced) {
    let mag = null;
    document.addEventListener('pointermove', (e) => {
      const b = e.target.closest && e.target.closest('.btn--mag');
      if (mag && mag !== b) { mag.style.transform = ''; mag = null; }
      if (b) {
        mag = b;
        const r = b.getBoundingClientRect();
        const dx = clamp((e.clientX - (r.left + r.width / 2)) * 0.2, -8, 8);
        const dy = clamp((e.clientY - (r.top + r.height / 2)) * 0.3, -8, 8);
        b.style.transform = `translate(${dx}px, ${dy}px)`;
      }
    }, { passive: true });
  }

  /* ---------- Partículas del hero (canvas) ---------- */
  (function particles() {
    const cv = $('.hero__canvas');
    if (!cv || reduced || !cv.getContext) return;
    const ctx = cv.getContext('2d');
    let w = 0, h = 0, dpr = 1, vis = true, running = false;
    const pts = [];
    const mouse = { x: -999, y: -999 };
    function size() {
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      w = cv.clientWidth; h = cv.clientHeight;
      cv.width = Math.round(w * dpr); cv.height = Math.round(h * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }
    function seed() {
      pts.length = 0;
      const n = window.innerWidth < 720 ? 36 : 80;
      for (let i = 0; i < n; i++) {
        pts.push({ x: Math.random() * w, y: Math.random() * h, vx: (Math.random() - 0.5) * 0.35, vy: (Math.random() - 0.5) * 0.35, c: Math.random() < 0.6 ? '233,185,73' : '61,224,255', r: Math.random() * 1.4 + 0.6 });
      }
    }
    function draw() {
      ctx.clearRect(0, 0, w, h);
      for (let i = 0; i < pts.length; i++) {
        const p = pts[i];
        const mdx = mouse.x - p.x, mdy = mouse.y - p.y, md = Math.hypot(mdx, mdy);
        if (md < 180) { p.vx += (mdx / md) * 0.004; p.vy += (mdy / md) * 0.004; }
        p.vx = clamp(p.vx, -0.5, 0.5); p.vy = clamp(p.vy, -0.5, 0.5);
        p.x += p.vx; p.y += p.vy;
        if (p.x < -10) p.x = w + 10; else if (p.x > w + 10) p.x = -10;
        if (p.y < -10) p.y = h + 10; else if (p.y > h + 10) p.y = -10;
        ctx.fillStyle = `rgba(${p.c},.85)`;
        ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, 6.2832); ctx.fill();
        for (let j = i + 1; j < pts.length; j++) {
          const q = pts[j];
          const d = Math.hypot(p.x - q.x, p.y - q.y);
          if (d < 120) {
            ctx.strokeStyle = `rgba(${p.c},${((1 - d / 120) * 0.32).toFixed(3)})`;
            ctx.lineWidth = 1;
            ctx.beginPath(); ctx.moveTo(p.x, p.y); ctx.lineTo(q.x, q.y); ctx.stroke();
          }
        }
      }
    }
    function loop() {
      if (!vis || document.hidden) { running = false; return; }
      draw();
      requestAnimationFrame(loop);
    }
    function start() { if (!running && vis && !document.hidden) { running = true; requestAnimationFrame(loop); } }
    size(); seed(); start();
    window.addEventListener('resize', () => { size(); seed(); }, { passive: true });
    document.addEventListener('visibilitychange', start);
    if ('IntersectionObserver' in window) {
      new IntersectionObserver((en) => { vis = en[0].isIntersecting; if (vis) start(); }).observe(hero);
    }
    hero.addEventListener('pointermove', (e) => {
      const r = cv.getBoundingClientRect();
      mouse.x = e.clientX - r.left; mouse.y = e.clientY - r.top;
    }, { passive: true });
    hero.addEventListener('pointerleave', () => { mouse.x = mouse.y = -999; });
  })();

  /* ---------- Botón flotante: burbuja ---------- */
  const waFloat = $('.wa-float');
  if (waFloat && WHATSAPP_NUMBER) {
    setTimeout(() => {
      waFloat.classList.add('show-bubble');
      setTimeout(() => waFloat.classList.remove('show-bubble'), 6000);
    }, 4000);
  }

  /* ---------- Formulario → WhatsApp ---------- */
  const form = $('#form');
  if (form) {
    const nameInput = $('#f-nombre');
    const err = $('#f-err');
    const espMap = { 'Mi casa': 'mi casa', 'Mi negocio': 'mi negocio', 'Una bodega': 'una bodega', 'Otro': 'otro espacio' };
    nameInput.addEventListener('input', () => { err.hidden = true; nameInput.removeAttribute('aria-invalid'); });
    form.addEventListener('submit', (e) => {
      e.preventDefault();
      const nombre = nameInput.value.trim();
      if (!nombre) {
        err.hidden = false;
        nameInput.setAttribute('aria-invalid', 'true');
        nameInput.focus();
        return;
      }
      if (!WHATSAPP_NUMBER) return;
      const esp = espMap[$('#f-esp').value] || $('#f-esp').value.toLowerCase();
      const sis = $('#f-sis').value;
      const extra = $('#f-msg').value.trim();
      const text = `Hola, soy ${nombre}. Quiero cuidar ${esp}. Me interesa: ${sis}. ${extra ? extra + ' ' : ''}Vi su página y quiero mi cotización.`;
      const url = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(text)}`;
      const w = window.open(url, '_blank', 'noopener');
      if (!w) window.location.href = url;
    });
  }
})();
