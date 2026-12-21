// Builds the static artwork for the profile README: hero, section headers,
// buttons, project cards, toolkit and footer. Run: npm run build
import fs from 'node:fs';
import { hero } from './hero.mjs';
import { C, F, text, paragraph, wrap, measure, svg, write, symbol, symbolHeight, wordmark, icon, REDUCED, r2, ROOT } from './lib.mjs';

// A card's illustration lives in scripts/motifs/<slug>.mjs as { css, draw() }.
async function loadMotif(slug) {
  const file = `${ROOT}/scripts/motifs/${slug}.mjs`;
  if (!fs.existsSync(file)) throw new Error(`No illustration for ${slug}`);
  return (await import(file)).default;
}

const fadeStyle = `
.rise{animation:rise 1s cubic-bezier(.16,1,.3,1) both}
@keyframes rise{from{transform:translateY(10px)}to{transform:none}}
.flow{stroke-dasharray:3 97;animation:flow 5s linear infinite}
@keyframes flow{from{stroke-dashoffset:100}to{stroke-dashoffset:0}}
.pulse{transform-box:fill-box;transform-origin:center;animation:pulse 3.6s ease-in-out infinite}
@keyframes pulse{0%,100%{transform:scale(.7);opacity:.15}50%{transform:scale(1.25);opacity:.55}}
.blink{animation:blink 1.2s steps(2,start) infinite}@keyframes blink{to{visibility:hidden}}
${REDUCED}`;

// mono call to action with a drawn arrow (the mono subset has no arrow glyph)
const cta = (label, x, y, size, fill) => {
  const t = label.replace(/\s*→\s*$/, '');
  const w = measure(t, F.mono, size, 0.14);
  const ax = x + w + 8, ay = y - size * 0.36;
  return text(t, { font: F.mono, size, x, y, fill, tracking: 0.14 }) +
    `<path d="M${r2(ax)} ${r2(ay)}h${r2(size * 1.1)}m-${r2(size * 0.42)} -${r2(size * 0.4)}l${r2(size * 0.42)} ${r2(size * 0.4)}-${r2(size * 0.42)} ${r2(size * 0.4)}" stroke="${fill}" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/>`;
};
const para = (str, o) => {
  // narrow the measure a little when that rescues a one-word last line without adding a line
  let width = o.width;
  const lines = (w) => wrap(str, o.font, o.size, w);
  const n = lines(width).length;
  while (n > 1 && width > 120 && !lines(width).at(-1).includes(' ') && lines(width - 6).length === n) width -= 6;
  const r = paragraph(str, { ...o, width, maxLines: 99 });
  if (r.lines > o.maxLines) throw new Error(`Text too long for ${o.maxLines} lines: ${str}`);
  return r.svg;
};
const cardFrame = (w, h, extra = '') =>
  `<rect x=".5" y=".5" width="${w - 1}" height="${h - 1}" rx="24" fill="${C.paper}" stroke="${C.rule}"/>${extra}`;

// ============================== SECTION HEADERS ==============================
function header(slug, label, title, theme) {
  const ink = theme === 'dark' ? C.ink : C.lightInk;
  const muted = theme === 'dark' ? C.ice : C.lightMuted;
  const rule = theme === 'dark' ? C.rule : C.lightRule;
  // desktop: 1280 wide. phone: 640 wide, the same header drawn larger so it reads on a phone
  for (const narrow of [false, true]) {
    const W = narrow ? 640 : 1280, H = 112;
    const ls = narrow ? 20 : 17;
    const titleW = measure(title, F.display, 44, -0.01);
    const lineStart = Math.max(titleW, narrow ? 0 : 260) + (narrow ? 28 : 40);
    const ry = 76;
    const body =
      text(label.toUpperCase(), { font: F.mono, size: ls, x: 0, y: 32, fill: muted, tracking: 0.16 }) +
      text(title, { font: F.display, size: 44, x: 0, y: 90, fill: ink, tracking: -0.01 }) +
      (lineStart < W - 60
        ? `<path d="M${lineStart} ${ry}H${W - 14}" stroke="${rule}" stroke-width="2"/>` +
          `<path d="M${lineStart} ${ry}H${W - 14}" stroke="${muted}" stroke-width="2" pathLength="100" class="flow" style="animation-duration:7s"/>` +
          `<circle cx="${W - 8}" cy="${ry}" r="6" fill="${C.accent}"/>`
        : `<path d="M${r2(measure(label.toUpperCase(), F.mono, ls, 0.16) + 18)} 26H${W - 14}" stroke="${rule}" stroke-width="2"/>` +
          `<path d="M${r2(measure(label.toUpperCase(), F.mono, ls, 0.16) + 18)} 26H${W - 14}" stroke="${muted}" stroke-width="2" pathLength="100" class="flow" style="animation-duration:7s"/>` +
          `<circle cx="${W - 8}" cy="26" r="6" fill="${C.accent}"/>`);
    write(`headers/${slug}-${theme}${narrow ? '-narrow' : ''}.svg`, svg(W, H, body, { title: `${title}`, desc: label, style: fadeStyle }));
  }
}

// ============================== BUTTONS ==============================
function linkButton(slug, label, ico, { w = 212 } = {}) {
  const H = 56;
  const body = `<rect x=".75" y=".75" width="${w - 1.5}" height="${H - 1.5}" rx="28" fill="${C.paper}" stroke="${C.haze}" stroke-width="1.5"/>` +
    (ico === 'symbol'
      ? symbol({ x: 22, y: 28 - symbolHeight(30) / 2, width: 30 })
      : icon(ico, { x: 24, y: 17, size: 22, fill: C.ink })) +
    text(label, { font: F.displayMedium, size: 17, x: 62, y: 34, fill: C.ink }) +
    `<path d="M${w - 34} 22l6 6-6 6" stroke="${C.ice}" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/>`;
  write(`buttons/${slug}.svg`, svg(w, H, body, { title: label, desc: `${label} button` }));
}

function supportButtons() {
  const W = 400, H = 88;
  // Buy Me a Coffee: warm cream, the classic call to action
  const cup = `<g transform="translate(30 22)"><circle cx="22" cy="22" r="22" fill="${C.paper}"/>${icon('siBuymeacoffee', { x: 11, y: 10, size: 22, fill: '#FFDD00' })}</g>`;
  write('buttons/coffee.svg', svg(W, H,
    `<rect width="${W}" height="${H}" rx="22" fill="${C.ink}"/>` + cup +
    text('Buy me a coffee', { font: F.display, size: 24, x: 92, y: 46, fill: C.paper, tracking: -0.01 }) +
    text('BUYMEACOFFEE.COM/RAYHANSON', { font: F.mono, size: 13, x: 92, y: 69, fill: C.deep, tracking: 0.06 }) +
    `<path d="M${W - 42} 36l8 8-8 8" stroke="${C.accent}" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/>`,
    { title: 'Buy me a coffee', desc: 'Support Harvey on Buy Me a Coffee' }));
  const pp = `<g transform="translate(30 22)"><circle cx="22" cy="22" r="22" fill="${C.deep}"/>${icon('siPaypal', { x: 11, y: 11, size: 22, fill: C.ink })}</g>`;
  write('buttons/paypal.svg', svg(W, H,
    `<rect x=".75" y=".75" width="${W - 1.5}" height="${H - 1.5}" rx="22" fill="${C.paper}" stroke="${C.haze}" stroke-width="1.5"/>` + pp +
    text('Tip with PayPal', { font: F.display, size: 24, x: 92, y: 46, fill: C.ink, tracking: -0.01 }) +
    text('PAYPAL.ME/ALEXRAYHANSON', { font: F.mono, size: 13, x: 92, y: 69, fill: C.ice, tracking: 0.06 }) +
    `<path d="M${W - 42} 36l8 8-8 8" stroke="${C.ice}" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/>`,
    { title: 'Tip with PayPal', desc: 'Support Harvey on PayPal' }));
}

// ============================== FEATURED CARDS ==============================
async function featured(slug, p) {
  const W = 640, H = 360;
  const tx = 32, tw = 372;
  const custom = await loadMotif(slug);
  let s = cardFrame(W, H);
  s += `<rect x="428" y="20" width="192" height="320" rx="16" fill="${C.paper2}" stroke="${C.rule}"/>`;
  s += `<svg x="426" y="20" width="196" height="320" viewBox="6 0 208 340" overflow="hidden">${custom.draw()}</svg>`;
  s += text(p.kicker, { font: F.mono, size: 14, x: tx, y: 54, fill: C.ice, tracking: 0.04 });
  let ts = 42; // a long title steps down until it fits
  while (measure(p.title, F.display, ts, -0.015) > tw) ts -= 1;
  s += text(p.title, { font: F.display, size: ts, x: tx - 2, y: 106, fill: C.ink, tracking: -0.015 });
  s += para(p.desc, { font: F.body, size: 19, x: tx, y: 146, width: tw, lineHeight: 1.42, fill: C.ink2, maxLines: 3 });
  let sx = tx;
  for (const [n, l] of p.stats) {
    s += text(n, { font: F.display, size: 36, x: sx, y: 270, fill: C.ink, tracking: -0.01 });
    s += text(l.toUpperCase(), { font: F.mono, size: 12.5, x: sx, y: 292, fill: C.ice, tracking: 0.02 });
    if (Math.max(measure(n, F.display, 36), measure(l.toUpperCase(), F.mono, 12.5, 0.02)) > 114) throw new Error(`Stat too wide: ${n} ${l}`);
    sx += 124;
  }
  s += `<path d="M${tx} 312H${tw + tx}" stroke="${C.rule}"/>`;
  s += cta(p.cta, tx, 338, 14, C.accent2);
  write(`cards/${slug}.svg`, svg(W, H, s, { title: `${p.title} — ${p.desc}`, desc: p.kicker, style: `${custom.css || ''}${REDUCED}` }));
}

// The flagship: the featured card at full width, with the whole system in its panel.
async function flagship(slug, p) {
  const W = 1280, H = 420, tx = 40, tw = 470;
  const m = await loadMotif(`${slug}-wide`);
  let s = cardFrame(W, H);
  s += `<rect x="548" y="20" width="712" height="380" rx="16" fill="${C.paper2}" stroke="${C.rule}"/>`;
  s += `<svg x="566" y="22" width="676" height="376" viewBox="0 0 700 398" overflow="hidden">${m.draw()}</svg>`;
  s += text(p.kicker, { font: F.mono, size: 14, x: tx, y: 58, fill: C.ice, tracking: 0.04 });
  s += text(p.title, { font: F.display, size: 54, x: tx - 2, y: 118, fill: C.ink, tracking: -0.015 });
  s += para(p.desc, { font: F.body, size: 19, x: tx, y: 160, width: tw, lineHeight: 1.42, fill: C.ink2, maxLines: 4 });
  let sx = tx;
  for (const [n, l] of p.stats) {
    s += text(n, { font: F.display, size: 36, x: sx, y: 318, fill: C.ink, tracking: -0.01 });
    s += text(l.toUpperCase(), { font: F.mono, size: 12.5, x: sx, y: 340, fill: C.ice, tracking: 0.02 });
    if (Math.max(measure(n, F.display, 36), measure(l.toUpperCase(), F.mono, 12.5, 0.02)) > 112) throw new Error(`Stat too wide: ${n} ${l}`);
    sx += 122;
  }
  s += `<path d="M${tx} 362H${tw + tx}" stroke="${C.rule}"/>`;
  s += cta(p.cta, tx, 390, 14, C.accent2);
  write(`cards/${slug}-wide.svg`, svg(W, H, s, { title: `${p.title} — ${p.desc}`, desc: p.kicker, style: `${m.css || ''}${REDUCED}` }));
}


// ============================== SMALL CARDS ==============================
async function mini(slug, p) {
  const W = 420, H = 320, BAND = 132;
  const custom = await loadMotif(slug);
  let s = cardFrame(W, H);
  // illustration band across the top of the card
  s += `<clipPath id="band"><path d="M.5 24.5a24 24 0 0 1 24-24h371a24 24 0 0 1 24 24V${BAND}H.5z"/></clipPath>`;
  s += `<g clip-path="url(#band)"><rect width="${W}" height="${BAND}" fill="${C.paper2}"/>` +
    `<svg width="${W}" height="${BAND}" viewBox="0 0 ${W} ${BAND}" overflow="hidden">${custom.draw()}</svg></g>`;
  s += `<path d="M.5 ${BAND}H${W - .5}" stroke="${C.rule}"/><rect x=".5" y=".5" width="${W - 1}" height="${H - 1}" rx="24" stroke="${C.rule}"/>`;
  s += text(p.kicker, { font: F.mono, size: 14, x: 26, y: 166, fill: C.ice, tracking: 0.02 });
  if (measure(p.title, F.display, 29) > 372) throw new Error(`Title too long: ${p.title}`);
  s += text(p.title, { font: F.display, size: 29, x: 25, y: 206, fill: C.ink });
  s += para(p.desc, { font: F.body, size: 19, x: 26, y: 238, width: 372, lineHeight: 1.35, fill: C.ink2, maxLines: 2 });
  s += cta(p.cta, 26, 298, 14, C.accent2);
  write(`cards/${slug}.svg`, svg(W, H, s, { title: `${p.title} — ${p.desc}`, desc: p.kicker, style: `${custom.css || ''}${REDUCED}` }));
}

// ============================== TOOLKIT ==============================
const TOOL_ROWS = [
  ['AI systems', [['siModelcontextprotocol', 'MCP servers'], ['graph', 'Hybrid search · RAG'], ['lm:KG', 'Knowledge graphs'], ['lm:Em', 'Embeddings'], ['lm:Ev', 'Eval sets'], ['siObsidian', 'Obsidian']]],
  ['Languages', [['siRust', 'Rust'], ['siSwift', 'Swift'], ['siTypescript', 'TypeScript'], ['siPython', 'Python'], ['siCplusplus', 'C++'], ['siJavascript', 'JavaScript'], ['lm:C#', 'C#'], ['siLua', 'Lua']]],
  ['Built with', [['siApple', 'SwiftUI · AppKit'], ['siReact', 'React'], ['siNextdotjs', 'Next.js'], ['siTailwindcss', 'Tailwind'], ['siThreedotjs', 'Three.js'], ['siP5dotjs', 'p5.js'], ['lm:T', 'Tone.js'], ['siMediapipe', 'MediaPipe'], ['siOpengl', 'GLSL shaders'], ['siExpo', 'Expo · React Native'], ['siSupabase', 'Supabase'], ['siPostgresql', 'PostgreSQL'], ['siSqlite', 'SQLite']]],
  ['Design & media', [['lm:Ps', 'Photoshop'], ['lm:Ai', 'Illustrator'], ['lm:Ae', 'After Effects'], ['lm:Lr', 'Lightroom'], ['lm:Au', 'Audition'], ['siDavinciresolve', 'DaVinci Resolve'], ['siObsstudio', 'OBS Studio']]],
  ['Ship & tinker', [['siVercel', 'Vercel'], ['siCloudflare', 'Cloudflare'], ['siGithubactions', 'GitHub Actions'], ['siVite', 'Vite'], ['siVitest', 'Vitest'], ['siRaspberrypi', 'Raspberry Pi'], ['siHomeassistant', 'Home Assistant'], ['siUnity', 'Unity'], ['siUnrealengine', 'Unreal Engine']]],
];
// Where each chip in the README links. Concepts link to the case study where they are put to work.
const ENIGMA_CASE = 'https://rayhanson.tech/projects/enigma/';
export const TOOL_LINKS = {
  'MCP servers': 'https://modelcontextprotocol.io', 'Hybrid search · RAG': ENIGMA_CASE, 'Knowledge graphs': ENIGMA_CASE,
  'Embeddings': ENIGMA_CASE, 'Eval sets': ENIGMA_CASE, 'Obsidian': 'https://obsidian.md',
  'Rust': 'https://www.rust-lang.org', 'Swift': 'https://www.swift.org', 'TypeScript': 'https://www.typescriptlang.org',
  'Python': 'https://www.python.org', 'C++': 'https://isocpp.org', 'JavaScript': 'https://developer.mozilla.org/en-US/docs/Web/JavaScript',
  'C#': 'https://learn.microsoft.com/en-us/dotnet/csharp/', 'Lua': 'https://www.lua.org',
  'SwiftUI · AppKit': 'https://developer.apple.com/xcode/swiftui/', 'React': 'https://react.dev', 'Next.js': 'https://nextjs.org',
  'Tailwind': 'https://tailwindcss.com', 'Three.js': 'https://threejs.org', 'p5.js': 'https://p5js.org', 'Tone.js': 'https://tonejs.github.io',
  'MediaPipe': 'https://ai.google.dev/edge/mediapipe/solutions/guide', 'GLSL shaders': 'https://wikis.khronos.org/opengl/OpenGL_Shading_Language',
  'Expo · React Native': 'https://expo.dev', 'Supabase': 'https://supabase.com', 'PostgreSQL': 'https://www.postgresql.org', 'SQLite': 'https://sqlite.org',
  'Photoshop': 'https://www.adobe.com/products/photoshop.html', 'Illustrator': 'https://www.adobe.com/products/illustrator.html',
  'After Effects': 'https://www.adobe.com/products/aftereffects.html', 'Lightroom': 'https://www.adobe.com/products/photoshop-lightroom.html',
  'Audition': 'https://www.adobe.com/products/audition.html', 'DaVinci Resolve': 'https://www.blackmagicdesign.com/products/davinciresolve',
  'OBS Studio': 'https://obsproject.com', 'Vercel': 'https://vercel.com', 'Cloudflare': 'https://www.cloudflare.com',
  'GitHub Actions': 'https://github.com/features/actions', 'Vite': 'https://vite.dev', 'Vitest': 'https://vitest.dev',
  'Raspberry Pi': 'https://www.raspberrypi.com', 'Home Assistant': 'https://www.home-assistant.io', 'Unity': 'https://unity.com',
  'Unreal Engine': 'https://www.unrealengine.com',
};

// Lays the toolkit card out once: every drawn part with its bounding box, and the chip rows.
function toolkitLayout(W) {
  const X0 = 28, maxX = W - 28, CH = 40, GAP = 8;
  let y = 30;
  const parts = [], rows = [];
  for (const [label, items] of TOOL_ROWS) {
    parts.push({ svg: text(label.toUpperCase(), { font: F.mono, size: 13, x: 30, y: y + 14, fill: C.ice, tracking: 0.12 }), box: [30, y, W, y + 16] });
    y += 28;
    // one line if it fits, otherwise two balanced lines (no lonely orphan chip)
    const widths = items.map(([, name]) => 12 + 18 + 9 + measure(name, F.bodyMedium, 15) + 14);
    const total = widths.reduce((a, w) => a + w + GAP, -GAP);
    let breakAt = items.length;
    if (X0 + total > maxX) {
      let acc = 0, best = 1, bestDiff = Infinity;
      widths.forEach((w, i) => { acc += w + GAP; const d = Math.abs(acc - (total + GAP) / 2); if (d < bestDiff) { bestDiff = d; best = i + 1; } });
      breakAt = best;
      // on a narrow artboard two lines may not be enough: fall back to plain wrapping
      const run = (from, to) => widths.slice(from, to).reduce((sum, w) => sum + w + GAP, -GAP);
      if (X0 + Math.max(run(0, best), run(best)) > maxX) breakAt = -1;
    }
    let x = X0, row = { y, chips: [] };
    rows.push(row);
    for (const [idx, [ic, name]] of items.entries()) {
      const w = widths[idx];
      if (idx === breakAt || (breakAt === -1 && x > X0 && x + w > maxX)) { x = X0; y += CH + GAP; row = { y, chips: [] }; rows.push(row); }
      parts.push({
        svg: `<rect x="${r2(x) + .5}" y="${y + .5}" width="${r2(w)}" height="${CH}" rx="12" fill="${C.paper2}" stroke="${C.rule}"/>` +
          icon(ic, { x: x + 12, y: y + 11, size: 18, fill: C.ink }) +
          text(name, { font: F.bodyMedium, size: 15, x: x + 39, y: y + 25.5, fill: C.ink }),
        box: [x, y, x + w + 1, y + CH + 1],
      });
      row.chips.push({ x0: x, x1: x + w + 1, name });
      x += w + GAP;
    }
    y += CH + 30;
    parts.push({ svg: `<path d="M28 ${y - 15}H${W - 28}" stroke="${C.rule}" stroke-dasharray="2 6"/>`, box: [28, y - 16, W - 28, y - 14] });
  }
  return { W, H: y - 4, CH, parts, rows };
}

function toolkit(W = 1048, file = 'toolkit.svg') {
  const { H, parts } = toolkitLayout(W);
  write(file, svg(W, H, cardFrame(W, H) + parts.map((p) => p.svg).join(''), {
    title: 'Toolkit',
    desc: TOOL_ROWS.map(([l, it]) => `${l}: ${it.map((i) => i[1]).join(', ')}`).join('. '),
  }));
}

// The same card cut into slices that tile back into it, so each chip can carry its own link in the
// README (GitHub cannot link parts of one image). Bands run the full width; a chip row is cut half
// way across each gap, so a click anywhere near a chip lands on it. Each slice draws only the parts
// that reach into it, inside a crop of the card. Returns the bands for the README.
function toolkitSlices(W, key) {
  const { H, CH, parts, rows } = toolkitLayout(W);
  const frame = cardFrame(W, H);
  const bands = [];
  let n = 0;
  const slice = (x0, y0, x1, y1, name) => {
    const file = `toolkit/${key}-${String(n++).padStart(2, '0')}.svg`;
    const w = r2(x1 - x0), h = r2(y1 - y0);
    const inside = parts.filter((p) => p.box[0] < x1 && p.box[2] > x0 && p.box[1] < y1 && p.box[3] > y0).map((p) => p.svg).join('');
    write(file, svg(w, h, frame + inside, { title: name || 'Toolkit', desc: name || '' }).replace(`viewBox="0 0 ${w} ${h}"`, `viewBox="${r2(x0)} ${r2(y0)} ${w} ${h}"`));
    return { file, w, name };
  };
  let top = 0;
  rows.forEach((row, i) => {
    const y0 = row.y - 4, y1 = i === rows.length - 1 ? H : row.y + CH + 4; // the last row takes the card's foot
    if (y0 - top >= 1) bands.push([slice(0, top, W, y0, null)]);
    const cuts = [0, ...row.chips.slice(1).map((c, k) => r2((row.chips[k].x1 + c.x0) / 2)), W];
    bands.push(row.chips.map((c, k) => slice(cuts[k], y0, cuts[k + 1], y1, c.name)));
    top = y1;
  });
  return { W, bands };
}

// Writes the sliced toolkit into README.md between its toolkit markers: one paragraph, no
// whitespace, so the slices tile. Every band's widths add up to 100% (rounded down, never over, so
// nothing wraps). Desktop slices collapse to nothing at 600px and below (spacer.svg at width 0),
// and the phone slices do the same above it; a collapsed slice has no width or height.
function toolkitReadme(desk, phone) {
  const pct = (w, W) => `${Math.floor((w / W) * 1e6) / 1e4}%`;
  const item = (s, W, hideWhen) => {
    const img = `<picture><source media="${hideWhen}" srcset="assets/spacer.svg" width="0" /><img src="assets/${s.file}" width="${pct(s.w, W)}" align="top" alt="${s.name || ''}" /></picture>`;
    return s.name ? `<a href="${TOOL_LINKS[s.name]}">${img}</a>` : `<a>${img}</a>`;
  };
  const missing = [...desk.bands, ...phone.bands].flat().filter((s) => s.name && !TOOL_LINKS[s.name]);
  if (missing.length) throw new Error(`No link for ${missing.map((s) => s.name).join(', ')}`);
  const html = desk.bands.flat().map((s) => item(s, desk.W, '(max-width: 600px)')).join('') +
    phone.bands.flat().map((s) => item(s, phone.W, '(min-width: 601px)')).join('');
  const file = `${ROOT}/README.md`;
  const md = fs.readFileSync(file, 'utf8');
  const start = '<!-- toolkit:start (generated by scripts/build.mjs) -->', end = '<!-- toolkit:end -->';
  const a = md.indexOf(start), b = md.indexOf(end);
  if (a < 0 || b < a) throw new Error('README.md is missing the toolkit markers');
  const next = `${md.slice(0, a)}${start}\n<p>${html}</p>\n${md.slice(b)}`;
  if (next !== md) fs.writeFileSync(file, next);
}

// ============================== QUOTE / FOOTER ==============================
const QUOTE = 'I don’t ship what I don’t understand. I design the architecture, get my hands dirty in the code, and take systems apart until I know exactly why they work, down to the data model and how they behave when something fails. AI speeds up the routine work. The parts that need real care, I write myself. Every call is mine, and nothing goes out until it meets my standard and passes the tests I wrote.';
function principle(W = 1280, file = 'principle.svg') {
  const narrow = W < 1000;
  const quote = paragraph(QUOTE, { font: F.displayMedium, size: 29, x: 60, y: 108, width: W - (narrow ? 96 : 130), lineHeight: 1.35, fill: C.ink });
  const H = Math.round(119 + quote.height);
  let s = cardFrame(W, H, `<rect x="28" y="36" width="6" height="${H - 72}" rx="3" fill="${C.accent}"/>`);
  s += text('HOW I WORK', { font: F.mono, size: 15, x: 60, y: 58, fill: C.ice, tracking: 0.16 });
  s += quote.svg;
  write(file, svg(W, H, s, { title: 'How I work', desc: QUOTE }));
}

function footer() {
  const W = 1280, H = 280;
  const defs = `<radialGradient id="g" cx="640" cy="280" r="520" gradientUnits="userSpaceOnUse"><stop stop-color="${C.haze}" stop-opacity=".35"/><stop offset="1" stop-color="${C.haze}" stop-opacity="0"/></radialGradient><clipPath id="c"><rect width="${W}" height="${H}" rx="28"/></clipPath>`;
  let wave = '';
  for (let k = 0; k < 4; k++) {
    let d = '';
    for (let x = -40; x <= W + 40; x += 20) d += `${x === -40 ? 'M' : 'L'}${x} ${r2(214 + Math.sin(x / (120 + k * 30) + k) * (10 + k * 5))}`;
    wave += `<path d="${d}" stroke="${k === 1 ? C.accent : C.haze}" stroke-width="${k === 1 ? 1.6 : 1.2}" opacity="${k === 1 ? 0.7 : 0.6}" class="drift" style="animation-delay:-${k}s"/>`;
  }
  const ww = 300;
  const s = `<g clip-path="url(#c)"><rect width="${W}" height="${H}" fill="${C.paper}"/><rect width="${W}" height="${H}" fill="url(#g)"/>${wave}` +
    wordmark({ x: 640 - ww / 2, y: 30, width: ww }) +
    text('Thoughtful design, everyday impact', { font: F.display, size: 38, x: 640, y: 168, fill: C.ink, anchor: 'middle', tracking: -0.01 }) +
    text('© HARVEY RAYHANSON · RAYHANSON.TECH', { font: F.mono, size: 15, x: 640, y: 254, fill: C.ice, anchor: 'middle', tracking: 0.14 }) +
    `</g><rect x=".5" y=".5" width="${W - 1}" height="${H - 1}" rx="28" stroke="${C.rule}"/>`;
  write('footer.svg', svg(W, H, s, {
    title: 'Rayhanson — Thoughtful design, everyday impact', desc: '© Harvey Rayhanson, rayhanson.tech', defs,
    style: `.drift{animation:drift 9s ease-in-out infinite alternate}@keyframes drift{to{transform:translateX(-40px)}}${REDUCED}`,
  }));
}

// ============================== RUN ==============================
const ONLY = process.env.ONLY;
const all = !ONLY;
if (all) hero();
for (const t of all ? ['dark', 'light'] : []) {
  header('about', 'About', 'Hi, I’m Harvey', t);
  header('work', 'Selected work', 'Things I’ve designed and built', t);
  header('more', 'Apps, creative code & media', 'More work', t);
  header('toolkit', 'Toolkit', 'What I build with', t);
  header('activity', 'On GitHub', 'Activity, updated daily', t);
  header('support', 'Support', 'Fuel the next build', t);
}
if (all) {
linkButton('portfolio', 'Portfolio', 'symbol');
linkButton('linkedin', 'LinkedIn', 'linkedin');
linkButton('email', 'Email', 'mail');
linkButton('youtube', 'YouTube', 'siYoutube');
linkButton('instagram', 'Instagram', 'siInstagram');
linkButton('x', 'X', 'siX');
linkButton('twitch', 'Twitch', 'siTwitch');
linkButton('pinterest', 'Pinterest', 'siPinterest');
supportButtons();
// invisible gutter between cards in a row (see README.md)
write('spacer.svg', '<svg xmlns="http://www.w3.org/2000/svg" width="8" height="8" viewBox="0 0 8 8"/>\n');
}

if (all || ONLY === 'enigma') {
  await flagship('enigma', {
    kicker: 'AI SYSTEMS · RUST · VERSION 2.0.3', title: 'Enigma MCP',
    desc: 'One Rust binary that gives Claude Code, Codex and my other agents the same memory, kept as plain notes in Obsidian. Search fuses words, meaning and passages into one list.',
    stats: [['25', 'MCP tools'], ['1,129', 'tests'], ['94%', 'top-10 hits'], ['3', 'OSes']], cta: 'CASE STUDY  →',
  });
  // the phone keeps the featured card, with its own illustration
  await featured('enigma', {
    kicker: 'AI SYSTEMS · RUST · 2026', title: 'Enigma MCP',
    desc: 'A Rust memory server I engineered so AI agents share one searchable brain.',
    stats: [['25', 'MCP tools'], ['1,129', 'tests'], ['3', 'OSes']], cta: 'CASE STUDY  →',
  });
}
if (all || ONLY === 'morpheus') await featured('morpheus', {
  kicker: 'AGENT PLUGIN · PYTHON · 2026', title: 'Morpheus',
  desc: 'Once a day, Hermes proposes the few facts worth keeping from your chats. Nothing is saved until you say so.',
  stats: [['48', 'tests'], ['0', 'auto-saves'], ['3', 'OSes in CI']], cta: 'SEE THE CODE  →',
});
if (all || ONLY === 'waymark') await featured('waymark', {
  kicker: 'CLAUDE CODE MOD · TYPESCRIPT · 2026', title: 'waymark',
  desc: 'Your plan’s progress in one line above the Claude Code prompt: ten pills, the count, the next item.',
  stats: [['13', 'tests'], ['3 s', 'between reads'], ['370', 'lines of TS']], cta: 'CASE STUDY  →',
});
if (all || ONLY === 'stanza') await featured('stanza', {
  kicker: 'MACOS APP · SWIFT · 2026', title: 'Stanza',
  desc: 'The song you’re playing in Spotify or Apple Music, drawn word by word over your Mac.',
  stats: [['23', 'lyric styles'], ['2', 'players'], ['20', 'releases']], cta: 'CASE STUDY  →',
});
if (all || ONLY === 'handoff') await featured('handoff', {
  kicker: 'MOBILE APP · EXPO · 2026', title: 'Handoff',
  desc: 'Borrow campus gear without the second trip: request it, get a pickup time, and share one loan record.',
  stats: [['161', 'tests'], ['7', 'interviews'], ['5', 'loan stages']], cta: 'SEE THE CODE  →',
});
if (all || ONLY === 'jimbro') await featured('jimbro', {
  kicker: 'PRODUCT DESIGN · NEXT.JS · 2026', title: 'JimBro',
  desc: 'A local-first gym companion: plan around your day, log every set, review your progress.',
  stats: [['49', 'tests'], ['Live', 'web app'], ['2-in-1', 'LeaveBy+GymLog']], cta: 'CASE STUDY  →',
});
if (all || ONLY === 'theremin') await featured('theremin', {
  kicker: 'GESTURE & SOUND · REACT · 2026', title: 'Virtual Theremin',
  desc: 'Play vocals, bass, and finger-tap drums with your hands. Loop a bar, pick a key, record your take.',
  stats: [['2', 'hands'], ['4', 'drum sounds'], ['0', 'cameras needed']], cta: 'PLAY IT LIVE  →',
});

const minis = [
  ['gesture', { motif: 'particles', kicker: 'COMPUTER VISION · THREE.JS', title: 'Gesture Particles', desc: 'Up to 100k GPU particles in 12 morphing shapes. Hands or mouse.', cta: 'TRY IT  →' }],
  ['neon', { motif: 'neon', kicker: 'CREATIVE CODE · P5.JS', title: 'Neon Orbit Arcade', desc: 'Your cursor becomes an orb. Portals pull or push, in three modes.', cta: 'TRY IT  →' }],
  ['orbit', { motif: 'orbits', kicker: 'GENERATIVE · P5.JS', title: 'Orbit Playground', desc: 'Each click adds an orbit. Four shapes, four palettes, a kaleidoscope.', cta: 'TRY IT  →' }],
  ['wasp', { motif: 'wasp', kicker: 'BROWSER GAME · P5.JS', title: 'Wasp Dodge+', desc: 'Four lives, levels, and power-ups. Survive one more second.', cta: 'PLAY  →' }],
  ['gymlog', { motif: 'gymlog', kicker: 'UX DESIGN · PROTOTYPE', title: 'GymLog', desc: 'A workout log that’s quick and easy to correct.', cta: 'CASE STUDY  →' }],
  ['leaveby', { motif: 'leaveby', kicker: 'WEB APP · NEXT.JS', title: 'LeaveBy', desc: 'Work out, get ready, and leave on time.', cta: 'TRY IT  →' }],
  ['studio', { motif: 'audio', kicker: 'SOUND DESIGN · AUDITION', title: 'Studio Apartment Evening', desc: 'A 3:06 audio story from eleven sounds I recorded.', cta: 'LISTEN  →' }],
  ['dmc', { motif: 'film', kicker: 'VIDEO EDIT · DAVINCI RESOLVE', title: 'Devil May Cry GMV', desc: '3:50 across DMC 3, 4 and 5, cut against live action.', cta: 'WATCH  →' }],
  ['tesseract', { motif: 'merge', kicker: 'OPEN SOURCE · PYTHON', title: 'Tesseract MCP', desc: 'Merged PR to an agent memory server: atomic writes, per-agent identity.', cta: 'SEE THE PR  →' }],
];
for (const [slug, p] of minis) if (all || ONLY === slug) await mini(slug, p);

if (all) {
  toolkit();
  toolkit(560, 'toolkit-narrow.svg');
  if (!process.env.PREVIEW_DIR) {
    fs.rmSync(`${ROOT}/assets/toolkit`, { recursive: true, force: true }); // no stale slices
    toolkitReadme(toolkitSlices(1048, 'd'), toolkitSlices(560, 'n'));
  }
  principle();
  principle(640, 'principle-narrow.svg');
  footer();
}
console.log(all ? 'artwork built' : `${ONLY} built`);
