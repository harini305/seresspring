'use client';
import { useState } from 'react';
import { rooms } from '../lib/content';

export default function Rest({ pick }) {
  const [tap, setTap] = useState('');
  return (
    <section className="sec rest" id="rest" aria-labelledby="rest-h">
      <div className="in">
        <div className="rest-head">
          <h2 id="rest-h" data-rv>A blissful bed for every guest</h2>
          <p>Deluxe and Premium rooms and private pool garden villas, each designed with elegance for two adults.</p>
        </div>
        <div className="cards">
          {rooms.map((r) => (
            <article
              key={r.id}
              className={`flip ${tap === r.id ? 'tap' : ''}`}
              tabIndex={0}
              aria-label={`${r.name}. Turn the card for details.`}
              onClick={(e) => { if (!e.target.closest('a') && matchMedia('(hover: none)').matches) setTap(tap === r.id ? '' : r.id); }}
              onKeyDown={(e) => { if (e.key === 'Enter' && e.target === e.currentTarget) setTap(tap === r.id ? '' : r.id); }}
            >
              <div className="flip-in">
                <div className="face front">
                  <figure data-rp><img src={r.img} alt={r.name} loading="lazy" decoding="async" /></figure>
                  <div className="cap">
                    <h3>{r.name}</h3>
                    <p>{r.line}</p>
                  </div>
                </div>
                <div className="face back">
                  <img src={r.back} alt="" loading="lazy" decoding="async" />
                  <div className="back-in">
                    <h3>{r.name}</h3>
                    <p className="facts">{r.facts.join(' · ')}</p>
                    <ul>{r.feats.map((f) => <li key={f}>{f}</li>)}</ul>
                    <a className="btn" href="#offers" onClick={() => pick(`Stay: ${r.name}`)}>Enquire for this room</a>
                  </div>
                </div>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
