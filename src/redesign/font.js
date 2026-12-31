/*
 * HELVETICA NOW DISPLAY
 * Put Emil's font file in the ./fonts folder. Its name must start with "Helvetica"
 * and end in .woff2, .woff, .otf or .ttf, for example HelveticaNowDisplay-Medium.woff2
 * Nothing else to change. Without the file, the site shows Helvetica Neue or Arial.
 */
const files = import.meta.glob('./fonts/[Hh]elvetica*.{woff2,woff,otf,ttf}', { eager: true, query: '?url', import: 'default' });
const all = Object.keys(files), best = ['.woff2', '.woff', '.otf', '.ttf'].map((end) => all.find((f) => f.endsWith(end))).find(Boolean);
if (best) document.fonts.add(new FontFace('Helvetica Now Display', `url("${files[best]}")`, { weight: '400 500', display: 'swap' }));
