import React from 'react';
import { PROJECT_COUNT } from './data.js';

export default function Nav({ current, onContact }) {
  const at = (n) => (current === n ? { 'aria-current': 'page' } : {});
  return (
    <header className="nav">
      <a className="logo" href="#home">©EmilHassan</a>
      <nav aria-label="Main">
        <a href="#home" {...at('home')}>Home</a>
        <span><a href="#projects" {...at('projects')}>Projects</a><sup>({PROJECT_COUNT})</sup></span>
        <a href="#about" {...at('about')}>About</a>
      </nav>
      <a className="hello" href="#contact" onClick={onContact}>Say Hello</a>
    </header>
  );
}
