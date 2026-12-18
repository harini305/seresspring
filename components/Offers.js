'use client';
import { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { offers as ALL, contact } from '../lib/content';
import { onTouch } from '../lib/touch';
import { loadSeal, printSeal } from '../lib/stamp';

const FULL = 700; // ms of holding for a full impression
const still = () => matchMedia('(prefers-reduced-motion: reduce)').matches;

export default function Offers({ topic, setTopic }) {
  const [list, setList] = useState(ALL);
  const [sel, setSel] = useState(0);
  const [stamped, setStamped] = useState(null); // offer id on the card
  const [count, setCount] = useState(0);
  const seal = useRef(null);
  const ring = useRef(null);
  const spot = useRef(null);
  const ink = useRef(null);
  const details = useRef(null);
  const t0 = useRef(0);
  const holdTw = useRef(null);
  const pressing = useRef(false);

  useEffect(() => {
    const today = new Date();
    setList(ALL.filter((o) => !o.until || today <= new Date(`${o.until}T23:59:59+08:00`)));
    const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) { loadSeal(); io.disconnect(); } }, { rootMargin: '600px' });
    io.observe(seal.current);
    return () => io.disconnect();
  }, []);

  const offer = list[Math.min(sel, list.length - 1)];
  const onCard = list.find((o) => o.id === stamped);
  const sealed = !!onCard && onCard.id === offer.id;

  const start = () => {
    if (pressing.current) return;
    pressing.current = true; t0.current = performance.now();
    holdTw.current && holdTw.current.kill();
    if (!still()) {
      gsap.to(seal.current, { y: -6, scale: 1.04, duration: 0.25, ease: 'power2.out' });
      holdTw.current = gsap.fromTo(ring.current, { strokeDashoffset: 100 }, { strokeDashoffset: 0, duration: FULL / 1000, ease: 'none' });
    }
  };
  const release = async (force) => {
    if (!pressing.current && !force) return;
    pressing.current = false;
    const held = force ? FULL : performance.now() - t0.current;
    const pressure = Math.max(0.45, Math.min(1, held / FULL));
    holdTw.current && holdTw.current.kill();
    await loadSeal().catch(() => {});
    const land = () => {
      setStamped(offer.id); setCount((c) => c + 1);
      setTopic(`Offer: ${offer.name}`);
      requestAnimationFrame(() => {
        printSeal(ink.current, { pressure, seed: Date.now() % 997 });
        if (!still()) {
          gsap.fromTo(ink.current, { opacity: 0, scale: 1.04 }, { opacity: 1, scale: 1, duration: 0.22, ease: 'power2.out' });
          gsap.fromTo(details.current, { y: -14, opacity: 0 }, { y: 0, opacity: 1, duration: 0.5, ease: 'power3.out', delay: 0.05 });
          gsap.fromTo(spot.current, { scale: 0.96 }, { scale: 1, duration: 0.35, ease: 'back.out(3)', clearProps: 'transform' });
        }
      });
    };
    gsap.to(ring.current, { strokeDashoffset: 100, duration: 0.3, delay: 0.2 });
    if (still()) { land(); return; }
    // the seal travels to the card, presses, and returns
    const a = seal.current.getBoundingClientRect(); const b = spot.current.getBoundingClientRect();
    const ghost = seal.current.cloneNode(true);
    ghost.classList.add('ghost'); ghost.setAttribute('aria-hidden', 'true');
    Object.assign(ghost.style, { position: 'fixed', left: `${a.left}px`, top: `${a.top}px`, width: `${a.width}px`, height: `${a.height}px`, margin: 0, zIndex: 60, pointerEvents: 'none' });
    document.body.appendChild(ghost);
    gsap.set(seal.current, { opacity: 0.25, y: 0, scale: 1 });
    const dx = b.left + b.width / 2 - (a.left + a.width / 2); const dy = b.top + b.height / 2 - (a.top + a.height / 2);
    const k = Math.min(b.width / a.width, b.height / a.height) * 0.95;
    gsap.timeline({ onComplete: () => { ghost.remove(); gsap.to(seal.current, { opacity: 1, duration: 0.3 }); } })
      .to(ghost, { x: dx, y: dy - 30, scale: k * 1.08, duration: 0.5, ease: 'power2.inOut' })
      .to(ghost, { y: dy, scale: k, duration: 0.12, ease: 'power2.in', onComplete: land })
      .to(ghost, { y: dy - 40, opacity: 0, duration: 0.35, ease: 'power2.out', delay: 0.08 });
  };

  const send = (e) => {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    const text = [`Enquiry: ${topic || `Offer: ${offer.name}`}`, `Check-in: ${f.get('in')}`, `Check-out: ${f.get('out') || '-'}`, `Guests: ${f.get('g')}`, `Name: ${f.get('n')}`, `Email: ${f.get('e')}`, f.get('m') || ''].join('\n');
    window.open(`https://wa.me/${contact.wa}?text=${encodeURIComponent(text)}`, '_blank', 'noopener');
  };

  return (
    <section className="sec offers" id="offers" aria-labelledby="of-h">
      <div className="in">
        <div className="of-left">
          <h2 id="of-h" data-rv>Seal your stay</h2>
          <p>Choose an offer, then press and hold the SereS seal to stamp it onto your enquiry.</p>
          <div className="of-chips" role="radiogroup" aria-label="Offers">
            {list.map((o, k) => (
              <button key={o.id} role="radio" aria-checked={k === sel} className={k === sel ? 'on' : ''} onClick={() => setSel(k)} {...onTouch(() => setSel(k))}>{o.name}</button>
            ))}
          </div>
          <div className="seal-row">
            <button
              ref={seal} className="seal" aria-label={`Hold to stamp ${offer.name} onto your enquiry`}
              onPointerDown={(e) => { e.preventDefault(); e.currentTarget.setPointerCapture?.(e.pointerId); start(); }}
              onPointerUp={() => release()} onPointerCancel={() => release()}
              onKeyDown={(e) => { if ((e.key === ' ' || e.key === 'Enter') && !e.repeat) { e.preventDefault(); start(); } }}
              onKeyUp={(e) => { if (e.key === ' ' || e.key === 'Enter') { e.preventDefault(); release(); } }}
              onContextMenu={(e) => e.preventDefault()}
            >
              <svg className="ring" viewBox="0 0 120 120" aria-hidden="true"><circle ref={ring} cx="60" cy="60" r="56" pathLength="100" /></svg>
              <span className="seal-top"><span className="seal-mark" /></span>
            </button>
            <div className="seal-help">
              <p><b>Hold to stamp</b> {offer.name}</p>
              <button className="lnk" onClick={() => release(true)}>Stamp this offer</button>
            </div>
          </div>
        </div>
        <form className="card" onSubmit={send} aria-label="Stay enquiry">
          <div className="card-top">
            <figure className="card-photo"><img src={offer.img} alt="" loading="lazy" decoding="async" /></figure>
            <div className="card-stamp">
              <div ref={details} key={`${count}-${offer.id}`} className="card-details" aria-live="polite">
                <h3>{offer.name}</h3>
                <p className="price">{offer.head}</p>
                <p className="period">{offer.period}</p>
                <ul>{offer.items.map((i) => <li key={i}>{i}</li>)}</ul>
              </div>
              <div className={`spot ${sealed ? 'sealed' : ''}`} ref={spot}><canvas ref={ink} className="ink" aria-hidden="true" /><span className="spot-hint">{sealed ? 'Sealed' : 'Stamp here'}</span></div>
            </div>
          </div>
          <div className="fields">
            <label>Name<input name="n" required autoComplete="name" /></label>
            <label>Email<input name="e" type="email" required autoComplete="email" /></label>
            <label>Check-in<input name="in" type="date" required /></label>
            <label>Check-out<input name="out" type="date" /></label>
            <label>Guests<select name="g" defaultValue="2 adults">{['1 adult', '2 adults', '2 adults, 1 child', '2 adults, 2 children', 'Group or event'].map((x) => <option key={x}>{x}</option>)}</select></label>
            <label className="msg">Message<input name="m" placeholder="Anything we should prepare" /></label>
          </div>
          <div className="card-foot">
            <p className="topic">{topic ? `About: ${topic}` : 'Book direct and receive the website benefits'}</p>
            <button className="btn" type="submit">Send by WhatsApp</button>
          </div>
        </form>
      </div>
    </section>
  );
}
