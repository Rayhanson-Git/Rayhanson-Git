// Morpheus: Hermes reads back your conversations once a day, while it is quiet, and proposes the few
// facts worth keeping. Each one waits with the sentence you wrote and its date, until you press Save
// or Skip. Here the night sky turns over the review, one proposal waits on its card, the pointer
// presses Save, the fact lands in memory (the meter takes a notch), and the four stages of a review
// (Read, Find, Your call, Save) step along underneath. The fact and quote are made-up examples, as on
// the project's own page.
import { C, F, stext as text, r2 } from '../lib.mjs';

const LOOP = 10;
const pct = (n) => `${r2(n)}%`;
// stage timings (% of the loop)
const READ = 0, FIND = 14, CALL = 28, PRESS = 56, SAVE = 60, DONE = 86;
const STAGES = [['Read', READ], ['Find', FIND], ['Your call', CALL], ['Save', SAVE]];

let css = `
.morpheus-a{animation-duration:${LOOP}s;animation-iteration-count:infinite;animation-timing-function:ease-in-out}
.morpheus-tw{animation:morpheus-tw 3.2s ease-in-out infinite alternate}
@keyframes morpheus-tw{from{opacity:.15}to{opacity:.9}}
.morpheus-sky{transform-box:view-box;transform-origin:110px 150px;animation:morpheus-sky 80s linear infinite}
@keyframes morpheus-sky{to{transform:rotate(360deg)}}
.morpheus-moon{animation:morpheus-moon 5s ease-in-out infinite alternate}
@keyframes morpheus-moon{to{transform:translateY(-4px)}}
.morpheus-fb{transform-box:fill-box;transform-origin:center}
@keyframes morpheus-card{0%{opacity:0;transform:translateY(10px)}${pct(CALL)}{opacity:1;transform:none}${pct(DONE)}{opacity:1;transform:none}${pct(DONE + 6)},100%{opacity:0;transform:translateY(-10px)}}
@keyframes morpheus-ptr{0%,${pct(CALL)}{transform:translate(40px,46px);opacity:0}${pct(CALL + 6)}{opacity:1}${pct(PRESS - 4)}{transform:none}${pct(PRESS)}{transform:scale(.86)}${pct(PRESS + 3)},${pct(DONE)}{transform:none;opacity:1}${pct(DONE + 4)},100%{opacity:0;transform:none}}
@keyframes morpheus-press{0%,${pct(PRESS - 1)}{transform:none}${pct(PRESS + 1)}{transform:scale(.92)}${pct(PRESS + 4)},100%{transform:none}}
@keyframes morpheus-saved{0%,${pct(SAVE)}{opacity:0}${pct(SAVE + 3)},${pct(DONE + 2)}{opacity:1}${pct(DONE + 6)},100%{opacity:0}}
@keyframes morpheus-label{0%,${pct(SAVE)}{opacity:1}${pct(SAVE + 2)},${pct(DONE + 4)}{opacity:0}${pct(DONE + 8)},100%{opacity:1}}
@keyframes morpheus-meter{0%,${pct(SAVE + 2)}{transform:scaleX(.58)}${pct(SAVE + 8)},${pct(96)}{transform:scaleX(.66)}100%{transform:scaleX(.58)}}
@keyframes morpheus-run{0%{stroke-dashoffset:100}${pct(FIND)}{stroke-dashoffset:67}${pct(CALL)},${pct(SAVE)}{stroke-dashoffset:33}${pct(SAVE + 4)},${pct(96)}{stroke-dashoffset:0}100%{stroke-dashoffset:100}}
`;
STAGES.forEach(([, at], k) => {
  const end = k < 3 ? STAGES[k + 1][1] : 96;
  css += `@keyframes morpheus-s${k}{0%,${pct(Math.max(at - 0.1, 0))}{opacity:0}${pct(at + 1)},${pct(end)}{opacity:1}${pct(end + 2)},100%{opacity:0}}\n`;
});

function draw() {
  let s = '';
  // ---- the night: stars wheel slowly round, the moon floats
  let stars = '';
  const pts = [[30, 22, 1.2], [62, 52, 0.9], [96, 18, 1.4], [128, 46, 0.8], [150, 14, 1], [44, 78, 0.8], [196, 74, 1.1], [16, 54, 0.9], [112, 80, 0.7], [204, 26, 0.8], [80, 70, 1], [170, 92, 0.7]];
  pts.forEach(([x, y, r], i) => { stars += `<circle cx="${x}" cy="${y}" r="${r}" fill="${i % 4 ? C.ice : C.ink}" class="morpheus-tw" style="animation-delay:-${r2(i * 0.7)}s"/>`; });
  s += `<g class="morpheus-sky">${stars}</g>`;
  s += `<g class="morpheus-moon"><path d="M176 26a20 20 0 1 0 18 28a16 16 0 1 1 -18 -28z" fill="${C.ink}"/><circle cx="188" cy="44" r="27" stroke="${C.ice}" stroke-dasharray="1.5 5" opacity=".6"/></g>`;
  s += text('Once a day, while Hermes is quiet', { font: F.bodyMedium, size: 11, x: 16, y: 104, fill: C.ice });

  // ---- the proposal
  const cy = 118;
  let card = `<rect x="12" y="${cy}" width="196" height="132" rx="14" fill="${C.paper}" stroke="${C.haze}" stroke-width="1.2"/>` +
    text('To review · 1 of 3', { font: F.bodyMedium, size: 10.5, x: 26, y: cy + 21, fill: C.ice }) +
    text('Trains at 6 am, before', { font: F.bodyMedium, size: 13, x: 26, y: cy + 42, fill: C.ink }) +
    text('class and then work', { font: F.bodyMedium, size: 13, x: 26, y: cy + 59, fill: C.ink }) +
    `<rect x="26" y="${cy + 69}" width="2.4" height="26" rx="1.2" fill="${C.accent}"/>` +
    text('“I’m at the gym by 6', { font: F.body, size: 11, x: 34, y: cy + 79, fill: C.ink2 }) +
    text('most mornings” · DEC 18', { font: F.body, size: 11, x: 34, y: cy + 93, fill: C.ink2 });
  // Save and Skip
  const by = cy + 104;
  card += `<g class="morpheus-a morpheus-fb" style="animation-name:morpheus-press"><rect x="26" y="${by}" width="78" height="20" rx="10" fill="${C.ice}"/>` +
    `<g class="morpheus-a" style="animation-name:morpheus-label">${text('Save', { font: F.bodyMedium, size: 11, x: 65, y: by + 14, fill: C.paper, anchor: 'middle' })}</g>` +
    `<path d="M57 ${by + 10}l4 4 7.5-8" stroke="${C.paper}" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" opacity="0" class="morpheus-a" style="animation-name:morpheus-saved"/></g>`;
  card += `<rect x="112.5" y="${by + 0.5}" width="77" height="19" rx="9.5" stroke="${C.haze}"/>` +
    text('Skip', { font: F.bodyMedium, size: 11, x: 151, y: by + 14, fill: C.ice, anchor: 'middle' });
  s += `<g class="morpheus-a" style="animation-name:morpheus-card">${card}</g>`;
  // the pointer, resting over Save
  s += `<g class="morpheus-a" style="animation-name:morpheus-ptr"><path d="M82 ${by + 9}l0 15 4-4 3 6.5 3-1.4-3-6.4 5.6-.2z" fill="${C.ink}" stroke="${C.paper}" stroke-width="1.2" stroke-linejoin="round"/></g>`;

  // ---- memory, with room left
  const my = 272;
  s += text('Memory', { font: F.bodyMedium, size: 10.5, x: 16, y: my, fill: C.ice }) +
    text('room left', { font: F.body, size: 10.5, x: 204, y: my, fill: C.haze, anchor: 'end' });
  s += `<rect x="16" y="${my + 7}" width="188" height="7" rx="3.5" fill="${C.deep}"/>` +
    `<rect x="16" y="${my + 7}" width="188" height="7" rx="3.5" fill="${C.ice}" class="morpheus-a morpheus-fb" style="animation-name:morpheus-meter;transform-origin:left;transform:scaleX(.58)"/>`;

  // ---- the four stages of a review
  const sy = 312, xs = [22, 74, 126, 190];
  s += `<path d="M${xs[0]} ${sy}H${xs[3]}" stroke="${C.deep}" stroke-width="2"/>`;
  s += `<path d="M${xs[0]} ${sy}H${xs[3]}" stroke="${C.ice}" stroke-width="2" pathLength="100" stroke-dasharray="100" stroke-dashoffset="33" class="morpheus-a" style="animation-name:morpheus-run;animation-timing-function:ease-out"/>`;
  STAGES.forEach(([label], k) => {
    const x = xs[k];
    s += `<circle cx="${x}" cy="${sy}" r="4.5" fill="${C.paper2}" stroke="${C.ice}" stroke-width="1.4"/>` +
      `<circle cx="${x}" cy="${sy}" r="4.5" fill="${k === 3 ? C.accent : C.ice}" class="morpheus-a" style="animation-name:morpheus-s${k}" opacity="${k === 2 ? 1 : 0}"/>` +
      text(label, { font: F.bodyMedium, size: 10, x: k === 0 ? x - 5 : k === 3 ? x + 5 : x, y: sy + 19, fill: C.ice, anchor: k === 0 ? 'start' : k === 3 ? 'end' : 'middle' });
  });
  return s;
}

export default { css, draw };
