'use client';
import { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { venues } from '../lib/content';
import { onTouch } from '../lib/touch';

const still = () => matchMedia('(prefers-reduced-motion: reduce)').matches;

function Photo({ v }) {
  return <img src={v.img} alt={v.alt} loading="lazy" decoding="async" />;
}
function Text({ v, pick }) {
  return (
    <div className="pg-text">
      <h3>{v.name}</h3>
      {v.quote && <p className="quote">{v.quote}</p>}
      <p>{v.text}</p>
      <dl>{v.facts.map(([a, b]) => <div key={a}><dt>{a}</dt><dd>{b}</dd></div>)}</dl>
      {pick && <a className="btn light" href="#offers" onClick={() => pick(`Dine: ${v.name}`)}>Reserve a table</a>}
    </div>
  );
}

export default function Dine({ pick }) {
  const [cur, setCur] = useState(0);
  const [turn, setTurn] = useState(null); // { from, to, dir }
  const leaf = useRef(null);
  const busy = useRef(false);
  const queued = useRef(null);
  const sx = useRef(null);

  const go = (to) => {
    if (to === cur && !turn) return;
    if (busy.current) { queued.current = to; return; }
    if (to === cur) return;
    if (still()) { setCur(to); return; }
    busy.current = true;
    setTurn({ from: cur, to, dir: to > cur ? 1 : -1 });
  };

  useEffect(() => {
    if (!turn || !leaf.current) return;
    const tl = gsap.fromTo(leaf.current, { rotateY: 0 }, {
      rotateY: turn.dir > 0 ? -180 : 180, duration: 0.95, ease: 'power2.inOut',
      onComplete: () => {
        setCur(turn.to); setTurn(null); busy.current = false;
        if (queued.current !== null && queued.current !== turn.to) { const q = queued.current; queued.current = null; requestAnimationFrame(() => go(q)); } else queued.current = null;
      },
    });
    return () => tl.kill();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [turn]);

  const shown = turn ? turn.to : cur;
  const L = turn ? (turn.dir > 0 ? venues[turn.from] : venues[turn.to]) : venues[cur];
  const R = turn ? (turn.dir > 0 ? venues[turn.to] : venues[turn.from]) : venues[cur];
  const next = () => go((shown + 1) % venues.length);
  const prev = () => go((shown - 1 + venues.length) % venues.length);

  return (
    <section className="sec dine dark" id="dine" aria-labelledby="dine-h">
      <svg className="river-line" viewBox="0 0 400 1000" preserveAspectRatio="none" aria-hidden="true"><path d="M250 0C420 160 40 300 200 470S380 780 150 1000" pathLength="1" /></svg>
      <div className="in">
        <div className="dn-text">
          <h2 id="dine-h" data-rv>A flavour for every taste &amp; occasion</h2>
          <p>Wood-fired pizza, house-made gelati and candle-lit dinners by Mount Agung or the Wos River.</p>
          <div className="ribbons" role="tablist" aria-label="Dining venues">
            {venues.map((v, k) => (
              <button key={v.id} role="tab" aria-selected={k === shown} aria-controls="dine-book" className={k === shown ? 'on' : ''} onClick={() => go(k)} {...onTouch(() => go(k), 220)}>{v.name}</button>
            ))}
          </div>
          <div className="turners">
            <button className="lnk" onClick={prev}>Previous venue</button>
            <button className="lnk" onClick={next}>Next venue</button>
          </div>
        </div>
        <div
          className="book" id="dine-book" role="tabpanel" aria-live="polite" aria-label={venues[shown].name}
          onPointerDown={(e) => { sx.current = e.clientX; }}
          onPointerUp={(e) => { if (sx.current === null) return; const dx = e.clientX - sx.current; sx.current = null; if (Math.abs(dx) > 50) (dx < 0 ? next : prev)(); }}
          onKeyDown={(e) => { if (e.key === 'ArrowRight') next(); if (e.key === 'ArrowLeft') prev(); }}
        >
          <div className="pg pg-l" data-rp><Photo v={L} /><button className="edge-hit l" aria-label="Previous venue" onClick={prev} /></div>
          <div className="pg pg-r"><Text v={R} pick={turn ? null : pick} /><button className="edge-hit r" aria-label="Next venue" onClick={next} /></div>
          {turn && (
            <div ref={leaf} className={`leaf ${turn.dir > 0 ? 'fwd' : 'back'}`} aria-hidden="true">
              <div className="leaf-face lf-front">{turn.dir > 0 ? <Text v={venues[turn.from]} /> : <Photo v={venues[turn.from]} />}</div>
              <div className="leaf-face lf-back">{turn.dir > 0 ? <Photo v={venues[turn.to]} /> : <Text v={venues[turn.to]} />}</div>
              <div className="leaf-shade" />
            </div>
          )}
          <div className="spine" aria-hidden="true" />
        </div>
      </div>
    </section>
  );
}
