// Stanza: one line of the app's own sample lyrics ("Paint the quiet harbour, every lamp still
// burning"), drawn in three of its 23 styles at once, each word arriving as it is sung.
//   Kinetic type: the words light up one by one.
//   Departure Board: split-flap tiles clatter until HARBOUR lands.
//   Constellation: every word lights a star and joins the figure.
// The now-playing strip and the song's progress frame them.
import { C, F, stext as text, measure, r2 } from '../lib.mjs';

const LOOP = 7;
const pct = (n) => `${r2(n)}%`;
const WORDS = [['Paint', 'the', 'quiet'], ['harbour,']];
const BOARD = 'HARBOUR';
const STARS = [[30, 268, 'every'], [74, 240, 'lamp'], [118, 276, 'still'], [176, 248, 'burning']];
const at = (k) => 6 + k * 8; // % of the loop where word k is sung

let css = `
.stanza-a{animation-duration:${LOOP}s;animation-iteration-count:infinite;animation-timing-function:ease-out}
.stanza-fb{transform-box:fill-box;transform-origin:center}
.stanza-eq{transform-box:fill-box;transform-origin:bottom;animation:stanza-eq .9s ease-in-out infinite alternate}
@keyframes stanza-eq{from{transform:scaleY(.3)}to{transform:scaleY(1)}}
.stanza-prog{transform-box:fill-box;transform-origin:left;animation:stanza-prog ${LOOP}s linear infinite}
@keyframes stanza-prog{from{transform:scaleX(.08)}to{transform:scaleX(1)}}
`;
for (let k = 0; k < 8; k++) {
  css += `@keyframes stanza-w${k}{0%,${pct(at(k))}{opacity:.18}${pct(at(k) + 2)},90%{opacity:1}97%,100%{opacity:.18}}\n`;
}
// each flap flips a few times, then lands; the later tiles land later
for (let i = 0; i < BOARD.length; i++) {
  const land = 12 + i * 4;
  css += `@keyframes stanza-f${i}{0%{transform:scaleY(1)}${[1, 2, 3].map((n) => `${pct(land - 12 + n * 3)}{transform:scaleY(-1)}${pct(land - 12 + n * 3 + 1.5)}{transform:scaleY(1)}`).join('')}${pct(land)},100%{transform:scaleY(1)}}\n`;
  css += `@keyframes stanza-l${i}{0%,${pct(land)}{opacity:0}${pct(land + 1)},92%{opacity:1}97%,100%{opacity:0}}\n`;
}
STARS.forEach((_, k) => {
  const t = at(4 + k);
  css += `@keyframes stanza-s${k}{0%,${pct(t)}{opacity:.2;transform:scale(.6)}${pct(t + 2)}{opacity:1;transform:scale(1.5)}${pct(t + 5)},90%{opacity:1;transform:none}97%,100%{opacity:.2;transform:scale(.6)}}\n`;
  if (k) css += `@keyframes stanza-j${k}{0%,${pct(t)}{stroke-dashoffset:100}${pct(t + 4)},90%{stroke-dashoffset:0}97%,100%{stroke-dashoffset:100}}\n`;
});

const label = (str, y) => text(str, { font: F.bodyMedium, size: 11.5, x: 16, y, fill: C.ice });

function draw() {
  let s = '';
  // now playing
  s += `<rect x="12" y="14" width="196" height="28" rx="9" fill="${C.paper}" stroke="${C.rule}"/>` +
    `<circle cx="26" cy="28" r="3.6" fill="${C.accent}"/>` + text('Now playing', { font: F.bodySemi, size: 12, x: 36, y: 32, fill: C.ice });
  for (let b = 0; b < 6; b++) s += `<rect x="${158 + b * 7}" y="21" width="3.6" height="14" rx="1.8" fill="${C.ice}" class="stanza-eq" style="animation-delay:-${r2(b * 0.17)}s"/>`;

  // kinetic type
  s += label('Kinetic type', 62);
  let k = 0, y = 90;
  for (const line of WORDS) {
    let x = 16;
    for (const w of line) {
      s += `<g class="stanza-a" style="animation-name:stanza-w${k}">${text(w, { font: F.display, size: 23, x, y, fill: C.ink, tracking: -0.01 })}</g>`;
      x += measure(w, F.display, 23, -0.01) + 8;
      k++;
    }
    y += 29;
  }

  // departure board
  s += label('Departure board', 153);
  const tw = 24, th = 32, gap = 4, bx = 13, by = 162;
  for (let i = 0; i < BOARD.length; i++) {
    const x = bx + i * (tw + gap);
    s += `<rect x="${x}" y="${by}" width="${tw}" height="${th}" rx="3.5" fill="${C.paper}" stroke="${C.rule}"/>`;
    s += `<rect x="${x}" y="${by}" width="${tw}" height="${th / 2}" rx="3.5" fill="${C.deep}" opacity=".6" class="stanza-a" style="animation-name:stanza-f${i};animation-timing-function:linear;transform-box:fill-box;transform-origin:bottom"/>`;
    s += `<g class="stanza-a" style="animation-name:stanza-l${i}">${text(BOARD[i], { font: F.mono, size: 19, x: x + tw / 2, y: by + 23, fill: C.ink, anchor: 'middle' })}</g>`;
    s += `<path d="M${x} ${by + th / 2}h${tw}" stroke="${C.night}" stroke-width="1.2"/>`;
  }

  // constellation
  s += label('Constellation', 225);
  STARS.forEach(([x, sy, w], i) => {
    if (i) {
      const [px, py] = STARS[i - 1];
      s += `<path d="M${px} ${py}L${x} ${sy}" stroke="${C.haze}" stroke-width="1" stroke-dasharray="1.5 3.5"/>`;
      s += `<path d="M${px} ${py}L${x} ${sy}" stroke="${C.ice}" stroke-width="1.4" pathLength="100" stroke-dasharray="100" class="stanza-a" style="animation-name:stanza-j${i}"/>`;
    }
  });
  STARS.forEach(([x, sy, w], i) => {
    s += `<g class="stanza-a stanza-fb" style="animation-name:stanza-s${i}"><path d="M${x} ${sy - 6}L${x + 1.6} ${sy - 1.6}L${x + 6} ${sy}L${x + 1.6} ${sy + 1.6}L${x} ${sy + 6}L${x - 1.6} ${sy + 1.6}L${x - 6} ${sy}L${x - 1.6} ${sy - 1.6}Z" fill="${i === 3 ? C.accent2 : C.ink}"/></g>`;
    s += text(w, { font: F.body, size: 10.5, x, y: sy + 19, fill: C.ink2, anchor: i === 0 ? 'start' : i === 3 ? 'end' : 'middle' });
  });
  // a few background stars
  s += [[150, 226], [100, 300], [196, 296], [52, 302], [140, 312]].map(([x, yy]) => `<circle cx="${x}" cy="${yy}" r="1" fill="${C.ice}" opacity=".5"/>`).join('');

  // the song's progress
  s += `<rect x="16" y="322" width="188" height="3.5" rx="1.75" fill="${C.deep}"/><rect x="16" y="322" width="188" height="3.5" rx="1.75" fill="${C.accent}" class="stanza-prog"/>`;
  return s;
}

export default { css, draw };
