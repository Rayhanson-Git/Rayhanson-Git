// Enigma MCP, the flagship card: the whole system in one panel (700 x 377).
// Five agents connect at once, each to the same server and its 25 tools; reads and writes travel
// both ways. Behind the server the vault grows note by note into a graph you can open in Obsidian,
// and along the bottom the nightly run steps through its jobs: snapshot, index, filing, health,
// report, embed. Positions come from a fixed seed, so every build draws the same vault.
import { C, F, stext as text, r2 } from '../lib.mjs';

const LOOP = 14;
const pct = (n) => `${r2(n)}%`;
const AGENTS = [78, 134, 190, 246, 302].map((y) => [52, y]);
const SX = 236, SY = 190; // the server
const GX = 512, GY = 186; // the vault

// a small deterministic generator
let seed = 20261207;
const rnd = () => { seed = (seed * 1103515245 + 12345) % 2147483648; return seed / 2147483648; };
const NODES = [];
while (NODES.length < 38) {
  const a = rnd() * Math.PI * 2, d = Math.sqrt(rnd());
  const x = r2(GX + Math.cos(a) * d * 150), y = r2(GY + Math.sin(a) * d * 104);
  if (NODES.every(([px, py]) => Math.hypot(px - x, py - y) > 25)) NODES.push([x, y]);
}
// grow outward from the middle, the way a vault fills
NODES.sort((p, q) => Math.hypot(p[0] - GX, p[1] - GY) - Math.hypot(q[0] - GX, q[1] - GY));
const EDGES = [];
NODES.forEach(([x, y], i) => {
  if (!i) return;
  const near = NODES.slice(0, i).map(([px, py], j) => [Math.hypot(px - x, py - y), j]).sort((p, q) => p[0] - q[0]);
  EDGES.push([near[0][1], i]);
  if (i % 3 === 0 && near[1]) EDGES.push([near[1][1], i]);
});
const born = (i) => 4 + (i / NODES.length) * 58; // % of the loop when note i appears
const NIGHT = ['Snapshot', 'Index', 'Filing', 'Health', 'Report', 'Embed'];

let css = `
.ew-a{animation-duration:${LOOP}s;animation-iteration-count:infinite;animation-timing-function:cubic-bezier(.2,.9,.3,1)}
.ew-fb{transform-box:fill-box;transform-origin:center}
.ew-flow{stroke-dasharray:3 97;animation:ew-flow 3.2s linear infinite}
.ew-back{stroke-dasharray:3 97;animation:ew-flow 3.2s linear infinite reverse}
@keyframes ew-flow{from{stroke-dashoffset:100}to{stroke-dashoffset:0}}
.ew-tools{transform-box:view-box;transform-origin:${SX}px ${SY}px;animation:ew-spin 10s steps(25) infinite}
.ew-ring{transform-box:view-box;transform-origin:${SX}px ${SY}px;animation:ew-spin 40s linear infinite reverse}
@keyframes ew-spin{to{transform:rotate(360deg)}}
.ew-pulse{animation:ew-pulse 3.2s ease-in-out infinite}
@keyframes ew-pulse{0%,100%{opacity:.25}50%{opacity:1}}
.ew-moon{animation:ew-moon 6s ease-in-out infinite alternate}@keyframes ew-moon{to{transform:translateY(-3px)}}
`;
NODES.forEach((_, i) => {
  const t = born(i);
  css += `@keyframes ew-n${i}{0%,${pct(t)}{opacity:0;transform:scale(.2)}${pct(t + 2)}{opacity:1;transform:scale(1.6)}${pct(t + 4)},94%{opacity:1;transform:none}98%,100%{opacity:0;transform:scale(.2)}}\n`;
});
EDGES.forEach(([, b], i) => {
  const t = born(b);
  css += `@keyframes ew-e${i}{0%,${pct(t)}{stroke-dashoffset:100}${pct(t + 3)},94%{stroke-dashoffset:0}98%,100%{stroke-dashoffset:100}}\n`;
});
// the night's six jobs, one after another
const N0 = 8, NS = 13, STEP = 88;
css += `@keyframes ew-night{0%{transform:translateX(0)}${NIGHT.map((_, k) => `${pct(N0 + k * NS)}{transform:translateX(${k * STEP}px)}`).join('')}${pct(N0 + 5 * NS + 10)}{transform:translateX(${5 * STEP}px)}100%{transform:translateX(0)}}\n`;

function draw() {
  let s = '';
  // ---- agents
  s += text('Agents, all at once', { font: F.bodySemi, size: 18, x: 22, y: 34, fill: C.ice });
  const glyphs = [
    (x, y) => `<circle cx="${x}" cy="${y}" r="5" fill="${C.ink}"/>`,
    (x, y) => `<rect x="${x - 4.5}" y="${y - 4.5}" width="9" height="9" rx="1.5" fill="${C.ink}"/>`,
    (x, y) => `<path d="M${x} ${y - 6}L${x + 6} ${y}L${x} ${y + 6}L${x - 6} ${y}Z" fill="${C.ink}"/>`,
    (x, y) => `<path d="M${x} ${y - 5.5}L${x + 6} ${y + 4.5}H${x - 6}Z" fill="${C.ink}"/>`,
    (x, y) => `<path d="M${x - 5} ${y}h10M${x} ${y - 5}v10" stroke="${C.ink}" stroke-width="2.4" stroke-linecap="round"/>`,
  ];
  AGENTS.forEach(([x, y], i) => {
    const d = `M${x + 20} ${y}C${x + 90} ${y} ${SX - 90} ${SY} ${SX - 46} ${SY}`;
    s += `<path d="${d}" stroke="${C.haze}" stroke-width="1.2" opacity=".8"/>`;
    s += `<path d="${d}" pathLength="100" stroke="${C.ink}" stroke-width="2.2" stroke-linecap="round" class="ew-flow" style="animation-delay:-${r2(i * 0.64)}s"/>`;
    s += `<path d="${d}" pathLength="100" stroke="${C.accent2}" stroke-width="2.2" stroke-linecap="round" class="ew-back" style="animation-delay:-${r2(1.6 + i * 0.9)}s"/>`;
    s += `<rect x="${x - 20}" y="${y - 20}" width="40" height="40" rx="12" fill="${C.paper}" stroke="${C.haze}" stroke-width="1.3"/>` + glyphs[i](x, y);
    s += `<circle cx="${x + 20}" cy="${y}" r="2.6" fill="${C.ice}" class="ew-pulse" style="animation-delay:-${r2(i * 0.5)}s"/>`;
  });

  // ---- the server: one binary, 25 tools around it
  let ticks = '';
  for (let t = 0; t < 25; t++) {
    const a = (t / 25) * Math.PI * 2 - Math.PI / 2;
    ticks += `M${r2(SX + Math.cos(a) * 52)} ${r2(SY + Math.sin(a) * 52)}L${r2(SX + Math.cos(a) * 59)} ${r2(SY + Math.sin(a) * 59)}`;
  }
  s += `<path d="${ticks}" stroke="${C.haze}" stroke-width="2.4" stroke-linecap="round"/>`;
  s += `<g class="ew-tools"><path d="M${SX} ${SY - 52}V${SY - 59}" stroke="${C.accent2}" stroke-width="2.8" stroke-linecap="round"/></g>`;
  s += `<circle cx="${SX}" cy="${SY}" r="68" stroke="${C.ice}" stroke-dasharray="1.5 6" opacity=".7" class="ew-ring"/>`;
  s += `<circle cx="${SX}" cy="${SY}" r="44" fill="${C.paper2}" stroke="${C.ice}" stroke-width="1.6"/>`;
  s += text('Enigma', { font: F.displayBold, size: 19, x: SX, y: SY + 2, fill: C.ink, anchor: 'middle' });
  s += text('25 tools', { font: F.bodyMedium, size: 13.5, x: SX, y: SY + 19, fill: C.ice, anchor: 'middle' });
  s += text('One Rust binary', { font: F.bodyMedium, size: 16, x: SX, y: SY + 94, fill: C.ice, anchor: 'middle' });

  // ---- server to vault
  const vd = `M${SX + 46} ${SY}C${SX + 110} ${SY} ${GX - 170} ${GY} ${GX - 40} ${GY}`;
  s += `<path d="${vd}" stroke="${C.haze}" stroke-width="1.6"/>`;
  s += `<path d="${vd}" pathLength="100" stroke="${C.ink}" stroke-width="2.6" stroke-linecap="round" class="ew-flow"/>`;
  s += `<path d="${vd}" pathLength="100" stroke="${C.ice}" stroke-width="2.6" stroke-linecap="round" class="ew-back" style="animation-delay:-1.6s"/>`;

  // ---- the vault, growing note by note
  s += `<ellipse cx="${GX}" cy="${GY}" rx="172" ry="124" stroke="${C.deep}" stroke-dasharray="1 7"/>`;
  s += text('Plain notes in Obsidian', { font: F.bodySemi, size: 18, x: 680, y: 34, fill: C.ice, anchor: 'end' });
  EDGES.forEach(([a, b], i) => {
    s += `<path d="M${NODES[a][0]} ${NODES[a][1]}L${NODES[b][0]} ${NODES[b][1]}" stroke="${C.haze}" stroke-width="1.1" pathLength="100" stroke-dasharray="100" class="ew-a" style="animation-name:ew-e${i};animation-timing-function:ease-out"/>`;
  });
  NODES.forEach(([x, y], i) => {
    const r = i === 0 ? 7 : i < 6 ? 4.6 : i % 4 === 0 ? 2.4 : 3.4;
    const fill = i === 0 ? C.accent : i < 6 ? C.ink : i % 4 === 0 ? C.haze : C.ice;
    s += `<circle cx="${x}" cy="${y}" r="${r}" fill="${fill}" class="ew-a ew-fb" style="animation-name:ew-n${i}"/>`;
  });
  s += `<circle cx="${NODES[0][0]}" cy="${NODES[0][1]}" r="14" stroke="${C.accent2}" class="ew-pulse"/>`;

  // ---- the night
  const ny = 374;
  s += `<path d="M20 ${ny - 34}H680" stroke="${C.rule}"/>`;
  s += `<g class="ew-moon"><path d="M31 ${ny - 15}a9 9 0 1 0 9 13a7 7 0 1 1 -9 -13z" fill="${C.ink}"/></g>`;
  s += text('Every night', { font: F.bodySemi, size: 17, x: 50, y: ny + 1, fill: C.ice });
  const x0 = 168;
  s += `<path d="M${x0} ${ny - 4}H${x0 + 5 * STEP + 70}" stroke="${C.deep}" stroke-width="2"/>`;
  s += `<g class="ew-a" style="animation-name:ew-night;animation-timing-function:cubic-bezier(.6,0,.3,1)"><rect x="${x0 - 8}" y="${ny - 19}" width="${STEP - 6}" height="30" rx="15" fill="${C.deep}" stroke="${C.haze}"/></g>`;
  NIGHT.forEach((job, k) => {
    const x = x0 + k * STEP;
    s += `<circle cx="${x + 4}" cy="${ny - 4}" r="3.2" fill="${k === 5 ? C.accent2 : C.ice}"/>`;
    s += text(job, { font: F.bodyMedium, size: 15.5, x: x + 13, y: ny + 1, fill: C.ink });
  });
  return s;
}

export default { css, draw };
