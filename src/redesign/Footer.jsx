import React from 'react';
import { contact } from './data.js';

export default function Footer() {
  return (
    <footer>
      <div data-rule />
      <div className="foot"><span>© EmilHassan. All rights reserved</span>
        <ul>{contact.links.map(([n, u]) => <li key={n}><a href={u} target={u.startsWith('http') ? '_blank' : undefined} rel="noreferrer">{n}</a></li>)}</ul></div>
    </footer>
  );
}
