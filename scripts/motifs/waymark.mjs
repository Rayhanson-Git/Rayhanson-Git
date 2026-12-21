// waymark: the band above the Claude Code prompt. The plan (a PLAN.md checklist) is opened above
// it with ▲; the band shows ten pills, done over total, the percentage and the next open item.
// One round, as on the project's page: an item is ticked, the next read (the ring turns once every
// 3 seconds) finds the change, two more pills light (three of five lights six, four of five lights
// eight) and the line moves on to the next item. The prompt waits underneath.
import { C, F, text, r2 } from '../lib.mjs';

const LOOP = 9; // three reads
const pct = (n) => `${r2(n)}%`;
const TICK = 22, READ = 33.4, BACK = 94; // the edit, the read that finds it, the reset
const ITEMS = ['Read the plan', 'Count done over total', 'Draw the band', 'Add the note', 'Ship 0.2.0'];
const DONE = 3; // ticked at rest

const css = `
.waymark-a{animation-duration:${LOOP}s;animation-iteration-count:infinite}
.waymark-ring{transform-box:fill-box;transform-origin:center;animation:waymark-ring 3s linear infinite}
@keyframes waymark-ring{to{transform:rotate(360deg)}}
.waymark-blink{animation:waymark-blink 1.1s steps(2,start) infinite}@keyframes waymark-blink{to{visibility:hidden}}
@keyframes waymark-tick{0%,${pct(TICK)}{stroke-dashoffset:100}${pct(TICK + 4)},${pct(BACK)}{stroke-dashoffset:0}${pct(BACK + 2)},100%{stroke-dashoffset:100}}
@keyframes waymark-box{0%,${pct(TICK)}{opacity:0}${pct(TICK + 2)},${pct(BACK)}{opacity:1}${pct(BACK + 2)},100%{opacity:0}}
@keyframes waymark-pill{0%,${pct(READ)}{opacity:0;transform:scaleX(.3)}${pct(READ + 2.5)},${pct(BACK)}{opacity:1;transform:none}${pct(BACK + 2)},100%{opacity:0;transform:scaleX(.3)}}
@keyframes waymark-old{0%,${pct(READ)}{opacity:1}${pct(READ + 1.5)},${pct(BACK)}{opacity:0}${pct(BACK + 2)},100%{opacity:1}}
@keyframes waymark-new{0%,${pct(READ)}{opacity:0}${pct(READ + 1.5)},${pct(BACK)}{opacity:1}${pct(BACK + 2)},100%{opacity:0}}
@keyframes waymark-ping{0%,${pct(READ)}{opacity:0;transform:scale(.6)}${pct(READ + 1)}{opacity:.9}${pct(READ + 10)},100%{opacity:0;transform:scale(2.2)}}
@keyframes waymark-next{0%,${pct(READ)}{transform:none}${pct(READ + 2)},${pct(BACK)}{transform:translateY(21px)}${pct(BACK + 2)},100%{transform:none}}
`;

function draw() {
  let s = '';
  // the window
  s += `<rect x="12" y="12" width="196" height="316" rx="14" fill="${C.paper}" stroke="${C.rule}"/>`;
  s += [0, 1, 2].map((i) => `<circle cx="${28 + i * 11}" cy="28" r="3.3" fill="${i ? C.deep : C.accent}"/>`).join('');
  s += text('PLAN.md', { font: F.mono, size: 11, x: 196, y: 32, fill: C.ice, anchor: 'end' });
  s += `<path d="M12.5 44H207.5" stroke="${C.rule}"/>`;

  // the opened plan, the next open item marked
  const y0 = 70, step = 21;
  s += `<rect x="20" y="${y0 + DONE * step - 14}" width="180" height="20" rx="6" fill="${C.deep}" opacity=".6" class="waymark-a" style="animation-name:waymark-next"/>`;
  ITEMS.forEach((label, i) => {
    const y = y0 + i * step;
    s += `<rect x="27" y="${y - 9}" width="12" height="12" rx="3" stroke="${C.haze}" stroke-width="1.3"/>`;
    const tick = `<path d="M29.8 ${y - 3}l2.8 2.8 4.8-5.2" stroke="${C.ink}" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" pathLength="100" stroke-dasharray="100"`;
    if (i < DONE) s += `<rect x="27" y="${y - 9}" width="12" height="12" rx="3" fill="${C.haze}"/>${tick}/>`;
    if (i === DONE) s += `<rect x="27" y="${y - 9}" width="12" height="12" rx="3" fill="${C.haze}" opacity="0" class="waymark-a" style="animation-name:waymark-box"/>${tick} stroke-dashoffset="100" class="waymark-a" style="animation-name:waymark-tick;animation-timing-function:ease-out"/>`;
    s += text(label, { font: F.bodyMedium, size: 13, x: 48, y: y + 1.5, fill: i < DONE ? C.ice : C.ink });
  });
  const by = 184;
  s += `<path d="M12.5 ${by - 12}H207.5" stroke="${C.rule}" stroke-dasharray="2 4"/>`;

  // ---- the band: ▼, ten pills, count, percentage and next
  s += `<path d="M23 ${by + 5}l5.5 6.5 5.5-6.5z" fill="${C.ice}"/>`;
  s += text('Progress', { font: F.bodySemi, size: 13, x: 42, y: by + 13, fill: C.ink });
  s += `<circle cx="193" cy="${by + 8}" r="6.5" stroke="${C.deep}" stroke-width="2.2"/><circle cx="193" cy="${by + 8}" r="6.5" stroke="${C.ice}" stroke-width="2.2" stroke-dasharray="10 31" stroke-linecap="round" class="waymark-ring"/>`;
  s += `<circle cx="193" cy="${by + 8}" r="7.5" stroke="${C.accent2}" stroke-width="1.3" opacity="0" class="waymark-a" style="animation-name:waymark-ping;transform-box:fill-box;transform-origin:center"/>`;
  const py = by + 26, pw = 15, pg = 3.2;
  for (let i = 0; i < 10; i++) {
    const x = r2(22 + i * (pw + pg));
    s += `<rect x="${x}" y="${py}" width="${pw}" height="10" rx="5" fill="${i < DONE * 2 ? C.ink : C.deep}"/>`;
    if (i === 6 || i === 7) s += `<rect x="${x}" y="${py}" width="${pw}" height="10" rx="5" fill="${C.ink}" opacity="0" class="waymark-a" style="animation-name:waymark-pill;transform-box:fill-box;transform-origin:left;animation-delay:${i === 7 ? '.12s' : '0s'}"/>`;
  }
  const line = (count, p, next) => text(count, { font: F.displayBold, size: 24, x: 22, y: py + 42, fill: C.ink }) +
    text(p, { font: F.bodyMedium, size: 14, x: 70, y: py + 41, fill: C.ice }) +
    text('next', { font: F.bodySemi, size: 12, x: 22, y: py + 63, fill: C.haze }) +
    text(next, { font: F.bodyMedium, size: 13, x: 52, y: py + 63, fill: C.ink2 });
  s += `<g class="waymark-a" style="animation-name:waymark-old">${line('3/5', '60%', ITEMS[3])}</g>`;
  s += `<g class="waymark-a" style="animation-name:waymark-new" opacity="0">${line('4/5', '80%', ITEMS[4])}</g>`;

  // ---- the prompt
  s += `<rect x="20" y="290" width="180" height="28" rx="9" stroke="${C.haze}" stroke-width="1.2"/>`;
  s += `<path d="M31 299l5 5-5 5" stroke="${C.accent2}" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"/>`;
  s += `<rect x="43" y="297" width="6.5" height="14" fill="${C.ink}" class="waymark-blink"/>`;
  return s;
}

export default { css, draw };
