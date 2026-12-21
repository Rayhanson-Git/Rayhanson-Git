// Enigma MCP: how a search works in Full. The same candidate notes run through three rankings,
// words (BM25L), meaning (stored passage vectors) and each note's best passage; reciprocal rank
// fusion merges the three lists by position, and the hit names the passage that matched. Each note
// keeps its own mark through the lanes, so the reshuffle reads at a glance.
import { C, F, text, measure, r2 } from '../lib.mjs';

const LOOP = 8;
const pct = (n) => `${r2(n)}%`;
// four candidate notes, each with a mark and a colour
const NOTES = [C.accent2, C.ink, C.ice, C.haze];
const LANES = [['Words', [1, 0, 3, 2]], ['Meaning', [0, 2, 1, 3]], ['Passage', [0, 1, 2, 3]]];
const FUSED = [0, 1, 2]; // the merged top three: note 0 first
const LX = [42, 110, 178], LY = 92, ROW = 19;
const FX = 110, FY = 208;

let css = `
.enigma-a{animation-duration:${LOOP}s;animation-iteration-count:infinite;animation-timing-function:cubic-bezier(.2,.9,.3,1)}
.enigma-fb{transform-box:fill-box;transform-origin:center}
.enigma-flow{stroke-dasharray:4 96;animation:enigma-flow 2.4s linear infinite}
@keyframes enigma-flow{from{stroke-dashoffset:100}to{stroke-dashoffset:0}}
.enigma-caret{animation:enigma-caret 1.1s steps(2,start) infinite}@keyframes enigma-caret{to{visibility:hidden}}
@keyframes enigma-spin{to{transform:rotate(360deg)}}
@keyframes enigma-hit{0%,58%{opacity:0;transform:translateY(-8px)}64%,92%{opacity:1;transform:none}98%,100%{opacity:0}}
@keyframes enigma-pass{0%,66%{transform:scaleX(0)}74%,92%{transform:scaleX(1)}98%,100%{transform:scaleX(0)}}
@keyframes enigma-fuse{0%,44%{transform:scale(1)}50%{transform:scale(1.25)}56%,100%{transform:scale(1)}}
`;
// rows drop into each lane, lane by lane
LANES.forEach((_, l) => {
  for (let r = 0; r < 4; r++) {
    const t = 6 + l * 7 + r * 2.5;
    css += `@keyframes enigma-r${l}${r}{0%,${pct(t)}{opacity:0;transform:translateY(-10px)}${pct(t + 5)},92%{opacity:1;transform:none}98%,100%{opacity:0}}\n`;
  }
});

const mark = (k, x, y, r) => k === 0 ? `<circle cx="${x}" cy="${y}" r="${r}" fill="${NOTES[0]}"/>`
  : k === 1 ? `<rect x="${r2(x - r * 0.85)}" y="${r2(y - r * 0.85)}" width="${r2(r * 1.7)}" height="${r2(r * 1.7)}" rx="1" fill="${NOTES[1]}"/>`
  : k === 2 ? `<path d="M${x} ${r2(y - r * 1.1)}L${r2(x + r * 1.1)} ${y}L${x} ${r2(y + r * 1.1)}L${r2(x - r * 1.1)} ${y}Z" fill="${NOTES[2]}"/>`
  : `<path d="M${x} ${r2(y - r)}L${r2(x + r * 1.05)} ${r2(y + r * 0.8)}H${r2(x - r * 1.05)}Z" fill="${NOTES[3]}"/>`;

function draw() {
  let s = '';
  // the question
  s += `<rect x="12" y="14" width="196" height="30" rx="15" fill="${C.paper}" stroke="${C.haze}" stroke-width="1.2"/>`;
  s += `<circle cx="29" cy="29" r="5.5" stroke="${C.ice}" stroke-width="1.6"/><path d="M33 33l4.5 4.5" stroke="${C.ice}" stroke-width="1.6" stroke-linecap="round"/>`;
  s += text('search_vault', { font: F.mono, size: 10, x: 44, y: 32.5, fill: C.ink, tracking: 0.02 });
  s += text('“night job”', { font: F.mono, size: 10, x: 124, y: 32.5, fill: C.ice });
  s += `<rect x="${r2(126 + measure('“night job”', F.mono, 10))}" y="23" width="1.6" height="12" fill="${C.accent2}" class="enigma-caret"/>`;
  // the question fans out to three lanes
  for (const x of LX) {
    s += `<path d="M110 44C110 56 ${x} 52 ${x} 66" stroke="${C.haze}" stroke-width="1.2"/>`;
    s += `<path d="M110 44C110 56 ${x} 52 ${x} 66" stroke="${C.ink}" stroke-width="2" stroke-linecap="round" pathLength="100" class="enigma-flow"/>`;
  }
  // the lanes
  LANES.forEach(([name, order], l) => {
    const x = LX[l];
    s += `<rect x="${x - 30}" y="${LY - 24}" width="60" height="${ROW * 4 + 30}" rx="9" fill="${C.paper}" stroke="${C.rule}"/>`;
    s += text(name, { font: F.bodySemi, size: 11.5, x, y: LY - 9, fill: C.ice, anchor: 'middle' });
    order.forEach((k, r) => {
      const y = LY + r * ROW;
      s += `<g class="enigma-a" style="animation-name:enigma-r${l}${r}">` +
        text(String(r + 1), { font: F.bodyMedium, size: 10, x: x - 21, y: y + 3.5, fill: C.haze }) +
        mark(k, x - 6, y, 4.2) +
        `<rect x="${x + 3}" y="${y - 2}" width="${[20, 16, 12, 9][r]}" height="4" rx="2" fill="${C.haze}"/></g>`;
    });
    // rank lists run down into the fusion
    s += `<path d="M${x} ${LY + ROW * 4 - 6}C${x} ${FY - 22} ${FX} ${FY - 30} ${FX} ${FY - 15}" stroke="${C.haze}" stroke-width="1.2"/>`;
    s += `<path d="M${x} ${LY + ROW * 4 - 6}C${x} ${FY - 22} ${FX} ${FY - 30} ${FX} ${FY - 15}" stroke="${C.ice}" stroke-width="2" stroke-linecap="round" pathLength="100" class="enigma-flow" style="animation-delay:-${r2(l * 0.5)}s"/>`;
  });
  // reciprocal rank fusion
  s += `<g class="enigma-a enigma-fb" style="animation-name:enigma-fuse"><circle cx="${FX}" cy="${FY}" r="15" fill="${C.paper2}" stroke="${C.ink}" stroke-width="1.6"/>` +
    text('RRF', { font: F.bodySemi, size: 10.5, x: FX, y: FY + 3.8, fill: C.ink, anchor: 'middle' }) + `</g>`;
  s += `<circle cx="${FX}" cy="${FY}" r="21" stroke="${C.ice}" stroke-dasharray="2 4" class="enigma-fb" style="animation:enigma-spin 12s linear infinite"/>`;
  s += `<path d="M${FX} ${FY + 15}V${FY + 30}" stroke="${C.haze}" stroke-width="1.2"/>`;
  // one list, and the passage that matched
  const ry = 250;
  FUSED.forEach((k, r) => {
    const y = ry + r * 24;
    const top = r === 0;
    let row = `<rect x="14" y="${y - 10}" width="192" height="20" rx="6" fill="${top ? C.deep : C.paper}" stroke="${top ? C.haze : C.rule}"/>` +
      text(`#${r + 1}`, { font: F.bodySemi, size: 11, x: 22, y: y + 4, fill: top ? C.ink : C.haze }) +
      mark(k, 46, y, 4.2) + `<rect x="56" y="${y - 2}" width="${[64, 52, 44][r]}" height="4" rx="2" fill="${top ? C.ice : C.haze}"/>`;
    if (top) row += text('§ 3', { font: F.bodySemi, size: 11, x: 196, y: y + 4, fill: C.accent2, anchor: 'end' });
    s += top ? `<g class="enigma-a" style="animation-name:enigma-hit">${row}</g>` : row;
  });
  // the passage itself, highlighted under the hit
  s += `<rect x="128" y="${ry - 2}" width="44" height="4" rx="2" fill="${C.accent2}" class="enigma-a" style="animation-name:enigma-pass;transform-box:fill-box;transform-origin:left"/>`;
  s += text('One list, a passage per hit', { font: F.bodyMedium, size: 12, x: 110, y: 331, fill: C.ice, anchor: 'middle' });
  return s;
}

export default { css, draw };
