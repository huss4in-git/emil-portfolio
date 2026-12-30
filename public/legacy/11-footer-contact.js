
(function () {
  /* ---- edit these in one place ---- */
  var SITE = window.EMIL_SITE || {
    email: 'haznemil@gmail.com',
    endpoint: '',                                     // optional: a form endpoint (Formspree, Web3Forms...) so messages land in your inbox directly
    timeZone: 'Asia/Kolkata', tzLabel: 'IST',          // Emil's local time in the footer
    socials: [
      { n: 'Instagram', u: 'https://www.instagram.com/' },   // replace with the real profile links
      { n: 'LinkedIn',  u: 'https://www.linkedin.com/' },
      { n: 'Behance',   u: 'https://www.behance.net/' }
    ],
    areas: ['Brand strategy', 'Creative direction', 'Brand identity', 'Campaigns', 'Culture & community', 'Creative technology', 'Interactive experiences', 'TouchDesigner', 'Unity & spatial ideas', 'Content & storytelling']
  };
  // fill in anything an older site config (window.EMIL_SITE) doesn't set
  if (!SITE.email || /example\.com/.test(SITE.email)) SITE.email = 'haznemil@gmail.com';
  if (!SITE.timeZone) SITE.timeZone = 'Asia/Kolkata';
  if (!SITE.tzLabel) SITE.tzLabel = 'IST';
  if (SITE.socials) SITE.socials = SITE.socials.filter(function (x) { return !/^mailto:/.test(x.u); });
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }

  /* ---- footer: red band. Big line + buttons on the left, socials on the right,
         giant name filling the width, thin info bar at the bottom.
         Revealed from underneath as the page scrolls away ---- */
  var MONO = 'ui-monospace,SFMono-Regular,Menlo,monospace', SERIF = '"EB Garamond",Garamond,Georgia,serif';
  var CSS =
    '[data-footer]{background:#C70119!important;color:#fff;position:relative;padding:0!important;clip-path:inset(0 0 0 0);-webkit-clip-path:inset(0 0 0 0)}' +
    '.ft2{position:fixed;left:0;right:0;bottom:0;background:#C70119;color:#fff;display:flex;flex-direction:column;justify-content:space-between;padding:clamp(56px,9vh,112px) clamp(16px,3.3vw,48px) 0;box-sizing:border-box}' +
    '.ft2 a{color:#fff;text-decoration:none}' +
    '.ft2-top{display:grid;grid-template-columns:1fr auto;align-items:end;gap:clamp(24px,4vw,72px)}' +
    '.ft2-h{margin:0;font:400 clamp(34px,4.2vw,68px)/.95 ' + SERIF + ';letter-spacing:-.02em;color:#fff}' +
    '.ft2-btns{display:flex;flex-wrap:wrap;gap:12px;margin-top:clamp(24px,3.2vw,44px)}' +
    '.ft2-pill{display:inline-flex;align-items:center;gap:16px;padding:15px 24px;border:1px solid #fff;border-radius:999px;font:400 11px/1 ' + MONO + ';letter-spacing:.12em;text-transform:uppercase;transition:background .2s,color .2s}' +
    '.ft2-pill:hover,.ft2-pill:focus-visible{background:#fff;color:#C70119!important;outline:none}' +
    '.ft2-soc{list-style:none;margin:0;padding:0;font:400 clamp(22px,2.2vw,34px)/1.18 ' + SERIF + '}' +
    '.ft2-soc a:hover,.ft2-soc a:focus-visible,.ft2-bar a:hover,.ft2-bar a:focus-visible{text-decoration:underline;text-underline-offset:.18em}' +
    '.ft2-name{font:400 100px/.78 ' + SERIF + ';letter-spacing:-.035em;white-space:nowrap;margin:clamp(40px,8vh,96px) 0 0;padding-bottom:.05em;color:#fff}' +
    '.ft2-name span{display:inline-block}' +
    '.ft2-bar{display:flex;justify-content:space-between;align-items:center;gap:24px;flex-wrap:wrap;padding:16px 0 20px;font:400 11px/1.5 ' + MONO + ';letter-spacing:.06em;text-transform:uppercase}' +
    '.ft2-bar ul{list-style:none;margin:0;padding:0;display:flex;gap:clamp(16px,2vw,28px)}' +
    '.ft2-info{display:flex;gap:clamp(16px,2.4vw,40px);flex-wrap:wrap}' +
    '@media (max-width:700px){.ft2{padding-top:56px}.ft2-top{grid-template-columns:1fr;align-items:start}.ft2-soc{display:flex;gap:20px;font-size:20px}.ft2-pill{padding:13px 18px}.ft2-bar{flex-direction:column;align-items:flex-start;gap:12px}}';
  if (!document.getElementById('ft2-style')) {
    var st = document.createElement('style'); st.id = 'ft2-style'; st.textContent = CSS; document.head.appendChild(st);
  }

  var social = SITE.socials.map(function (s) {
    var ext = /^https?:/.test(s.u);
    return '<li><a href="' + esc(s.u) + '"' + (ext ? ' target="_blank" rel="noopener noreferrer"' : '') + '>' + esc(s.n) + '</a></li>';
  }).join('');
  // page links behave like the nav of whichever page the footer sits in
  var GO = {
    home: { about: '', works: '', notes: '' },
    ab:   { about: ' data-ab-go="stay"', works: ' data-ab-go="works"', notes: ' data-ab-go="notes"' },
    nt:   { about: ' data-nt-go="about"', works: ' data-nt-go="works"', notes: ' data-nt-go="stay"' }
  };
  function build(f) {
    var g = GO[f.closest('.ab') ? 'ab' : f.closest('.nt') ? 'nt' : 'home'];
    f.innerHTML =
      '<div class="ft2">' +
        '<div class="ft2-top">' +
          '<div>' +
            '<h2 class="ft2-h">Let\u2019s connect<br>some dots.</h2>' +
            '<div class="ft2-btns">' +
              '<a class="ft2-pill" href="#contact" data-contact="">Say hello <span aria-hidden="true">\u2192</span></a>' +
              '<a class="ft2-pill" href="mailto:' + esc(SITE.email) + '">Drop me an email <span aria-hidden="true">@</span></a>' +
              '<a class="ft2-pill" href="#works"' + g.works + '>See the work <span aria-hidden="true">\u2192</span></a>' +
            '</div>' +
          '</div>' +
          '<nav aria-label="Elsewhere"><ul class="ft2-soc">' + social + '</ul></nav>' +
        '</div>' +
        '<div class="ft2-name" aria-label="Emil Hassan"><span data-scramble>Emil Hassan</span></div>' +
        '<div class="ft2-bar">' +
          '<div class="ft2-info"><span>\u00a9' + new Date().getFullYear() + ' \u2014 Emil Hassan, Creative Director</span><span>' + esc(SITE.email) + '</span><span>Local time <span class="ft2-time">--:--:--</span></span></div>' +
          '<nav aria-label="Pages"><ul><li><a href="#about"' + g.about + '>About</a></li><li><a href="#notes"' + g.notes + '>Notes</a></li></ul></nav>' +
        '</div>' +
      '</div>';
  }
  var feet = [].slice.call(document.querySelectorAll('[data-footer]'));
  feet.forEach(build);

  // giant name: scale the type so "Emil Hassan" runs exactly edge to edge
  function fit() {
    feet.forEach(function (f) {
      var box = f.querySelector('.ft2'), name = f.querySelector('.ft2-name'), span = name && name.firstChild;
      if (!box || !span) return;
      var cs = getComputedStyle(box), inner = box.clientWidth - parseFloat(cs.paddingLeft) - parseFloat(cs.paddingRight);
      name.style.fontSize = '100px';
      var w = span.getBoundingClientRect().width;
      if (w > 0 && inner > 0) name.style.fontSize = (100 * inner / w).toFixed(2) + 'px';
    });
  }
  fit();
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(fit);
  addEventListener('resize', fit);

  // live local time
  var fmt;
  try { fmt = new Intl.DateTimeFormat('en-GB', { hour: '2-digit', minute: '2-digit', second: '2-digit', hour12: false, timeZone: SITE.timeZone }); } catch (e) { fmt = null; }
  function tick() {
    var t = fmt ? fmt.format(new Date()) + ' (' + SITE.tzLabel + ')' : '';
    [].forEach.call(document.querySelectorAll('.ft2-time'), function (el) { el.textContent = t; });
  }
  tick(); setInterval(tick, 1000);

  // reveal: the footer's contents are fixed to the bottom of the screen and the footer only
  // "cuts a window" onto them (clip-path), so the page above lifts away and uncovers it.
  // Pure CSS while scrolling, so it is as smooth as the scroll itself. The footer just needs
  // to be as tall as its contents:
  function sizeFeet() {
    feet.forEach(function (f) { var bar = f.firstElementChild; if (bar) f.style.height = bar.offsetHeight + 'px'; });
  }
  sizeFeet();
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(function () { fit(); sizeFeet(); });
  addEventListener('resize', function () { fit(); sizeFeet(); });
  // About / Notes open and close by switching classes on <html>; measure again once they are visible
  var moT = 0, moO = "";
  new MutationObserver(function () { var c = document.documentElement.className, o = /\bab-open\b/.test(c) + "|" + /\bnt-open\b/.test(c); if (o === moO) return; moO = o; clearTimeout(moT); moT = setTimeout(function () { fit(); sizeFeet(); }, 80); })
    .observe(document.documentElement, { attributes: true, attributeFilter: ['class'] });

  /* ---- say hello popup ---- */
  var root = document.documentElement, ct = document.getElementById('ct'), panel = document.getElementById('ctPanel');
  var form = document.getElementById('ctForm'), sendBtn = document.getElementById('ctSend'), status = document.getElementById('ctStatus'), doneText = document.getElementById('ctDoneText');
  if (!ct || !form) return;
  var reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  var isOpen = false, lastFocus = null, hideT = 0, held = [];

  function open() {
    if (isOpen) return;
    isOpen = true; clearTimeout(hideT); lastFocus = document.activeElement;
    ct.classList.remove('is-done'); status.textContent = ''; sendBtn.disabled = false;
    // everything behind the popup becomes inert, remembering what was already inert (About / Notes keep the home page inert)
    held = [];
    ['main', '#ab', '#nt', '#pv'].forEach(function (q) { var el = document.querySelector(q); if (el) { held.push([el, el.inert]); el.inert = true; } });
    root.classList.add('ct-open'); ct.classList.add('is-on'); ct.setAttribute('aria-hidden', 'false');
    ct.getBoundingClientRect(); ct.classList.add('is-open');
    var first = form.elements.name; if (first) first.focus({ preventScroll: true }); else panel.focus();
  }
  function close() {
    if (!isOpen) return;
    isOpen = false; ct.classList.remove('is-open');
    function done() {
      ct.classList.remove('is-on'); ct.setAttribute('aria-hidden', 'true'); root.classList.remove('ct-open');
      held.forEach(function (h) { h[0].inert = h[1]; }); held = [];
      if (lastFocus && lastFocus.focus) lastFocus.focus({ preventScroll: true });
    }
    if (reduce) done(); else hideT = setTimeout(done, 380);
  }
  document.addEventListener('click', function (e) {
    var a = e.target.closest('[data-contact]');
    if (a) { e.preventDefault(); open(); return; }
    if (isOpen && e.target.closest('[data-ct-close]')) { e.preventDefault(); close(); }
  });
  // Escape closes the popup only, not the page underneath
  addEventListener('keydown', function (e) {
    if (isOpen && e.key === 'Escape') { e.stopPropagation(); e.preventDefault(); close(); }
  }, true);
  if (location.hash === '#contact') document.addEventListener('loader:done', open);

  function finish(text) { doneText.textContent = text; ct.classList.add('is-done'); form.reset(); var b = ct.querySelector('.ct-done .ct-x'); if (b) b.focus({ preventScroll: true }); }
  form.addEventListener('submit', function (e) {
    e.preventDefault();
    var name = form.elements.name.value.trim(), email = form.elements.email.value.trim(), msg = form.elements.message.value.trim();
    if (form.elements.website.value) { finish('Thanks. Your message is on its way.'); return; }   // honeypot
    if (!name || !email || !msg) { status.textContent = 'Please fill in all three fields.'; return; }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) { status.textContent = 'That email address looks off.'; form.elements.email.focus(); return; }
    status.textContent = '';
    if (SITE.endpoint) {
      sendBtn.disabled = true; status.textContent = 'Sending…';
      fetch(SITE.endpoint, { method: 'POST', headers: { 'Content-Type': 'application/json', 'Accept': 'application/json' }, body: JSON.stringify({ name: name, email: email, message: msg }) })
        .then(function (r) { if (!r.ok) throw new Error(r.status); finish('Thanks, ' + name + '. Your message is on its way and I’ll reply soon.'); })
        .catch(function () { sendBtn.disabled = false; status.textContent = 'Couldn’t send that. Try again, or email ' + SITE.email + '.'; });
    } else {
      // no form service connected yet: hand the message to the visitor's email app, addressed to me
      location.href = 'mailto:' + SITE.email + '?subject=' + encodeURIComponent('Hello from ' + name) + '&body=' + encodeURIComponent(msg + '\n\n' + name + ' (' + email + ')');
      finish('Your email app should have opened with the message ready to send. If nothing happened, write to ' + SITE.email + ' directly.');
    }
  });
})();
