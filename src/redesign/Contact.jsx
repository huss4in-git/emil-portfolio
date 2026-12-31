import React, { useEffect, useRef, useState } from 'react';
import { contact } from './data.js';

// The page steps back onto red while a white card slides up from below; then its text arrives piece by piece.
// Closing runs it all backwards. Timing lives in styles.css, --d is the delay of each piece.
export default function Contact({ open, onClose }) {
  const box = useRef(null), last = useRef(null), [time, setTime] = useState('');
  useEffect(() => {
    const tick = () => setTime(new Intl.DateTimeFormat('en-US', { hour: 'numeric', minute: '2-digit', timeZone: contact.timeZone }).format(new Date()) + ' IST');
    tick(); const t = setInterval(tick, 10000); return () => clearInterval(t);
  }, []);
  useEffect(() => {
    const root = document.documentElement; root.classList.toggle('contact', open);
    if (!open) { last.current?.focus?.({ preventScroll: true }); return; }
    last.current = document.activeElement; box.current.focus({ preventScroll: true });
    const key = (e) => {
      if (e.key === 'Escape') onClose();
      if (e.key !== 'Tab') return;
      const f = [...box.current.querySelectorAll('a,button')].filter((e) => e.offsetParent), i = f.indexOf(document.activeElement);
      if (e.shiftKey ? i <= 0 : i === f.length - 1) { e.preventDefault(); f[e.shiftKey ? f.length - 1 : 0].focus(); }
    };
    addEventListener('keydown', key); return () => removeEventListener('keydown', key);
  }, [open]);
  return (
    <div id="contact" data-ui onClick={(e) => { if (e.target === e.currentTarget) onClose(); }}>
      <div className="sheet" role="dialog" aria-modal="true" aria-label="Contact" tabIndex={-1} ref={box}>
        <div className="row it" style={{ '--d': '.35s' }}><span>Say Hello</span><button type="button" onClick={onClose}>Close</button></div>
        <ul className="go">{[['Home', '#home'], ['Projects', '#projects'], ['About', '#about']].map(([n, u], i) => <li key={n} className="it" style={{ '--d': `${0.42 + i * 0.04}s` }}><a href={u} onClick={onClose}>{n}</a></li>)}</ul>
        <p className="it" style={{ '--d': '.385s' }}>{contact.text}</p>
        <div className="line" />
        <div className="cols">
          <ul>{contact.links.map(([n, u], i) => <li key={n} className="it" style={{ '--d': `${0.435 + i * 0.04}s` }}><a href={u} target={u.startsWith('http') ? '_blank' : undefined} rel="noreferrer">{n}</a></li>)}</ul>
          <div><div className="it" style={{ '--d': '.565s' }}>{contact.place}</div><div className="time it" style={{ '--d': '.6s' }}><i />{time}</div></div>
          <div className="copy it" style={{ '--d': '.64s' }}>© EmilHassan. All rights reserved</div>
        </div>
      </div>
    </div>
  );
}
