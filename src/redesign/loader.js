/* Red braille loader, exactly as in Emil's prototype. Runs once, on the first load. */
export function runLoader(onOpen) {
  const RED = '#AD1F23', WORD = [...'emilhassan'];
  const DOTS = { e: [1, 5], h: [1, 2, 5], m: [1, 3, 4], i: [2, 4], l: [1, 2, 3], a: [1], s: [2, 3, 4], n: [1, 3, 4, 5] };
  const cv = document.createElement('canvas'); cv.setAttribute('aria-hidden', 'true');
  cv.style.cssText = 'position:fixed;left:0;top:0;width:100%;height:100%;z-index:9999;touch-action:none';
  document.body.appendChild(cv);
  const c = cv.getContext('2d'), root = document.documentElement; root.style.overflow = 'hidden';
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const seg = (t, a, d) => Math.min(1, Math.max(0, (t - a) / d));
  const io = (x) => (x < 0.5 ? 8 * x * x * x * x : 1 - Math.pow(-2 * x + 2, 4) / 2);
  const out = (x) => 1 - Math.pow(1 - x, 3), lerp = (a, b, x) => a + (b - a) * x;
  let W, H, start, dead = false, opened = false;
  const size = () => { const r = Math.min(devicePixelRatio || 1, 2); W = innerWidth; H = innerHeight; cv.width = W * r; cv.height = H * r; c.setTransform(r, 0, 0, r, 0, 0); };
  const cell = (ch, x, y, u, r, t, delay) => DOTS[ch].forEach((d, j) => {
    const p = out(seg(t, delay + j * 0.06, 0.45)); if (!p) return;
    c.beginPath(); c.arc(x + ((d > 3) - 0.5) * u, y + ((d - 1) % 3 - 1) * u, r * p, 0, 7); c.fill();
  });
  function content(t) {
    const em = Math.max(56, Math.min(120, W * 0.078)), m = io(seg(t, 1.25, 0.9));
    c.font = em + 'px "EB Garamond", serif';
    const pitch = c.measureText('EmilHassan').width / 10, u = em * 0.15, r = em * 0.042; c.fillStyle = '#fff';
    WORD.forEach((ch, i) => {
      const x = W / 2 + (i - 4.5) * pitch, k = i === 0 ? 0 : i === 4 ? 1 : -1;
      if (k < 0) cell(ch, x, H / 2, u, r, t, 1.65 + i * 0.06);
      else { const z = lerp(1.8, 1, m); cell(ch, lerp(W / 2 + (k - 0.5) * pitch * 1.8, x, m), H / 2, u * z, r * z, t, 0.15 + k * 0.25); }
    });
    const p = io(seg(t, 0.1, 2.75));
    c.font = '20px "EB Garamond", serif'; c.textAlign = 'center'; c.textBaseline = 'bottom';
    c.fillText(Math.round(p * 100) + '%', W / 2, H - 34); c.fillRect(0, H - 4, W * p, 4);
  }
  const finish = () => { if (dead) return; dead = true; if (!opened) onOpen?.(); cv.remove(); root.style.overflow = ''; removeEventListener('resize', size); };
  function frame(now) {
    if (dead) return; start ??= now;
    const t = (now - start) / 1000, line = io(seg(t, 3, 0.8)), open = io(seg(t, 3.75, 1.1));
    if (t > 3.8 && !opened) { opened = true; onOpen?.(); }
    const mid = H / 2, gap = H * 0.018 * Math.min(1, line * 3), x = W * line; c.clearRect(0, 0, W, H);
    [-1, 1].forEach((side) => {
      c.save(); c.translate(0, side * open * (mid + 4)); const end = side < 0 ? 0 : H, edge = mid + side * gap;
      c.beginPath(); c.moveTo(0, end); c.lineTo(W, end); c.lineTo(W, mid); c.lineTo(x, mid); c.lineTo(x, edge); c.lineTo(0, edge); c.closePath(); c.clip();
      c.fillStyle = RED; c.fillRect(0, 0, W, H); content(t); c.restore();
    });
    if (t < 4.9) requestAnimationFrame(frame); else finish();
  }
  size(); addEventListener('resize', size);
  if (still) { c.fillStyle = RED; c.fillRect(0, 0, W, H); content(9); setTimeout(finish, 900); } else requestAnimationFrame(frame);
  return finish;
}
