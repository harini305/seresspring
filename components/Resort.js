'use client';
import { useEffect, useRef, useState } from 'react';
import { views } from '../lib/content';
import { onTouch } from '../lib/touch';
import { sWipe, sFade } from '../lib/sedge';

export default function Resort() {
  const [v, setV] = useState(0);
  const frames = useRef([]);
  const show = (k) => {
    setV((cur) => {
      if (k === cur) return cur;
      requestAnimationFrame(() => frames.current.forEach((el, n) => (n === 0 ? sWipe(el, { dir: k > cur ? 1 : -1 }) : sFade(el, { delay: 0.12 + n * 0.08 }))));
      return k;
    });
  };
  // the held scroll (components/Motion.js) walks downstream through the three views
  useEffect(() => {
    const on = (e) => show(e.detail);
    addEventListener('seres:view', on);
    return () => removeEventListener('seres:view', on);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  const view = views[v];
  return (
    <section className="sec resort" id="resort" aria-labelledby="resort-h">
      <div className="in">
        <div className="rs-text">
          <h2 id="resort-h" data-rv>Om Swastiastu</h2>
          <p className="sub">SereS Springs Resort &amp; Spa Singakerta, Ubud</p>
          <p>Welcome to a five-star resort in the heart of Ubud, Bali’s cultural hub. Our valley sits amidst lush rivers, waterfalls and Bali’s iconic terraced rice fields, and every corner blends Balinese tradition with unparalleled amenities. Spend your days with signature spa treatments, explore the attractions of Ubud, or enjoy the privacy of your own villa, and let us guide you on a journey of self-discovery and rejuvenation.</p>
          <div className="chips" role="tablist" aria-label="Views from the resort">
            {views.map((x, k) => (
              <button key={x.id} role="tab" aria-selected={k === v} aria-controls="resort-photos" className={k === v ? 'on' : ''} onClick={() => show(k)} {...onTouch(() => show(k))}>{x.name}</button>
            ))}
          </div>
          <div className="swap view-line">
            {views.map((x, k) => <p key={x.id} className={k === v ? 'on' : ''} aria-hidden={k !== v}>{x.line}</p>)}
          </div>
          <a className="btn" href="#rest">Explore the rooms</a>
        </div>
        <div className="rs-photos" id="resort-photos" role="tabpanel" aria-label={view.name}>
          {view.imgs.map(([s, a], n) => (
            <figure key={n} className={`ph ph${n}`} data-rp>
              <img ref={(el) => { frames.current[n] = el; }} src={s} alt={a} loading="lazy" decoding="async" />
            </figure>
          ))}
        </div>
      </div>
    </section>
  );
}
