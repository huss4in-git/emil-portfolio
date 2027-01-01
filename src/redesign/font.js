/*
 * HELVETICA
 * Emil's font is Helvetica Now Display. It is a paid font, so it is not in the project: the site uses the Helvetica
 * (or Arial, or Roboto) that is already on the visitor's device, and spaces its letters so that every word comes out
 * as wide as in Emil's PDFs.
 * With licensed files, put them in the ./fonts folder: HelveticaNowDisplay-Regular.woff2 (menu, footer, big labels) and
 * HelveticaNowDisplay-Medium.woff2 (titles). .woff, .otf and .ttf work too. Nothing else to change, the spacing adjusts by itself.
 */
const files = import.meta.glob('./fonts/[Hh]elvetica*.{woff2,woff,otf,ttf}', { eager: true, query: '?url', import: 'default' });
const pick = (name) => ['.woff2', '.woff', '.otf', '.ttf'].map((end) => Object.keys(files).find((f) => f.toLowerCase().endsWith(name + end))).find(Boolean);
for (const [name, weight] of [['regular', '400'], ['medium', '500']]) {
  const file = pick(name); if (file) document.fonts.add(new FontFace('Helvetica Now Display', `url("${files[file]}")`, { weight, display: 'swap' }));
}

export const SANS = '"Helvetica Now Display","Helvetica Neue",Helvetica,Arial,sans-serif';
// how wide these words are in the PDFs, for a text size of 1
const PDF = {
  nav: [400, { EmilHassan: 4.989, Home: 2.595, Projects: 3.439, About: 2.566, Say: 1.626, Hello: 2.156 }],
  card: [500, { Pachakuth: 4.676, SouthWave: 5.092, Bermito: 3.524 }],
  foot: [400, { Email: 2.325, Instagram: 4.224, LinkedIn: 3.586, Behance: 3.764, rights: 2.35, reserved: 3.643 }],
  label: [400, { SOLON: 3.265, PACHAKUTH: 5.767, SOUTHWAVE: 5.962 }],
  number: [400, { '01/05': 2.443, '02/05': 2.658, '05/05': 2.695 }],
};
export const track = {};                 // letter spacing for each of them, in em; also --t-nav, --t-card, --t-foot for the stylesheet
const g = document.createElement('canvas').getContext('2d');
function fit() {
  for (const [name, [weight, words]] of Object.entries(PDF)) {
    g.font = `${weight} 100px ${SANS}`; let gap = 0, letters = 0;
    for (const [word, width] of Object.entries(words)) { gap += width - g.measureText(word).width / 100; letters += word.length; }
    track[name] = Math.round(Math.max(-0.07, Math.min(0.05, gap / letters)) * 1e4) / 1e4;
    document.documentElement.style.setProperty(`--t-${name}`, track[name] + 'em');
  }
}
fit(); document.fonts.addEventListener('loadingdone', fit);

// Draws a word with letter spacing, in px. Browsers that can't do that on a canvas get it letter by letter.
export function say(g, text, x, y, space, align = 0) {
  if (align) x -= (g.measureText(text).width + space * (text.length - 1)) * align;       // 0 left, .5 centre, 1 right
  if (!space) { g.fillText(text, x, y); return; }
  if ('letterSpacing' in g) { g.letterSpacing = space + 'px'; g.fillText(text, x, y); g.letterSpacing = '0px'; return; }
  for (let i = 0; i < text.length; i++) g.fillText(text[i], x + g.measureText(text.slice(0, i + 1)).width - g.measureText(text[i]).width + i * space, y);
}
