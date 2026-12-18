'use client';
import { useEffect, useState } from 'react';
import Hero from './Hero';
import Resort from './Resort';
import Rest from './Rest';
import Dine from './Dine';
import Pamper from './Pamper';
import Celebrate from './Celebrate';
import Offers from './Offers';
import Motion from './Motion';
import { contact } from '../lib/content';

const NAV = [['rest', 'Rest'], ['dine', 'Dine'], ['pamper', 'Pamper'], ['celebrate', 'Celebrate'], ['offers', 'Offers']];

export default function Site() {
  const [topic, setTopic] = useState('');
  const [menu, setMenu] = useState(false);
  useEffect(() => {
    document.documentElement.toggleAttribute('data-menu', menu);
    if (!menu) return undefined;
    const k = (e) => { if (e.key === 'Escape') setMenu(false); };
    addEventListener('keydown', k);
    return () => removeEventListener('keydown', k);
  }, [menu]);
  return (
    <>
      <Motion />
      <a className="skip" href="#resort">Skip to content</a>
      <header className="hdr">
        <a href="#top" className="logo" aria-label="SereS Springs Resort & Spa, back to top"><img src="/img/logo-white.png" alt="SereS Hotels & Resorts" width="1298" height="948" /></a>
        <nav id="main-nav" className={menu ? 'open' : ''} aria-label="Main">
          {NAV.map(([id, l]) => <a key={id} href={`#${id}`} onClick={() => setMenu(false)}>{l}</a>)}
        </nav>
        <a className="btn sm hdr-cta" href="#offers">Book direct</a>
        <button className="menu-btn" aria-expanded={menu} aria-controls="main-nav" onClick={() => setMenu(!menu)}>{menu ? 'Close' : 'Menu'}</button>
      </header>
      <main>
        <Hero />
        <Resort />
        <Rest pick={setTopic} />
        <Dine pick={setTopic} />
        <Pamper pick={setTopic} />
        <Celebrate pick={setTopic} />
        <Offers topic={topic} setTopic={setTopic} />
      </main>
      <footer className="ftr">
        <img src="/img/logo-white.png" alt="SereS Hotels & Resorts" width="1298" height="948" loading="lazy" />
        <address>
          <span>{contact.address}</span>
          <a href={`tel:${contact.tel}`}>{contact.phone}</a>
          <a href={`mailto:${contact.email}`}>{contact.email}</a>
          <a className="wa" href={`https://wa.me/${contact.wa}`} target="_blank" rel="noopener noreferrer">WhatsApp {contact.waLabel}</a>
        </address>
        <div className="ftr-end">
          <a href={contact.ig} target="_blank" rel="noopener noreferrer">Instagram</a>
          <a href={contact.fb} target="_blank" rel="noopener noreferrer">Facebook</a>
          <span>© 2026 SereS Springs Resort &amp; Spa Singakerta</span>
        </div>
      </footer>
    </>
  );
}
