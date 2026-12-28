/* =========================================================
   Yogesh Sharma — Portfolio
   Live experience counter, GSAP reveals, cursor, spotlight
   ========================================================= */
(() => {
  'use strict';

  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const finePointer = window.matchMedia('(hover: hover) and (pointer: fine)').matches;

  /* ---------- 1. Live experience counter (since Jun 2024) ---------- */
  const START = new Date(2024, 5, 1, 0, 0, 0); // 1 Jun 2024 (month is 0-indexed)
  const pad = (n) => String(n).padStart(2, '0');

  function diffFrom(start, now) {
    let years = now.getFullYear() - start.getFullYear();
    let months = now.getMonth() - start.getMonth();
    let days = now.getDate() - start.getDate();
    if (days < 0) {
      months -= 1;
      days += new Date(now.getFullYear(), now.getMonth(), 0).getDate(); // days in previous month
    }
    if (months < 0) { years -= 1; months += 12; }
    return { years, months, days };
  }

  function renderExperience() {
    const now = new Date();
    const { years, months, days } = diffFrom(START, now);
    const hms = `${pad(now.getHours())}:${pad(now.getMinutes())}:${pad(now.getSeconds())}`;
    const short = `${years} yr${years === 1 ? '' : 's'}${months ? ` ${months} mo${months === 1 ? '' : 's'}` : ''}`;
    const map = { years, months, days, clock: hms, short };
    $$('[data-exp]').forEach((el) => {
      const v = String(map[el.dataset.exp]);
      if (el.textContent !== v) el.textContent = v;
    });
  }
  renderExperience();
  setInterval(renderExperience, 1000);

  /* ---------- 2. Footer year ---------- */
  const yearEl = $('#year');
  if (yearEl) yearEl.textContent = new Date().getFullYear();

  /* ---------- 3. Typed rotating phrase ---------- */
  const typedEl = $('#typed');
  if (typedEl) {
    const phrases = ['scalable REST APIs,', 'RAG pipelines,', 'multi-agent systems,', 'end-to-end products,'];
    if (reduceMotion) {
      typedEl.textContent = phrases[0];
    } else {
      let p = 0, i = 0, deleting = false;
      const tick = () => {
        const word = phrases[p];
        typedEl.textContent = word.slice(0, i);
        let delay = deleting ? 28 : 65;
        if (!deleting && i === word.length) { deleting = true; delay = 1700; }
        else if (deleting && i === 0) { deleting = false; p = (p + 1) % phrases.length; delay = 350; }
        i += deleting ? -1 : 1;
        setTimeout(tick, delay);
      };
      tick();
    }
  }

  /* ---------- 4. Nav: scrolled state, mobile menu, scroll spy ---------- */
  const nav = $('#nav');
  const menuBtn = $('#menuBtn');
  const mobileMenu = $('#mobileMenu');
  const progressBar = $('#scrollProgress');

  function onScroll() {
    nav.classList.toggle('scrolled', window.scrollY > 12);
    const max = document.documentElement.scrollHeight - window.innerHeight;
    progressBar.style.transform = `scaleX(${max > 0 ? window.scrollY / max : 0})`;
  }
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  function setMenu(open) {
    mobileMenu.hidden = !open;
    menuBtn.setAttribute('aria-expanded', String(open));
    menuBtn.innerHTML = `<i data-lucide="${open ? 'x' : 'menu'}" class="h-5 w-5" id="menuIcon"></i>`;
    if (window.lucide) window.lucide.createIcons();
  }
  menuBtn.addEventListener('click', () => setMenu(mobileMenu.hidden));
  $$('a', mobileMenu).forEach((a) => a.addEventListener('click', () => setMenu(false)));
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && !mobileMenu.hidden) setMenu(false); });

  const spyLinks = $$('.nav-link');
  const spyTargets = spyLinks.map((a) => $(a.getAttribute('href'))).filter(Boolean);
  if ('IntersectionObserver' in window) {
    const spy = new IntersectionObserver((entries) => {
      entries.forEach((en) => {
        if (en.isIntersecting) {
          spyLinks.forEach((l) => l.classList.toggle('active', l.getAttribute('href') === `#${en.target.id}`));
        }
      });
    }, { rootMargin: '-45% 0px -50% 0px' });
    spyTargets.forEach((t) => spy.observe(t));
  }

  /* ---------- 5. Copy email ---------- */
  const copyBtn = $('#copyEmail');
  if (copyBtn) {
    copyBtn.addEventListener('click', async () => {
      const txt = $('#copyText');
      try {
        await navigator.clipboard.writeText(copyBtn.dataset.email);
        txt.textContent = 'Copied!';
      } catch {
        txt.textContent = copyBtn.dataset.email;
      }
      setTimeout(() => (txt.textContent = 'Copy email'), 2000);
    });
  }

  /* ---------- 6. Spotlight on cards + background glow ---------- */
  if (finePointer) {
    document.addEventListener('pointermove', (e) => {
      const card = e.target.closest && e.target.closest('.spot');
      if (card) {
        const r = card.getBoundingClientRect();
        card.style.setProperty('--mx', `${e.clientX - r.left}px`);
        card.style.setProperty('--my', `${e.clientY - r.top}px`);
      }
    }, { passive: true });

    const glow = $('#bgGlow');
    document.addEventListener('pointermove', (e) => {
      glow.style.setProperty('--gx', `${e.clientX}px`);
      glow.style.setProperty('--gy', `${e.clientY}px`);
    }, { passive: true });
  }

  /* ---------- 7. Smooth custom cursor ---------- */
  if (finePointer && !reduceMotion) {
    const dot = $('#cursorDot');
    const ring = $('#cursorRing');
    let mx = innerWidth / 2, my = innerHeight / 2, rx = mx, ry = my;
    document.addEventListener('pointermove', (e) => {
      mx = e.clientX; my = e.clientY;
      document.body.classList.add('cursor-on');
    }, { passive: true });
    document.addEventListener('mouseleave', () => document.body.classList.remove('cursor-on'));
    const loop = () => {
      rx += (mx - rx) * 0.16;
      ry += (my - ry) * 0.16;
      dot.style.transform = `translate3d(${mx}px, ${my}px, 0)`;
      ring.style.transform = `translate3d(${rx}px, ${ry}px, 0)`;
      requestAnimationFrame(loop);
    };
    loop();
    document.addEventListener('pointerover', (e) => {
      ring.classList.toggle('is-hover', !!(e.target.closest && e.target.closest('a, button, .chip, .tag')));
    });
  }

  /* ---------- 8. Icons ---------- */
  function initIcons() { if (window.lucide) window.lucide.createIcons(); }

  /* ---------- 9. GSAP animations ---------- */
  function initMotion() {
    const hasGsap = window.gsap && window.ScrollTrigger;
    initIcons();
    if (!hasGsap || reduceMotion) {
      document.documentElement.classList.remove('has-motion');
      return;
    }

    gsap.registerPlugin(ScrollTrigger);
    gsap.defaults({ ease: 'power3.out' });

    // Hero intro
    gsap.set('.hero-in', { opacity: 0, y: 24 });
    gsap.to('.hero-in', { opacity: 1, y: 0, duration: 0.9, stagger: 0.1, delay: 0.1, clearProps: 'transform' });

    // Hero code card: line-by-line
    gsap.from('#codeCard .cl', { opacity: 0, x: -10, duration: 0.4, stagger: 0.07, delay: 0.7 });

    // Parallax on hero code card
    gsap.to('#codeCard', {
      yPercent: -6, ease: 'none',
      scrollTrigger: { trigger: '#home', start: 'top top', end: 'bottom top', scrub: true }
    });

    // Generic reveals (batched for stagger)
    gsap.set('[data-reveal]', { opacity: 0, y: 28 });
    ScrollTrigger.batch('[data-reveal]', {
      start: 'top 88%', once: true,
      onEnter: (els) => gsap.to(els, { opacity: 1, y: 0, duration: 0.85, stagger: 0.1, clearProps: 'transform' })
    });

    // Staggered grids
    $$('[data-stagger]').forEach((grid) => {
      gsap.set(grid.children, { opacity: 0, y: 32 });
      ScrollTrigger.create({
        trigger: grid, start: 'top 85%', once: true,
        onEnter: () => gsap.to(grid.children, { opacity: 1, y: 0, duration: 0.8, stagger: 0.09, clearProps: 'transform' })
      });
    });

    // Count-up metrics
    $$('[data-count]').forEach((el) => {
      if (el.hasAttribute('data-zero')) return;
      const target = parseFloat(el.dataset.count);
      const obj = { v: 0 };
      ScrollTrigger.create({
        trigger: el, start: 'top 92%', once: true,
        onEnter: () => gsap.to(obj, { v: target, duration: 1.6, ease: 'power2.out', onUpdate: () => (el.textContent = Math.round(obj.v)) })
      });
    });

    // Timelines: progress line + node activation
    $$('.timeline').forEach((tl) => {
      const bar = $('.tl-progress', tl);
      gsap.to(bar, {
        scaleY: 1, ease: 'none',
        scrollTrigger: { trigger: tl, start: 'top 70%', end: 'bottom 60%', scrub: 0.5 }
      });
      $$('.tl-item', tl).forEach((item) => {
        ScrollTrigger.create({
          trigger: item, start: 'top 65%',
          onEnter: () => item.classList.add('is-active'),
          onLeaveBack: () => item.classList.remove('is-active')
        });
      });
    });

    // Layout may shift after fonts/icons load
    window.addEventListener('load', () => ScrollTrigger.refresh());
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(() => ScrollTrigger.refresh());
  }

  // Scripts are deferred and execute in order, so libs are ready here.
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', initMotion);
  else initMotion();
})();
