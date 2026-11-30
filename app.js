/* =========================================================
   JUGNU SALON KOHAT — interactions
   ========================================================= */
(function () {
  'use strict';

  const $ = (s, c) => (c || document).querySelector(s);
  const $$ = (s, c) => Array.from((c || document).querySelectorAll(s));
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const finePointer = window.matchMedia('(pointer: fine)').matches;
  const gsap = window.gsap || null;
  const ScrollTrigger = window.ScrollTrigger || null;
  const motion = !!(gsap && !reduce);

  if (gsap && ScrollTrigger) gsap.registerPlugin(ScrollTrigger);
  if (motion) document.documentElement.classList.add('motion-on');

  const WA = 'https://wa.me/' + (window.__JUGNU_WA || '923331902062');

  /* ---------------------------------------------------------
     SMOOTH SCROLL
  --------------------------------------------------------- */
  let lenis = null;
  if (!reduce && window.Lenis) {
    lenis = new Lenis({ lerp: 0.09, wheelMultiplier: 1, smoothWheel: true });
    if (motion) {
      lenis.on('scroll', ScrollTrigger.update);
      gsap.ticker.add(t => lenis.raf(t * 1000));
      gsap.ticker.lagSmoothing(0);
    } else {
      const raf = t => { lenis.raf(t); requestAnimationFrame(raf); };
      requestAnimationFrame(raf);
    }
  }

  /* ---------------------------------------------------------
     PRELOADER + CINEMATIC HERO
  --------------------------------------------------------- */
  const loadEl = $('#load');

  function setLoadProgress(p) {
    if (loadEl) loadEl.style.setProperty('--p', String(Math.min(1, Math.max(0, p))));
  }
  let loaderDone = false;
  function hideLoader(delay) {
    if (loaderDone) return;
    loaderDone = true;
    setLoadProgress(1);
    setTimeout(() => loadEl && loadEl.classList.add('done'), delay || 0);
  }
  setTimeout(() => hideLoader(0), 5500);

  const SEQ_N = 123;
  const SEQ_SRC = i => 'assets/img/hero-seq/f' + String(i + 1).padStart(3, '0') + '.webp';

  const fg = $('#fg');
  const bgc = $('#bg');
  let W = 0, H = 0;
  const heroState = { f: 0 };
  const seq = [];
  let seqLoaded = 0;

  function cover(ctx, img, w, h, a) {
    if (!img || !img.naturalWidth) return;
    const s = Math.max(w / img.naturalWidth, h / img.naturalHeight);
    const dw = img.naturalWidth * s, dh = img.naturalHeight * s;
    ctx.globalAlpha = a;
    ctx.drawImage(img, (w - dw) / 2, (h - dh) / 2, dw, dh);
    ctx.globalAlpha = 1;
  }

  function nearestFrame(i) {
    for (let k = i; k >= 0; k--) {
      const im = seq[k];
      if (im && im.complete && im.naturalWidth) return im;
    }
    return null;
  }

  // Cross-blend neighbouring frames so the scrubbed sequence reads as fluid motion.
  function draw() {
    if (!W || !fg) return;
    const fx = fg.getContext('2d');
    const bx = bgc ? bgc.getContext('2d') : null;
    const f = Math.max(0, Math.min(SEQ_N - 1, heroState.f));
    const i = Math.floor(f), t = f - i;
    const a = nearestFrame(i);
    if (!a) return;
    const b = seq[Math.min(i + 1, SEQ_N - 1)];
    fx.clearRect(0, 0, W, H);
    cover(fx, a, W, H, 1);
    if (b && b !== a && b.complete && b.naturalWidth && t > 0.001) cover(fx, b, W, H, t);
    if (bx) {
      bx.clearRect(0, 0, 96, 170);
      cover(bx, a, 96, 170, 1);
      if (b && b !== a && b.complete && b.naturalWidth && t > 0.001) cover(bx, b, 96, 170, t);
    }
  }

  function sizeHero() {
    if (!fg) return;
    const r = fg.getBoundingClientRect();
    const dpr = Math.min(window.devicePixelRatio || 1, window.innerWidth <= 860 ? 1.5 : 2);
    W = fg.width = Math.max(1, Math.round(r.width * dpr));
    H = fg.height = Math.max(1, Math.round(r.height * dpr));
    if (bgc) { bgc.width = 96; bgc.height = 170; }
    draw();
  }

  for (let i = 0; i < SEQ_N; i++) {
    const im = new Image();
    im.onload = im.onerror = () => {
      seqLoaded++;
      setLoadProgress(seqLoaded / SEQ_N);
      if (seqLoaded >= SEQ_N) hideLoader(220);
      if (Math.abs(i - heroState.f) < 2.5) draw();
    };
    im.src = SEQ_SRC(i);
    seq.push(im);
  }

  if (fg) {
    sizeHero();
    window.addEventListener('resize', sizeHero, { passive: true });
    window.addEventListener('load', sizeHero);
  }

  if (!motion) {
    heroState.f = SEQ_N - 1;
    draw();
    if (gsap) {
      gsap.set(['#b1', '#b2', '#b3', '#cue'], { opacity: 0 });
      gsap.set('#b4', { opacity: 1, y: 0 });
      gsap.set('#glow', { opacity: 0.15 });
    } else {
      ['b1', 'b2', 'b3', 'cue'].forEach(id => {
        const el = document.getElementById(id);
        if (el) el.style.opacity = '0';
      });
      const b4 = document.getElementById('b4');
      if (b4) b4.style.opacity = '1';
      hideLoader(0);
    }
  } else {
    const tl = gsap.timeline({
      scrollTrigger: {
        trigger: '#hero',
        start: 'top top',
        end: 'bottom bottom',
        scrub: 1.2
      }
    });
    const D = 10.27;
    tl.to(heroState, { f: SEQ_N - 1, duration: D, ease: 'power1.inOut', onUpdate: draw }, 0)
      .fromTo('#fg', { scale: 1 }, { scale: 1.07, duration: D + 1.2, ease: 'none' }, 0)
      .to('#cue', { opacity: 0, duration: 0.5 }, 0.3)
      .to('#b1', { opacity: 0, y: -40, duration: 1.1 }, 1.5)
      .fromTo('#b2', { opacity: 0, y: 40 }, { opacity: 1, y: 0, duration: 0.9, ease: 'power2.out' }, 2.4)
      .to('#b2', { opacity: 0, y: -40, duration: 0.9 }, 4.3)
      .fromTo('#b3', { opacity: 0, y: 40 }, { opacity: 1, y: 0, duration: 0.9, ease: 'power2.out' }, 5.4)
      .to('#b3', { opacity: 0, y: -40, duration: 0.8 }, 7.2)
      .fromTo('#glow', { opacity: 0 }, { opacity: 0.55, duration: 2.2, ease: 'sine.inOut' }, 6.6)
      .fromTo('#b4', { opacity: 0, y: 50 }, { opacity: 1, y: 0, duration: 1.1, ease: 'power2.out' }, 8.7)
      .to({}, { duration: 0.01 }, D + 1.2);
  }

  /* ---------------------------------------------------------
     NAVIGATION
  --------------------------------------------------------- */
  const nav = $('#nav');
  const mb = $('#mb');
  const mbar = $('#mbar');

  function setMenu(open) {
    if (!nav) return;
    nav.classList.toggle('open', open);
    if (mb) {
      mb.setAttribute('aria-expanded', open ? 'true' : 'false');
      mb.textContent = open ? 'Close' : 'Menu';
    }
    if (lenis) open ? lenis.stop() : lenis.start();
  }
  function closeMenu() {
    if (!nav || !nav.classList.contains('open')) return;
    setMenu(false);
  }

  if (mb) {
    mb.addEventListener('click', () => setMenu(!nav.classList.contains('open')));
    window.addEventListener('keydown', e => {
      if (e.key === 'Escape' && nav.classList.contains('open')) closeMenu();
    });
  }

  window.addEventListener('scroll', () => {
    const y = window.scrollY;
    if (nav) nav.classList.toggle('solid', y > 40);
    if (mbar) mbar.classList.toggle('show', y > window.innerHeight * 0.6);
  }, { passive: true });

  /* anchors */
  $$('a[href^="#"]').forEach(a => {
    a.addEventListener('click', e => {
      const href = a.getAttribute('href');
      if (!href || href === '#') return;
      const el = document.querySelector(href);
      if (!el) return;
      e.preventDefault();
      closeMenu();
      if (lenis) lenis.start();
      const y = el.getBoundingClientRect().top + window.scrollY - 72;
      if (lenis && !reduce) lenis.scrollTo(y);
      else window.scrollTo({ top: y, behavior: reduce ? 'auto' : 'smooth' });
      history.replaceState(null, '', href);
    });
  });

  /* active nav link */
  const navIds = ['story', 'services', 'bridal', 'gallery', 'reviews', 'contact'];
  const linkFor = id => $(`.nav ul a[href="#${id}"]`);
  if ('IntersectionObserver' in window) {
    const io = new IntersectionObserver(entries => {
      entries.forEach(en => {
        const link = linkFor(en.target.id);
        if (!link) return;
        if (en.isIntersecting) {
          $$('.nav ul a').forEach(a => a.removeAttribute('aria-current'));
          link.setAttribute('aria-current', 'true');
        }
      });
    }, { rootMargin: '-45% 0px -50% 0px', threshold: 0 });
    navIds.forEach(id => {
      const el = document.getElementById(id);
      if (el) io.observe(el);
    });
  }

  /* ---------------------------------------------------------
     SECTION REVEALS / SPLIT HEADINGS / PARALLAX / COUNTERS
  --------------------------------------------------------- */
  if (motion) {
    $$('.rv').forEach(el => {
      gsap.fromTo(el,
        { clipPath: 'inset(0 0 100% 0)', y: 44 },
        {
          clipPath: 'inset(0 0 -20% 0)', y: 0, duration: 1.15, ease: 'power3.out',
          clearProps: 'clipPath,transform',
          scrollTrigger: { trigger: el, start: 'top 92%', once: true }
        });
    });

    const splitInners = [];
    $$('[data-split]').forEach(el => {
      const nodes = Array.from(el.childNodes);
      el.textContent = '';
      nodes.forEach(node => {
        if (node.nodeType === 3) {
          node.textContent.split(/(\s+)/).forEach(part => {
            if (!part) return;
            if (/^\s+$/.test(part)) { el.appendChild(document.createTextNode(part)); return; }
            const w = document.createElement('span'); w.className = 'w';
            const i = document.createElement('span'); i.className = 'wi'; i.textContent = part;
            w.appendChild(i); el.appendChild(w); splitInners.push(i);
          });
        } else {
          const w = document.createElement('span'); w.className = 'w';
          const i = document.createElement('span'); i.className = 'wi';
          i.appendChild(node);
          w.appendChild(i); el.appendChild(w); splitInners.push(i);
        }
      });
    });
    if (splitInners.length) {
      gsap.set(splitInners, { yPercent: 112 });
      $$('[data-split]').forEach(el => {
        const inners = $$('.wi', el);
        gsap.to(inners, {
          yPercent: 0, duration: 1.05, ease: 'power3.out', stagger: 0.045,
          scrollTrigger: { trigger: el, start: 'top 88%', once: true }
        });
      });
    }

    $$('.px').forEach(el => {
      gsap.fromTo(el, { yPercent: -6 }, {
        yPercent: 6, ease: 'none',
        scrollTrigger: { trigger: el.parentElement, scrub: true }
      });
    });

    $$('.num').forEach(el => {
      const end = parseInt(el.dataset.count, 10) || 0;
      const start = end > 1000 ? end - 30 : 0;
      const o = { v: start };
      gsap.to(o, {
        v: end, duration: 1.6, ease: 'power2.out',
        onUpdate: () => { el.textContent = String(Math.round(o.v)); },
        scrollTrigger: { trigger: el, start: 'top 90%', once: true }
      });
    });
  }

  /* ---------------------------------------------------------
     BRIDAL VIDEO — plays only while on screen
  --------------------------------------------------------- */
  const bridalVideo = $('.bridal-video');
  if (bridalVideo && !reduce) {
    const vio = new IntersectionObserver(entries => {
      entries.forEach(e => {
        if (e.isIntersecting) bridalVideo.play().catch(() => {});
        else bridalVideo.pause();
      });
    }, { threshold: 0.3 });
    vio.observe(bridalVideo);
  }

  /* ---------------------------------------------------------
     BEFORE / AFTER SLIDER
  --------------------------------------------------------- */
  const ba = $('#ba');
  if (ba) {
    let dragging = false;
    let sweep = null;
    const clamp = v => Math.max(2, Math.min(98, v));
    const setP = v => { ba.style.setProperty('--p', clamp(v) + '%'); };
    const fromEvent = e => {
      const r = ba.getBoundingClientRect();
      setP(((e.clientX - r.left) / r.width) * 100);
    };
    ba.addEventListener('pointerdown', e => {
      dragging = true;
      if (sweep) { sweep.kill(); sweep = null; }
      ba.setPointerCapture && ba.setPointerCapture(e.pointerId);
      fromEvent(e);
    });
    ba.addEventListener('pointermove', e => { if (dragging) fromEvent(e); });
    ba.addEventListener('pointerup', () => { dragging = false; });
    ba.addEventListener('pointercancel', () => { dragging = false; });

    if (motion) {
      ScrollTrigger.create({
        trigger: ba, start: 'top 78%', once: true,
        onEnter: () => {
          const o = { v: 50 };
          sweep = gsap.timeline()
            .to(o, { v: 18, duration: 0.9, ease: 'power2.inOut', onUpdate: () => setP(o.v) })
            .to(o, { v: 82, duration: 1.2, ease: 'power2.inOut', onUpdate: () => setP(o.v) })
            .to(o, { v: 50, duration: 0.8, ease: 'power2.inOut', onUpdate: () => setP(o.v) });
        }
      });
    }
  }

  /* ---------------------------------------------------------
     LIGHTBOX (gallery + price lists)
  --------------------------------------------------------- */
  const lb = $('#lb');
  const lbImg = $('#lbImg');
  const lbCap = $('#lbCap');
  let lbGroup = [];
  let lbIndex = 0;
  let lastFocus = null;

  function groupEls(g) { return $$('[data-lb="' + g + '"]'); }
  function showLb() {
    const el = lbGroup[lbIndex];
    if (!el) return;
    lbImg.src = el.dataset.full || '';
    lbImg.alt = el.dataset.cap || '';
    lbCap.textContent = el.dataset.cap || '';
  }
  function openLb(g, i) {
    lbGroup = groupEls(g);
    if (!lbGroup.length) return;
    lbIndex = ((i % lbGroup.length) + lbGroup.length) % lbGroup.length;
    lastFocus = document.activeElement;
    showLb();
    lb.classList.add('on');
    document.body.style.overflow = 'hidden';
    if (lenis) lenis.stop();
    $('#lbX').focus();
  }
  function closeLb() {
    lb.classList.remove('on');
    document.body.style.overflow = '';
    if (lenis) lenis.start();
    if (lastFocus && lastFocus.focus) lastFocus.focus();
  }
  function stepLb(d) {
    if (!lbGroup.length) return;
    lbIndex = (lbIndex + d + lbGroup.length) % lbGroup.length;
    showLb();
  }

  $$('[data-lb]').forEach(el => {
    const g = el.dataset.lb;
    const list = groupEls(g);
    const i = list.indexOf(el);
    el.addEventListener('click', () => openLb(g, i));
    el.addEventListener('keydown', e => {
      if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); openLb(g, i); }
    });
  });

  if (lb) {
    $('#lbX').addEventListener('click', closeLb);
    $('#lbP').addEventListener('click', () => stepLb(-1));
    $('#lbN').addEventListener('click', () => stepLb(1));
    lb.addEventListener('click', e => { if (e.target === lb) closeLb(); });
    window.addEventListener('keydown', e => {
      if (!lb.classList.contains('on')) return;
      if (e.key === 'Escape') closeLb();
      if (e.key === 'ArrowLeft') stepLb(-1);
      if (e.key === 'ArrowRight') stepLb(1);
    });
  }

  /* ---------------------------------------------------------
     REVIEWS CAROUSEL
  --------------------------------------------------------- */
  const revTrack = $('#revTrack');
  if (revTrack) {
    const slides = $$('.rev-slide', revTrack);
    const dotsWrap = $('#revDots');
    let ri = 0;
    let timer = null;
    slides.forEach((_, i) => {
      const d = document.createElement('i');
      if (i === 0) d.className = 'on';
      d.addEventListener('click', () => { go(i); restart(); });
      dotsWrap.appendChild(d);
    });
    function go(i) {
      ri = (i + slides.length) % slides.length;
      revTrack.style.transform = 'translateX(-' + (ri * 100) + '%)';
      $$('i', dotsWrap).forEach((d, j) => d.classList.toggle('on', j === ri));
    }
    function restart() {
      if (timer) clearInterval(timer);
      timer = setInterval(() => go(ri + 1), 6500);
    }
    $('#revPrev').addEventListener('click', () => { go(ri - 1); restart(); });
    $('#revNext').addEventListener('click', () => { go(ri + 1); restart(); });
    revTrack.addEventListener('mouseenter', () => { if (timer) clearInterval(timer); });
    revTrack.addEventListener('mouseleave', restart);
    restart();
  }

  /* ---------------------------------------------------------
     MENU FILTER + SEARCH
  --------------------------------------------------------- */
  const items = $$('.mi');
  const chips = $$('.chips button');
  const search = $('#menuSearch');
  const empty = $('#miEmpty');
  let filter = 'all';

  function applyFilter() {
    const q = (search && search.value.trim().toLowerCase()) || '';
    let shown = 0;
    items.forEach(el => {
      const cats = (el.dataset.cat || '').split(' ');
      const inCat = filter === 'all' || cats.indexOf(filter) > -1;
      const hay = ((el.dataset.name || '') + ' ' + el.textContent).toLowerCase();
      const inSearch = !q || hay.indexOf(q) > -1;
      const show = inCat && inSearch;
      el.classList.toggle('hide', !show);
      if (show) shown++;
    });
    if (empty) empty.hidden = shown > 0;
    if (motion) {
      const visible = items.filter(el => !el.classList.contains('hide'));
      gsap.fromTo(visible, { opacity: 0, y: 12 }, { opacity: 1, y: 0, duration: 0.4, stagger: 0.03, overwrite: true });
    }
  }

  chips.forEach(ch => {
    ch.addEventListener('click', () => {
      chips.forEach(c => c.classList.remove('on'));
      ch.classList.add('on');
      filter = ch.dataset.filter || 'all';
      applyFilter();
    });
  });
  if (search) search.addEventListener('input', applyFilter);

  /* ---------------------------------------------------------
     BOOKING FORM -> WHATSAPP
  --------------------------------------------------------- */
  const form = $('#bookForm');
  const statusEl = $('#formStatus');

  if (form) {
    const dateEl = $('#fDate');
    if (dateEl) {
      const d = new Date();
      const iso = new Date(d.getTime() - d.getTimezoneOffset() * 60000).toISOString().slice(0, 10);
      dateEl.min = iso;
    }

    const setInvalid = (el, bad) => {
      if (!el) return;
      if (bad) el.setAttribute('aria-invalid', 'true');
      else el.removeAttribute('aria-invalid');
    };

    form.addEventListener('submit', e => {
      e.preventDefault();
      const name = $('#fName');
      const phone = $('#fPhone');
      const service = $('#fService');
      const date = $('#fDate');
      const time = $('#fTime');
      const msg = $('#fMsg');

      const phoneOk = phone && /^[0-9+\-\s()]{7,}$/.test(phone.value.trim());
      const checks = [
        [name, !!name.value.trim()],
        [phone, phoneOk],
        [service, !!service.value],
        [date, !!date.value],
        [time, !!time.value]
      ];
      let firstBad = null;
      checks.forEach(([el, ok]) => {
        setInvalid(el, !ok);
        if (!ok && !firstBad) firstBad = el;
      });

      if (firstBad) {
        if (statusEl) {
          statusEl.className = 'form-status bad';
          statusEl.textContent = 'Please complete the highlighted fields so we can prepare your request.';
        }
        firstBad.focus();
        return;
      }

      const lines = [
        'Assalam-o-Alaikum Jugnu Salon Kohat!',
        'I would like to book an appointment.',
        '',
        'Name: ' + name.value.trim(),
        'Phone: ' + phone.value.trim(),
        'Service: ' + service.value,
        'Preferred date: ' + date.value,
        'Preferred time: ' + time.value
      ];
      if (msg && msg.value.trim()) lines.push('Note: ' + msg.value.trim());
      const url = WA + '?text=' + encodeURIComponent(lines.join('\n'));

      window.open(url, '_blank', 'noopener');
      if (statusEl) {
        statusEl.className = 'form-status ok';
        statusEl.textContent = 'WhatsApp is opening with your request. Your booking is confirmed once the salon replies — we look forward to seeing you.';
      }
      form.reset();
      checks.forEach(([el]) => setInvalid(el, false));
    });
  }

  /* ---------------------------------------------------------
     SERVICE PRE-SELECT
  --------------------------------------------------------- */
  const selectService = s => {
    const sel = $('#fService');
    const wanted = (s || '').trim().toLowerCase();
    if (!sel || !wanted) return;
    const opt = Array.from(sel.options).find(o => o.text.trim().toLowerCase() === wanted);
    if (opt) sel.value = opt.value || opt.text;
  };

  $$('.book-jump').forEach(a => {
    a.addEventListener('click', () => {
      const s = (a.dataset.service || '').trim();
      if (!s) return;
      selectService(s);
      setTimeout(() => { const n = $('#fName'); if (n) n.focus({ preventScroll: true }); }, 700);
    });
  });

  const preService = new URLSearchParams(window.location.search).get('service');
  if (preService) {
    selectService(preService);
    if (window.location.hash === '#book') {
      const target = $('#book');
      if (target) setTimeout(() => target.scrollIntoView({ block: 'start' }), 60);
    }
  }

  /* ---------------------------------------------------------
     HOURS — highlight today
  --------------------------------------------------------- */
  const today = new Date().getDay();
  const todayLi = $('#hrs li[data-day="' + today + '"]');
  if (todayLi) {
    todayLi.classList.add('today');
    const s = todayLi.querySelector('span:last-child');
    if (s) s.textContent = s.textContent + ' · Today';
  }

  /* ---------------------------------------------------------
     CUSTOM CURSOR + MAGNETIC BUTTONS
  --------------------------------------------------------- */
  if (motion && finePointer) {
    const cur = $('#cur');
    if (cur) {
      const cx = gsap.quickTo(cur, 'x', { duration: 0.3, ease: 'power3' });
      const cy = gsap.quickTo(cur, 'y', { duration: 0.3, ease: 'power3' });
      window.addEventListener('mousemove', e => { cx(e.clientX); cy(e.clientY); }, { passive: true });
      $$('a, button, [data-lb]').forEach(el => {
        el.addEventListener('mouseenter', () => cur.classList.add('grow'));
        el.addEventListener('mouseleave', () => cur.classList.remove('grow'));
      });
    }

    $$('.magnet').forEach(el => {
      el.addEventListener('pointermove', e => {
        const r = el.getBoundingClientRect();
        gsap.to(el, {
          x: (e.clientX - r.left - r.width / 2) * 0.16,
          y: (e.clientY - r.top - r.height / 2) * 0.16,
          duration: 0.4, ease: 'power2.out'
        });
      });
      el.addEventListener('pointerleave', () => {
        gsap.to(el, { x: 0, y: 0, duration: 0.5, ease: 'power3.out' });
      });
    });
  }

  /* ---------------------------------------------------------
     REFRESH
  --------------------------------------------------------- */
  const refresh = () => { if (ScrollTrigger) ScrollTrigger.refresh(); };
  window.addEventListener('load', () => setTimeout(refresh, 120));
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(() => setTimeout(refresh, 80));
  setTimeout(refresh, 900);

  let rzTimer1, rzTimer2;
  window.addEventListener('resize', () => {
    clearTimeout(rzTimer1);
    rzTimer1 = setTimeout(() => { sizeHero(); refresh(); }, 200);
  }, { passive: true });
  window.addEventListener('orientationchange', () => {
    clearTimeout(rzTimer2);
    rzTimer2 = setTimeout(() => { sizeHero(); refresh(); }, 320);
  });

  if (!window.gsap) hideLoader(0);
})();
