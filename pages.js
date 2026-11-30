/* =========================================================
   JUGNU SALON KOHAT — interior pages (services / TikTok)
   ========================================================= */
(function () {
  'use strict';

  const $ = (s, c) => (c || document).querySelector(s);
  const $$ = (s, c) => Array.from((c || document).querySelectorAll(s));
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* smooth scroll */
  let lenis = null;
  if (window.Lenis && !reduce) {
    lenis = new Lenis({ lerp: 0.09, wheelMultiplier: 1, smoothWheel: true });
    const raf = t => { lenis.raf(t); requestAnimationFrame(raf); };
    requestAnimationFrame(raf);
  }

  /* navigation */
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
      if (e.key === 'Escape') closeMenu();
    });
  }

  window.addEventListener('scroll', () => {
    if (mbar) mbar.classList.toggle('show', window.scrollY > window.innerHeight * 0.6);
  }, { passive: true });

  /* in-page anchors */
  $$('a[href^="#"]').forEach(a => {
    a.addEventListener('click', e => {
      const href = a.getAttribute('href');
      if (!href || href === '#') return;
      const el = document.querySelector(href);
      if (!el) return;
      e.preventDefault();
      closeMenu();
      if (lenis) lenis.start();
      const y = el.getBoundingClientRect().top + window.scrollY - 84;
      if (lenis) lenis.scrollTo(y);
      else window.scrollTo({ top: y, behavior: reduce ? 'auto' : 'smooth' });
      history.replaceState(null, '', href);
    });
  });

  /* category filters */
  function wireFilter(btnSel, itemSel) {
    const btns = $$(btnSel);
    const items = $$(itemSel);
    if (!btns.length || !items.length) return;
    btns.forEach(btn => {
      btn.addEventListener('click', () => {
        const key = btn.dataset.svcFilter || btn.dataset.reelFilter || btn.dataset.tfFilter;
        btns.forEach(b => b.classList.toggle('on', b === btn));
        items.forEach(item => {
          const cat = item.dataset.svcCat || item.dataset.reelCat || item.dataset.tfCat;
          item.hidden = !(key === 'all' || cat === key);
        });
      });
    });
  }
  wireFilter('[data-svc-filter]', '[data-svc-cat]');
  wireFilter('[data-reel-filter]', '[data-reel-cat]');
  wireFilter('[data-tf-filter]', '[data-tf-cat]');

  /* lightbox */
  const lb = $('#lb');
  const lbImg = $('#lbImg');
  const lbCap = $('#lbCap');
  if (lb && lbImg) {
    const groupEls = g => $$('[data-lb="' + g + '"]');
    let group = [];
    let index = 0;
    let lastFocus = null;

    const showLb = () => {
      const el = group[index];
      if (!el) return;
      lbImg.src = el.dataset.full || '';
      lbImg.alt = el.dataset.cap || '';
      if (lbCap) lbCap.textContent = el.dataset.cap || '';
    };
    const openLb = (g, i) => {
      group = groupEls(g);
      if (!group.length) return;
      index = ((i % group.length) + group.length) % group.length;
      lastFocus = document.activeElement;
      showLb();
      lb.classList.add('on');
      document.body.style.overflow = 'hidden';
      if (lenis) lenis.stop();
      const x = $('#lbX');
      if (x) x.focus();
    };
    const closeLb = () => {
      lb.classList.remove('on');
      document.body.style.overflow = '';
      if (lenis) lenis.start();
      if (lastFocus && lastFocus.focus) lastFocus.focus();
    };
    const stepLb = d => {
      if (!group.length) return;
      index = (index + d + group.length) % group.length;
      showLb();
    };

    $$('[data-lb]').forEach(el => {
      const g = el.dataset.lb;
      const i = groupEls(g).indexOf(el);
      el.addEventListener('click', () => openLb(g, i));
      el.addEventListener('keydown', e => {
        if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); openLb(g, i); }
      });
    });

    const x = $('#lbX');
    if (x) x.addEventListener('click', closeLb);
    const p = $('#lbP');
    if (p) p.addEventListener('click', () => stepLb(-1));
    const n = $('#lbN');
    if (n) n.addEventListener('click', () => stepLb(1));
    lb.addEventListener('click', e => { if (e.target === lb) closeLb(); });
    window.addEventListener('keydown', e => {
      if (!lb.classList.contains('on')) return;
      if (e.key === 'Escape') closeLb();
      if (e.key === 'ArrowLeft') stepLb(-1);
      if (e.key === 'ArrowRight') stepLb(1);
    });
  }

  /* review deck arrows */
  const deck = $('#revDeck');
  if (deck) {
    const prev = $('#revPrev');
    const next = $('#revNext');
    if (prev) prev.addEventListener('click', () => deck.scrollBy({ left: -370, behavior: 'smooth' }));
    if (next) next.addEventListener('click', () => deck.scrollBy({ left: 370, behavior: 'smooth' }));
  }

  /* reveals */
  const prs = $$('.pr');
  if (!prs.length) return;
  if (reduce || !('IntersectionObserver' in window)) {
    prs.forEach(el => el.classList.add('in'));
    return;
  }
  const io = new IntersectionObserver(entries => {
    entries.forEach(en => {
      if (!en.isIntersecting) return;
      en.target.classList.add('in');
      io.unobserve(en.target);
    });
  }, { rootMargin: '0px 0px -8% 0px', threshold: 0.06 });
  prs.forEach(el => io.observe(el));
})();
