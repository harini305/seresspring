'use client';
import { useEffect } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { SplitText } from 'gsap/SplitText';

// Scroll flow, "Downstream": the page follows the river down the valley.
// - Smooth: Lenis on mouse/trackpad only.
// - Every section rises over the last behind an S-shaped river bank (the logo's swash) that flattens as it lands;
//   the section leaving drifts down and dims underneath it.
// - Hold: Resort stays on screen while scrolling walks through its three views.
// - Open: each section's photos open a different way, tied to the scroll, and are at rest exactly when the
//   section lands (nav clicks land on a finished layout).
// - Headings: the macron bar draws and the words rise out of a mask; replays on the way back up.
// Reduced motion: none of it (content is always visible).

const BANK = "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 1200 100' preserveAspectRatio='none'%3E%3Cpath d='M0 100V64C170 64 250 14 440 22C640 30 700 92 900 74C1050 60 1110 24 1200 30V100Z'/%3E%3C/svg%3E\")";

const sPoly = (t) => { // a narrow S channel that widens until it is the whole frame
  const w = 16 + t * 150; const A = 20 * (1 - t); const L = []; const R = [];
  for (let k = 0; k <= 16; k++) {
    const y = (k / 16) * 100; const c = 50 + A * Math.sin((k / 16) * Math.PI * 2);
    L.push(`${(c - w / 2).toFixed(2)}% ${y}%`); R.unshift(`${(c + w / 2).toFixed(2)}% ${y}%`);
  }
  return `polygon(${L.join(',')},${R.join(',')})`;
};
const waterPoly = (t) => { // water level rising from the bottom with a soft wave on top
  const level = 78 - t * 92; const amp = 3.5 * (1 - t); const pts = [];
  for (let k = 0; k <= 16; k++) { const x = (k / 16) * 100; pts.push(`${x}% ${(level + amp * Math.sin((k / 16) * Math.PI * 3 + t * 4)).toFixed(2)}%`); }
  return `polygon(${pts.join(',')},100% 100%,0% 100%)`;
};

export default function Motion() {
  useEffect(() => {
    const root = document.documentElement;
    if ('scrollRestoration' in history) history.scrollRestoration = 'manual';
    if (!location.hash) window.scrollTo(0, 0);

    const hdr = () => parseFloat(getComputedStyle(root).getPropertyValue('--hdr')) || 84;
    const hero = document.querySelector('.hero');
    const last = document.getElementById('offers');
    const onScroll = () => {
      const h = hdr();
      const solid = hero ? hero.getBoundingClientRect().bottom <= h + 1 : true;
      const away = last ? last.getBoundingClientRect().top <= h - 2 : false;
      solid ? root.setAttribute('data-solid', '') : root.removeAttribute('data-solid');
      away ? root.setAttribute('data-away', '') : root.removeAttribute('data-away');
    };
    onScroll();
    addEventListener('scroll', onScroll, { passive: true });

    if (matchMedia('(prefers-reduced-motion: reduce)').matches) { root.setAttribute('data-shown', ''); return () => removeEventListener('scroll', onScroll); }
    gsap.registerPlugin(ScrollTrigger, SplitText);
    root.setAttribute('data-motion', '');
    // header states from ScrollTrigger (cached positions) instead of reading layout on every scroll
    removeEventListener('scroll', onScroll);
    const flag = (name, on) => (on ? root.setAttribute(name, '') : root.removeAttribute(name));
    const state = (trigger, start, name) => trigger && ScrollTrigger.create({
      trigger, start, // on from start onward, including the very bottom of the page
      onEnter: () => flag(name, true), onLeaveBack: () => flag(name, false), onRefresh: (st) => flag(name, st.scroll() >= st.start),
    });
    state(hero, () => `bottom ${hdr() + 1}px`, 'data-solid');
    state(last, () => `top ${hdr() - 2}px`, 'data-away');

    const secs = [...document.querySelectorAll('main > .sec')];
    const land = (sec) => (sec.id === 'offers' ? 0 : hdr());
    const timed = [];
    const mm = gsap.matchMedia();

    mm.add({ desk: '(min-width: 900px)', phone: '(max-width: 899px)' }, (ctx) => {
      const { desk } = ctx.conditions;
      const resort = document.getElementById('resort');
      const banks = [];

      // 1. Hold first (it changes the page height below it)
      if (desk && resort) {
        resort.classList.add('is-held'); resort.style.setProperty('--hold', 1.4);
        let shown = 0;
        ScrollTrigger.create({
          trigger: resort, start: () => `top ${hdr()}px`, end: 'bottom bottom',
          onUpdate: (st) => { const k = Math.min(2, Math.floor(st.progress * 3)); if (k !== shown) { shown = k; dispatchEvent(new CustomEvent('seres:view', { detail: k })); } },
        });
      }

      // a scrubbed tween that is exactly at rest when the section lands under the header
      const park = (target, sec, from, to = {}) => target && gsap.fromTo(target, from, {
        ...to, ease: to.ease || 'none',
        scrollTrigger: { trigger: sec, start: 'top bottom', end: () => `top ${land(sec)}px`, scrub: true, invalidateOnRefresh: true },
      });
      const parkFx = (sec, draw, el) => { // drives a clip-path drawing function from 0 to 1
        if (!el) return;
        const o = { t: 0 };
        const paint = () => { el.style.clipPath = o.t >= 0.999 ? '' : draw(o.t); };
        paint();
        gsap.to(o, { t: 1, ease: 'power1.inOut', onUpdate: paint, scrollTrigger: { trigger: sec, start: 'top bottom', end: () => `top ${land(sec)}px`, scrub: true, invalidateOnRefresh: true, onRefresh: paint } });
      };

      // 2. Hero leaves: the photo sinks slower than the page, the copy lifts away
      if (hero) {
        const st = { trigger: hero, start: 'top top', end: 'bottom top', scrub: true };
        gsap.to(hero.querySelector('.hero-media'), { yPercent: 28, ease: 'none', scrollTrigger: st });
        gsap.to(hero.querySelector('.hero-copy'), { y: -110, opacity: 0, ease: 'none', scrollTrigger: { ...st, end: 'bottom 35%' } });
        gsap.to(hero.querySelector('.hero-dots'), { opacity: 0, ease: 'none', scrollTrigger: { ...st, end: 'bottom 60%' } });
      }

      secs.forEach((sec, i) => {
        sec.style.zIndex = String(i + 1);

        // 3. River-bank edge rises with the section and flattens as it lands; the section leaving drifts under
        if (desk) {
          const bank = document.createElement('i');
          bank.className = 'bank'; bank.setAttribute('aria-hidden', 'true');
          bank.style.backgroundColor = getComputedStyle(sec).backgroundColor;
          bank.style.webkitMaskImage = BANK; bank.style.maskImage = BANK;
          if (i % 2) bank.classList.add('flip-x');
          sec.prepend(bank); banks.push(bank);
          gsap.timeline({ scrollTrigger: { trigger: sec, start: 'top bottom', end: () => `top ${land(sec)}px`, scrub: true, invalidateOnRefresh: true } })
            .fromTo(bank, { scaleY: 0, xPercent: -3 }, { scaleY: 1, xPercent: 0, ease: 'sine.out', duration: 0.45 })
            .to(bank, { scaleY: 0, xPercent: 3, ease: 'sine.in', duration: 0.55 });
          if (sec.id !== 'offers') {
            const held = sec.classList.contains('is-held');
            gsap.to(sec.querySelector('.in'), {
              y: () => innerHeight * 0.22, opacity: 0.3, ease: 'none',
              scrollTrigger: { trigger: sec, start: held ? 'bottom bottom' : () => `top ${land(sec)}px`, end: () => `bottom ${land(sec)}px`, scrub: true, invalidateOnRefresh: true },
            });
          }
        }

        // 4. Headings and lead text: timed, replay on the way back up
        const tl = gsap.timeline({ paused: true });
        sec.querySelectorAll('[data-rv]').forEach((h) => {
          const split = SplitText.create(h, { type: 'words', mask: 'words' });
          tl.fromTo(h, { '--bar': 0 }, { '--bar': 1, duration: 0.45, ease: 'power2.out' }, 0)
            .fromTo(split.words, { yPercent: 105 }, { yPercent: 0, duration: 0.8, ease: 'power3.out', stagger: 0.045 }, 0.15);
        });
        const lead = sec.querySelectorAll('.rs-text > p, .rest-head > p, .dn-text > p, .of-left > p, .cb-swap > div > p:not(.incl), .pm-text .tabs');
        if (lead.length) tl.fromTo(lead, { y: 26, opacity: 0 }, { y: 0, opacity: 1, duration: 0.7, ease: 'power3.out', stagger: 0.08 }, 0.3);
        ScrollTrigger.create({ trigger: sec, start: 'top 72%', onEnter: () => tl.play(), onLeaveBack: () => tl.reverse() });
        timed.push([sec, tl]);
      });

      // 5. Open: a different arrival per section (photos start as a visible shape, never as nothing)
      const $ = (s) => document.querySelector(s);
      const R = $('#resort'); const S = $('#rest'); const D = $('#dine'); const P = $('#pamper'); const C = $('#celebrate'); const O = $('#offers');
      parkFx(R, sPoly, $('#resort .ph0'));
      park($('#resort .ph1'), R, { clipPath: 'inset(0% 0% 72% 0%)', y: -40 }, { clipPath: 'inset(0% 0% 0% 0%)', y: 0 });
      park($('#resort .ph2'), R, { clipPath: 'inset(72% 0% 0% 0%)', y: 60 }, { clipPath: 'inset(0% 0% 0% 0%)', y: 0 });

      document.querySelectorAll('#rest .flip').forEach((card, n) => {
        park(card, S, { y: [170, 70, 250][n] }, { y: 0 });
        park(card.querySelector('.front img'), S, { scale: 1.18 }, { scale: 1 });
      });

      park($('#dine .pg-r'), D, { rotateY: -78, transformOrigin: '0% 50%' }, { rotateY: 0, ease: 'power1.out' });
      park($('#dine .pg-l'), D, { clipPath: 'inset(0% 0% 0% 86%)' }, { clipPath: 'inset(0% 0% 0% 0%)' });
      const line = $('#dine .river-line path');
      if (line) gsap.fromTo(line, { strokeDasharray: 1, strokeDashoffset: 1 }, { strokeDashoffset: 0, ease: 'none', scrollTrigger: { trigger: D, start: 'top 85%', end: 'bottom 40%', scrub: true } });

      parkFx(P, waterPoly, $('#pamper .pm-main'));
      park($('#pamper .pm-second'), P, { clipPath: 'inset(0% 0% 74% 0%)', y: -50 }, { clipPath: 'inset(0% 0% 0% 0%)', y: 0 });

      park($('#celebrate .ph0'), C, { clipPath: 'inset(0% 44% 0% 44%)' }, { clipPath: 'inset(0% 0% 0% 0%)' });
      park($('#celebrate .ph1'), C, { clipPath: 'inset(0% 0% 70% 0%)', y: -40 }, { clipPath: 'inset(0% 0% 0% 0%)', y: 0 });
      park($('#celebrate .ph2'), C, { clipPath: 'inset(0% 0% 0% 72%)', x: 40 }, { clipPath: 'inset(0% 0% 0% 0%)', x: 0 });

      park($('#offers .seal-row'), O, { y: -90, rotate: -9 }, { y: 0, rotate: 0, ease: 'power2.out' });

      return () => {
        if (resort) { resort.classList.remove('is-held'); resort.style.removeProperty('--hold'); }
        banks.forEach((b) => b.remove());
        document.querySelectorAll('.ph, .pm-main').forEach((el) => { el.style.clipPath = ''; });
        timed.length = 0;
      };
    });

    ScrollTrigger.refresh(); // the hold changed the page height after some triggers were measured

    // 6. Smooth (mouse and trackpad only), after every trigger exists
    let dead = false; let lenis = null; let tick = null;
    if (matchMedia('(pointer: fine)').matches) {
      import('lenis').then(({ default: Lenis }) => {
        if (dead) return;
        lenis = new Lenis({ lerp: 0.11, anchors: true });
        tick = (t) => lenis.raf(t * 1000);
        lenis.on('scroll', ScrollTrigger.update); gsap.ticker.add(tick); gsap.ticker.lagSmoothing(0);
        window.__lenis = lenis;
      }).catch(() => {});
    }

    // failsafe: any section on screen for 2s shows its headings and text in full
    const timers = new Map();
    const io = new IntersectionObserver((es) => es.forEach((e) => {
      const pair = timed.find(([s]) => s === e.target);
      if (!pair) return;
      if (e.isIntersecting && !timers.has(e.target)) timers.set(e.target, setTimeout(() => { if (pair[1].progress() < 1 && !pair[1].reversed()) pair[1].progress(1); timers.delete(e.target); }, 2000));
      if (!e.isIntersecting && timers.has(e.target)) { clearTimeout(timers.get(e.target)); timers.delete(e.target); }
    }), { threshold: 0.15 });
    secs.forEach((s) => io.observe(s));
    const refresh = () => ScrollTrigger.refresh();
    addEventListener('load', refresh);
    if (document.fonts) document.fonts.ready.then(refresh);

    return () => {
      dead = true;
      if (lenis) { gsap.ticker.remove(tick); gsap.ticker.lagSmoothing(500, 33); lenis.destroy(); delete window.__lenis; }
      io.disconnect(); timers.forEach(clearTimeout);
      removeEventListener('load', refresh); removeEventListener('scroll', onScroll);
      mm.revert();
      root.removeAttribute('data-motion');
    };
  }, []);
  return null;
}
