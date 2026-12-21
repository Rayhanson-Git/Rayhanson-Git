// The hero banner: name and title on the left; on the right a system map of the projects around the
// logo, drawn like an instrument readout (thin lines, rings, tick marks, a radar sweep). Every link
// on the map is a real relation: what a project grew out of, or what it sits beside. Light travels
// each link and the node answers with a ping when it arrives. Two artboards: 1280 wide for desktop,
// and a tall 640 wide one for phones (README <picture>, max-width 600px).
import { C, F, text, paragraph, measure, svg, write, symbol, symbolHeight, REDUCED, r2 } from './lib.mjs';

// kind picks the node's glyph and matches the chips on the left: ai = diamond, product = square,
// creative = circle, minor = a small dot for earlier or side work.
// [label, dx, dy, kind, anchor] relative to the hub; anchor top/bottom puts the label above/below.
const NODES = {
  enigma: ['Enigma MCP', -122, -112, 'ai', 'end'],
  morpheus: ['Morpheus', -14, -186, 'ai', 'top'],
  waymark: ['waymark', 124, -146, 'ai', 'start'],
  tesseract: ['Tesseract', -232, -190, 'minor', 'end'],
  stanza: ['Stanza', 206, -34, 'product', 'start'],
  handoff: ['Handoff', 170, 112, 'product', 'start'],
  jimbro: ['JimBro', 22, 178, 'product', 'bottom'],
  leaveby: ['LeaveBy', 196, 206, 'minor', 'start'],
  gymlog: ['GymLog', -112, 210, 'minor', 'end'],
  theremin: ['Virtual Theremin', -150, 116, 'creative', 'end'],
  gesture: ['Gesture Particles', -170, -2, 'creative', 'end'],
};
// the phone map: same nodes, placed for a 640 wide artboard
const NARROW = {
  enigma: [-124, -116, 'end'], morpheus: [-26, -200, 'top'], waymark: [116, -160, 'start'], tesseract: [-196, -206, 'top'],
  stanza: [150, -40, 'start'], handoff: [128, 108, 'start'], jimbro: [10, 186, 'bottom'], leaveby: [158, 226, 'bottom'],
  gymlog: [-138, 222, 'bottom'], theremin: [-132, 112, 'bottom'], gesture: [-146, -6, 'top'],
};
// [from, to]: light travels from the first to the second
const LINKS = [
  ['hub', 'enigma'], ['hub', 'stanza'], ['hub', 'handoff'], ['hub', 'jimbro'], ['hub', 'theremin'], ['hub', 'gesture'],
  ['enigma', 'morpheus'], ['enigma', 'waymark'], ['tesseract', 'enigma'], ['gymlog', 'jimbro'], ['leaveby', 'jimbro'], ['gesture', 'theremin'],
];
// unnamed junctions around the map, like marks on a chart
const MINOR = [[-100, -70], [120, -80], [140, 50], [-80, 80], [50, 102], [190, -120], [260, 70], [-200, -60], [276, -154], [-260, 70], [100, 202]];
const FLOW = 5; // seconds for light to cross a link

const curve = ([x1, y1], [x2, y2], bend) => {
  const mx = (x1 + x2) / 2, my = (y1 + y2) / 2, dx = x2 - x1, dy = y2 - y1;
  return `M${r2(x1)} ${r2(y1)}Q${r2(mx - dy * bend)} ${r2(my + dx * bend)} ${r2(x2)} ${r2(y2)}`;
};
function glyph(kind, x, y, s, fill = C.ink) {
  if (kind === 'ai') return `<path d="M${x} ${y - s}L${x + s} ${y}L${x} ${y + s}L${x - s} ${y}Z" fill="${fill}"/>`;
  if (kind === 'product') return `<rect x="${r2(x - s * 0.8)}" y="${r2(y - s * 0.8)}" width="${r2(s * 1.6)}" height="${r2(s * 1.6)}" rx="${r2(s * 0.3)}" fill="${fill}"/>`;
  return `<circle cx="${x}" cy="${y}" r="${r2(s * 0.85)}" fill="${fill}"/>`;
}
function halo(kind, x, y, s, extra = '') {
  if (kind === 'ai') return `<path d="M${x} ${y - s}L${x + s} ${y}L${x} ${y + s}L${x - s} ${y}Z" stroke="${C.ice}" ${extra}/>`;
  if (kind === 'product') return `<rect x="${r2(x - s * 0.8)}" y="${r2(y - s * 0.8)}" width="${r2(s * 1.6)}" height="${r2(s * 1.6)}" rx="${r2(s * 0.3)}" stroke="${C.ice}" ${extra}/>`;
  return `<circle cx="${x}" cy="${y}" r="${r2(s * 0.85)}" stroke="${C.ice}" ${extra}/>`;
}

function draw({ W, H, CX, CY, places, label, box, crossFrom, fade, left, file }) {
  const polar = (r, deg) => [r2(CX + r * Math.cos((deg * Math.PI) / 180)), r2(CY + r * Math.sin((deg * Math.PI) / 180))];
  const arc = (r, a0, a1) => { const [x0, y0] = polar(r, a0), [x1, y1] = polar(r, a1); return `M${x0} ${y0}A${r} ${r} 0 ${a1 - a0 > 180 ? 1 : 0} 1 ${x1} ${y1}`; };
  const pos = (k) => (k === 'hub' ? [CX, CY] : [CX + places[k][0], CY + places[k][1]]);

  // ---- instrument rings around the logo ----
  let dial = `<circle cx="${CX}" cy="${CY}" r="96" stroke="${C.haze}" stroke-dasharray="2 7" class="h-turn"/>`;
  let ticks = '';
  for (let a = 0; a < 360; a += 6) {
    const long = a % 30 === 0, [x0, y0] = polar(116, a), [x1, y1] = polar(long ? 127 : 121, a);
    ticks += `M${x0} ${y0}L${x1} ${y1}`;
  }
  dial += `<path d="${ticks}" stroke="${C.haze}" stroke-width="1.1" opacity=".8"/>`;
  dial += `<path d="${arc(142, -78, -12)}${arc(142, 102, 168)}" stroke="${C.ice}" stroke-width="1.4" opacity=".7" class="h-turn2"/>`;
  dial += `<path d="${arc(206, 196, 250)}${arc(206, 18, 64)}${arc(264, -40, 8)}${arc(264, 150, 190)}" stroke="${C.deep}" stroke-width="1.2"/>`;
  dial += `<circle cx="${CX}" cy="${CY}" r="206" stroke="${C.deep}" stroke-width="1" stroke-dasharray="1 9" opacity=".8"/>`;
  // radar sweep
  dial += `<g class="h-sweep"><path d="M${CX} ${CY}L${polar(264, -18).join(' ')}A264 264 0 0 1 ${polar(264, 0).join(' ')}Z" fill="url(#h-sweep)"/><path d="M${CX} ${CY}L${polar(264, 0).join(' ')}" stroke="${C.ice}" stroke-width="1" opacity=".45"/></g>`;
  // crosshair through the hub, with ruler ticks
  const [fx, fy] = crossFrom;
  let cross = `M${fx} ${CY}H${CX - 150}M${CX + 150} ${CY}H${W}M${CX} ${fy}V${CY - 150}M${CX} ${CY + 150}V${H}`;
  for (let x = fx + 10; x <= W; x += 20) if (Math.abs(x - CX) > 150) cross += `M${x} ${CY - 3}v6`;
  for (let y = fy + 10; y < H; y += 20) if (Math.abs(y - CY) > 150) cross += `M${CX - 3} ${y}h6`;
  dial += `<path d="${cross}" stroke="${C.deep}" stroke-width="1" opacity=".9"/>`;
  // corner brackets, as on a viewfinder
  const b = 14, [bx0, by0, bx1, by1] = box;
  const brackets = `<path d="M${bx0} ${by0 + b}V${by0}h${b}M${bx1 - b} ${by0}h${b}v${b}M${bx1} ${by1 - b}v${b}h-${b}M${bx0 + b} ${by1}h-${b}v-${b}" stroke="${C.haze}" stroke-width="1.2" opacity=".8"/>`;

  // ---- the map: true links, light travelling along them, and a ping where it lands ----
  let links = '', pulses = '', pings = '', marks = '', labels = '';
  // faint spokes and a mesh between the unnamed junctions
  const junctions = MINOR.map(([dx, dy]) => [CX + dx * (W < 800 ? 0.92 : 1), CY + dy * (W < 800 ? 0.92 : 1)]);
  junctions.forEach(([x, y], i) => {
    if (i < 8) links += `<path d="${curve([CX, CY], [x, y], i % 2 ? -0.1 : 0.1)}" stroke="${C.deep}" stroke-width="1.2"/>`;
    const [nx, ny] = junctions[(i + 3) % junctions.length];
    links += `<path d="${curve([x, y], [nx, ny], 0.12)}" stroke="${C.deep}" stroke-width="1"/>`;
    marks += i % 3 === 0
      ? `<path d="M${x - 4} ${y}h8M${x} ${y - 4}v8" stroke="${C.ice}" stroke-width="1.2" opacity=".8"/>`
      : `<circle cx="${x}" cy="${y}" r="2.6" fill="${C.ice}" opacity=".7"/>`;
  });
  LINKS.forEach(([a, z], i) => {
    const d = curve(pos(a), pos(z), i % 2 ? 0.16 : -0.16);
    const side = a !== 'hub' && a !== 'enigma';
    links += `<path d="${d}" stroke="${C.haze}" stroke-width="${side ? 1.1 : 1.4}" opacity="${side ? 0.75 : 0.6}"${side ? ' stroke-dasharray="2 5"' : ''}/>`;
    const delay = r2((i * 0.7) % FLOW);
    pulses += `<path d="${d}" pathLength="100" class="h-flow" stroke="${i % 3 === 0 ? C.accent2 : C.ice}" style="animation-delay:-${delay}s"/>`;
    const [x, y] = pos(z);
    pings += `<circle cx="${x}" cy="${y}" r="12" stroke="${i % 3 === 0 ? C.accent2 : C.ice}" stroke-width="1.3" class="h-ping" style="animation-delay:-${delay}s"/>`;
  });
  Object.entries(NODES).forEach(([k, [name, , , kind]], i) => {
    const [x, y] = pos(k), anchor = places[k][2];
    if (kind === 'minor') {
      marks += `<circle cx="${x}" cy="${y}" r="7" stroke="${C.haze}" opacity=".9"/><circle cx="${x}" cy="${y}" r="3" fill="${C.ice}"/>`;
    } else {
      marks += halo(kind, x, y, 16, `class="h-pulse" style="animation-delay:-${(i * 0.45).toFixed(2)}s"`);
      marks += halo(kind, x, y, 11, 'opacity=".55"') + glyph(kind, x, y, 6, k === 'enigma' ? C.accent2 : C.ink);
    }
    const size = kind === 'minor' ? label * 0.86 : label, gap = kind === 'minor' ? 16 : 22;
    const lx = anchor === 'end' ? x - gap : anchor === 'start' ? x + gap : x;
    const ly = anchor === 'top' ? y - 24 : anchor === 'bottom' ? y + 24 + size * 0.75 : y + size * 0.34;
    labels += text(name.toUpperCase(), {
      font: F.mono, size, x: lx, y: ly, fill: kind === 'minor' ? C.haze : C.ice,
      anchor: anchor === 'top' || anchor === 'bottom' ? 'middle' : anchor, tracking: 0.06,
    });
  });

  const sw = 86, sh = symbolHeight(sw);
  const center = `<circle cx="${CX}" cy="${CY}" r="70" fill="${C.paper2}" stroke="${C.haze}"/>` +
    `<circle cx="${CX}" cy="${CY}" r="78" stroke="${C.ice}" stroke-width="1" opacity=".5"/>` +
    `<circle cx="${CX}" cy="${CY}" r="88" stroke="${C.ice}" class="h-pulse" style="animation-duration:5s"/>` +
    symbol({ x: CX - sw / 2, y: CY - sh / 2 - 2, width: sw });

  const vertical = fade === 'vertical';
  const defs = `
<radialGradient id="h-glow" cx="${CX}" cy="${CY}" r="420" gradientUnits="userSpaceOnUse"><stop stop-color="${C.haze}" stop-opacity=".4"/><stop offset="1" stop-color="${C.haze}" stop-opacity="0"/></radialGradient>
<radialGradient id="h-ember" cx="${W - 60}" cy="${H}" r="360" gradientUnits="userSpaceOnUse"><stop stop-color="${C.accent}" stop-opacity=".16"/><stop offset="1" stop-color="${C.accent}" stop-opacity="0"/></radialGradient>
<radialGradient id="h-sweep" cx="${CX}" cy="${CY}" r="264" gradientUnits="userSpaceOnUse"><stop stop-color="${C.ice}" stop-opacity=".2"/><stop offset="1" stop-color="${C.ice}" stop-opacity="0"/></radialGradient>
<pattern id="h-dots" width="22" height="22" patternUnits="userSpaceOnUse"><circle cx="1.5" cy="1.5" r="1.1" fill="${C.ice}" opacity=".12"/></pattern>
<linearGradient id="h-fade" x1="0" y1="0" x2="${vertical ? 0 : 1}" y2="${vertical ? 1 : 0}"><stop stop-color="#fff" stop-opacity="0"/><stop offset="${vertical ? 0.42 : 0.55}" stop-color="#fff" stop-opacity="1"/></linearGradient>
<mask id="h-mask"><rect width="${W}" height="${H}" fill="url(#h-fade)"/></mask>
<clipPath id="h-clip"><rect width="${W}" height="${H}" rx="28"/></clipPath>`;

  const style = `
.h-rise{animation:h-rise 1s cubic-bezier(.16,1,.3,1) both}@keyframes h-rise{from{transform:translateY(10px)}to{transform:none}}
.h-blink{animation:h-blink 1.2s steps(2,start) infinite}@keyframes h-blink{to{visibility:hidden}}
.h-flow{stroke-width:2.4;stroke-linecap:round;stroke-dasharray:3 97;animation:h-flow ${FLOW}s linear infinite}@keyframes h-flow{from{stroke-dashoffset:100}to{stroke-dashoffset:0}}
.h-pulse{transform-box:fill-box;transform-origin:center;animation:h-pulse 3.6s ease-in-out infinite}
@keyframes h-pulse{0%,100%{transform:scale(.75);opacity:.15}50%{transform:scale(1.2);opacity:.55}}
.h-ping{transform-box:fill-box;transform-origin:center;opacity:0;animation:h-ping ${FLOW}s ease-out infinite}
@keyframes h-ping{0%{transform:scale(.9);opacity:.95}26%,100%{transform:scale(2.3);opacity:0}}
.h-turn,.h-turn2,.h-sweep{transform-box:view-box;transform-origin:${CX}px ${CY}px}
.h-turn{animation:h-spin 60s linear infinite}.h-turn2{animation:h-spin 44s linear infinite reverse}.h-sweep{animation:h-spin 14s linear infinite}
@keyframes h-spin{to{transform:rotate(360deg)}}
${REDUCED}`;

  const body = `<g clip-path="url(#h-clip)"><rect width="${W}" height="${H}" fill="${C.paper}"/>` +
    `<rect width="${W}" height="${H}" fill="url(#h-dots)" mask="url(#h-mask)"/>` +
    `<rect width="${W}" height="${H}" fill="url(#h-glow)"/><rect width="${W}" height="${H}" fill="url(#h-ember)"/>` +
    `<g mask="url(#h-mask)">${dial}${brackets}</g>` + links + pulses + center + pings + marks + labels + left +
    `</g><rect x=".5" y=".5" width="${W - 1}" height="${H - 1}" rx="28" stroke="${C.rule}"/>`;

  write(file, svg(W, H, body, {
    title: 'Harvey Rayhanson — Media Artist, Graphic Designer, and AI Engineer',
    desc: `A system map with the Rayhanson logo at the centre and the projects around it, linked where one grew out of or sits beside another: ${Object.values(NODES).map((n) => n[0]).join(', ')}. Diamonds mark AI systems, squares product design, circles creative code and sound.`,
    defs, style,
  }));
}

// ---------- the left column ----------
const CHIPS = [['AI systems', 'ai'], ['Product design', 'product'], ['Creative code & sound', 'creative']];
function column(X, top, size, role, line, lineW, chipRows) {
  const nameW = measure('Rayhanson', F.display, size, -0.02);
  const n1 = top + size * 0.958, n2 = n1 + size * 0.98;
  let s =
    `<g class="h-rise" style="animation-delay:.05s"><circle cx="${X + 5}" cy="${top - 10}" r="5" fill="${C.accent}"/>` +
    text('RAYHANSON.TECH', { font: F.mono, size: role.size - 1, x: X + 20, y: top - 4, fill: C.ice, tracking: 0.16 }) + `</g>` +
    `<g class="h-rise" style="animation-delay:.15s">` +
    text('Harvey', { font: F.display, size, x: X - 4, y: n1, fill: C.ink, tracking: -0.02 }) +
    text('Rayhanson', { font: F.display, size, x: X - 4, y: n2, fill: C.ink, tracking: -0.02 }) +
    `<rect x="${r2(X + nameW + 4)}" y="${r2(n2 - size * 0.375)}" width="${r2(size / 6)}" height="${r2(size * 0.375)}" fill="${C.accent}" class="h-blink"/></g>`;
  let y = n2 + role.gap;
  s += `<g class="h-rise" style="animation-delay:.3s">` + role.lines.map((l, i) => text(l, { font: F.mono, size: role.size, x: X, y: y + i * role.size * 1.5, fill: C.ice, tracking: 0.06 })).join('') + `</g>`;
  y += (role.lines.length - 1) * role.size * 1.5 + line.gap;
  const p = paragraph('I like understanding how things work, then imagining what else they could do.', { font: F.body, size: line.size, x: X, y, width: lineW, lineHeight: 1.4, fill: C.ink2 });
  s += `<g class="h-rise" style="animation-delay:.45s">${p.svg}</g>`;
  // the chips double as the map's legend
  let chips = '', cy = y + p.height + line.chipGap;
  for (const row of chipRows) {
    let cx = X;
    for (const i of row) {
      const [c, kind] = CHIPS[i];
      const cs = line.chip, h = cs * 2.375;
      const w = measure(c, F.bodyMedium, cs) + cs * 3.4;
      chips += `<rect x="${r2(cx + 0.5)}" y="${r2(cy + 0.5)}" width="${r2(w)}" height="${r2(h)}" rx="${r2(h / 2)}" stroke="${C.haze}" fill="${C.paper2}"/>` +
        glyph(kind, r2(cx + cs * 1.375), r2(cy + h / 2), r2(cs * 0.34), C.accent2) +
        text(c, { font: F.bodyMedium, size: cs, x: cx + cs * 2.3, y: r2(cy + h / 2 + cs * 0.34), fill: C.ink });
      cx += w + 10;
    }
    cy += line.chip * 2.375 + 10;
  }
  return s + `<g class="h-rise" style="animation-delay:.6s">${chips}</g>`;
}

export function hero() {
  // desktop
  const W = 1280, H = 500, CX = 960, CY = 250;
  draw({
    W, H, CX, CY, label: 15, box: [672, 26, W - 26, H - 26], crossFrom: [CX - 330, 0], fade: 'horizontal', file: 'hero.svg',
    places: Object.fromEntries(Object.entries(NODES).map(([k, n]) => [k, [n[1], n[2], n[4]]])),
    left: column(64, 94, 96, { size: 16, gap: 50, lines: ['MEDIA ARTIST · GRAPHIC DESIGNER · AI ENGINEER'] },
      { size: 22, gap: 46, chipGap: -10, chip: 16 }, 560, [[0, 1, 2]]),
  });
  // phone
  const NW = 640, NH = 1140, NX = 320, NY = 860;
  draw({
    W: NW, H: NH, CX: NX, CY: NY, label: 17, box: [24, 612, NW - 24, NH - 24], crossFrom: [0, 612], fade: 'vertical', file: 'hero-narrow.svg',
    places: NARROW,
    left: column(40, 82, 104, { size: 19, gap: 52, lines: ['MEDIA ARTIST · GRAPHIC DESIGNER', 'AI ENGINEER'] },
      { size: 28, gap: 50, chipGap: 0, chip: 19 }, 560, [[0, 1], [2]]),
  });
}
