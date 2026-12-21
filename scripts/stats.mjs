// Draws the GitHub activity and language cards from live data.
// Runs daily in .github/workflows/profile-stats.yml with the workflow's token,
// so the stats are self-hosted: no third-party stats service, nothing to break.
// If live data can't be fetched, existing cards are left untouched; the
// "waiting for first sync" state is only drawn on a checkout with no cards yet.
import fs from 'node:fs';
import path from 'node:path';
import { C, F, text, measure, svg, write, r2, ASSETS } from './lib.mjs';

const USER = process.env.PROFILE_USER || 'Rayhanson-Git';
const TOKEN = process.env.GITHUB_TOKEN || process.env.GH_TOKEN;
// GitHub files a contribution under the committer's local date, so "today" is the owner's today.
const TZ = process.env.PROFILE_TZ || 'America/New_York';
const localToday = () => new Intl.DateTimeFormat('en-CA', { timeZone: TZ, year: 'numeric', month: '2-digit', day: '2-digit' }).format(new Date());

const QUERY = `query($login:String!){
  user(login:$login){
    repositories(ownerAffiliations:OWNER, isFork:false, privacy:PUBLIC, first:100){
      totalCount
      nodes{ stargazerCount languages(first:12, orderBy:{field:SIZE, direction:DESC}){ edges{ size node{ name } } } }
    }
    contributionsCollection{
      totalCommitContributions
      totalPullRequestContributions
      restrictedContributionsCount
      contributionCalendar{ totalContributions weeks{ contributionDays{ date contributionCount } } }
    }
  }
}`;

async function fetchData() {
  // a saved API response, for drawing the cards without a token (previews and tests)
  if (process.env.PROFILE_STATS_FIXTURE) return JSON.parse(fs.readFileSync(process.env.PROFILE_STATS_FIXTURE, 'utf8')).data.user;
  if (!TOKEN) return null;
  const res = await fetch('https://api.github.com/graphql', {
    method: 'POST',
    headers: { Authorization: `bearer ${TOKEN}`, 'Content-Type': 'application/json', 'User-Agent': 'profile-stats' },
    body: JSON.stringify({ query: QUERY, variables: { login: USER } }),
  });
  const json = await res.json();
  if (!res.ok || json.errors) throw new Error(JSON.stringify(json.errors || json));
  if (!json.data?.user) throw new Error(`no data for user ${USER}`);
  return json.data.user;
}

function streaks(days, today = localToday()) {
  let longest = 0, run = 0;
  for (const d of days) { run = d.contributionCount ? run + 1 : 0; longest = Math.max(longest, run); }
  let current = 0;
  let i = days.length - 1;
  // the owner's today (and any later calendar day) can still be empty without ending the streak
  while (i >= 0 && days[i].contributionCount === 0 && days[i].date && days[i].date >= today) i--;
  for (; i >= 0 && days[i].contributionCount > 0; i--) current++;
  return { current, longest };
}

const fmt = (n) => (n == null ? '—' : n >= 10000 ? `${r2(n / 1000)}k` : n.toLocaleString('en-US'));
const frame = (W, H) => `<rect x=".5" y=".5" width="${W - 1}" height="${H - 1}" rx="24" fill="${C.paper}" stroke="${C.rule}"/>`;

function activity(u, narrow = false) {
  // the phone card (640 wide) stacks the numbers in two rows and shows the last 26 weeks, larger
  const W = narrow ? 640 : 960, H = narrow ? 560 : 372;
  const all = u ? u.contributionsCollection.contributionCalendar.weeks : Array.from({ length: 53 }, () => ({ contributionDays: Array.from({ length: 7 }, () => ({ contributionCount: 0 })) }));
  const days = all.flatMap((w) => w.contributionDays);
  const weeks = narrow ? all.slice(-26) : all;
  const st = u ? streaks(days) : { current: null, longest: null };
  const stars = u ? u.repositories.nodes.reduce((a, r) => a + r.stargazerCount, 0) : null;
  const cc = u?.contributionsCollection;
  const stats = [
    [fmt(cc ? cc.contributionCalendar.totalContributions : null), 'Contributions', 'last 12 months'],
    [st.current == null ? '—' : `${st.current}d`, 'Current streak', 'days in a row'],
    [st.longest == null ? '—' : `${st.longest}d`, 'Longest streak', 'last 12 months'],
    [fmt(cc ? cc.totalCommitContributions : null), 'Commits', 'last 12 months'],
    [fmt(cc ? cc.totalPullRequestContributions : null), 'Pull requests', 'last 12 months'],
    [fmt(u ? u.repositories.totalCount : null), 'Public repos', `${fmt(stars)} stars earned`],
  ];
  let s = frame(W, H);
  const perRow = narrow ? 3 : stats.length, k = narrow ? 1.3 : 1;
  const colW = (W - 64) / perRow;
  stats.forEach(([n, l, sub], i) => {
    const x = 36 + (i % perRow) * colW, dy = Math.floor(i / perRow) * 126;
    if (i % perRow) s += `<path d="M${r2(x - 12)} ${40 + dy}V${124 + dy}" stroke="${C.rule}"/>`;
    s += text(l.toUpperCase(), { font: F.mono, size: 11.5 * k, x, y: 52 + dy, fill: C.ice, tracking: 0.02 });
    s += text(n, { font: F.display, size: 42 * (narrow ? 1.12 : 1), x: x - 2, y: (narrow ? 102 : 98) + dy, fill: i === 1 ? C.accent2 : C.ink, tracking: -0.02 });
    s += text(sub, { font: F.body, size: 13.5 * (narrow ? 1.2 : 1), x, y: (narrow ? 127 : 121) + dy, fill: C.ink2, opacity: 0.75 });
  });

  // contribution grid
  const cell = narrow ? 16 : 13, gap = narrow ? 4 : 3, step = cell + gap;
  const gx = W - 36 - weeks.length * step + gap, gy = narrow ? 322 : 186;
  const ms = narrow ? 14 : 11; // label size
  const max = Math.max(1, ...days.map((d) => d.contributionCount));
  const ramp = ['#11202A', '#163F42', C.haze, C.ice, C.ink];
  // square-root scale, so one very busy day doesn't push every other day into the faintest shade
  const level = (c) => (c === 0 ? 0 : Math.min(4, 1 + Math.floor(Math.sqrt(c / max) * 3.999)));
  const monthOf = (w) => { const d = w?.contributionDays[0]?.date; return d ? new Date(d + 'T00:00:00Z').toLocaleString('en-US', { month: 'short', timeZone: 'UTC' }) : ''; };
  let lastMonth = '', grid = '';
  weeks.forEach((w, wi) => {
    const m = monthOf(w);
    if (m && m !== lastMonth && wi < weeks.length - 2) {
      // a month that only owns the first column would collide with the next label, so skip it
      if (!(wi === 0 && monthOf(weeks[1]) !== m)) s += text(m.toUpperCase(), { font: F.mono, size: ms, x: gx + wi * step, y: gy - 12, fill: C.ice, tracking: 0.1 });
      lastMonth = m;
    }
    w.contributionDays.forEach((d, di) => {
      const dow = d.date ? new Date(d.date + 'T00:00:00Z').getUTCDay() : di;
      const lv = level(d.contributionCount);
      grid += `<rect x="${gx + wi * step}" y="${gy + dow * step}" width="${cell}" height="${cell}" rx="4" fill="${ramp[lv]}"/>`;
    });
  });
  s += `<g>${grid}</g>`;
  for (const [label, row] of [['MON', 1], ['WED', 3], ['FRI', 5]]) {
    s += text(label, { font: F.mono, size: ms, x: gx - 10, y: gy + row * step + cell * 0.8, fill: C.ice, anchor: 'end', tracking: 0.1 });
  }
  const ly = gy + 7 * step + 22;
  const lx = W - 36 - 5 * step - 46;
  s += text('LESS', { font: F.mono, size: ms, x: lx - 10, y: ly + cell * 0.85, fill: C.ice, anchor: 'end', tracking: 0.1 });
  ramp.forEach((c, i) => { s += `<rect x="${lx + i * step}" y="${ly}" width="${cell}" height="${cell}" rx="4" fill="${c}"/>`; });
  s += text('MORE', { font: F.mono, size: ms, x: lx + 5 * step + 6, y: ly + cell * 0.85, fill: C.ice, tracking: 0.1 });
  const note = u
    ? `UPDATED ${process.env.PROFILE_STATS_DATE || new Date().toISOString().slice(0, 10)} · ${cc.restrictedContributionsCount ? 'PUBLIC AND PRIVATE ACTIVITY' : 'PUBLIC ACTIVITY'}`
    : 'WAITING FOR THE FIRST DAILY SYNC';
  s += text(note, { font: F.mono, size: ms, x: 36, y: narrow ? ly + 50 : ly + 11, fill: C.ice, tracking: 0.1 });

  write(narrow ? 'stats/activity-narrow.svg' : 'stats/activity.svg', svg(W, H, s, {
    title: 'GitHub activity',
    desc: stats.map(([n, l]) => `${l}: ${n}`).join(', '),
  }));
}

function languages(u, narrow = false) {
  const W = narrow ? 640 : 960;
  const totals = {};
  for (const r of u ? u.repositories.nodes : []) for (const e of r.languages.edges) totals[e.node.name] = (totals[e.node.name] || 0) + e.size;
  const sum = Object.values(totals).reduce((a, b) => a + b, 0);
  // languages under 1% are left out: they would draw as a sliver and an orphan legend row
  let list = Object.entries(totals).sort((a, b) => b[1] - a[1]).filter(([, v]) => v / sum >= 0.01);
  if (list.length > 8) list = [...list.slice(0, 7), ['Other', list.slice(7).reduce((a, [, v]) => a + v, 0)]];
  const cols = narrow ? 2 : 3, rowH = narrow ? 44 : 36;
  const H = 124 + Math.max(1, Math.ceil(list.length / cols)) * rowH;
  const pct = (v) => `${((v / sum) * 100).toFixed(1)}%`;
  const colors = [C.ink, C.ice, C.accent, C.haze, C.ink2, '#4E9196', C.crimson, '#3A5560'];
  let s = frame(W, H);
  s += text(narrow ? 'LANGUAGES, PUBLIC REPOSITORIES' : 'LANGUAGES ACROSS MY PUBLIC REPOSITORIES', { font: F.mono, size: narrow ? 15 : 12, x: 36, y: 50, fill: C.ice, tracking: 0.12 });
  const bx = 36, bw = W - 72, by = 72, bh = 18;
  s += `<clipPath id="bar"><rect x="${bx}" y="${by}" width="${bw}" height="${bh}" rx="9"/></clipPath><rect x="${bx}" y="${by}" width="${bw}" height="${bh}" rx="9" fill="#11202A"/>`;
  let x = bx, bars = '';
  list.forEach(([, v], i) => {
    const w = (v / sum) * bw;
    bars += `<rect x="${r2(x)}" y="${by}" width="${r2(Math.max(w - 3, 1))}" height="${bh}" fill="${colors[i]}"/>`;
    x += w;
  });
  s += `<g clip-path="url(#bar)">${bars}</g>`;
  if (!list.length) s += text('Waiting for the first daily sync', { font: F.body, size: 14, x: 40, y: 140, fill: C.ink2 });
  const cw = bw / cols, ls = narrow ? 21 : 16;
  list.forEach(([name, v], i) => {
    const cx = bx + (i % cols) * cw, cy = 132 + Math.floor(i / cols) * rowH;
    s += `<rect x="${cx}" y="${r2(cy - ls * 0.69)}" width="${r2(ls * 0.75)}" height="${r2(ls * 0.75)}" rx="3" fill="${colors[i]}"/>`;
    s += text(name, { font: F.bodyMedium, size: ls, x: cx + ls * 1.375, y: cy, fill: C.ink });
    s += text(pct(v), { font: F.mono, size: ls * 0.81, x: cx + ls * 1.875 + measure(name, F.bodyMedium, ls), y: cy, fill: C.ice });
  });
  write(narrow ? 'stats/languages-narrow.svg' : 'stats/languages.svg', svg(W, H, s, {
    title: 'Languages',
    desc: list.map(([n, v]) => `${n} ${pct(v)}`).join(', ') || 'Waiting for the first sync',
  }));
}

let data = null, failed = false;
try { data = await fetchData(); } catch (e) { failed = true; console.error('Stats fetch failed:', e.message); }
if (!data && (failed || process.env.CI || fs.existsSync(path.join(ASSETS, 'stats/activity.svg')))) {
  console.error('No live data; the existing cards are left as they are.');
  process.exit(failed || process.env.CI ? 1 : 0);
}
activity(data);
activity(data, true);
languages(data);
languages(data, true);
console.log(data ? 'stats drawn from live data' : 'stats drawn in waiting state');
