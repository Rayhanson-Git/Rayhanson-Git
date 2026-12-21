// Handoff: one loan as the app's handoff pass. The headline says where the loan stands, the parcel
// travels to whoever holds the item, and the five-stage stepper (src/loan-stages.ts: Requested,
// Approved, Collected, Returned, Confirmed) grows a stage at a time, with a ring as each badge lands
// and a small burst of confetti when the return is confirmed. The resting frame is the app's own
// hero: an approved camera loan, ready to pick up on Tuesday at 11:00 at the Photography Lab desk.
import { C, F, stext as text, r2 } from '../lib.mjs';

const LOOP = 12;
const STAGES = ['Requested', 'Approved', 'Collected', 'Returned', 'Confirmed'];
const HEAD = ['Request sent', 'Ready to pick up', 'On loan', 'Return reported', 'All returned'];
const SUB = ['Waiting on the lender', 'Tue 11:00 · Photo Lab desk', 'Due back Fri 17:00', 'The desk checks it in', 'Loan closed'];
const REST = 1; // the still frame: approved, ready to pick up
const AT = [0, 18, 38, 58, 78]; // % of the loop where each stage begins
const SX = 31, SY = 196, GAP = 29; // stepper
const LX = 36, BX = 184, PY = 128; // lender, borrower, the parcel's line

const pct = (n) => `${r2(n)}%`;
// visible from stage k until the loop ends (or until the next stage, for one-stage items)
function window(name, from, to = 96) {
  const a = AT[from], b = to;
  return `@keyframes ${name}{0%,${pct(Math.max(a - 0.1, 0))}{opacity:0}${pct(a + 2)},${pct(b - 0.1)}{opacity:1}${pct(b + 2)},100%{opacity:0}}`;
}
function stageOnly(name, k) {
  // each headline fades out just before the next one fades in, so two never overlap
  if (k === 0) return `@keyframes ${name}{0%,${pct(AT[1] - 1.6)}{opacity:1}${pct(AT[1] - 0.1)},${pct(97.9)}{opacity:0}98%,100%{opacity:1}}`;
  const end = k < 4 ? AT[k + 1] : 96;
  return `@keyframes ${name}{0%,${pct(AT[k])}{opacity:0}${pct(AT[k] + 1.5)},${pct(end - 1.6)}{opacity:1}${pct(end - 0.1)},100%{opacity:0}}`;
}

let css = `
.handoff-a{animation-duration:${LOOP}s;animation-iteration-count:infinite;animation-timing-function:ease-out}
.handoff-ring{transform-box:fill-box;transform-origin:center}
@keyframes handoff-track{0%,${pct(AT[1])}{stroke-dashoffset:100}${pct(AT[1] + 3)},${pct(AT[2])}{stroke-dashoffset:75}${pct(AT[2] + 3)},${pct(AT[3])}{stroke-dashoffset:50}${pct(AT[3] + 3)},${pct(AT[4])}{stroke-dashoffset:25}${pct(AT[4] + 3)},96%{stroke-dashoffset:0}100%{stroke-dashoffset:100}}
@keyframes handoff-parcel{0%,${pct(AT[2])}{transform:none}${pct(AT[2] + 6)},${pct(AT[3])}{transform:translate(${BX - LX}px,0)}${pct(AT[3] + 6)},100%{transform:none}}
@keyframes handoff-lift{0%,${pct(AT[2])},${pct(AT[2] + 6)},${pct(AT[3])},${pct(AT[3] + 6)},100%{transform:translateY(0)}${pct(AT[2] + 3)},${pct(AT[3] + 3)}{transform:translateY(-9px)}}
`;
const BITS = [[-26, -30, C.accent2], [20, -34, C.ice], [34, -6, C.ink], [-34, 4, C.ice], [10, 26, C.accent2], [-14, 30, C.ink], [30, 22, C.ice]];
BITS.forEach(([dx, dy], i) => { css += `@keyframes handoff-c${i}{0%,${pct(AT[4] + 1)}{opacity:0;transform:none}${pct(AT[4] + 3)}{opacity:1}${pct(AT[4] + 12)},100%{opacity:0;transform:translate(${dx}px,${dy}px) rotate(${150 + i * 20}deg)}}\n`; });
for (let k = 0; k < 5; k++) {
  css += stageOnly(`handoff-h${k}`, k) + '\n';
  if (k) css += window(`handoff-d${k}`, k) + '\n';
  if (k) css += `@keyframes handoff-r${k}{0%,${pct(AT[k])}{transform:scale(.6);opacity:0}${pct(AT[k] + 1)}{opacity:.9}${pct(AT[k] + 9)},100%{transform:scale(2.1);opacity:0}}\n`;
}

function draw() {
  let s = '';
  // the pass
  s += `<rect x="14" y="14" width="192" height="312" rx="18" fill="${C.paper}" stroke="${C.rule}"/>`;
  s += text('Handoff pass', { font: F.bodySemi, size: 12, x: 28, y: 38, fill: C.ice });
  s += `<circle cx="190" cy="34" r="3.5" fill="${C.accent}"/>`;
  // headline and its line, one per stage
  HEAD.forEach((h, k) => {
    const st = `class="handoff-a" style="animation-name:handoff-h${k}" opacity="${k === REST ? 1 : 0}"`;
    s += `<g ${st}>` + text(h, { font: F.display, size: 19, x: 27, y: 66, fill: C.ink, tracking: -0.01 }) +
      text(SUB[k], { font: F.bodyMedium, size: 11.5, x: 28, y: 84, fill: C.ice }) + `</g>`;
  });

  // from and to, with the parcel travelling to whoever holds the item
  s += `<path d="M${LX + 14} ${PY}H${BX - 14}" stroke="${C.haze}" stroke-width="1.4" stroke-dasharray="2 5" stroke-linecap="round"/>`;
  for (const [x, label] of [[LX, 'Lab'], [BX, 'You']]) {
    s += `<circle cx="${x}" cy="${PY}" r="12" fill="${C.paper2}" stroke="${C.ice}" stroke-width="1.4"/>` +
      `<circle cx="${x}" cy="${PY - 3}" r="3.4" fill="${C.ice}"/><path d="M${x - 6} ${PY + 7}a6 5 0 0 1 12 0" fill="${C.ice}"/>` +
      text(label, { font: F.bodyMedium, size: 11.5, x, y: PY + 28, fill: C.ice, anchor: 'middle' });
  }
  const parcel = `<g transform="translate(${LX} ${PY - 21})"><rect x="-8" y="-7" width="16" height="13" rx="2.5" fill="${C.accent2}"/><path d="M-8 -2H8M0 -7V6" stroke="${C.paper}" stroke-width="1.4"/></g>`;
  s += `<g class="handoff-a" style="animation-name:handoff-parcel;animation-timing-function:ease-in-out"><g class="handoff-a" style="animation-name:handoff-lift;animation-timing-function:ease-in-out">${parcel}</g></g>`;

  // the stepper
  const y = (k) => SY + k * GAP;
  s += `<path d="M${SX} ${y(0)}V${y(4)}" stroke="${C.deep}" stroke-width="5" stroke-linecap="round"/>`;
  s += `<path d="M${SX} ${y(0)}V${y(4)}" stroke="${C.ice}" stroke-width="5" stroke-linecap="round" pathLength="100" stroke-dasharray="100" stroke-dashoffset="${100 - REST * 25}" class="handoff-a" style="animation-name:handoff-track;animation-timing-function:cubic-bezier(.3,1.4,.5,1)"/>`;
  STAGES.forEach((label, k) => {
    s += `<circle cx="${SX}" cy="${y(k)}" r="9" fill="${C.paper}" stroke="${C.haze}" stroke-width="1.4"/>` +
      text(String(k + 1), { font: F.bodySemi, size: 10.5, x: SX, y: y(k) + 3.8, fill: C.ice, anchor: 'middle' });
    // done: a filled badge with a tick
    const done = `<circle cx="${SX}" cy="${y(k)}" r="9" fill="${k === 4 ? C.accent : C.ice}"/><path d="M${SX - 4} ${y(k)}l2.8 2.8 5-5.4" stroke="${C.paper}" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/>`;
    s += k === 0 ? done : `<g class="handoff-a" style="animation-name:handoff-d${k}" opacity="${k <= REST ? 1 : 0}">${done}</g>`;
    if (k) s += `<circle cx="${SX}" cy="${y(k)}" r="9" stroke="${k === 4 ? C.accent2 : C.ice}" stroke-width="1.4" opacity="0" class="handoff-a handoff-ring" style="animation-name:handoff-r${k}"/>`;
    s += text(label, { font: F.bodyMedium, size: 14, x: SX + 20, y: y(k) + 5, fill: k <= REST ? C.ink : C.ink2 });
  });
  // confetti for a confirmed return
  s += BITS.map(([, , c], i) => `<rect x="${SX - 2}" y="${y(4) - 2}" width="${i % 2 ? 4 : 5}" height="${i % 2 ? 4 : 2.5}" rx="1" fill="${c}" opacity="0" class="handoff-a handoff-ring" style="animation-name:handoff-c${i}"/>`).join('');
  return s;
}

export default { css, draw };
