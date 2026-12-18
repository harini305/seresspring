'use client';
import { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { heroSlides } from '../lib/content';
import { createMeander, meanderPath } from '../lib/meander';

// Four variations of the S: upright-ish, lying, tilted both ways; mirrored and flowing both directions.
const VARS = [
  { ang: 1.36, mir: 1, dir: 1 },
  { ang: -0.49 + Math.PI / 2, mir: -1, dir: -1 },
  { ang: 2.06, mir: 1, dir: -1 },
  { ang: 1.26, mir: -1, dir: 1 },
];
const HOLD = 6500;
const DUR = 2200;
const still = () => matchMedia('(prefers-reduced-motion: reduce)').matches;

export default function Hero() {
  const [i, setI] = useState(0);
  const iRef = useRef(0);
  const root = useRef(null);
  const zoomEl = useRef(null);
  const base = useRef(null);
  const cv = useRef(null);
  const svgHost = useRef(null);
  const fx = useRef(null);
  const busy = useRef(false);
  const step = useRef(0);
  const kb = useRef(null);
  const timer = useRef(0);
  const visible = useRef(true);
  const small = useRef(false);

  const src = (k) => (small.current ? heroSlides[k].sm : heroSlides[k].src);

  const kenBurns = () => {
    kb.current && kb.current.kill();
    gsap.set(zoomEl.current, { scale: 1 });
    if (still()) return;
    kb.current = gsap.to(zoomEl.current, { scale: 1.03, duration: 9, ease: 'sine.inOut', force3D: true });
  };

  const schedule = () => {
    clearTimeout(timer.current);
    if (still()) return;
    timer.current = setTimeout(() => { if (visible.current && !document.hidden) change((iRef.current + 1) % heroSlides.length); else schedule(); }, HOLD);
  };

  const finish = (next) => {
    base.current.srcset = `${heroSlides[next].sm} 1280w, ${heroSlides[next].src} 1920w`;
    base.current.src = heroSlides[next].src;
    const done = () => {
      iRef.current = next; setI(next); busy.current = false;
      kenBurns();
      requestAnimationFrame(() => { if (cv.current) cv.current.style.opacity = '0'; if (svgHost.current) svgHost.current.innerHTML = ''; });
      schedule();
    };
    base.current.decode ? base.current.decode().catch(() => {}).then(done) : done();
  };

  const change = async (next, at) => {
    if (busy.current || next === iRef.current) return;
    busy.current = true;
    clearTimeout(timer.current);
    const from = src(iRef.current); const to = src(next);
    if (still()) {
      const img = new Image(); img.src = to; await img.decode().catch(() => {});
      const ghost = base.current.cloneNode(); ghost.removeAttribute('srcset'); ghost.src = to; ghost.style.opacity = 0; ghost.className = 'hero-img';
      zoomEl.current.appendChild(ghost);
      gsap.to(ghost, { opacity: 1, duration: 0.6, ease: 'sine.inOut', onComplete: () => { base.current.srcset = `${heroSlides[next].sm} 1280w, ${heroSlides[next].src} 1920w`; ghost.remove(); iRef.current = next; setI(next); busy.current = false; } });
      return;
    }
    const v = VARS[step.current++ % VARS.length];
    const cx = at ? at[0] : 0.5 + (step.current % 2 ? 0.08 : -0.06);
    const cy = at ? at[1] : 0.55;
    const zoom = gsap.getProperty(zoomEl.current, 'scale') || 1;
    kb.current && kb.current.pause();
    if (fx.current) {
      try { await fx.current.prepare(from, to); } catch { busy.current = false; return; }
      cv.current.style.opacity = '1';
      fx.current.run({ zoom, ...v, cx, cy, dur: DUR, onDone: () => { gsap.set(zoomEl.current, { scale: 1 }); finish(next); } });
      return;
    }
    // No WebGL: the same S, drawn as an SVG stroke that widens and carries the next photo.
    const img = new Image(); img.src = to; await img.decode().catch(() => {});
    const r = root.current.getBoundingClientRect(); const W = r.width; const H = r.height;
    const d = meanderPath(W, H, v.ang, v.mir, cx, cy);
    svgHost.current.innerHTML = `<svg width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" aria-hidden="true"><defs><mask id="mq"><path d="${d}" fill="none" stroke="#fff" stroke-linecap="round" stroke-width="1"/></mask></defs><image href="${to}" width="${W}" height="${H}" preserveAspectRatio="xMidYMid slice" mask="url(#mq)"/></svg>`;
    const path = svgHost.current.querySelector('path');
    const o = { w: 1 };
    gsap.to(o, { w: Math.hypot(W, H) * 2.2, duration: 1.8, ease: 'power2.inOut', onUpdate: () => path.setAttribute('stroke-width', o.w), onComplete: () => { gsap.set(zoomEl.current, { scale: 1 }); finish(next); } });
  };

  useEffect(() => {
    const cs = base.current.currentSrc;
    small.current = cs ? /-1280\.webp/.test(cs) : window.innerWidth * (devicePixelRatio || 1) <= 1280;
    if (!still()) {
      const start = () => { fx.current = createMeander(cv.current); };
      'requestIdleCallback' in window ? requestIdleCallback(start, { timeout: 1200 }) : setTimeout(start, 400);
    }
    kenBurns();
    schedule();
    const io = new IntersectionObserver(([e]) => { visible.current = e.intersectionRatio >= 0.6; if (kb.current) e.isIntersecting ? kb.current.resume() : kb.current.pause(); }, { threshold: [0, 0.6] });
    io.observe(root.current);
    return () => { io.disconnect(); clearTimeout(timer.current); kb.current && kb.current.kill(); fx.current && fx.current.destroy(); };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const onTap = (e) => {
    if (e.target.closest('a, button')) return;
    const r = root.current.getBoundingClientRect();
    change((iRef.current + 1) % heroSlides.length, [(e.clientX - r.left) / r.width, 1 - (e.clientY - r.top) / r.height]);
  };

  return (
    <section className="hero" id="top" ref={root} onClick={onTap}>
      <div className="hero-media">
        <div className="hero-zoom" ref={zoomEl}>
          <img ref={base} className="hero-img" src={heroSlides[0].src} srcSet={`${heroSlides[0].sm} 1280w, ${heroSlides[0].src} 1920w`} sizes="100vw" alt={heroSlides[i].alt} fetchPriority="high" decoding="async" />
        </div>
        <canvas ref={cv} className="hero-fx" aria-hidden="true" />
        <div ref={svgHost} className="hero-svg" aria-hidden="true" />
        <div className="hero-shade" aria-hidden="true" />
      </div>
      <div className="hero-copy">
        <h1>Discover luxury wellness in Ubud, Bali</h1>
        <p>A five-star retreat where the Wos River, rice terraces and Mount Agung frame every stay.</p>
        <div className="btns">
          <a className="btn" href="#offers">Book direct</a>
          <a className="btn ghost" href="#resort">See the resort</a>
        </div>
      </div>
      <div className="hero-dots" role="group" aria-label="Hero photos">
        {heroSlides.map((s, k) => (
          <button key={s.src} aria-label={`Show photo ${k + 1}: ${s.alt}`} aria-pressed={k === i} className={k === i ? 'on' : ''} onClick={(e) => { e.stopPropagation(); change(k); }} />
        ))}
      </div>
    </section>
  );
}
