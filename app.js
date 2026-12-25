// Coffer: screens, settings and wiring. Plain JavaScript, no build step.
'use strict';
const $ = (s, el = document) => el.querySelector(s);
const esc = (s) => String(s == null ? '' : s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const ICON = {
  clock: '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/></svg>',
  back: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="m15 18-6-6 6-6"/></svg>',
  star: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="m12 3 2.8 5.7 6.2.9-4.5 4.4 1 6.2L12 17.3 6.5 20.2l1-6.2L3 9.6l6.2-.9z"/></svg>',
  moon: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M20.5 14.2A8.5 8.5 0 1 1 9.8 3.5a6.8 6.8 0 0 0 10.7 10.7z"/></svg>',
  search: '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/></svg>',
  cal: '<svg class="ico" viewBox="0 0 24 24" aria-hidden="true" style="stroke:var(--gold)"><rect x="3" y="5" width="18" height="16" rx="2"/><path d="M3 10h18M8 3v4M16 3v4"/></svg>',
  hash: '<svg class="ico" viewBox="0 0 24 24" aria-hidden="true"><path d="M4 9h16M4 15h16M10 3 8 21M16 3l-2 18"/></svg>',
  graph: '<svg class="ico" viewBox="0 0 24 24" aria-hidden="true"><path d="M3 20h18M4 16l5-6 4 3 7-8"/></svg>',
  warn: '<svg class="ico" viewBox="0 0 24 24" aria-hidden="true" style="stroke:var(--red);width:22px;height:22px"><path d="M12 9v4M12 17h.01M10.3 3.9 1.8 18a2 2 0 0 0 1.7 3h17a2 2 0 0 0 1.7-3L13.7 3.9a2 2 0 0 0-3.4 0z"/></svg>',
  reset: '<svg class="ico" viewBox="0 0 24 24" aria-hidden="true" style="stroke:var(--blue);width:22px;height:22px"><path d="M3 12a9 9 0 1 0 3-6.7L3 8M3 3v5h5"/></svg>',
  flame: '<svg class="hi" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2c1 4 5 5.5 5 10.5A5 5 0 0 1 7 12.5c0-2 1-3.5 2-4.5 0 2 1 3 2 3 0-3-1-5 1-9z"/></svg>',
  flake: '<svg class="hi" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2v20M4.9 7l14.2 10M4.9 17 19.1 7M9 3.5 12 6l3-2.5M9 20.5l3-2.5 3 2.5"/></svg>',
  starS: '<svg class="hi" viewBox="0 0 24 24" aria-hidden="true"><path d="m12 3 2.8 5.7 6.2.9-4.5 4.4 1 6.2L12 17.3 6.5 20.2l1-6.2L3 9.6l6.2-.9z"/></svg>',
  down: '<svg class="hi" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 4v16M5 13l7 7 7-7"/></svg>',
  wind: '<svg class="hi" viewBox="0 0 24 24" aria-hidden="true"><path d="M3 8h11a3 3 0 1 0-3-3M3 12h16a3 3 0 1 1-3 3M3 16h8"/></svg>',
  check: '<svg class="hi" viewBox="0 0 24 24" aria-hidden="true"><path d="m5 12 5 5 9-10"/></svg>',
  hour: '<svg class="hi" viewBox="0 0 24 24" aria-hidden="true"><path d="M6 3h12M6 21h12M7 3c0 5 10 5 10 9s-10 4-10 9M17 3c0 5-10 5-10 9"/></svg>',
  wrench: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M14.7 6.3a1 1 0 0 0 0 1.4l1.6 1.6a1 1 0 0 0 1.4 0l3.8-3.8a6 6 0 0 1-7.9 7.9l-6.9 6.9a2.1 2.1 0 0 1-3-3l6.9-6.9a6 6 0 0 1 7.9-7.9z"/></svg>',
  refresh: '<svg class="ico" viewBox="0 0 24 24" aria-hidden="true"><path d="M21 12a9 9 0 1 1-3-6.7L21 8M21 3v5h-5"/></svg>',
  chev: (up) => '<svg class="ico" viewBox="0 0 24 24" aria-hidden="true" style="stroke:var(--mut)"><path d="' + (up ? 'm6 15 6-6 6 6' : 'm6 9 6 6 6-6') + '"/></svg>'
};

// ---------- settings (kept on this phone) ----------
const APP_V = 'gpe-v69';   // keep the same as CACHE in sw.js
const DEF = {
  minProfit: 1e5, maxLoss: 5e6, budget: 2e8, time: 120, minVol: 10, members: true, onlySafe: false, skipTax: false,
  stack: 0, stackAt: 0, keep: 0, view: 'num', numFmt: 'short', size: 'm', theme: 'dark', topic: '', sort: 1, showN: 25, filt: false, useGp: false,
  alerts: { fill: true, slow: true, limit: true, stuck: true, daily: true },
  quiet: { on: false, from: '00:00', to: '08:00', days: '0123456', let: true }, summaryAt: '21:00',
  favs: [], hidden: [], done: {}, pending: [], risk: 'first', price: '0-0', listView: 'cards', fsets: [], fset: ''
};
// v24: the filters a saved filter set remembers
const FKEYS = ['filt', 'useGp', 'time', 'minProfit', 'maxLoss', 'heatFilter', 'minVol', 'risk', 'price'];
const curF = () => { const f = {}; for (const k of FKEYS) f[k] = S[k] == null ? DEF[k] : S[k]; if (f.heatFilter == null) f.heatFilter = 'all'; return f; };
const sameF = (a, b) => FKEYS.every((k) => String(a[k]) === String(b[k]));
function loadSettings() {
  let s = {};
  try { s = JSON.parse(localStorage.getItem('gpe-settings') || '{}'); } catch (e) { s = {}; }
  const out = JSON.parse(JSON.stringify(DEF));
  for (const k in s) { if (out[k] && typeof out[k] === 'object' && !Array.isArray(out[k])) Object.assign(out[k], s[k]); else out[k] = s[k]; }
  if (!out.v5) { out.sort = 1; out.v5 = 1; }
  if (!out.v11) { out.detail = 'simple'; out.v11 = 1; }
  if (!out.v24) { out.risk = out.showRisky ? 'mixed' : 'first'; out.minVol = 0; out.showN = 25; out.v24 = 1; }   // v24: riskier trades shown after the safe ones, with their warning
  if (!out.v16) { out.pending = []; out.missSeen = []; out.missIgn = []; out.chanceSeen = {}; out.v16 = 1; }   // v16: fresh start 22.12, old trade leftovers cleared   // v11: cards start simple, details inside the item page   // v5: most profit first by default
  return out;
}
let S = loadSettings();
const save = () => { try { localStorage.setItem('gpe-settings', JSON.stringify(S)); } catch (e) { /* ignore */ } applyLook(); };
function applyLook() {
  const c = document.documentElement.classList;
  c.toggle('black', S.theme === 'black'); c.toggle('sz-s', S.size === 's'); c.toggle('sz-l', S.size === 'l');
}
const today = () => ymd(new Date());
function ymd(d) { return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); }
const UI = { route: 'now', arg: '', period: 0, picker: false, from: today().slice(0, 8) + '01', to: today(), tab: 'recipes', editStack: false,
  side: 'b', openStep: -1, tradesTab: 'open', filtersOpen: matchMedia('(min-width: 900px)').matches, res: null, ranks: {}, slide: {}, seed: (Math.random() * 1e9) | 0, drops: [], dropsOpen: false, q: '', range: 1, hist: {}, histErr: {}, add: null, lastReply: 0 };

// ---------- formatting ----------
function F(n) {
  if (n == null || !isFinite(n)) return '–';
  const a = Math.abs(n), sg = n < 0 ? '−' : '';
  if (S.numFmt === 'full') return sg + Math.round(a).toLocaleString('en-US');
  if (a >= 1e9) return sg + (a / 1e9).toFixed(2) + 'b';
  if (a >= 1e7) return sg + (a / 1e6).toFixed(1) + 'm';
  if (a >= 1e6) return sg + (a / 1e6).toFixed(2) + 'm';
  if (a >= 1e5) return sg + Math.round(a / 1e3) + 'k';
  if (a >= 1e4) return sg + (a / 1e3).toFixed(1) + 'k';
  return sg + Math.round(a).toLocaleString('en-US');
}
const FS = (n) => (n > 0 ? '+' : '') + F(n);
const full = (n) => (n == null ? '–' : Math.round(n).toLocaleString('en-US'));
function T(m) {
  if (!isFinite(m)) return 'a long time';
  m = Math.round(m);
  if (m < 60) return Math.max(1, m) + ' min';
  const h = Math.floor(m / 60), r = m % 60;
  return h + 'h' + (r ? ' ' + r + 'm' : '');
}
function ago(sec) { if (sec < 60) return Math.round(sec) + 's ago'; if (sec < 3600) return Math.round(sec / 60) + ' min ago'; return Math.round(sec / 3600) + 'h ago'; }
function hhmm(ts) { const d = new Date(ts * 1000); return String(d.getHours()).padStart(2, '0') + ':' + String(d.getMinutes()).padStart(2, '0'); }
function parseGp(t) {
  const m = String(t || '').trim().toLowerCase().replace(/,/g, '').replace(/gp$/, '').match(/^(\d+(?:\.\d+)?)\s*([kmb]?)$/);
  if (!m) return null;
  return Math.round(parseFloat(m[1]) * ({ '': 1, k: 1e3, m: 1e6, b: 1e9 })[m[2]]);
}
const short = (n) => { if (!n) return '0'; if (n >= 1e9 && n % 1e7 === 0) return (n / 1e9) + 'b'; if (n >= 1e6 && n % 1e4 === 0) return (n / 1e6) + 'm'; if (n >= 1e3 && n % 10 === 0) return (n / 1e3) + 'k'; return String(n); };
const TIMES = [[15, '15m'], [30, '30m'], [60, '1h'], [120, '2h'], [240, '4h'], [1440, 'Any']];
const timeWords = (m) => ({ 15: '15 minutes', 30: '30 minutes', 60: '1 hour', 120: '2 hours', 240: '4 hours' }[m] || 'one 4-hour buy limit');
let toastT = 0;
function toast(msg) { const t = $('#toast'); t.textContent = msg; t.classList.add('show'); clearTimeout(toastT); toastT = setTimeout(() => t.classList.remove('show'), 5000); t.onclick = () => { clearTimeout(toastT); t.classList.remove('show'); }; }
// in-app notices drop from the top and leave by themselves after 5 seconds, unless you touch them
function autoHide(el, key, onGone) {
  if (el.dataset.nk === String(key)) return;
  el.dataset.nk = key; el.classList.remove('held', 'out'); clearTimeout(el._t);
  const hold = () => { clearTimeout(el._t); el.classList.add('held'); };
  el.onpointerdown = hold; el.onmouseenter = hold; el.onfocusin = hold;
  el._t = setTimeout(() => { el.classList.add('out'); setTimeout(() => { if (!el.classList.contains('held')) { el.remove(); onGone(); } else el.classList.remove('out'); }, 320); }, 5000);
}

// ---------- money: your GP stack ----------
function money() {
  const st = Sync.cached(); let offers = 0, held = 0, gained = 0;
  if (st) {
    for (const o of st.open || []) if (o.s === 'b') offers += Math.max(0, o.q - (o.g || 0)) * o.p;   // what is bought already counts as held
    for (const h of st.hold || []) held += h.q * h.c;
    // v69: every sale since the stack was set, not just the short recent list. A sold bank item (no buy price, not an open question) adds all its cash.
    const sales = (Sync.history() || []).filter((r) => r[1] === 1), ask = new Set((st.miss || []).map((m) => m[0]));
    if (sales.length) { for (const r of sales) if (r[4] * 1000 > S.stackAt) gained += r[5] != null ? r[5] : ask.has(r[7]) ? 0 : r[2] * r[3] - (r[6] || 0); }
    else for (const c of st.recent || []) if (c.pr != null && c.t * 1000 > S.stackAt) gained += c.pr;
  }
  const stack = S.stack ? S.stack + gained : 0;
  return { stack, offers, held, free: stack ? Math.max(0, stack - offers - held - S.keep) : null };
}
const budget = () => { const m = money(); return m.free == null ? S.budget : Math.min(S.budget, m.free); };

// ---------- picks ----------
function listFor(kind) {
  if (kind === 'recipes') return Engine.allRecipes();
  if (kind === 'combine') return Engine.allRecipes().filter((c) => c.cat === 'combine');
  if (kind === 'skilling') return Engine.allRecipes().filter((c) => c.cat === 'skilling');
  if (kind === 'simple' || kind === 'flips') return Engine.allFlips();
  return S.favs.map((k) => Engine.byKey(k)).filter(Boolean);
}
// Amounts use your time when filters are on, otherwise one buy-limit cycle (4 hours).
const winMin = () => (S.filt ? Math.min(S.time, 240) : 240);
const winLbl = () => T(winMin()).replace(' min', 'm');
function possible(c, p) { return c.t1 > winMin() ? '1 takes ~' + T(c.t1) : F(p.amt) + (c.limit ? ' of ' + F(c.limit) : '') + ' possible in ' + winLbl(); }
function seeded(k) { let h = UI.seed | 0; for (let i = 0; i < k.length; i++) h = Math.imul(h ^ k.charCodeAt(i), 2654435761); return h; }
// Everything that trades and makes a profit. Filters (when on) only narrow it down.
// ignoreLimits: the plain market view, no filters and no GP limit (used for the dropped-out inbox).
// safeOnly: only trades that pass every risk check (Home's Star, Top 3 and Next best stay this way).
// Lists: risk 'first' = safe ones first, then the riskier ones with their warning; 'safe' = hide riskier; 'mixed' = one list.
const isRisky = (x) => (!!x.c.risky && x.c.cat !== 'skilling') || x.c.t1 > 240;   // riskier, or so slow one takes over 4 hours
const PKC = {};
function picks(kind, ignoreLimits, safeOnly) {   // v42: cached 5s per set of inputs
  const k = [kind, !!ignoreLimits, !!safeOnly, Engine.st.at.latest, Engine.st.at.vol, S.sort, (S.sorts || []).join("+"), S.filt, S.useGp, S.time, S.minProfit, S.maxLoss, S.risk, S.price, S.minVol, S.heatFilter, S.onlySafe, S.skipTax, S.members, S.hidden.length, S.favs.length, S.useGp && !ignoreLimits ? budget() : 0, ALLV && !ignoreLimits].join("|");
  const c = PKC[k]; if (c && Date.now() - c.at < 5000) return c.v.map((x) => Object.assign({}, x));
  for (const kk in PKC) if (Date.now() - PKC[kk].at > 5000) delete PKC[kk];
  const v = picks0(kind, ignoreLimits, safeOnly); PKC[k] = { at: Date.now(), v }; return v.map((x) => Object.assign({}, x));
}
// v59: the Discover lists show every item, most profitable first, also the ones that lose money now (ALLV is on only while they draw)
let ALLV = false;
function listAll(kind) {
  if (kind === 'combine' || kind === 'skilling') return Engine.allRecipes(true).filter((c) => c.cat === kind);
  if (kind === 'simple' || kind === 'flips') return Engine.allFlips(true);
  return listFor(kind);
}
function picks0(kind, ignoreLimits, safeOnly) {
  const useF = S.filt && !ignoreLimits, all = ALLV && !ignoreLimits;
  const bud = S.useGp && !ignoreLimits ? budget() : Infinity;
  // score = profit per hour, nudged away from flips everyone is on (Too hot) and toward ones still quiet (Hot)
  const sorts = [(a, b) => b.score - a.score, (a, b) => b.rk - a.rk, (a, b) => a.c.t1 - b.c.t1, (a, b) => seeded(a.c.key) - seeded(b.c.key)];
  const hf = useF ? (S.heatFilter || 'all') : 'all';
  const risk = safeOnly ? 'safe' : (S.risk || 'first');
  const [plo, phi] = String(useF ? S.price || '0-0' : '0-0').split('-').map(Number);
  const rows = (all ? listAll(kind) : listFor(kind))
    .filter((c) => !S.hidden.includes(c.key) && (S.members || !c.members) && (all || c.vol > 0) && (!useF || c.vol >= (S.minVol || 0)) && (!plo || c.cost >= plo) && (!phi || c.cost <= phi))
    .map((c0) => { const c = AH(c0), W = useF ? S.time : all ? 1e9 : 1440, p = Engine.plan(c, W, bud), r = c.odd ? Engine.plan(c0, W, bud) : p, h = Engine.heat(c0); return { c, p, h, rk: r.total, score: (c.cat === 'skilling' ? r.total / Math.max(c.playEach * r.amt, 30) * 60 : r.perHour) * Engine.HEAT_MULT[h.tag] }; })   /* v63: stay-ahead prices; one odd last trade never lifts the rank */
    .filter((x) => (all ? x.p.amt > 0 || bud === Infinity : x.p.amt > 0 && x.c.profit > 0) && (!useF || (x.p.total >= S.minProfit && x.p.loss <= S.maxLoss && (!S.onlySafe || x.c.safe) && (!S.skipTax || x.c.tax <= x.c.profit))))
    .filter((x) => risk !== 'safe' || !isRisky(x))
    .filter((x) => hf === 'all' || (hf === 'fav' ? S.favs.includes(x.c.key) : hf === 'nolava' ? x.h.tag !== 'lava' && x.h.tag !== 'crash' : x.h.tag === hf))
    .sort(sorts[S.sort] || sorts[1]);
  const rs = typeof multiSort === 'function' && S.sorts && (S.sorts.length > 1 || S.sorts[0] === 'safe') ? multiSort(rows) : rows;   // v41: combined sorting
  return risk === 'first' && !all ? rs.filter((x) => !isRisky(x)).concat(rs.filter(isRisky)) : rs;
}
// Items that were profitable and dropped out of the market view in the past hour.
function trackDrops() {
  const now = Date.now(); let seen = {};
  try { seen = JSON.parse(localStorage.getItem('gpe-seen') || '{}'); } catch (e) { seen = {}; }
  const cur = {};
  for (const k of ['combine', 'flips', 'skilling']) for (const x of picks(k, true, true)) cur[x.c.key] = { n: finalName(x.c), pr: Math.round(x.c.profit), t: Math.round(Math.min(x.p.total, x.rk)) };
  for (const key in seen) if (!cur[key] && !seen[key].gone) seen[key].gone = now;
  for (const key in cur) seen[key] = { n: cur[key].n, pr: cur[key].pr, t: cur[key].t, since: seen[key] && !seen[key].gone ? seen[key].since : now, at: now };
  for (const key in seen) { const v = seen[key]; if ((v.gone && now - v.gone > 36e5) || (!v.gone && now - v.at > 36e5)) delete seen[key]; }
  try { localStorage.setItem('gpe-seen', JSON.stringify(seen)); } catch (e) { /* storage full: inbox just stays empty */ }
  // only real ones: listed for at least 10 minutes and worth 250k+ in a buy-limit cycle
  UI.drops = Object.entries(seen).filter(([, v]) => v.gone && v.gone - v.since >= 6e5 && v.t >= 2.5e5).map(([key, v]) => Object.assign({ key }, v)).sort((a, b) => b.gone - a.gone);
}
function dropsCard() {
  const d = UI.drops || []; if (!d.length) return '';
  const open = UI.dropsOpen;
  const row = (x) => {
    const c = Engine.byKey(x.key);
    const now = !c ? 'no recent trades' : c.profit > 0 ? 'still ' + FS(c.profit) + ' each, too slow now' : 'now ' + FS(c.profit) + ' each';
    return '<a class="set" href="#/item/' + x.key + '"><div style="min-width:0"><div class="t">' + esc(x.n) + '</div><div class="d">Was ' + FS(x.pr) + ' each (' + FS(x.t) + ' per 4h). ' + esc(now) + '</div></div><span class="xs mut" style="flex:none">' + ago((Date.now() - x.gone) / 1000) + '</span></a>';
  };
  return '<section class="card" aria-label="Dropped out in the past hour"><button class="row" data-act="drops" aria-expanded="' + !!open + '" style="background:none;border:0;color:inherit;padding:0;text-align:left"><h2>Dropped out in the past hour <span class="tag">' + d.length + '</span></h2>' + ICON.chev(open) + '</button>' +
    (open ? d.slice(0, 12).map(row).join('') + '<p class="note" style="margin:0">Were profitable at the last refreshes and are not anymore. Tap one to see why; a price swing can bring it back.</p>' : '<p class="s mut" style="margin:0">' + esc(d.slice(0, 3).map((x) => x.n.replace(/^Combining /, '')).join(', ')) + (d.length > 3 ? ' and ' + (d.length - 3) + ' more' : '') + '</p>') + '</section>';
}

// The Star is the best by score that is not Too hot; the rest follow by score.
function bestMoves() {
  const all = picks('combine', false, true).concat(picks('flips', false, true)).sort((a, b) => b.score - a.score);
  const i = all.findIndex((x) => x.h.tag !== 'lava' && x.h.tag !== 'crash');
  if (i > 0) all.unshift(all.splice(i, 1)[0]);
  if (all[0]) all[0].star = true;
  return all;
}
const HEAT = {
  lava: { l: 'Too hot', d: 'Everyone is on it: trades way above normal or the price just spiked. Margins get crushed fast.' },
  crash: { l: 'Crashing', d: 'The price is falling fast. Do not buy to hold it; sell what you have.' },
  cooling: { l: 'Cooling down', d: 'The crowd was all over it, now they are leaving and the margin is back. Often a good time to step back in.' },
  hot: { l: 'Hot', d: 'Picking up speed and the margin is still holding. Get in before the crowd does.' },
  cold: { l: 'Cold', d: 'Good margin, but it barely trades. Can sit for hours.' },
  moment: { l: 'OK', d: 'Good margin, but slower to fill or a bit less sure. Worth a try if you have the time.' },
  perfect: { l: 'Perfect', d: 'Nice margin, moves fast. Easy money.' },
  star: { l: 'Star', d: 'The best move right now for your GP, time and limits.' }
};
function heatTag(tag) {
  if (!tag || !HEAT[tag]) return '';
  const ic = { crash: ICON.down, cooling: ICON.wind, lava: ICON.flame, hot: ICON.flame, cold: ICON.flake, star: ICON.starS, perfect: ICON.check, moment: ICON.hour }[tag] || '';
  return '<span class="tag ht ht-' + tag + '">' + ic + HEAT[tag].l + '</span>';
}
function heatWhy(h) {
  const bits = [];
  if (h.surge >= 1.3) bits.push('trading ' + h.surge.toFixed(1) + 'x its normal pace');
  else if (h.surge < 0.7) bits.push('trading slower than usual (' + h.surge.toFixed(1) + 'x)');
  if (h.trend < 0.9) bits.push('margin ' + Math.round((1 - h.trend) * 100) + '% thinner than its 24h average');
  else if (h.trend > 1.1 && h.trend < 5) bits.push('margin ' + Math.round((h.trend - 1) * 100) + '% wider than its 24h average');
  if (h.drop <= 0.97) bits.push('price falling ' + Math.round((1 - h.drop) * 100) + '% in the last hour');
  if (h.surge6 >= 1.5 && h.surge < 1.3) bits.push('busy earlier (' + h.surge6.toFixed(1) + 'x in the last 6h), calmer now');
  if (h.spike <= 0.95) bits.push('price ' + Math.round((1 - h.spike) * 100) + '% below its 24h average');
  if (h.spike >= 1.05) bits.push('price ' + Math.round((h.spike - 1) * 100) + '% above its 24h average');
  return bits.length ? 'Now: ' + bits.join(', ') + '.' : 'Now: normal pace, margin steady.';
}
function howTo(c) {
  if (c.kind === 'flip') return 'Simple flip: buy low, sell high';
  if (c.cat === 'skilling') return c.act === 3 ? 'Skilling: enchant them (Magic), then sell' : c.act === 2 ? 'Skilling: attach the tips (Fletching), then sell' : 'Skilling: make them yourself, then sell';
  return { ge_set: 'Buy the pieces, combine at a GE clerk (Sets), sell the set', crafting: 'Buy the parts, combine them, sell it', disassembly: 'Buy it, take it apart, sell the parts' }[c.type] || 'Combine';
}

// ---------- profit periods (from the watcher's daily totals) ----------
const PERIODS = ['Today', 'This week', 'This month', 'This year', 'Custom dates'];
function rangeFor(i) {
  const d = new Date(), t = ymd(d);
  if (i === 0) return [t, t];
  if (i === 1) { const s = new Date(d); s.setDate(d.getDate() - d.getDay()); return [ymd(s), t]; }
  if (i === 2) return [t.slice(0, 8) + '01', t];
  if (i === 3) return [t.slice(0, 4) + '-01-01', t];
  return [UI.from, UI.to];
}
function stats(i) {
  const st = Sync.cached(); if (!st) return null;
  const [a, b] = rangeFor(i); let p = 0, tx = 0, n = 0; const pts = [0];
  for (const k of Object.keys(st.months || {}).sort()) if (k >= a.slice(0, 7) && k <= b.slice(0, 7)) { const v = st.months[k]; p += v[0]; tx += v[1]; n += v[2]; pts.push(p); }
  for (const k of Object.keys(st.days || {}).sort()) if (k >= a && k <= b) { const v = st.days[k]; p += v[0]; tx += v[1]; n += v[2]; pts.push(p); }
  if (i === 0) { pts.length = 1; let c = 0; for (const r of (st.recent || []).slice().reverse()) if (r.pr != null && ymd(new Date(r.t * 1000)) === a) { c += r.pr; pts.push(c); } }
  return { p, tx, n, pts, a, b };
}
function spark(pts, h, color, fill) {
  if (!pts || pts.length < 2) return '<p class="note">Not enough sales in this period for a graph yet.</p>';
  const mn = Math.min(...pts), mx = Math.max(...pts), span = mx - mn || 1, w = 318;
  const xy = pts.map((v, i) => (i / (pts.length - 1) * w).toFixed(1) + ',' + (h - 6 - (v - mn) / span * (h - 12)).toFixed(1)).join(' ');
  return '<svg class="chart" viewBox="0 0 ' + w + ' ' + h + '" height="' + h + '" role="img" aria-label="Profit over this period">' +
    (fill ? '<polygon points="' + xy + ' ' + w + ',' + h + ' 0,' + h + '" fill="' + color + '" fill-opacity=".14"/>' : '') +
    '<polyline points="' + xy + '" fill="none" stroke="' + color + '" stroke-width="2.5" stroke-linejoin="round" stroke-linecap="round"/></svg>';
}

// ---------- shared bits ----------
function liveLine() {
  const age = (Date.now() - Engine.st.at.latest) / 1000;
  const cls = age > 600 ? 'bad' : age > 180 ? 'old' : '';
  return '<div class="live"><span class="dot ' + cls + '"></span>Live prices · ' + ago(age) + '</div>';
}
// The name a card shows: what you end up selling.
function finalName(c) {
  if (c.kind !== 'recipe') return c.name;
  const out = c.outs.map((o) => o.label).join(' + ');
  if (c.cat === 'skilling') return c.name;
  if (c.type === 'disassembly') return 'Splitting ' + Engine.name(c.ins[0].id) + ' into ' + out;
  return 'Combining ' + Engine.name(c.outs[0].id);
}
// Which part runs out of buy limit first (sets how many you can make every 4 hours).
function limitPart(c) {
  let best = null;
  for (const x of c.ins) { if (x.rune) continue; const l = Engine.limit(x.id); if (!l) continue; const n = Math.floor(l / x.qty); if (!best || n < best.n) best = { n, x }; }
  return best;
}
// Warnings that cost money if ignored.
function guardTags(x) {
  const c = x.c, h = x.h || {}, t = [];
  if (h.drop != null && h.drop <= 0.97) t.push('<span class="tag bad">Sell price dropping ' + Math.round((1 - h.drop) * 100) + '%</span>');
  if (h.trend != null && h.trend < 0.8 && h.trend > 0) t.push('<span class="tag bad">Margin ' + Math.round((1 - h.trend) * 100) + '% thinner than usual</span>');
  if (c.fee) t.push('<span class="tag">' + F(c.fee) + ' fee counted</span>');
  return t.join('');
}
function rankBadge(x) {
  if (x.rank == null) return '';
  const d = x.moved;
  return '<span class="rk">#' + (x.rank + 1) + (d === 'new' ? ' <b class="up">new</b>' : d > 0 ? ' <b class="up">▲' + d + '</b>' : d < 0 ? ' <b class="dn">▼' + (-d) + '</b>' : '') + '</span>';
}
// The card shows only what decides the trade: what you make, the meter, buy / sell / time and one warning.
// Everything else (each item's prices and meters, how-to, if stuck, requirements) is inside the item page.
function pickCard(x) {
  const c = x.c, p = x.p, tag = x.h ? x.h.tag : '', lp = c.cat === 'combine' ? limitPart(c) : null;
  const flash = UI.fresh && x.moved ? (x.moved === 'new' || x.moved > 0 ? ' fl-up' : ' fl-dn') : '';
  const head = '<div class="tags">' + rankBadge(x) + (tag ? heatTag(tag) : '') + (c.ageMin > 20 ? '<span class="tag">last trade ' + T(c.ageMin) + ' ago</span>' : '') + qstar(c.key) + '</div>';
  const each = c.cat === 'combine', big = each ? c.profit : p.total;
  const sub = c.cat === 'combine' ? c.ins.filter((y) => !y.rune).map((y) => y.label.replace(/ \(buy .*\)$/, '')).join(' + ')
    : c.cat === 'skilling' ? (c.req ? c.req + ' · ' : '') + FS(c.profit) + ' each' : FS(c.profit) + ' each';
  const warn = isRisky(x) ? '<span class="tag bad">' + esc(c.risky && c.cat !== 'skilling' ? c.risky[0] : 'Slow: one takes ~' + T(c.t1)) + '</span>' : (guardTags(x).match(/<span class="tag bad">[^<]*<\/span>/) || [''])[0];
  const safe = c.instantProfit > 0 ? '<span class="tag safe">Profits even if you sell right away</span>' : '';
  const cell = (k, v, s, attr) => '<div class="cell"><div class="k">' + k + '</div><div class="v m"' + (attr || '') + '>' + v + '</div>' + (s ? '<div class="xs mut">' + s + '</div>' : '') + '</div>';
  const pc = ' data-pcost="' + F(c.cost) + '"';
  const third = c.cat === 'combine' ? cell('Total', '<span class="g">' + FS(p.total) + '</span>', possible(c, p))
    : c.cat === 'skilling' ? cell('Play time', '~' + T(c.playEach * Math.max(1, p.amt)), FS(c.profit / c.playEach * 60) + '/hr of play')
    : cell('Time', '~' + T(c.t1), possible(c, p));
  return '<a draggable="false" class="item' + (tag ? ' h-' + tag : '') + flash + '" data-k="' + c.key + '" href="#/item/' + c.key + '">' + head +
    '<div class="row top-al"><div style="min-width:0"><div class="nm">' + esc(finalName(c)) + '</div><div class="s mut clamp1">' + esc(sub) + '</div></div>' +
    '<div style="flex:none;text-align:right"><div class="pf' + (big < 0 ? ' r' : '') + '" data-v="' + Math.round(big) + '">' + FS(big) + '</div><div class="xs mut">' + (each ? 'profit each' : 'for ' + F(Math.max(1, p.amt))) + '</div></div></div>' +
    posBar(posFor(cardIds(c))) + (() => { const t = myTrade(c); return t ? '<div class="mytl s">Your trade: <b class="num ' + (t.total >= 0 ? 'g' : 'r') + '">' + FS(t.total) + '</b> estimated with what you bought' + (t.left.length ? ', ' + t.left.length + ' part' + (t.left.length > 1 ? 's' : '') + ' still to buy' : '') + '</div>' : ''; })() + rangeBar(c, p, each ? 'each' : 'total') + (S.detail === 'full' ? cardParts(c, p, true) : '') +
    '<div class="grid3">' + cell(each ? 'Parts cost' : 'Buy at', F(c.cost), '', pc) + cell(each ? 'Sells for' : 'Sell at', F(c.sell)) + third + '</div>' +
    (c.cat === 'combine' ? '<div class="clock">' + ICON.clock + '<span><b style="color:var(--tx)">~' + T(c.t1) + '</b> buy to sell' + (lp ? ' · max ' + lp.n + ' every 4h' : '') + '</span></div>' : '') +
    (warn || safe ? '<div class="tags">' + warn + (warn ? '' : safe) + '</div>' : '') +
    '<div class="more">Details, every item\'s price and how to do it ' + ICON.chev(false) + '</div></a>';
}
// ---------- fun: numbers roll to their new value, sales get a celebration ----------
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
function rollNumbers() {
  const last = UI.pfLast || (UI.pfLast = {});
  document.querySelectorAll('.item[data-k] .pf[data-v]').forEach((el) => {
    const k = el.closest('.item').dataset.k, to = +el.dataset.v, from = last[k];
    last[k] = to;
    if (calm || from == null || from === to || (UI.slide[k] && UI.slide[k].some((t) => t < 0.995))) return;
    const t0 = performance.now(), dur = 650;
    el.classList.add(to > from ? 'rise' : 'fall');
    const step = (now) => { const q = Math.min(1, (now - t0) / dur), e = 1 - Math.pow(1 - q, 3); el.textContent = FS(Math.round(from + (to - from) * e)); if (q < 1) requestAnimationFrame(step); else setTimeout(() => el.classList.remove('rise', 'fall'), 400); };
    requestAnimationFrame(step);
  });
}
function confetti() {
  if (calm) return;
  const box = document.createElement('div'); box.className = 'confetti';
  const cols = ['#E2B04A', '#5BD68A', '#F5C451', '#8CC4FF', '#FF8A7A'];
  for (let i = 0; i < 46; i++) { const s = document.createElement('i'); s.style.left = Math.random() * 100 + '%'; s.style.background = cols[i % cols.length]; s.style.animationDelay = Math.random() * 0.25 + 's'; s.style.setProperty('--dx', (Math.random() * 160 - 80) + 'px'); s.style.setProperty('--r', (Math.random() * 720 - 360) + 'deg'); box.appendChild(s); }
  document.body.appendChild(box); setTimeout(() => box.remove(), 2200);
}
// called after each update from the PC: a new sale gets a toast, a profitable one gets confetti
function celebrateSales(st) {
  const r = (st && st.recent) || []; if (!r.length) return;
  const newest = r[0].t, seen = +localStorage.getItem('gpe-lastsale') || 0;
  localStorage.setItem('gpe-lastsale', newest);
  if (!seen || newest <= seen) return;
  const fresh = r.filter((x) => x.t > seen), known = fresh.filter((x) => x.pr != null), sum = known.reduce((a, x) => a + x.pr, 0);
  if (known.length && sum > 0) confetti();
  // v25: one notification per filled sell offer (in the app, and as a phone / PC pop-up when allowed)
  fresh.slice(0, 3).reverse().forEach((x) => { const id = idByName(x.n); notifyFill('Sell offer filled', 'Sold ' + full(x.q) + ' x ' + x.n + ' at ' + full(x.p) + (x.pr != null ? ' · ' + (x.pr >= 0 ? 'profit ' : 'loss ') + FS(x.pr) : ''), id ? '#/item/i' + id : '#/trades', x.pr == null ? '' : x.pr >= 0 ? 'g' : 'r'); });
  if (fresh.length > 3) notifyFill('More offers filled', (fresh.length - 3) + ' more sales. See Trades.', '#/trades', '');
}
// v25: filled buy offers, from the buy log the PC watcher publishes
function notifyBuys(st) {
  const b = ((st && st.buys) || []).slice().sort((x, y) => x.t - y.t); if (!b.length) return;
  const newest = b[b.length - 1].t, seen = +localStorage.getItem('gpe-lastbuy') || 0;
  localStorage.setItem('gpe-lastbuy', newest);
  if (!seen || newest <= seen) return;
  const fresh = b.filter((x) => x.t > seen);
  fresh.slice(-3).forEach((x) => notifyFill('Buy offer filled', 'Bought ' + full(x.q) + ' x ' + x.n + (x.p ? ' at ' + full(x.p) : '') + '. Tap for the live price and your position.', '#/item/i' + x.it, ''));
  if (fresh.length > 3) notifyFill('More offers filled', (fresh.length - 3) + ' more buys. See Trades.', '#/trades', '');
}
// A banner at the top of the app (stays 8s, tap to open the item) plus a system pop-up if allowed in Settings.
function notifyFill(title, body, href, cls) {
  let box = $('#fills'); if (!box) { box = document.createElement('div'); box.id = 'fills'; document.body.appendChild(box); }
  const el = document.createElement('a'); el.className = 'fill'; el.href = href;
  el.innerHTML = '<img src="icons/logo-coin.png" alt=""><div style="min-width:0"><div class="xs mut">Coffer · ' + esc(title) + '</div><div class="s' + (cls ? ' ' + cls : '') + '" style="font-weight:600">' + esc(body) + '</div></div>';
  el.onclick = () => el.remove();
  box.prepend(el); while (box.children.length > 3) box.lastChild.remove();
  setTimeout(() => el.remove(), 8000);
  if (navigator.vibrate) try { navigator.vibrate(40); } catch (e) { /* not supported */ }
  if (S.sysNotif && !UI.pushSub && 'Notification' in window && Notification.permission === 'granted' && navigator.serviceWorker) {   // v54: with Coffer alerts on, the PC already sends this to every device
    navigator.serviceWorker.ready.then((reg) => reg.showNotification('Coffer: ' + title, { body, icon: 'icons/icon-192.png', badge: 'icons/favicon.png', tag: 'fill-' + Date.now(), data: { href } })).catch(() => { /* no pop-up, banner still shown */ });
  }
}
// Rank arrows: compare with the order before the last price refresh.
function withRanks(list, rows) {
  const sig = [S.sort, (S.sorts || []).join('+'), S.risk, S.time, S.minProfit, S.maxLoss, S.heatFilter, S.minVol].join('|');
  const R = UI.ranks[list] || (UI.ranks[list] = { at: 0, sig: '', cur: {}, prev: null });
  const order = {}; rows.forEach((x, i) => { order[x.c.key] = i; });
  if (R.sig !== sig) { R.sig = sig; R.prev = null; R.at = Engine.st.at.latest; }
  else if (R.at !== Engine.st.at.latest) { R.prev = R.cur; R.at = Engine.st.at.latest; }
  R.cur = order;
  rows.forEach((x, i) => { x.rank = i; x.moved = !R.prev ? 0 : R.prev[x.c.key] == null ? 'new' : R.prev[x.c.key] - i; });
  return rows;
}
function podium(best) {
  const top = best.slice(0, 3); if (top.length < 3) return '';
  const kind = (c) => c.kind === 'flip' ? 'Buy and resell' : c.cat === 'skilling' ? 'Skill and sell' : c.type === 'disassembly' ? 'Buy and split' : 'Make from parts';
  const from = (c) => c.kind === 'flip' || c.type === 'disassembly' ? '' : '<span class="xs mut pfrom">buy ' + esc(c.ins.filter((y) => !y.rune).map((y) => Engine.name(y.id)).join(' + ')) + '</span>';
  const cell = (x, n) => '<a class="pd p' + n + '" href="#/item/' + x.c.key + '"><span class="medal">' + n + '</span><span class="pk">' + kind(x.c) + '</span><span class="pn">' + esc(finalName(x.c).replace(/^Combining /, '')) + '</span>' + from(x.c) + '<span class="num g pp">' + FS(x.p.total) + '</span><span class="xs mut">' + possible(x.c, x.p) + '</span><span class="base">' + n + '</span></a>';
  return '<section class="card" aria-label="Top 3 right now"><div class="row"><h2>Top 3 right now</h2><span class="xs mut">updates with live prices</span></div><div class="podium">' + cell(top[1], 2) + cell(top[0], 1) + cell(top[2], 3) + '</div></section>';
}
function noTopicCard(what) {
  return '<div class="card"><h2>Connect your phone chat</h2><p class="m soft" style="margin:0;line-height:1.45">' + what + ' comes from the watcher on your PC. Add your ntfy channel name in Settings once.</p><a class="btn" href="#/settings">Open Settings</a></div>';
}

const searchBar = () => '<label class="search">' + ICON.search + '<span hidden>Search any item</span><input type="search" data-search placeholder="Search any item" value="' + esc(UI.q) + '" autocomplete="off"></label><div id="sug"></div>';
const wrench = () => hdrTools();
function hdrTools() { return '<button class="back" data-act="refresh" aria-label="Refresh prices">' + ICON.refresh + '</button>' + nightLink() + favLink() + '<a class="back" href="#/settings" aria-label="Settings">' + ICON.wrench + '</a>'; }   // v61: simple.js swaps it for the menu
// ---------- profit meters: drag between buying instantly and buying with an offer ----------
// The main meter moves every item together; each item row has its own meter to fine-tune one piece.
// Profit each = profit at offer prices - what you pay above the offer price for each item.
const SL = {};   // per card: parts, totals, profit
const niceP = (v) => (v >= 1e6 ? Math.round(v / 1e3) * 1e3 : v >= 1e4 ? Math.round(v / 100) * 100 : v >= 1e3 ? Math.round(v / 10) * 10 : Math.round(v));
function slData(c, p, mode) {
  const parts = (c.ins || []).map((x, i) => ({ i, id: x.id, label: String(x.label).replace(/ \(buy .*\)$/, ''), qty: x.qty || 1, off: x.unit, ins: Math.max(x.p ? x.p.high : x.unit, x.unit), rune: !!x.rune }));
  const d = { key: c.key, parts, pr: c.profit, amt: p.amt || 1, mode, cat: c.cat };
  d.offT = parts.reduce((a, x) => a + x.off * x.qty, 0); d.insT = parts.reduce((a, x) => a + x.ins * x.qty, 0);
  d.be = null; SL[c.key] = d; return d;
}
function slCalc(d) {
  const ts = UI.slide[d.key] || [];
  let pay = 0, over = 0;
  const px = d.parts.map((x) => { const t = ts[x.i] == null ? 1 : ts[x.i], v = x.ins > x.off ? niceP(x.ins + (x.off - x.ins) * t) : x.off; pay += v * x.qty; over += (v - x.off) * x.qty; return v; });
  const each = Math.round(d.pr - over), tm = d.insT > d.offT ? (d.insT - pay) / (d.insT - d.offT) : 1;
  return { px, pay, each, tm: Math.max(0, Math.min(1, tm)), moved: d.parts.some((x) => ts[x.i] != null && ts[x.i] < 0.995) };
}
function rangeBar(c, p, mode) {
  const d = slData(c, p, mode);
  // ends use the same rounded offers the meters show, so every number on the card agrees
  const atT = (t) => d.parts.reduce((a, x) => { const v = x.ins > x.off ? niceP(x.ins + (x.off - x.ins) * t) : x.off; return { pay: a.pay + v * x.qty, each: a.each - (v - x.off) * x.qty }; }, { pay: 0, each: d.pr });
  const R1 = atT(1), R0 = atT(0), hi = Math.round(R1.each), lo = Math.round(R0.each), be = Math.round(R1.pay + R1.each);
  d.offT = R1.pay; d.insT = R0.pay;
  if (lo < 0 && hi > 0) d.be = be;
  const L = { combine: ['Parts bought right away', 'Parts bought with offers'], skilling: ['Materials bought right away', 'Materials with offers'] }[c.cat] || ['Bought right away', 'Bought with an offer'];
  const zero = lo < 0 && hi > 0 ? (-lo / (hi - lo) * 100).toFixed(1) : null;
  const fill = zero ? '<span class="neg" style="left:0;width:' + zero + '%"></span><span style="left:' + zero + '%;right:0"></span>' : '<span class="' + (hi <= 0 ? 'neg' : '') + '" style="left:0;right:0"></span>';
  const can = d.insT > d.offT;
  return '<div class="range"><div class="row xs mut"><span>' + L[0] + '</span><span>' + L[1] + '</span></div>' +
    (can ? '<div class="rs" data-slide="' + c.key + '" role="slider" aria-label="Drag to see profit at other buy prices">' + '<div class="rbar">' + fill + '</div>' + (zero ? '<i class="be" style="left:' + zero + '%"></i>' : '') + '<b class="th" style="left:100%"></b><div class="bub"></div></div>' : '<div class="rbar">' + fill + '</div>') +
    '<div class="row s"><span><span class="num ' + (lo >= 0 ? 'g' : 'r') + '">' + FS(lo) + '</span> <span class="xs mut">at ' + full(d.insT) + '</span></span><span><span class="xs mut">at ' + full(d.offT) + '</span> <span class="num g">' + FS(hi) + '</span></span></div>' +
    (can ? '<div class="readout" data-ro="' + c.key + '"></div>' : '') + '</div>';
}
function slPaint(key) {
  const d = SL[key]; if (!d) return;
  const r = slCalc(d), pct = (r.tm * 100).toFixed(1) + '%', multi = d.parts.filter((x) => !x.rune).length > 1;
  document.querySelectorAll('[data-slide="' + key + '"]').forEach((el) => {
    el.querySelector('.th').style.left = pct;
    const bub = el.querySelector('.bub'); bub.style.left = pct; bub.style.transform = 'translateX(-' + pct + ')';
    bub.textContent = full(r.pay);
    el.classList.toggle('show', r.moved || el.classList.contains('drag'));
  });
  document.querySelectorAll('[data-ro="' + key + '"]').forEach((el) => {
    el.classList.toggle('on', r.moved);
    el.innerHTML = r.moved ? 'You pay <b class="num">' + full(r.pay) + '</b>' + (multi ? ' in total' : '') + ' → <b class="num ' + (r.each >= 0 ? 'g' : 'r') + '">' + (r.each >= 0 ? '+' : '') + full(r.each) + ' each</b>' + (d.amt > 1 ? ' · ' + (r.each >= 0 ? '+' : '') + full(r.each * d.amt) + ' for ' + F(d.amt) : '') + ' <button class="linkbtn" data-act="slReset" data-k="' + key + '">reset</button>' : (d.be ? 'Break-even: pay up to <b class="num">' + full(d.be) + '</b>' + (multi ? ' in total' : '') : 'Drag the handle to try other offers');
  });
  d.parts.forEach((x) => {
    const v = r.px[x.i], t = x.ins > x.off ? (x.ins - v) / (x.ins - x.off) : 1;
    document.querySelectorAll('[data-plive="' + key + ':' + x.i + '"]').forEach((el) => { el.textContent = full(v); });
    document.querySelectorAll('[data-pslide="' + key + ':' + x.i + '"] .th').forEach((el) => { el.style.left = (Math.max(0, Math.min(1, t)) * 100).toFixed(1) + '%'; });
  });
  document.querySelectorAll('[data-k="' + key + '"] [data-pcost]').forEach((el) => { el.textContent = r.moved ? full(r.pay) : el.dataset.pcost; el.classList.toggle('hl', r.moved); });
  document.querySelectorAll('[data-k="' + key + '"] .pf').forEach((pf) => { const v = d.mode === 'each' ? r.each : r.each * d.amt; pf.textContent = FS(v); pf.classList.toggle('r', v < 0); });
}
function initSliders() { document.querySelectorAll('[data-ro]').forEach((el) => slPaint(el.dataset.ro)); }
let SLD = null;
function slSet(el, e) {
  const r = el.getBoundingClientRect(), t = Math.max(0, Math.min(1, (e.clientX - r.left) / r.width));
  if (el.dataset.slide) { const d = SL[el.dataset.slide]; UI.slide[d.key] = d.parts.map(() => t); slPaint(d.key); }
  else { const [k, i] = el.dataset.pslide.split(':'), d = SL[k]; const ts = UI.slide[k] || d.parts.map(() => 1); ts[+i] = t; UI.slide[k] = ts; slPaint(k); }
}
// v24: on a card in a list, a tap on the meter opens the item; only a sideways drag moves the handle
let SLP = null;
const slStart = (el, e) => { SLD = el; try { el.setPointerCapture(e.pointerId); } catch (x) { /* pointer already gone */ } el.classList.add('drag'); slSet(el, e); };
document.addEventListener('pointerdown', (e) => {
  const el = e.target.closest('[data-slide],[data-pslide]'); if (!el) return;
  if (el.closest('a.item')) { SLP = { el, x: e.clientX }; return; }
  e.preventDefault(); slStart(el, e);
});
document.addEventListener('pointermove', (e) => {
  if (SLP && !SLD && Math.abs(e.clientX - SLP.x) > 6) { slStart(SLP.el, e); SLP = null; }
  if (SLD) slSet(SLD, e);
});
const slideEnd = () => { SLP = null; if (!SLD) return; UI.slDragAt = Date.now(); SLD.classList.remove('drag'); const k = SLD.dataset.slide || SLD.dataset.pslide.split(':')[0]; SLD = null; slPaint(k); };
document.addEventListener('pointerup', slideEnd);
document.addEventListener('pointercancel', slideEnd);
// a drag on a meter must not open the item (a plain tap on a list card does)
document.addEventListener('click', (e) => { const s = e.target.closest('[data-slide],[data-pslide]'); if (s && (!s.closest('a.item') || Date.now() - (UI.slDragAt || 0) < 400)) { e.preventDefault(); e.stopPropagation(); } }, true);
// ---------- card details: every item in the trade, exact prices, its own meter ----------
function cardParts(c, p, force) {
  if ((!force && S.detail !== 'full') || !c.ins) return '';
  let oldest = 0, slowest = Infinity;
  const buys = c.ins.map((x, i) => ({ x, i })).filter(({ x }) => !x.rune && x.p), multi = buys.length > 1;
  const buyRow = ({ x, i }) => {
    const q = x.qty || 1, pp = x.p, max = Math.floor(x.unit + c.profit / q), lo = Math.min(pp.low, x.unit);
    oldest = Math.max(oldest, pp.age || 0); slowest = Math.min(slowest, pp.vol || 0);
    return '<div class="pr"><div class="pn"><span class="side b">BUY</span>' + esc(String(x.label).replace(/ \(buy .*\)$/, '')) + (q !== 1 ? ' <span class="mut">×' + (Math.round(q * 100) / 100) + '</span>' : '') + '</div>' +
      '<div class="pv"><span class="xs mut">buy at </span><b class="num" data-plive="' + c.key + ':' + i + '">' + full(x.unit) + '</b></div>' +
      (multi && pp.high > x.unit ? '<div class="rs mini" data-pslide="' + c.key + ':' + i + '" aria-label="Drag to change the offer for this item"><div class="rbar"><span style="left:0;right:0"></span></div><b class="th" style="left:100%"></b></div>' : '') +
      '<div class="pdt">aim ' + full(niceP(lo)) + (niceP(x.unit) !== niceP(lo) ? ' – ' + full(niceP(x.unit)) : '') + ' · right away ' + full(pp.high) + ' · <span class="' + (max > pp.high ? 'g' : 'r') + '">max ' + full(max) + '</span>' + (Engine.limit(x.id) ? ' · limit ' + F(Engine.limit(x.id)) : '') + ' · traded ' + ago(pp.fresh) + '</div></div>';
  };
  const sellRow = (x) => { const pp = x.p; oldest = Math.max(oldest, pp.age || 0); slowest = Math.min(slowest, pp.vol || 0);
    return '<div class="pr"><div class="pn"><span class="side s">SELL</span>' + esc(x.label) + '</div><div class="pv"><span class="xs mut">sell at </span><b class="num">' + full(x.unit) + '</b></div><div class="pdt">right away ' + full(pp.low) + ' · tax ' + full(x.tax || 0) + ' · traded ' + ago(pp.fresh) + '</div></div>'; };
  let h = '<div class="parts">' + buys.map(buyRow).join('') + (c.outs || []).filter((x) => x.p).map(sellRow).join('');
  if (c.runeCost) h += '<div class="pdt" style="padding:2px 0 0">Runes and small extras ~' + full(c.runeCost) + ' each, already counted</div>';
  if (c.fee) h += '<div class="pdt" style="padding:2px 0 0">NPC fee ' + full(c.fee) + ', already counted</div>';
  const roi = c.cost ? c.profit / c.cost * 100 : 0;
  const facts = ['<span class="tag">' + roi.toFixed(roi < 1 ? 2 : 1) + '% return</span>'];
  if (oldest > 1800) facts.push('<span class="tag bad">A price is ' + T(oldest / 60) + ' old, check in game</span>');
  if (slowest < 5) facts.push('<span class="tag bad">One item barely trades (' + (Math.round(slowest * 10) / 10) + '/hr)</span>');
  if (c.instantProfit != null && c.instantProfit > 0) facts.push('<span class="tag safe">Still profits if you sell instantly</span>');
  h += '<div class="tags" style="margin-top:4px">' + facts.join('') + '</div>' + (multi ? '<p class="xs mut" style="margin:2px 0 0">Drag the big bar to move every offer together, or an item\'s own bar to change just that one.</p>' : '') + '</div>';
  return h;
}
// ---------- overnight ----------
const nightLink = () => '<a class="back nightlink' + (UI.route === 'night' ? ' on' : '') + '" href="#/night" aria-label="Overnight offers">' + ICON.moon + '</a>';
const nightCfg = () => (S.bed == null ? 23 : S.bed) + ':' + (S.wake == null ? 8 : S.wake) + ':' + (S.members ? 1 : 0);
let nightPaintT = 0;
const nightTick = () => { if (UI.route !== 'night' || typing() || SLD) return; const now = Date.now(); if (now - nightPaintT > 700 || Night.st.status === 'ready') { nightPaintT = now; render(); } };
// a typical day for this item: price by hour, night shaded, morning (sell time) in gold
function dayShape(r) {
  const s = r.shape, ok = s.filter((v) => v != null); if (ok.length < 12) return '';
  const mn = Math.min(...ok), mx = Math.max(...ok), sp = mx - mn || 1, W = 240, H = 44, x = (i) => i * (W / 23), y = (v) => H - 4 - (v - mn) / sp * (H - 10);
  const bed = S.bed == null ? 23 : S.bed, wake = S.wake == null ? 8 : S.wake;
  const band = (a, b, cls) => (a <= b ? '<rect class="' + cls + '" x="' + x(a) + '" y="0" width="' + (x(b) - x(a)) + '" height="' + H + '"/>' : band(a, 23, cls) + band(0, b, cls));
  let d = ''; s.forEach((v, i) => { if (v != null) d += (d ? 'L' : 'M') + x(i).toFixed(1) + ' ' + y(v).toFixed(1); });
  return '<svg class="dayshape" viewBox="0 0 ' + W + ' ' + H + '" preserveAspectRatio="none" aria-hidden="true">' + band(bed, wake, 'nb') + band(wake, Math.min(23, wake + 3), 'mb') + '<path d="' + d + '"/></svg>' +
    '<div class="row xs mut"><span>00:00</span><span>a typical day: night shaded, morning in gold</span><span>23:00</span></div>';
}
function nightCard(r, i) {
  const k = 'i' + r.id, win = Math.round(r.win * 100);
  return '<a class="item night" href="#/item/' + k + '"><div class="tags"><span class="rk">#' + (i + 1) + '</span><span class="tag ' + (win >= 70 ? 'safe' : '') + '">Worked ' + win + '% of nights</span>' + qstar('f' + r.id) + '</div>' +
    '<div class="row top-al"><div style="min-width:0"><div class="nm">' + esc(r.n) + '</div><div class="s mut">Dips ~' + (r.dip * 100).toFixed(1) + '% at night, ' + F(r.nv) + ' trade overnight</div></div>' +
    '<div style="flex:none;text-align:right"><div class="pf g">' + FS(r.total) + '</div><div class="xs mut">for ' + F(r.qty) + ' (' + FS(r.each) + ' each)</div></div></div>' +
    '<div class="grid3"><div class="cell"><div class="k">Buy offer tonight</div><div class="v m">' + full(r.bid) + '</div></div><div class="cell"><div class="k">Sell in the morning</div><div class="v m">' + full(r.sell) + '</div></div><div class="cell"><div class="k">Bad morning</div><div class="v m ' + (r.worst >= 0 ? 'g' : 'r') + '">' + FS(r.worst * r.qty) + '</div><div class="xs mut">sell at ' + F(r.low) + '</div></div></div>' +
    dayShape(r) + '<div class="xs mut">Learned from the last ' + r.nights + ' nights · buy offer fills on ~' + Math.round(r.fill * 100) + '% of them · limit ' + F(r.lim) + '</div></a>';
}
function vNight() {
  const N = Night.st, cfg = nightCfg();
  Night.ensure(cfg, nightTick);
  let h = '<div class="top"><div><h1>Overnight</h1>' + liveLine() + '</div><div class="tr">' + wrench() + '</div></div>' + searchBar();
  h += '<section class="card nightintro"><div class="row top-al"><div><h2 style="margin:0">Buy low while you sleep</h2><p class="s mut" style="margin:4px 0 0;line-height:1.45">Busy items that dip at night (bots dumping, a quiet market) and come back by morning. Put the buy offers in before bed, sell when you wake up.</p></div><div class="moonbig" aria-hidden="true">' + ICON.moon + '</div></div>' +
    '<div class="grid2"><div style="display:flex;flex-direction:column;gap:6px"><span class="s mut">I go to bed</span><div class="chips">' + [[22, '22:00'], [23, '23:00'], [0, '00:00'], [1, '01:00'], [2, '02:00']].map(([v, l]) => '<button class="chip ' + ((S.bed == null ? 23 : S.bed) === v ? 'on' : '') + '" data-act="bed" data-v="' + v + '">' + l + '</button>').join('') + '</div></div>' +
    '<div style="display:flex;flex-direction:column;gap:6px"><span class="s mut">I wake up</span><div class="chips">' + [[6, '06:00'], [7, '07:00'], [8, '08:00'], [9, '09:00'], [10, '10:00']].map(([v, l]) => '<button class="chip ' + ((S.wake == null ? 8 : S.wake) === v ? 'on' : '') + '" data-act="wake" data-v="' + v + '">' + l + '</button>').join('') + '</div></div></div></section>';
  if (N.status === 'loading') {
    const p = N.total ? N.done / N.total : 0;
    h += '<section class="card"><div class="row"><h2 style="margin:0">Data loading</h2><span class="num gold">' + Math.round(p * 100) + '%</span></div><div class="wl load"><span style="width:' + (p * 100).toFixed(1) + '%"></span></div>' +
      '<p class="s mut" style="margin:0">Reading the last 15 days of hourly prices for the ' + N.total + ' busiest items: ' + N.done + ' done, about ' + T(Math.max(0.1, Night.left() / 60)).replace(' min', ' min') + ' left. Picks appear below as they pass every check.</p></section>';
  }
  const res = N.res || [];
  if (N.status === 'ready') h += '<p class="s mut" style="margin:0"><span class="num" style="color:var(--tx)">' + res.length + '</span> overnight picks for ' + String(S.bed == null ? 23 : S.bed).padStart(2, '0') + ':00 to ' + String(S.wake == null ? 8 : S.wake).padStart(2, '0') + ':00. Checked ' + ago((Date.now() - N.at) / 1000) + ', checks again every 6 hours. <button class="linkbtn" data-act="nightRe">Check now</button></p>';
  if (N.status === 'ready' && !res.length) h += '<div class="empty">No item passed every check for these hours right now. Try other bed or wake-up times, or check again later.</div>';
  h += '<div class="list">' + res.slice(0, 25).map(nightCard).join('') + '</div>';
  h += '<p class="note" style="text-align:center">Patterns from recent nights, not a promise. "Worked" means the buy offer would have filled and the morning price sold for a profit after tax. Offer amount is kept to about 15% of what trades overnight so it can really fill.</p>';
  return h;
}
// ---------- your position on an item: open offers, what you hold, gain or loss ----------
function cardIds(c) { return c.ins.map((y) => y.id).filter((i) => i > 0).concat(c.outs.map((o) => o.id)); }
function posFor(ids) {
  const st = Sync.cached(); if (!st) return null;
  const set = new Set(ids), names = new Set(ids.map((i) => Engine.name(i)));
  const offers = (st.open || []).filter((o) => set.has(o.it)), hold = (st.hold || []).filter((x) => set.has(x.k)), rz = (st.rz || []).filter((r) => names.has(r[0]));
  if (!offers.length && !hold.length && !rz.length) return null;
  let held = 0, cost = 0, val = 0, inst = 0;
  const rows = hold.map((x) => {
    // what you hold is valued at today's real offer price (not the safer pick price) after tax
    const p = Engine.price(x.k), ps = p ? saSell(x.k) : 0, each = p ? ps - Engine.tax(ps, x.k) : x.c, now = p ? p.low - Engine.tax(p.low, x.k) : x.c;
    held += x.q; cost += x.q * x.c; val += x.q * each; inst += x.q * now;
    return { n: x.n, q: x.q, c: x.c, sell: p ? ps : null, each, gain: x.q * (each - x.c), now: x.q * (now - x.c) };
  });
  return { offers, rows, held, cost, unreal: val - cost, unrealNow: inst - cost, real: rz.reduce((a, r) => a + r[1], 0), rz };
}
const gl = (v) => '<span class="' + (v >= 0 ? 'g' : 'r') + '">' + FS(v) + '</span>';
// v26: your trade so far. Uses what you really paid for filled buys, your open buy offer price (or the
// buy-at price) for what is still missing, and the recommended sell price. c = combo/flip, id = plain item.
function myTrade(c, id) {
  const st = Sync.cached(); if (!st) return null;
  const hold = holdMap(), open = st.open || [];
  const offerFor = (iid) => open.find((o) => o.it === iid && o.s === 'b');
  if (!c || c.kind === 'flip') {
    const iid = c ? c.id : id, p = Engine.price(iid); if (!p) return null;
    const h = hold[iid], off = offerFor(iid);
    if (!h && !(off && (off.g || 0) > 0)) return null;
    const q = h ? h.q : 0, paid = h ? h.paid : 0, left = off ? Math.max(0, off.q - (off.g || 0)) : 0, sell = saSell(iid), net = sell - Engine.tax(sell, iid);
    return { flip: true, bought: q ? [{ n: Engine.name(iid), q, at: paid }] : [], left: left ? [{ n: Engine.name(iid), q: left, at: off.p, offer: true }] : [], sellN: Engine.name(iid), sell, sq: q + left,
      total: q * (net - paid) + left * (net - (off ? off.p : 0)), stuckId: iid };
  }
  if (!c.ins.some((x) => !x.rune && hold[x.id])) return null;
  c = AH(c);
  const have = haveFor(c, hold), bought = [], left = [];
  let paid = 0, cost = c.fee || 0;
  for (const x of c.ins) {
    const hv = have[x.id], hq = hv ? Math.min(hv.q, x.qty) : 0;
    if (hq > 0) { paid += hv.paid * hq; if (!x.comp || hold[x.id]) bought.push({ n: Engine.name(x.id), q: hq, at: hv.paid }); }
    const need = x.qty - hq; if (need <= 1e-9) continue;
    const off = offerFor(x.id), at = off ? off.p : x.unit;
    cost += at * need; if (!x.rune) left.push({ n: Engine.name(x.id), q: need, at, offer: !!off });
  }
  return { flip: false, bought, left, sellN: c.outs.map((o) => o.label).join(' + '), sell: c.sell, sq: 1, total: c.sell - c.tax - paid - cost, key: c.key, stuckId: c.ins.find((x) => hold[x.id]).id };
}
function myTradeCard(t) {
  if (!t || t.total == null) return '';
  const q = (n) => full(Math.round(n * 100) / 100), line = (lbl, x) => '<div class="line s"><span>' + lbl + ' ' + esc(x.n) + ' x' + q(x.q) + '</span><span class="num">' + full(x.at) + (x.offer ? ' <span class="xs mut">your offer</span>' : '') + '</span></div>';
  return '<section class="card mytrade" aria-label="Your trade"><div class="row"><div><h2>Your trade</h2>' + (t.title ? '<div class="xs mut">making ' + esc(t.title) + '</div>' : '') + '</div><div style="text-align:right"><div class="pf ' + (t.total >= 0 ? 'g' : 'r') + '">' + FS(t.total) + '</div><div class="xs mut">estimated profit after tax</div></div></div>' +
    t.bought.map((x) => line('Bought', x)).join('') + t.left.map((x) => line('Still to buy', x)).join('') +
    '<div class="line s"><span>Then sell ' + esc(t.sellN) + (t.sq > 1 ? ' x' + q(t.sq) : '') + '</span><span class="num">' + full(t.sell) + ' <span class="xs mut">sell at</span></span></div>' +
    '<p class="xs mut" style="margin:0">Uses what you really paid' + (t.left.length ? ', your open buy offer (or the buy-at price) for what is left' : '') + ' and the recommended sell price. Updates with live prices.</p>' +
    (t.total < 0 ? '<a class="btn small" href="' + (t.flip ? '#/stuck/' + t.stuckId : '#/rescue/' + t.key + '/' + t.stuckId) + '">See the best way to profit</a>' : '') + '</section>';
}
function offerBar(o) {
  const b = o.s === 'b', g = o.g || 0;
  return '<div class="posrow"><span class="pt ' + (b ? 'b' : 's') + '">' + (b ? 'BUYING' : 'SELLING') + '</span><div class="prog"><span style="width:' + Math.min(100, g / o.q * 100).toFixed(1) + '%"></span></div><span class="num xs">' + F(g) + ' / ' + F(o.q) + '</span></div>';
}
function posBar(pos) {
  if (!pos) return '';
  const bits = [];
  if (pos.held) bits.push('You hold ' + F(pos.held), gl(pos.unreal) + ' unrealized');
  if (pos.real) bits.push(gl(pos.real) + ' realized');
  return '<div class="pos">' + pos.offers.slice(0, 2).map(offerBar).join('') + (bits.length ? '<div class="xs soft">' + bits.join(' · ') + '</div>' : '') + '</div>';
}
function posCard(pos) {
  if (!pos) return '';
  let h = '<section class="card poscard" aria-label="Your position"><div class="row"><h2>Your position</h2><div style="text-align:right"><div class="pf ' + (pos.unreal + pos.real >= 0 ? 'g' : 'r') + '">' + FS(pos.unreal + pos.real) + '</div><div class="xs mut">realized + unrealized</div></div></div>';
  h += pos.offers.map((o) => offerBar(o) + '<div class="xs mut" style="margin-top:-4px">' + (o.s === 'b' ? 'Buy' : 'Sell') + ' offer at ' + full(o.p) + ' · placed ' + T((Date.now() / 1000 - o.t) / 60) + ' ago' + (o.src === 'dink' ? ' · RuneLite: exact' : '') + '</div>').join('');
  h += pos.rows.map((r) => '<div class="line s"><span>' + esc(r.n) + ' x' + full(r.q) + '<br><span class="xs mut">paid ' + full(r.c) + ' each' + (r.sell ? ' · sells ~' + full(r.sell) + ' now' : '') + '</span></span><span class="num" style="text-align:right">' + gl(r.gain) + '<br><span class="xs mut">sold right away: ' + FS(r.now) + '</span></span></div>').join('');
  if (pos.held) h += '<div class="grid3"><div class="cell"><div class="k">You paid</div><div class="v m">' + F(pos.cost) + '</div></div><div class="cell"><div class="k">Unrealized</div><div class="v m">' + gl(pos.unreal) + '</div><div class="xs mut">at the stay ahead sell price, after tax</div></div><div class="cell"><div class="k">Realized</div><div class="v m">' + gl(pos.real) + '</div><div class="xs mut">sold since stats reset</div></div></div>';
  else if (pos.real) h += '<div class="line s"><span>Realized since stats reset</span><span class="num">' + gl(pos.real) + '</span></div>';
  return h + '</section>';
}

// Home: every item you are buying, selling or holding, for a fast glance
function homePositions() {
  const st = Sync.cached(); if (!st) return '';
  const ids = [...new Set([...(st.open || []).map((o) => o.it), ...(st.hold || []).map((x) => x.k)])];
  const real = (st.rz || []).reduce((a, r) => a + r[1], 0);
  let h = '<section class="card homepos" aria-label="Your positions"><div class="row"><h2 style="margin:0">Your positions</h2><a class="xs mut" href="#/trades">All trades ›</a></div>';
  if (!ids.length) return h + '<p class="s mut" style="margin:0">Nothing buying, selling or held right now.' + (real ? ' Realized since reset: ' + gl(real) : '') + '</p></section>';
  let tu = 0;
  h += ids.map((id) => {
    const pos = posFor([id]); if (!pos) return '';
    tu += pos.unreal;
    return '<a class="hp" href="#/item/i' + id + '"><div class="row"><span class="s" style="font-weight:600">' + esc(Engine.name(id)) + (pos.held ? ' <span class="mut">x' + F(pos.held) + '</span>' : '') + '</span>' +
      '<span class="num s">' + (pos.held ? gl(pos.unreal) : '') + '</span></div>' + posBar(pos) + '</a>';
  }).join('');
  return h + '<div class="row xs mut" style="border-top:1px solid var(--line);padding-top:8px"><span>Unrealized ' + gl(tu) + '</span><span>Realized since reset ' + gl(real) + '</span></div></section>';
}

// ---------- missing details: pop-up, Trades list, fix or ignore ----------
function adoptCfg(st) {
  const c = st && st.cfg; if (!c) return; let ch = false;
  if (c.stackAt && c.stackAt * 1000 > (S.stackAt || 0)) { S.stack = c.stack; S.stackAt = c.stackAt * 1000; ch = true; }
  if (c.budgetAt && c.budgetAt * 1000 > (S.budgetAt || 0)) { S.budget = c.budget; S.budgetAt = c.budgetAt * 1000; ch = true; }
  if (ch) save();
}
function missList() {
  const st = Sync.cached(); if (!st || !st.miss) return [];
  return st.miss.map((m) => ({ c: m[0], n: m[1], q: m[2], p: m[3], t: m[4] })).filter((m) => !(S.missIgn || []).includes(m.c));
}
function missForm(m) {
  return '<div class="missf"><div class="grid2"><label class="lbl">' + (UI.missTot ? 'Paid in total' : 'Paid each') + '<input class="inp" data-mp inputmode="decimal" placeholder="' + (UI.missTot ? short(m.p * m.q * 0.95) : short(m.p * 0.95)) + '"></label>' +
    '<div class="chips" style="align-self:end"><button type="button" class="chip ' + (UI.missTot ? '' : 'on') + '" data-act="missTot" data-v="0">Each</button><button type="button" class="chip ' + (UI.missTot ? 'on' : '') + '" data-act="missTot" data-v="1">Total</button></div></div>' +
    '<div class="btns"><button class="btn small" data-act="missSave" data-c="' + m.c + '">Save</button><button class="btn ghost small" data-act="missEdit" data-c="' + m.c + '">Close</button></div></div>';
}
function missCard(m, inSheet) {
  const editing = UI.missEdit === m.c;
  return '<div class="misscard" data-swr="missEdit" data-swl="missIgnore" data-c="' + m.c + '"><div class="row top-al"><div style="min-width:0"><div class="xs" style="color:var(--red);font-weight:700;letter-spacing:.5px">MISSING DETAILS</div><div class="nm">' + esc(m.n) + '</div>' +
    '<div class="s mut">Sold ' + full(m.q) + ' at ' + F(m.p) + ' · ' + ago(Date.now() / 1000 - m.t) + '. What did you pay for them? Until then this profit is not counted.</div></div></div>' +
    (editing ? missForm(m) : '<div class="btns"><button class="btn small" data-act="missEdit" data-c="' + m.c + '">Edit</button>' + (inSheet ? '<button class="btn ghost small" data-act="missLater" data-c="' + m.c + '">Later</button>' : '') + '<button class="btn danger small" data-act="missIgnore" data-c="' + m.c + '">Ignore</button></div>') +
    '<div class="xs mut swipehint">Swipe right to edit, left to ignore</div></div>';
}
function drawMiss() {
  let el = $('#misssheet');
  const m = missList().find((x) => !(S.missSeen || []).includes(x.c) || UI.missEdit === x.c && UI.missSheet);
  if (!m || UI.route === 'settings') { if (el) { clearTimeout(el._t); el.remove(); } UI.missSheet = false; return; }
  if (!el) { el = document.createElement('div'); el.id = 'misssheet'; document.getElementById('app').appendChild(el); }
  UI.missSheet = true; el.innerHTML = missCard(m, true) + '<div class="ntbar"><span></span></div>';
  autoHide(el, 'm' + m.c, () => { UI.missSheet = false; missDone(m.c); drawChance(); });
}
function missDone(c) { S.missSeen = (S.missSeen || []).concat([+c]).slice(-60); if (UI.missEdit === +c) UI.missEdit = null; save(); }

// ---------- big chance: a strong trade worth stopping for ----------
function bigChance() {
  const bar = Math.max(2.5e6, budget() * 0.005), now = Date.now(), seen = S.chanceSeen || {};
  let best = null;
  for (const kind of ['flips', 'combine']) {
    for (const x of picks(kind, false, true).slice(0, 40)) {
      const c = x.c, p = x.p, tag = x.h ? x.h.tag : '';
      if (c.risky || p.total < bar || !(c.instantProfit > 0) || c.t1 > 90 || ['hot', 'crash', 'lava'].includes(tag) || /tag bad/.test(guardTags(x))) continue;
      if (seen[c.key] && now - seen[c.key] < 3 * 36e5) continue;
      if (!best || p.total > best.p.total) best = x;
    }
  }
  return best;
}
function drawChance() {
  let el = $('#chance');
  const ok = ['now', 'combine', 'flips', 'skilling', 'trades', 'favs'].includes(UI.route) && !UI.missSheet && !(S.pending || []).length;
  const x = ok ? (UI.chance && !(S.chanceSeen || {})[UI.chance.c.key] ? UI.chance : bigChance()) : null;
  if (!x) { if (el) { clearTimeout(el._t); el.remove(); } UI.chance = null; return; }
  if (!UI.chance || UI.chance.c.key !== x.c.key) { UI.chance = x; if (navigator.vibrate) try { navigator.vibrate(30); } catch (e) { /* not supported */ } }
  if (!el) { el = document.createElement('div'); el.id = 'chance'; document.getElementById('app').appendChild(el); }
  el.innerHTML = '<div class="chancein" data-go="#/item/' + x.c.key + '" data-swr="chanceGo" data-swl="chanceNo" data-k="' + x.c.key + '"><div class="cz">' + ICON.star + '</div><div style="min-width:0;flex:1"><div class="xs" style="font-weight:700;letter-spacing:.5px;color:#1a1408">BIG CHANCE</div><div class="m" style="font-weight:700;color:#1a1408;white-space:nowrap;overflow:hidden;text-overflow:ellipsis">' + esc(finalName(x.c)) + ' ' + FS(x.p.total) + '</div>' +
    '<div class="xs" style="color:#3a2c10">Profits even if sold right away · ~' + T(x.c.t1) + ' · for ' + F(Math.max(1, x.p.amt)) + '</div></div><div class="cbtns"><button class="btn small dark" data-act="chanceGo" data-k="' + x.c.key + '">Look</button><button class="linkbtn" style="color:#3a2c10" data-act="chanceNo" data-k="' + x.c.key + '">Not now</button></div><div class="ntbar"><span></span></div></div>';
  autoHide(el, x.c.key, () => { S.chanceSeen = Object.assign(S.chanceSeen || {}, { [x.c.key]: Date.now() }); save(); UI.chance = null; });
}

// ---------- swipe on phone: right = act, left = ignore ----------
let SW = null;
document.addEventListener('touchstart', (e) => {
  const el = e.target.closest('[data-swl],[data-swr]'); if (!el || e.target.closest('input,textarea,.rs')) return;
  const t = e.touches[0]; SW = { el, x: t.clientX, y: t.clientY, dx: 0, on: false };
}, { passive: true });
document.addEventListener('touchmove', (e) => {
  if (!SW) return; const t = e.touches[0], dx = t.clientX - SW.x, dy = t.clientY - SW.y;
  if (!SW.on) { if (Math.abs(dx) > 12 && Math.abs(dx) > Math.abs(dy) * 1.5) SW.on = true; else if (Math.abs(dy) > 12) { SW = null; return; } else return; }
  SW.dx = dx; SW.el.style.transform = 'translateX(' + dx + 'px) rotate(' + (dx / 40).toFixed(2) + 'deg)';
  SW.el.classList.toggle('swr', dx > 70); SW.el.classList.toggle('swl', dx < -70);
}, { passive: true });
document.addEventListener('touchend', () => {
  if (!SW) return; const { el, dx, on } = SW; SW = null;
  el.style.transition = 'transform .2s'; el.style.transform = '';
  setTimeout(() => { el.style.transition = ''; el.classList.remove('swr', 'swl'); }, 220);
  if (!on) return;
  const act = dx > 90 ? el.dataset.swr : dx < -90 ? el.dataset.swl : null;
  if (act && ACT[act]) { UI.swiped = Date.now(); ACT[act](el); }
});
document.addEventListener('click', (e) => { if (UI.swiped && Date.now() - UI.swiped < 400) { e.stopPropagation(); e.preventDefault(); } }, true);
// ---------- last recorded trades: never hide an item for being slow, warn instead ----------
function agoLong(sec) {
  if (sec < 3600) return Math.max(1, Math.round(sec / 60)) + ' min';
  if (sec < 86400) { const h = Math.floor(sec / 3600), m = Math.round((sec % 3600) / 60); return h + 'h' + (m ? ' ' + m + 'm' : ''); }
  const d = Math.floor(sec / 86400), h = Math.round((sec % 86400) / 3600); return d + ' day' + (d > 1 ? 's' : '') + (h ? ' ' + h + 'h' : '');
}
const whenAt = (t) => new Date(t * 1000).toLocaleString('en-GB', { weekday: 'short', hour: '2-digit', minute: '2-digit' });
function lastTrade(id) {
  const st = Engine.st, L = st.latest[id] || {}, h1 = st.v1[id] || {}, h6 = st.v6[id] || {}, h24 = st.v24[id] || {}, now = Date.now() / 1000;
  const n24 = (h24.highPriceVolume || 0) + (h24.lowPriceVolume || 0);
  return { hi: L.high || null, hiT: L.highTime || null, lo: L.low || null, loT: L.lowTime || null,
    hiAge: L.highTime ? now - L.highTime : Infinity, loAge: L.lowTime ? now - L.lowTime : Infinity,
    a1h: h1.avgHighPrice || null, a1l: h1.avgLowPrice || null, a6h: h6.avgHighPrice || null, a6l: h6.avgLowPrice || null, a24h: h24.avgHighPrice || null, a24l: h24.avgLowPrice || null, n24 };
}
// best guess of what you pay with an offer / get with an offer, from the newest data there is
function estBuy(id) { const p = Engine.price(id); if (p) return { v: p.buy, src: 'live' }; const t = lastTrade(id); const v = t.lo || t.a1l || t.a6l || t.a24l || t.hi || t.a24h; return { v: v || 0, src: v ? 'last recorded' : 'none' }; }
function estSell(id) { const p = Engine.price(id); if (p) return { v: p.rawSell || p.sell, src: 'live' }; const t = lastTrade(id); const v = t.hi || t.a1h || t.a6h || t.a24h || t.lo || t.a24l; return { v: v || 0, src: v ? 'last recorded' : 'none' }; }
// red heads-up for one item: when it last traded, at what price, and why to be careful
function staleInfo(id, warnAfter) {
  const t = lastTrade(id), lim = warnAfter || 1200, old = Math.max(t.hiAge, t.loAge), nm = esc(Engine.name(id));
  if (old <= lim && t.n24 >= 24) return null;
  const side = (lbl, v, tt, age) => v ? lbl + ' <b class="num">' + full(v) + '</b> ' + agoLong(age) + ' ago (' + whenAt(tt) + ')' : lbl + ': no trade on record';
  const why = [];
  if (old > 6 * 3600) why.push('prices are hours old and may have moved a lot');
  else if (old > 3600) why.push('no trade in over an hour, the price may have moved');
  else if (old > lim) why.push('last trade was ' + agoLong(old) + ' ago');
  if (t.n24 < 24) why.push(t.n24 ? 'only ' + full(t.n24) + (t.n24 === 1 ? ' trade' : ' trades') + ' in 24h, expect a long wait to buy or sell' : 'no trades at all in 24h, it may not fill');
  const avg = t.a24h || t.a24l ? ' · 24h average ' + (t.a24l ? full(t.a24l) : '?') + ' – ' + (t.a24h ? full(t.a24h) : '?') : '';
  return { old, html: '<div class="stale">' + ICON.warn + '<div><b>' + nm + ': careful</b>, ' + why.join('; ') + '.<br><span class="xs">' +
    side('Last sale at the sell price', t.hi, t.hiT, t.hiAge) + '<br>' + side('Last sale at the buy price', t.lo, t.loT, t.loAge) + avg + '</span></div></div>' };
}
// a combine whose prices are not live: full numbers from the last recorded prices, with heads-ups
function recipeFromLast(r) {
  let cost = 0, sell = 0, tax = 0, any = false; const parts = [], outs = [], warn = [];
  for (const [what, q] of r.in) {
    let id = what, k = q;
    if (typeof what === 'string') { const src = (Engine.COMP[what] || {}).src || []; let best = null; for (const [cid, n] of src) { const e = estBuy(cid); if (e.v && (!best || e.v / n < best.per)) best = { per: e.v / n, id: cid, n }; } if (!best) return null; id = best.id; k = q / best.n; }
    const e = estBuy(id); if (!e.v) any = true;
    cost += e.v * k; parts.push({ id, k, v: e.v, src: e.src });
    const s = staleInfo(id); if (s) warn.push(s);
  }
  for (const [id, q] of r.out) {
    const e = estSell(id); if (!e.v) any = true;
    sell += e.v * q; tax += Engine.tax(e.v, id) * q; outs.push({ id, q, v: e.v, src: e.src });
    const s = staleInfo(id); if (s) warn.push(s);
  }
  if (r.fee) cost += r.fee;
  return { cost, sell, tax, profit: sell - tax - cost, parts, outs, warn, missing: any };
}

// ---------- item page: every way to trade this item, side by side, live ----------
// Shows flipping the item itself, making it from parts, splitting it, and what it is a part of,
// so a "make it" pick is never mistaken for "buy the finished item".
function waysFor(id) {
  const rs = Engine.st.recipes || [], make = [], use = [];
  rs.forEach((r, i) => {
    if (r.off) return;
    const outHas = r.out.some((o) => o[0] === id), inHas = r.in.some((x) => x[0] === id);
    if (!outHas && !inHas) return;
    const c = Engine.byKey('r' + i), x = (!c || c.hidden) ? { none: true, r, key: 'r' + i, c } : c;
    (outHas ? make : use).push(x);
  });
  const pf = (x) => (x.none ? (recipeFromLast(x.r) || { profit: -1e15 }).profit - 1e12 : x.profit);
  return { make: make.sort((a, b) => pf(b) - pf(a)), use: use.sort((a, b) => pf(b) - pf(a)).slice(0, 4) };
}
function wayRow(o) {
  const v = o.profit <= 0 ? ['bad', 'Loses money'] : o.old ? ['risk', 'Old prices'] : o.risky ? ['risk', 'Risky'] : ['ok', 'Good'];
  return '<a class="way ' + v[0] + (o.here ? ' here' : '') + (o.best ? ' best' : '') + '" href="' + o.href + '">' +
    '<div class="row"><span class="wyk">' + o.kind + (o.best ? ' · best way now' : '') + (o.here ? ' · this page' : '') + '</span><span class="wyv">' + v[1] + '</span></div>' +
    '<div class="m" style="font-weight:600">' + o.title + '</div>' +
    '<div class="wyl"><span>Buy</span><span>' + o.buy + '</span></div><div class="wyl"><span>Sell</span><span>' + o.sell + '</span></div>' +
    '<div class="wyl"><span>GE tax</span><span class="num r">' + full(-o.tax) + '</span></div>' +
    '<div class="wyl tot"><span>Profit each' + (o.old ? ' (from last recorded prices)' : '') + '</span><span class="num ' + (o.profit > 0 ? 'g' : 'r') + '">' + FS(o.profit) + '</span></div>' +
    (o.note ? '<div class="xs mut">' + o.note + '</div>' : '') + (o.warn || []).map((w) => w.html).join('') + '</a>';
}
const tagSrc = (src) => src === 'live' ? '' : ' <span class="xs r">' + (src === 'none' ? 'no price' : 'last recorded') + '</span>';
function waysCard(id, curKey) {
  const nm = esc(Engine.name(id)), rows = [], w = waysFor(id), p = Engine.price(id);
  // 1. flip the item itself (live numbers, or the last recorded ones with a heads-up)
  const fc = p ? Engine.calcFlip(id) : null, b = estBuy(id), s = estSell(id), t = Engine.tax(s.v, id), fp = s.v - t - b.v;
  const safeP = p ? p.sell - Engine.tax(p.sell, id) - p.buy : fp, sw = staleInfo(id);
  const fr = fp <= 0 ? null : fc && fc.risky ? fc.risky : safeP <= 0 ? ['only profits if it sells at the very top of its usual price'] : !fc ? ['not enough recent trades to count on it'] : null;
  if (b.v || s.v) rows.push({ kind: 'Flip it', title: 'Buy ' + nm + ', sell ' + nm, href: '#/item/' + (fc ? fc.key : 'i' + id), here: curKey === 'f' + id || curKey === 'i' + id,
    buy: '<span class="num">' + full(b.v) + '</span> <span class="xs mut">offer</span>' + tagSrc(b.src), sell: '<span class="num">' + full(s.v) + '</span> <span class="xs mut">offer</span>' + tagSrc(s.src), tax: t, profit: fp, risky: fr, old: !p || (sw && sw.old > 3600), warn: sw ? [sw] : [],
    note: fp <= 0 ? 'The gap between buy and sell is smaller than the ' + (Engine.tax(1e6, id) === 1e5 ? '10% fee to make a bought bond tradeable again' : '2% tax') + '. Buying ' + nm + ' to resell loses money right now.' : fr ? 'Risky: ' + esc(fr.join(', ')) + '.' : p ? 'Selling right away instead: ' + FS(p.low - Engine.tax(p.low) - p.buy) + ' each.' : '' });
  // 2. make it from parts / split something into it, and 3. use it as a part
  const recRow = (x, kind, title) => {
    if (x.none) {
      const e = recipeFromLast(x.r); if (!e) return null;
      return { kind, title, href: '#/item/' + x.key, here: curKey === x.key, old: true, warn: e.warn,
        buy: e.parts.map((q) => esc(Engine.name(q.id)) + (q.k !== 1 ? ' x' + (Math.round(q.k * 100) / 100) : '') + ' <span class="num">' + full(q.v * q.k) + '</span>' + tagSrc(q.src)).join('<br>') + (e.parts.length > 1 ? '<br><b>total <span class="num">' + full(e.cost) + '</span></b>' : ''),
        sell: e.outs.map((q) => esc(Engine.name(q.id)) + (q.q !== 1 ? ' x' + q.q : '') + ' <span class="num">' + full(q.v * q.q) + '</span>' + tagSrc(q.src)).join('<br>'), tax: e.tax, profit: e.profit,
        note: (x.r.lv ? 'Needs ' + esc(String(x.r.lv)) + '. ' : '') + 'Some prices here are not live, so treat this as a rough guide and check the heads-up below before buying anything.' + (kind === 'Make it from parts' ? ' Do NOT buy the finished ' + nm + ' for this: you buy the parts.' : '') };
    }
    const c = x, parts = c.ins.filter((y) => !y.rune), warn = [];
    for (const y of c.ins.concat(c.outs)) { if (y.rune) continue; const si = staleInfo(y.id); if (si) warn.push(si); }
    return { kind, title, href: '#/item/' + c.key, here: curKey === c.key, risky: c.risky, warn, old: warn.some((q) => q.old > 3600),
      buy: parts.map((y) => esc(Engine.name(y.id)) + (y.qty !== 1 ? ' x' + (Math.round(y.qty * 100) / 100) : '') + ' <span class="num">' + full(y.cost) + '</span>').join('<br>') + (parts.length > 1 ? '<br><b>total <span class="num">' + full(c.cost) + '</span></b>' : ''),
      sell: esc(c.outs.map((o) => o.label).join(' + ')) + ' <span class="num">' + full(c.sell) + '</span>', tax: c.tax, profit: c.profit,
      note: (c.req ? 'Needs ' + esc(String(c.req)) + '. ' : '') + (c.risky && c.profit > 0 ? 'Risky: ' + esc(c.risky.join(', ')) + '. ' : '') + (kind === 'Make it from parts' ? 'Do NOT buy the finished ' + nm + ' for this: you buy the parts.' : '') };
  };
  const nameOf = (x) => x.none ? x.r.in.map((y) => typeof y[0] === 'string' ? (Engine.COMP[y[0]] || {}).label || y[0] : Engine.name(y[0])) : x.ins.filter((y) => !y.rune).map((y) => Engine.name(y.id));
  const isSplit = (x) => (x.none ? x.r.t : x.type) === 'disassembly';
  for (const x of w.make.slice(0, 3)) { const r = recRow(x, isSplit(x) ? 'Split something into it' : 'Make it from parts', isSplit(x) ? 'Split ' + esc(nameOf(x).join(' + ')) + ' into parts' : 'Buy ' + esc(nameOf(x).join(' + ')) + ', make ' + nm); if (r) rows.push(r); }
  for (const x of w.use) { const r = recRow(x, 'Use it as a part', esc(x.none ? x.r.n : finalName(x))); if (r) rows.push(r); }
  if (!rows.length) return '<section class="card ways"><h2>Ways to trade ' + nm + '</h2><div class="stale">' + ICON.warn + '<div>No trade of ' + nm + ' on record at all. There is no price to work from, so do not buy it to flip.</div></div></section>';
  const good = rows.filter((r) => r.profit > 0 && !r.risky && !r.old).sort((a, b) => b.profit - a.profit)[0];
  if (good) good.best = true;
  const head = good ? 'Best right now: <b>' + good.kind.toLowerCase() + '</b> <span class="num g">' + FS(good.profit) + '</span> each' : '<span class="r">No safe way to profit from ' + nm + ' right now.</span>';
  return '<section class="card ways" aria-label="Ways to trade this item"><div class="row"><h2>Ways to trade ' + nm + '</h2><span class="xs mut">' + (p ? 'live' : 'last recorded') + '</span></div><p class="s" style="margin:0">' + head + '</p>' +
    '<div class="waylist">' + rows.map(wayRow).join('') + '</div><p class="note" style="margin:0">All numbers are per item, after the 2% GE tax, at offer prices. Red boxes mark prices that are old or items that trade slowly.</p></section>';
}

// ---------- favourites ----------
const favLink = () => '<a class="back favlink' + (UI.route === 'favs' ? ' on' : '') + '" href="#/favs" aria-label="Favourites (' + S.favs.length + ')">' + ICON.star + (S.favs.length ? '<span class="cnt">' + S.favs.length + '</span>' : '') + '</a>';
// small star on cards and trade rows: add or remove without opening the item
function qstar(key) {
  if (!key) return '';
  const on = S.favs.includes(key);
  return '<button class="qstar' + (on ? ' on' : '') + '" data-act="fav" data-k="' + key + '" aria-label="' + (on ? 'Remove from' : 'Add to') + ' favourites" aria-pressed="' + on + '">' + ICON.star + '</button>';
}
// item name that opens its item page (flip, make and part numbers side by side)
const nmLink = (n, id) => id ? '<a class="nm nml" href="#/item/i' + id + '">' + esc(n) + '<span class="mut"> ›</span></a>' : '<div class="nm">' + esc(n) + '</div>';
const IDN = new Map();   // v66: a name is looked up once; searching thousands of names on every call froze the app
function idByName(n) { if (IDN.has(n)) return IDN.get(n); const k = keyByName(n), id = k ? +k.slice(1) : null; if (id) IDN.set(n, id); return id; }
function keyByName(n) {
  const r = Engine.search(n || '', 3).find((x) => x.name.toLowerCase() === String(n).toLowerCase());
  return r ? 'f' + r.id : null;
}
// all-time numbers: from the PC watcher, or worked out from the recent sales until it sends them
function tradeStats(st) {
  if (st.stats) return st.stats;
  const k = (st.recent || []).filter((r) => r.pr != null), by = {};
  for (const r of k) { by[r.n] = by[r.n] || [r.n, 0, 0]; by[r.n][1] += r.pr; by[r.n][2]++; }
  const items = Object.values(by);
  return { w: k.filter((r) => r.pr > 0).length, l: k.filter((r) => r.pr <= 0).length, gp: k.reduce((a, r) => a + r.pr, 0), cost: 0, tx: (st.recent || []).reduce((a, r) => a + (r.tx || 0), 0), all: (st.recent || []).length,
    best: items.filter((x) => x[1] > 0).sort((a, b) => b[1] - a[1]).slice(0, 5), worst: items.filter((x) => x[1] < 0).sort((a, b) => a[1] - b[1]).slice(0, 5),
    top: k.slice().sort((a, b) => b.pr - a.pr).slice(0, 3).map((r) => [r.n, r.pr, r.t]), bottom: k.filter((r) => r.pr < 0).sort((a, b) => a.pr - b.pr).slice(0, 3).map((r) => [r.n, r.pr, r.t]), part: true };
}
function sumDays(st, n) {
  const d = new Date(); d.setDate(d.getDate() - n + 1); const from = ymd(d); let p = 0, c = 0;
  for (const k in st.days || {}) if (k >= from) { p += st.days[k][0]; c += st.days[k][2]; }
  return { p, c };
}
function statsCard() {
  if (!S.topic) return noTopicCard('Your trade stats');
  const st = Sync.cached();
  if (!st) return '<div class="empty">Waiting for the first update from your PC watcher.</div>';
  const s = tradeStats(st), n = s.w + s.l, wr = n ? Math.round(s.w / n * 100) : null, d7 = sumDays(st, 7), d30 = sumDays(st, 30);
  const tile = (k, v, cls, sub) => '<div class="cell"><div class="k">' + k + '</div><div class="v m ' + (cls || '') + '">' + v + '</div>' + (sub ? '<div class="xs mut">' + sub + '</div>' : '') + '</div>';
  const col = (v) => (v > 0 ? 'g' : v < 0 ? 'r' : '');
  let h = '<section class="card" aria-label="My trade stats"><div class="row"><h2>My trading, all time</h2><span class="xs mut">' + F(s.all) + ' sales</span></div>' +
    '<div class="row" style="align-items:flex-end"><div><div class="xs mut">Total profit after tax</div><div class="pf ' + col(s.gp) + '" style="font-size:1.9rem">' + FS(s.gp) + '</div></div>' +
    (wr != null ? '<div style="text-align:right"><div class="xs mut">Winning trades</div><div class="pf" style="font-size:1.9rem;color:' + (wr >= 50 ? 'var(--green)' : 'var(--red)') + '">' + wr + '%</div></div>' : '') + '</div>' +
    (n ? '<div class="wyl" aria-hidden="true"><span style="width:' + (s.w / n * 100) + '%"></span></div>' : '') +
    '<div class="grid3">' + tile('Wins / losses', s.w + ' / ' + s.l) + tile('Avg per trade', n ? FS(Math.round(s.gp / n)) : '–', col(s.gp)) + tile('Return on cost', s.cost ? (s.gp / s.cost * 100).toFixed(1) + '%' : '–', col(s.gp)) +
    tile('Last 7 days', FS(d7.p), col(d7.p), d7.c + ' sales') + tile('Last 30 days', FS(d30.p), col(d30.p), d30.c + ' sales') + tile('GE tax paid', F(s.tx)) + '</div>';
  const list = (title, rows, empty) => '<div><div class="s mut" style="margin-bottom:4px">' + title + '</div>' + (rows.length ? rows.join('') : '<p class="xs mut" style="margin:0">' + empty + '</p>') + '</div>';
  const itemRow = (x) => { const k = keyByName(x[0]); return '<div class="set"><' + (k ? 'a href="#/item/' + k + '"' : 'div') + ' style="min-width:0;color:inherit;text-decoration:none"><div class="t">' + esc(x[0]) + '</div><div class="d">' + x[2] + ' sale' + (x[2] === 1 ? '' : 's') + '</div></' + (k ? 'a' : 'div') + '><div style="display:flex;align-items:center;gap:4px;flex:none"><span class="num ' + col(x[1]) + '" style="font-weight:700">' + FS(x[1]) + '</span>' + qstar(k) + '</div></div>'; };
  const tradeRow = (x) => '<div class="set"><div style="min-width:0"><div class="t">' + esc(x[0]) + '</div><div class="d">' + new Date(x[2] * 1000).toLocaleDateString(undefined, { day: 'numeric', month: 'short' }) + ' ' + hhmm(x[2]) + '</div></div><span class="num ' + col(x[1]) + '" style="font-weight:700;flex:none">' + FS(x[1]) + '</span></div>';
  h += '<div class="cols2">' + list('Biggest winners (items)', s.best.map(itemRow), 'No winning items yet.') + list('Biggest losers (items)', s.worst.map(itemRow), 'No losing items. Nice.') + '</div>';
  h += '<div class="cols2">' + list('Best single trades', s.top.map(tradeRow), 'None yet.') + list('Worst single trades', s.bottom.map(tradeRow), 'No losing trades.') + '</div>';
  h += '<p class="note" style="margin:0">' + (s.part ? 'From your last ' + (st.recent || []).length + ' sales; all-time numbers arrive with the next update from your PC. ' : '') + 'Only sales where the watcher knows what you paid count toward wins, losses and profit.</p></section>';
  return h;
}
function vFavs() {
  let h = '<div class="top"><div><h1>Favourites</h1>' + liveLine() + '</div><div class="tr">' + wrench() + '</div></div>' + searchBar() + '';
  h += statsCard();
  const bud = S.useGp ? budget() : Infinity, rows = [], plain = [];
  for (const k of S.favs) {
    const c = Engine.byKey(k);
    if (c && !S.hidden.includes(k)) rows.push({ c, p: Engine.plan(c, S.filt ? S.time : 1440, bud), h: Engine.heat(c) });
    else { const id = +k.slice(1); if (id) plain.push({ k, id }); }
  }
  rows.sort((a, b) => b.p.total - a.p.total);
  h += '<div class="row"><h2 style="margin:0">Your favourites (' + S.favs.length + ')</h2><span class="xs mut">most profit first</span></div>';
  if (!S.favs.length) h += '<div class="empty">No favourites yet. Tap the star on any card, trade or item to add it here.</div>';
  h += '<div class="list">' + rows.map((x) => x.c.profit > 0 && x.p.amt > 0 ? pickCard(x) : pickCard(x).replace('<div class="tags">', '<div class="tags"><span class="tag bad">Not profitable right now</span>')).join('') +
    plain.map((x) => { const p = Engine.price(x.id); return '<a class="item" href="#/item/' + x.k + '"><div class="tags"><span class="tag">No flip margin now</span>' + qstar(x.k) + '</div><div class="row"><div class="nm">' + esc(Engine.name(x.id) || 'Item ' + x.id) + '</div><div class="num">' + (p ? F(p.low) + ' – ' + F(p.high) : '–') + '</div></div></a>'; }).join('') + '</div>';
  return h;
}

const HOWS = typeof HOW !== 'undefined' ? HOW : {};
// Which how-to text fits a recipe.
function howKey(c) {
  const n = c.name.toLowerCase();
  if (c.how) return c.how;
  if (c.act === 2) return 'bolts_tip';
  if (c.act === 3) return 'bolts_enchant';
  if (c.type === 'ge_set') return 'ge_set';
  if (/masori .*\(f\)/.test(n)) return 'masori';
  if (/^split .*spirit shield/.test(n)) return 'spirit_split';
  if (/spirit shield/.test(n)) return 'spirit_shield';
  if (/^split (blade|bow)/.test(n)) return 'crystal_revert';
  if (/(blade of saeldor|bow of faerdhinen)/.test(n)) return 'crystal_make';
  if (/boots/.test(n)) return 'boots';
  if (/(webweaver|ursine|accursed)/.test(n)) return 'wildy_weapons';
  if (/torva .*repair/.test(n)) return 'torva_repair';
  if (/dragonfire/.test(n)) return 'dfs';
  if (/wyvern/.test(n)) return 'wyvern';
  if (/(odium|malediction)/.test(n)) return 'wards';
  if (/(blowpipe|toxic staff|serpentine)/.test(n)) return 'zulrah';
  if (/kodai/.test(n)) return 'kodai';
  if (/voidwaker/.test(n)) return 'voidwaker';
  if (/saturated heart/.test(n)) return 'saturated_heart';
  if (/(rupture|rancour)/.test(n)) return 'rupture_rancour';
  if (/lance/.test(n)) return 'dhl';
  if (/^godsword blade/.test(n)) return 'godsword_blade';
  if (/^split .*godsword/.test(n)) return 'godsword_split';
  if (/godsword/.test(n)) return 'godsword';
  return '';
}
const GENERIC_HOW = {
  ge_set: ['Buy every piece of the set.', 'Talk to a Grand Exchange clerk and choose Sets.', 'Click the set to put the pieces together, then sell the set.'],
  crafting: ['Buy all the parts listed below.', 'Use one part on the other in your inventory.', 'Sell the finished item.'],
  disassembly: ['Buy the item.', 'Take it apart (right-click it, or use it on the right tool or NPC).', 'Sell the parts.']
};
function howCard(c) {
  const g = HOWS[howKey(c)] || {};
  const steps = g.steps || GENERIC_HOW[c.type] || GENERIC_HOW.crafting;
  const req = [c.req, g.req].filter(Boolean).join(' · ');
  let extra = '';
  for (const x of c.ins.filter((y) => y.comp)) {
    const cp = Engine.COMP[x.comp];
    const src = cp.src.map(([id, n]) => { const p = Engine.price(id); return p ? { id, n, per: p.buy / n } : null; }).filter(Boolean).sort((a, b) => a.per - b.per);
    if (!src.length) continue;
    const need = x.compQty, left = Math.ceil(need / src[0].n) * src[0].n - need;
    extra += '<div class="s" style="font-weight:600;margin-top:6px">Cheapest way to get ' + need + ' ' + esc(cp.label) + ' right now</div>' +
      src.map((s, i) => '<div class="line s' + (i ? ' mut' : '') + '"><span>' + (i ? '' : '<b class="g">Best: </b>') + esc(Engine.name(s.id)) + ' (gives ' + s.n + ')</span><span class="num">' + F(s.per) + ' each</span></div>').join('') +
      (left > 0 ? '<p class="note" style="margin:0">Buying ' + esc(Engine.name(src[0].id)) + ' leaves ' + left + ' ' + esc(cp.label.toLowerCase()) + ' over. Keep them for the next one; profit here only counts what you use.</p>' : '');
  }
  return '<section class="card how" aria-label="How to do it"><h2>How to do it</h2><ol class="steps">' + steps.map((s) => '<li>' + esc(s) + '</li>').join('') + '</ol>' +
    (req ? '<p class="s" style="margin:0"><b>You need:</b> ' + esc(req) + '</p>' : '') + (g.notes ? '<p class="note" style="margin:0">' + esc(g.notes) + '</p>' : '') + extra + '</section>';
}
// Buy the slow part with an offer first, then the fast parts instantly: you never hold one piece for long.
function orderCard(c, amt) {
  const parts = c.ins.filter((x) => !x.rune);
  if (parts.length < 2) return '';
  const tm = (x) => Engine.sideMin(0.25 * x.p.lv / Math.max(x.qty * amt, 1e-9));
  const sorted = parts.slice().sort((a, b) => tm(b) - tm(a)), slow = sorted[0], rest = sorted.slice(1);
  const restHigh = rest.reduce((s, x) => s + x.p.high * x.qty, 0) + c.ins.filter((x) => x.rune).reduce((s, x) => s + x.cost, 0);
  const smart = c.sell - c.tax - slow.cost - restHigh;
  const plans = [
    { k: 'patient', t: 'All with buy offers', v: c.profit, m: c.buyMin, d: 'Cheapest, but one piece can fill while the other waits.' },
    { k: 'smart', t: 'Smart order', v: smart, m: tm(slow) + 2, d: 'Offer for ' + slow.label + ' first. Once it fills, buy the rest right away.' },
    { k: 'fast', t: 'Everything right away', v: c.finishNow, m: 2, d: 'Pay the higher right-away price for every part. Done in minutes.' }
  ];
  if (plans.every((p) => p.v <= 0)) return '<section class="card" aria-label="Best order to buy"><h2>Best order to buy</h2><p class="m soft" style="margin:0;line-height:1.45">This loses money right now whichever way you buy it (best case ' + FS(Math.max(...plans.map((p) => p.v))) + ' each). Skip it for now; the star on the item page keeps it handy.</p></section>';
  let rec = 'patient';
  if (c.finishNow > 0 && c.finishNow >= c.profit * 0.85) rec = 'fast';
  else if (smart > 0 && smart >= c.profit * 0.6) rec = 'smart';
  const why = { fast: 'Buying right away loses little margin, so there is no reason to wait and risk the price moving.', smart: 'You only wait on the slow part. The fast parts are bought the moment it fills, so you are never stuck holding half.', patient: 'Buying right away (at the higher price) eats most of the margin here. Use offers, and if one part fills but the other does not within 15 min, open Trades and tap Stuck?.' }[rec];
  return '<section class="card" aria-label="Best order to buy"><h2>Best order to buy</h2>' +
    '<ol class="steps"><li>Place your offer for <b>' + esc(slow.label) + '</b> first. It is the slowest part (~' + T(tm(slow)) + ').</li>' +
    rest.map((x) => '<li>When it fills, buy <b>' + esc(x.label) + '</b> ' + (rec === 'patient' ? 'with an offer at ' + F(x.p.buy) : 'right away at ' + F(x.p.high)) + ' (~' + T(tm(x)) + ' with an offer).</li>').join('') +
    '<li>Combine and sell at ' + F(c.sell) + '.</li></ol>' +
    plans.map((p) => '<div class="opt' + (p.k === rec ? ' best' : '') + '"><div class="row"><span class="m" style="font-weight:600">' + p.t + (p.k === rec ? ' <span class="tag safe">Recommended</span>' : '') + '</span><span class="num ' + (p.v >= 0 ? 'g' : 'r') + '" style="font-weight:700">' + FS(p.v) + ' each</span></div><div class="s mut">' + esc(p.d) + ' Buying takes ~' + T(p.m) + '.</div></div>').join('') +
    '<p class="note" style="margin:0">' + why + '</p></section>';
}
function playCard(c, p) {
  const full = c.limit || p.amt || 1, n = Math.max(1, p.amt), perHr = 60 / c.playEach;
  return '<section class="card" aria-label="Play time"><div class="row"><h2>Play time</h2><span class="num gold" style="font-weight:700">' + FS(c.profit / c.playEach * 60) + '/hr</span></div>' +
    '<div class="line"><span class="soft">Full buy limit (' + F(full) + ')</span><span class="num">~' + T(c.playEach * full) + '</span></div>' +
    '<div class="line"><span class="soft">What sells in ' + winLbl() + ' (' + F(n) + ')</span><span class="num">~' + T(c.playEach * n) + '</span></div>' +
    '<div class="line"><span class="soft">Made per hour of play</span><span class="num">' + F(perHr) + '</span></div>' +
    (c.runeCost ? '<div class="line"><span class="soft">Runes and extras per item (in Buy already)</span><span class="num">' + F(c.runeCost) + '</span></div><div class="line"><span class="soft">Runes for the full limit</span><span class="num">' + F(c.runeCost * full) + '</span></div>' : '') +
    '<div class="line tot"><span>Profit for the full limit</span><span class="num ' + (c.profit >= 0 ? 'g' : 'r') + '">' + FS(c.profit * full) + '</span></div>' +
    '<p class="note" style="margin:0">Play time is clicking time in the game, from game ticks. Buying and selling on the GE comes on top.</p></section>';
}

// ---------- stuck: you hold part of a set, or an item will not move ----------
function holdMap() { const st = Sync.cached(), m = {}; for (const x of (st && st.hold) || []) m[x.k] = { q: x.q, paid: x.c }; return m; }
function haveQty(x, hold) {   // in units of x.id: for a component, plates you hold / plates one x.id gives
  if (!x.comp) return (hold[x.id] || {}).q || 0;
  const src = Engine.COMP[x.comp].src, per = (src.find((s) => s[0] === x.id) || [0, 1])[1];
  return src.reduce((a, s) => a + ((hold[s[0]] || {}).q || 0) * s[1], 0) / per;
}
function hasComp(x, hold) { return x.comp && Engine.COMP[x.comp].src.some((s) => hold[s[0]]); }
function haveFor(c, hold) {
  const have = {};
  for (const x of c.ins) {
    if (x.rune) continue;
    if (hold[x.id]) have[x.id] = { q: Math.min(hold[x.id].q, x.qty), paid: hold[x.id].paid };
    else if (hasComp(x, hold)) have[x.id] = { q: x.qty, paid: x.unit };
  }
  return have;
}
// Sets and combos you started: you hold at least one real piece but not everything.
function openCombos() {
  const hold = holdMap(); if (!Object.keys(hold).length) return [];
  const best = {};
  for (const c of Engine.allRecipes(true)) {
    if (c.cat !== 'combine' || c.type === 'disassembly') continue;
    const real = c.ins.filter((x) => !x.rune && !x.comp && hold[x.id]);
    if (!real.length) continue;
    const missing = c.ins.filter((x) => !x.rune && haveQty(x, hold) < x.qty - 1e-9);   // v28: counts amounts (1 helmet is not 3 plates)
    const have = haveFor(c, hold), r = Engine.rescue(c, have);
    const key = real.map((x) => x.id).sort().join(',');
    const mt = missing.length ? myTrade(c) : null, est = missing.length ? (mt ? mt.total : r.finishNow.total) : AH(c).profit;   /* v63: at stay-ahead prices */
    const score = missing.length ? est : 1e15 + est;   // v54: same parts, several things to make (zenyte): the most profitable now wins
    const alt = { c, profit: est }, alts = best[key] ? best[key].alts : [];
    alts.push(alt);
    if (!best[key] || best[key].score < score) best[key] = { c, r, have, missing, real, score, n: 0, alts };
    best[key].n++;
  }
  // a part already used in a ready combo is not "stuck" in another one
  const vals = Object.values(best), readyIds = new Set();
  vals.filter((x) => !x.missing.length).forEach((x) => x.real.forEach((y) => readyIds.add(y.id)));
  return vals.filter((x) => !x.missing.length || !x.real.some((y) => readyIds.has(y.id))).sort((a, b) => a.missing.length - b.missing.length);
}
// v28: one card per combo you are making. Part bought -> what is still missing (your offer or the buy-at price).
// Every part held -> combine and sell now at the sell-at price, with the profit and a 24-hour price graph.
// When the combined item sells, the PC watcher uses the parts up, so the card closes by itself.
let COMBO_MEMO = { at: 0, list: [] };
function combosNow() { const k = ((Sync.cached() || {}).at || 0) + '|' + Engine.st.at.latest; if (Date.now() - COMBO_MEMO.at > 1500 || COMBO_MEMO.k !== k) COMBO_MEMO = { at: Date.now(), k, list: openCombos() }; return COMBO_MEMO.list; }   // redo as soon as new trades or prices arrive
function comboOf(id) { return combosNow().find((x) => x.real.some((y) => y.id === id) || x.missing.some((y) => y.id === id && (Sync.cached()?.open || []).some((o) => o.it === id && o.s === 'b'))); }
function miniSellChart(id, sellAt) {
  const hs = hist7(id); if (!hs) return '<p class="xs mut" style="margin:0">Loading the last 24 hours of prices…</p>';
  const pts = hs.hi; if (pts.length < 2) return '';
  const vals = pts.map((x) => x.p).concat([sellAt]), mn = Math.min(...vals), mx = Math.max(...vals), span = mx - mn || 1, w = 318, h = 74;
  const Y = (v) => (h - 8 - (v - mn) / span * (h - 16)).toFixed(1), t0 = pts[0].t, t1 = pts[pts.length - 1].t || t0 + 1;
  const xy = pts.map((x) => ((x.t - t0) / ((t1 - t0) || 1) * w).toFixed(1) + ',' + Y(x.p)).join(' ');
  return '<svg class="chart" viewBox="0 0 ' + w + ' ' + h + '" height="' + h + '" role="img" aria-label="Sell price over the last 24 hours">' +
    '<polygon points="' + xy + ' ' + w + ',' + h + ' 0,' + h + '" fill="var(--gold)" fill-opacity=".12"/>' +
    '<polyline points="' + xy + '" fill="none" stroke="var(--gold)" stroke-width="2.2" stroke-linejoin="round"/>' +
    '<line x1="0" x2="' + w + '" y1="' + Y(sellAt) + '" y2="' + Y(sellAt) + '" stroke="var(--green)" stroke-width="1.5" stroke-dasharray="5 4"/></svg>' +
    '<div class="xs soft" style="display:flex;justify-content:space-between"><span>Sell price, last 24 hours</span><span style="color:var(--green)">- - sell at ' + full(sellAt) + '</span></div>';
}
function comboTradeCard(x) {
  const c = x.c, t = myTrade(c) || { bought: [], left: [], sell: c.sell, total: c.sell - c.tax - c.cost }, open = Sync.cached()?.open || [];
  const parts = c.ins.filter((y) => !y.rune), ready = !x.missing.length, nHave = parts.length - x.missing.length, outId = c.outs[0].id;
  const rows = parts.map((y) => {
    const b = t.bought.find((z) => z.n === Engine.name(y.id)), off = open.find((o) => o.it === y.id && o.s === 'b'), miss = x.missing.includes(y);
    if (!miss) return '<div class="line s"><span><span class="g">&#10003;</span> ' + esc(y.label) + '</span><span class="num">' + (b ? 'paid ' + full(b.at) : 'have it') + '</span></div>';
    const hq = haveQty(y, holdMap());
    return '<div class="line s"><span><span class="r">&#9675;</span> ' + esc(y.label) + (y.qty > 1 && !/ x[0-9]/.test(y.label) ? ' x' + full(y.qty) : '') + (hq > 0 ? ' <span class="xs mut">have ' + (y.comp ? 'some' : full(Math.round(hq * 100) / 100)) + '</span>' : '') + '</span><span class="num">' + (off ? 'your offer ' + full(off.p) + ' <span class="xs mut">' + full(off.g || 0) + ' of ' + full(off.q) + ' bought</span>' : 'buy at ' + full(saBuy(y.id))) + '</span></div>';
  }).join('');
  const head = ready ? '<span class="tag ok">Ready: combine and sell</span>' : '<span class="tag">' + (nHave ? 'Part ' + nHave + ' of ' + parts.length : 'Buying parts') + '</span>';
  const big = ready
    ? '<div class="combo-go"><div class="m">Combine it now and sell ' + esc(c.outs[0].label) + ' at <b class="num">' + full(t.sell) + '</b></div><div class="s">Profit after tax <b class="num ' + (t.total >= 0 ? 'g' : 'r') + '">' + FS(t.total) + '</b>' + (t.total < 0 ? ' · <a href="#/rescue/' + c.key + '/' + x.real[0].id + '">see the best way to profit</a>' : '') + '</div></div>'
    : '<div class="s">Then sell ' + esc(c.outs[0].label) + ' at <b class="num">' + full(t.sell) + '</b> · estimated profit <b class="num ' + (t.total >= 0 ? 'g' : 'r') + '">' + FS(t.total) + '</b>' + (t.total < 0 ? ' · <a href="#/rescue/' + c.key + '/' + x.real[0].id + '">ways to profit</a>' : '') + '</div>';
  return '<section class="card combo ' + (ready ? 'ready' : '') + '" aria-label="Combo ' + esc(c.name) + '"><div class="row"><a class="nm" href="#/item/' + c.key + '" style="font-weight:600">' + esc(c.name) + ' <span class="mut">›</span></a>' + head + '</div>' +
    rows + big + (ready ? miniSellChart(outId, t.sell) : '') +
    '<p class="xs mut" style="margin:0">' + (ready ? 'When it sells, the trade closes by itself and the profit goes into your total.' : 'Uses what you really paid and your open offers. Updates with live prices.') + '</p></section>';
}
function combosCard(short) {
  const list = combosNow(); if (!list.length) return '';
  return '<section class="tsec" aria-label="Your combos"><h2 style="margin:0 0 6px">Your combos (' + list.length + ')</h2>' + list.slice(0, short ? 2 : 8).map(comboTradeCard).join('') + '</section>';
}
// ---------- v25 profit plans: ways out of a stuck trade that make money, from the last 24 hours of real trades ----------
// Hourly prices (wiki 1h timeseries, shared with the item graph). Loads once, then the screen redraws.
function hist7(id) {
  const k = id + '|1h', c = HCACHE[k];
  if (!c) {
    HCACHE[k] = { loading: true };
    loadHist(id, '1h').then((d) => { HCACHE[k] = { d, at: Date.now() }; if (['rescue', 'stuck', 'now', 'trades', 'item', 'discover'].includes(UI.route)) softRender(); })
      .catch((e) => { HCACHE[k] = { err: e.message, at: Date.now() }; });
    return null;
  }
  if (c.err) return { err: true, hi: [], lo: [] };
  if (!c.d) return null;
  const now = Date.now() / 1000, pts = c.d.filter((x) => now - x.timestamp <= 86400);   // last 24 hours only: Ohad holds at most a day / overnight
  return { hi: pts.filter((x) => x.avgHighPrice).map((x) => ({ p: x.avgHighPrice, t: x.timestamp })), lo: pts.filter((x) => x.avgLowPrice).map((x) => ({ p: x.avgLowPrice, t: x.timestamp })) };
}
const pctl = (a, q) => { const s = a.map((x) => x.p).sort((x, y) => x - y); return s.length ? s[Math.min(s.length - 1, Math.floor(q * (s.length - 1)))] : null; };
const shareOf = (a, f) => (a.length ? a.filter(f).length / a.length : 0);
const lastWhen = (a, f) => { for (let i = a.length - 1; i >= 0; i--) if (f(a[i])) return a[i].t; return 0; };
// lowest sell price that gets back what you paid after GE tax
function beSell(paid, id) { let t = paid < 50 ? Math.ceil(paid) : Math.min(Math.ceil(paid / 0.98), Math.ceil(paid + 5e6)); if (Engine.tax(1e6, id) === 1e5) t = Math.ceil(paid / 0.9); while (t - Engine.tax(t, id) < paid) t++; return t; }
const chanceTxt = (ch, last) => 'It traded there in ' + Math.round(ch * 100) + '% of hours in the last 24 hours' + (last ? ', most recently ' + agoLong(Date.now() / 1000 - last) + ' ago' : '') + (last && Date.now() / 1000 - last > 6 * 3600 ? '. Not reached in the last 6 hours, so it needs the price to climb back.' : '. Usually fills within ~' + T(Math.min(1440, 60 / Math.max(ch, 1 / 24))) + '.');
// Sell what you hold at a price it really reached: picks the best mix of profit and how often it got there.
function holdSellPlan(items) {
  let total = 0, ch = 1, last = Infinity; const cmds = [], parts = [];
  for (const it of items) {
    const H = hist7(it.id); if (!H) return { loading: true };
    if (!H.hi.length) return null;
    let best = null;
    for (const q of [0.4, 0.55, 0.7, 0.85, 0.95]) {
      const T0 = pctl(H.hi, q); if (!T0) continue;
      const pr = (T0 - Engine.tax(T0, it.id) - it.paid) * it.q, c = shareOf(H.hi, (x) => x.p >= T0);
      if (pr > 0 && c >= 1 / 12 && (!best || pr * Math.sqrt(c) > best.pr * Math.sqrt(best.c))) best = { T: T0, pr, c, last: lastWhen(H.hi, (x) => x.p >= T0) };
    }
    if (!best) return { none: true, be: beSell(it.paid, it.id), beCh: shareOf(H.hi, (x) => x.p >= beSell(it.paid, it.id)), beLast: lastWhen(H.hi, (x) => x.p >= beSell(it.paid, it.id)) };
    total += best.pr; ch = Math.min(ch, best.c); last = Math.min(last, best.last);
    cmds.push('s ' + Engine.name(it.id) + ' x' + Math.max(1, Math.ceil(it.q - 1e-9)) + ' ' + Math.round(best.T));
    parts.push(Engine.name(it.id) + ' at ' + full(best.T) + (it.q > 1 ? ' each' : ''));
  }
  return { k: 'holdSell', t: 'Sell at a profit price', d: 'List ' + parts.join(' and ') + ' and let it fill. ' + chanceTxt(ch, last), total, ch, cmds };
}
// Finish the combo, but buy the missing parts with a low offer at a price they really dropped to this week.
function lowOfferPlan(c, r) {
  const sellNet = c.sell - c.tax; let runes = 0; const miss = [];
  for (const m of r.missing) { if (m.x.rune) { runes += m.x.p.buy * m.q; continue; } const H = hist7(m.x.id); if (!H) return { loading: true }; if (!H.lo.length) return null; miss.push({ m, H }); }
  let best = null;
  for (const q of [0.6, 0.45, 0.3, 0.2, 0.1, 0.05]) {
    let cost = runes, ch = 1, last = Infinity; const px = [];
    for (const { m, H } of miss) { const v = pctl(H.lo, q); px.push(v); cost += v * m.q; ch = Math.min(ch, shareOf(H.lo, (x) => x.p <= v)); last = Math.min(last, lastWhen(H.lo, (x) => x.p <= v)); }
    const total = sellNet - r.paid - cost;
    if (total > 0 && ch >= 1 / 12 && (!best || total * Math.sqrt(ch) > best.total * Math.sqrt(best.ch))) best = { total, ch, last, px };
  }
  if (!best) return null;
  const cmds = miss.map(({ m }, i) => 'b ' + Engine.name(m.x.id) + ' x' + Math.max(1, Math.ceil(m.q - 1e-9)) + ' ' + Math.round(best.px[i]));
  return { k: 'lowOffer', t: 'Finish with a low buy offer', d: 'Offer ' + miss.map(({ m }, i) => full(best.px[i]) + ' for ' + Engine.name(m.x.id)).join(', ') + ' (now ' + miss.map(({ m }) => F(m.x.p.low)).join(', ') + '), combine and sell at ~' + F(c.sell) + '. ' + chanceTxt(best.ch, best.last), total: best.total, ch: best.ch, cmds };
}
// The same part also goes into other combos: one of them may pay right now.
function otherComboPlans(c, have) {
  const ids = Object.keys(have).map(Number), out = [];
  for (const o of Engine.allRecipes(true)) {
    if (o.cat !== 'combine' || o.type === 'disassembly' || o.key === c.key || !ids.every((id) => o.ins.some((x) => x.id === id))) continue;
    const rr = Engine.rescue(o, have), now = rr.finishNow.total, off = rr.finishOffer.total;
    const useOff = off > now * 1.1 && rr.finishOffer.min <= 60, v = useOff ? off : now;
    if (v <= 0) continue;
    out.push({ k: 'other', t: 'Make ' + o.name + ' instead', d: 'Your part also goes into ' + o.name + '. Buy ' + rr.missing.map((m) => m.x.label).join(' + ') + (useOff ? ' with offers' : ' right away (higher price)') + ', combine, sell at ~' + F(o.sell) + '. About ' + T(useOff ? rr.finishOffer.min : rr.finishNow.min) + '.',
      total: v, ch: useOff ? 0.6 : 0.9, href: '#/item/' + o.key, cmds: rr.missing.filter((m) => !m.x.rune).map((m) => 'b ' + Engine.name(m.x.id) + ' x' + Math.max(1, Math.ceil(m.q - 1e-9)) + ' ' + Math.round(useOff ? m.x.p.buy : m.x.p.high)) });
  }
  return out.sort((a, b) => b.total - a.total).slice(0, 2);
}
// Every way to come out ahead, best first. score = profit, lowered for prices that are rarely reached.
function profitPlans(c, r, have) {
  const plans = [], held = r.held.filter((h) => !h.x.comp).map((h) => ({ id: h.x.id, q: h.q, paid: h.pu }));
  const a = r.missing.length ? lowOfferPlan(c, r) : null, b = held.length ? holdSellPlan(held) : null;
  const instant = [r.finishNow, r.finishOffer].map((x, i) => (x.total > 0 ? { k: i ? 'finishOffer' : 'finishNow', t: i ? 'Finish with buy offers' : 'Finish it now', d: i ? 'Offer the normal price for the missing part and wait, then combine and sell.' : 'Buy the missing part right away (higher price), combine, sell.', total: x.total, ch: i ? 0.7 : 0.95, cmds: rescueCmds(c, r, i ? 'finishOffer' : 'finishNow') } : null));
  for (const p of [instant[0], instant[1], a, b].concat(otherComboPlans(c, have))) if (p && p.total > 0) plans.push(p);
  plans.forEach((p) => { p.score = p.total * Math.sqrt(Math.min(1, p.ch)); });
  plans.sort((x, y) => y.score - x.score);
  return { plans, loading: !!((a && a.loading) || (b && b.loading)), be: b && b.none ? b : null };
}
function planCard(p, best) {
  return '<section class="card opt' + (best ? ' best' : '') + '"><div class="row"><h2>' + esc(p.t) + '</h2>' + (best ? '<span class="tag safe">Recommended</span>' : '') + '</div>' +
    '<div class="row end"><div class="s mut">' + esc(p.d) + '</div><div style="text-align:right;flex:none"><div class="num g" style="font-weight:700;font-size:1.15rem">' + FS(p.total) + '</div><div class="xs mut">profit</div></div></div>' +
    (p.cmds && p.cmds.length ? '<div class="xs mut">' + p.cmds.map(esc).join('<br>') + '</div><div class="btns"><button class="btn' + (best ? '' : ' ghost') + ' small" data-act="rdo" data-cmds="' + esc(JSON.stringify(p.cmds)) + '">I will do this: watch these offers</button>' + (p.href ? '<a class="btn ghost small" href="' + p.href + '">See it</a>' : '') + '</div>' : '') + '</section>';
}
function rescueOptions(r) {
  const o = [
    Object.assign({ k: 'finishNow', t: 'Finish it now', d: 'Buy the missing part' + (r.missing.length > 1 ? 's' : '') + ' right away (higher price), combine, sell.' }, r.finishNow),
    Object.assign({ k: 'finishOffer', t: 'Finish with buy offers', d: 'Offer the normal price for the missing part' + (r.missing.length > 1 ? 's' : '') + ' and wait.' }, r.finishOffer),
    Object.assign({ k: 'sellBackNow', t: 'Sell what you have now', d: 'Sell your part' + (r.held.length > 1 ? 's' : '') + ' right away (lower price) and walk away.' }, r.sellBackNow),
    Object.assign({ k: 'sellBackSlow', t: 'Sell what you have with an offer', d: 'List your part' + (r.held.length > 1 ? 's' : '') + ' at the normal sell price and wait.' }, r.sellBackSlow)
  ].filter((x) => (x.k.startsWith('sell') ? r.held.length : r.missing.length));
  const fast = o.filter((x) => x.k === 'finishNow' || x.k === 'sellBackNow').sort((a, b) => b.total - a.total)[0] || o[0];
  let best = fast;
  for (const x of o) if ((x.k === 'finishOffer' || x.k === 'sellBackSlow') && x.min <= 30 && x.total > best.total + Math.abs(best.total) * 0.1 + 1000) best = x;
  o.forEach((x) => { x.best = x === best; });
  return o.sort((a, b) => (b.best - a.best) || (b.total - a.total));
}
const WHY = {
  finishNow: 'Finishing now still beats selling back, and you stop waiting on the market while the margin shrinks.',
  finishOffer: 'The missing part fills fast enough with an offer, and saving the instant price is worth it.',
  sellBackNow: 'Finishing would cost more than it earns now. Cut it here; the money is free for a better flip.',
  sellBackSlow: 'Finishing does not pay, and your part sells quickly at the normal price, so list it instead of dumping it.'
};
function rescueCmds(c, r, k) {
  const out = [], q = (n) => Math.max(1, Math.ceil(n - 1e-9));
  if (k === 'finishNow' || k === 'finishOffer') for (const m of r.missing) { if (m.x.rune) continue; out.push('b ' + Engine.name(m.x.id) + ' x' + q(m.q) + ' ' + Math.round(k === 'finishNow' ? m.x.p.high : m.x.p.buy)); }
  if (k === 'sellBackNow' || k === 'sellBackSlow') for (const h of r.held) { if (h.x.comp) continue; out.push('s ' + Engine.name(h.x.id) + ' x' + q(h.q) + ' ' + Math.round(k === 'sellBackNow' ? h.x.p.low : h.x.p.sell)); }
  return out;
}
function vRescue(arg) {
  const [key, sid] = arg.split('/'), c = Engine.byKey(key);
  let h = '<div class="top"><button class="back" data-act="back" aria-label="Back">' + ICON.back + '</button><span class="s mut">Stuck helper</span>' + wrench() + '</div>';
  if (!c) return h + '<div class="err">That combo has no live prices right now.</div>';
  if (!UI.res || UI.res.key !== key) {
    const hold = holdMap(), have = haveFor(c, hold), st = Sync.cached();
    const id = +sid; const off = ((st && st.open) || []).find((o) => o.it === id);
    if (id && !have[id] && c.ins.some((x) => x.id === id)) { const x = c.ins.find((y) => y.id === id); have[id] = { q: x.qty, paid: off ? off.p : Math.round(x.unit) }; }
    UI.res = { key, c, have };
  }
  UI.res.c = c;
  const have = UI.res.have, r = Engine.rescue(c, have);
  h += '<div class="cols"><div><h1>' + esc(c.name) + '</h1><div class="m mut" style="margin-top:3px">Tap the parts you already have. I work out the best way out from live prices.</div></div>';
  h += '<section class="card" aria-label="Your parts"><h2>Your parts</h2>' + c.ins.filter((x) => !x.rune).map((x) => {
    const on = !!have[x.id];
    return '<div class="set"><button class="chip ' + (on ? 'on' : '') + '" data-act="rhave" data-id="' + x.id + '" aria-pressed="' + on + '" style="flex:none">' + (on ? 'I have it' : 'Missing') + '</button><div style="flex:1;min-width:0"><div class="t">' + esc(x.label) + '</div><div class="d">' + (on ? 'Sell at ' + F(x.p.sell) : 'Buy at ' + F(x.p.buy)) + '</div></div>' +
      (on ? '<label class="lbl" style="width:96px;flex:none">Paid each<input class="inp" data-rpaid="' + x.id + '" value="' + short(Math.round(have[x.id].paid)) + '" inputmode="decimal"></label>' : '') + '</div>';
  }).join('') + '</section>';
  if (!r.held.length) return h + '<div class="empty">Tap the parts you already have.</div></div>';
  if (!r.missing.length) return h + '<section class="card info"><h2>You have everything</h2><p class="m soft" style="margin:0">Combine it and sell at ' + F(c.sell) + '. Profit about ' + FS(c.sell - c.tax - r.paid) + '.</p><a class="btn" href="#/item/' + c.key + '">How to combine it</a></section></div>';
  // v25: profit first. Loss exits are only a fallback, folded away, never "Recommended".
  const pp = profitPlans(c, r, have);
  h += '<h2 style="margin:4px 0 0">Ways to make a profit</h2>';
  if (pp.plans.length) h += pp.plans.map((p, i) => planCard(p, i === 0)).join('');
  else if (pp.loading) h += '<section class="card"><p class="m soft" style="margin:0">Checking the last 24 hours of prices for a profit price…</p></section>';
  else h += '<section class="card opt best"><div class="row"><h2>Hold it: no profit price in the last 24 hours yet</h2><span class="tag">Best for now</span></div><p class="m soft" style="margin:0;line-height:1.45">Neither finishing nor selling made money at any price it traded at in the last 24 hours. ' +
    (pp.be ? 'To get your money back, list your part at <b class="num">' + full(pp.be.be) + '</b> (break-even after tax). ' + (pp.be.beCh > 0 ? 'It traded there in ' + Math.round(pp.be.beCh * 100) + '% of hours in the last 24 hours' + (pp.be.beLast ? ', last ' + agoLong(Date.now() / 1000 - pp.be.beLast) : '') + '.' : 'It has not been that high in the last 24 hours.') : '') +
    ' I will show a profit way here as soon as prices allow one.</p>' +
    (pp.be ? '<button class="btn small" data-act="rdo" data-cmds="' + esc(JSON.stringify(r.held.filter((x) => !x.x.comp).map((x) => 's ' + Engine.name(x.x.id) + ' x' + Math.max(1, Math.ceil(x.q - 1e-9)) + ' ' + beSell(x.pu, x.x.id)))) + '">List at break-even</button>' : '') + '</section>';
  const opts = rescueOptions(r);
  h += '<details class="card"><summary class="row"><h2>If you need the GP now</h2><span class="s mut">these lose money</span></summary>' + opts.filter((o) => o.total <= 0).map((o) => {
    const cmds = rescueCmds(c, r, o.k);
    return '<div class="opt"><div class="row"><b class="s">' + o.t + '</b><span class="num ' + (o.total >= 0 ? 'g' : 'r') + '" style="font-weight:700">' + FS(o.total) + '</span></div>' +
      '<div class="xs mut">' + esc(o.d) + ' ~' + T(o.min) + '</div>' +
      (cmds.length ? '<div class="xs mut">' + cmds.map(esc).join('<br>') + '</div><button class="btn ghost small" data-act="rdo" data-cmds="' + esc(JSON.stringify(cmds)) + '">I will do this</button>' : '') + '</div>';
  }).join('') + '</details>';
  h += '<p class="note">Totals are for the whole combo, after GE tax, counting what you paid. Profit prices come from the last 24 hours of real trades; how often it traded there tells you how likely an offer fills.</p></div>';
  return h;
}
// One item: which combos it belongs to, or (for a plain flip) the way out.
function vStuck(id) {
  const st = Sync.cached(), hold = holdMap(), p = Engine.price(id), nm = Engine.name(id);
  const off = ((st && st.open) || []).find((o) => o.it === id), held = hold[id];
  let h = '<div class="top"><button class="back" data-act="back" aria-label="Back">' + ICON.back + '</button><span class="s mut">Stuck helper</span>' + wrench() + '</div><div class="cols"><div><h1>' + esc(nm) + '</h1></div>';
  const recs = Engine.allRecipes(true).filter((c) => c.cat === 'combine' && c.type !== 'disassembly' && c.ins.some((x) => x.id === id));
  if (recs.length) {
    h += '<section class="card"><h2>What were you making?</h2>' + recs.map((c) => '<a class="set" href="#/rescue/' + c.key + '/' + id + '"><div><div class="t">' + esc(c.name) + '</div><div class="d">' + esc(c.ins.filter((x) => !x.rune).map((x) => x.label).join(' + ')) + '</div></div><span class="gold s" style="font-weight:600">Options</span></a>').join('') + '</section>';
  }
  if (!p) return h + '<div class="err">No live price for this item right now.</div></div>';
  const q = held ? held.q : off ? off.q : 1, fc = Engine.byKey('f' + id), hh = fc ? Engine.heat(fc) : { tag: '' };
  const opts = [];
  if (off && off.s === 'b') {
    const prof = p.sell - Engine.tax(p.sell, id) - p.high;
    opts.push({ t: 'Raise your buy offer to ' + F(p.high), v: prof * off.q, d: 'Fills in a few minutes. Profit if you then sell at ' + F(p.sell) + '.', cmds: ['cancel ' + off.i, 'b ' + nm + ' x' + off.q + ' ' + Math.round(p.high)] });
    opts.push({ t: 'Cancel the offer', v: 0, d: 'Nothing lost. Your GP is free for a better flip.', cmds: ['cancel ' + off.i] });
  } else {
    const paid = held ? held.paid : off ? off.p : p.buy;
    const now = (p.low - Engine.tax(p.low, id) - paid) * q, slow = (p.sell - Engine.tax(p.sell, id) - paid) * q;
    const relist = off && off.s === 's' ? ['cancel ' + off.i] : [];
    opts.push({ t: 'Sell now at ' + F(p.low), v: now, d: 'Sold in minutes to the current best buyer.', cmds: relist.concat(['s ' + nm + ' x' + q + ' ' + Math.round(p.low)]) });
    opts.push({ t: 'List at ' + F(p.sell), v: slow, d: 'The normal sell price. About ' + T(Engine.sideMin(0.25 * p.hv / q)) + ' to sell.', cmds: relist.concat(['s ' + nm + ' x' + q + ' ' + Math.round(p.sell)]) });
    // v25: a sell price it really reached in the last 24 hours that makes a profit goes first
    const hp = holdSellPlan([{ id, q, paid }]);
    if (hp && hp.total > 0 && hp.total > Math.max(now, slow)) opts.unshift({ t: 'List at ' + F(+hp.cmds[0].split(' ').pop()) + ' for a profit', v: hp.total, d: hp.d, cmds: relist.concat(hp.cmds) });
    else if (hp && hp.loading) opts.push({ t: 'Checking the last 24 hours of prices…', v: 0, d: 'Looking for a sell price that makes a profit.', cmds: [] });
    else if (hp && hp.none && Math.max(now, slow) < 0) opts.unshift({ t: 'Hold, then list at ' + F(hp.be) + ' to break even', v: 0, d: 'No profit price in the last 24 hours yet. ' + (hp.beCh > 0 ? 'It traded at ' + full(hp.be) + ' or more in ' + Math.round(hp.beCh * 100) + '% of hours in the last 24 hours.' : 'It has not been that high in the last 24 hours.'), cmds: relist.concat(['s ' + nm + ' x' + q + ' ' + hp.be]) });
  }
  let bi = hh.tag === 'crash' ? 0 : opts.length > 1 && opts[1].v > opts[0].v + Math.abs(opts[0].v) * 0.1 ? 1 : 0;
  if (opts[0] && opts[0].v >= 0 && opts[bi].v < opts[0].v) bi = 0;   // never recommend a loss over a profit or break-even
  h += (recs.length ? '<h2>Or, as a plain flip</h2>' : '') + (hh.tag ? '<div class="tags">' + heatTag(hh.tag) + '<span class="s soft">' + HEAT[hh.tag].d + '</span></div>' : '');
  h += opts.map((o, i) => '<section class="card opt' + (i === bi ? ' best' : '') + '"><div class="row"><h2>' + esc(o.t) + '</h2>' + (i === bi ? '<span class="tag ' + (o.v < 0 ? '' : 'safe') + '">' + (o.v < 0 ? 'Smallest loss' : 'Recommended') + '</span>' : '') + '</div><div class="row end"><div class="s mut">' + esc(o.d) + '</div><div class="num ' + (o.v >= 0 ? 'g' : 'r') + '" style="font-weight:700;flex:none">' + FS(o.v) + '</div></div>' +
    '<button class="btn' + (i === bi ? '' : ' ghost') + ' small" data-act="rdo" data-cmds="' + esc(JSON.stringify(o.cmds)) + '">I will do this</button></section>').join('');
  return h + '</div>';
}


// ---------- Now ----------
function vNow() {
  const s = stats(UI.period), m = money(), best = withRanks('now', bestMoves()), st = Sync.cached();
  let h = '<div class="top"><div class="brand"><img class="logo" src="icons/logo-coin.png" alt=""><div><h1>Coffer</h1>' + liveLine() + '</div></div>' +
    '<div class="tr">' + wrench() + '</div></div>' + searchBar() + filterBar() + '<div class="cols">' + homePositions() + '<div class="homenotes">' + combosCard(true) + '</div>' + podium(best) + dropsCard();
  // profit
  h += '<section class="card" aria-label="Profit"><div class="row"><button class="chip" style="display:flex;align-items:center;gap:6px;background:var(--s0)" data-act="picker" aria-expanded="' + UI.picker + '">' + ICON.cal +
    esc(UI.period === 4 ? UI.from + ' to ' + UI.to : PERIODS[UI.period]) + ICON.chev(UI.picker) + '</button>' +
    '<div class="seg in" role="radiogroup" aria-label="Show as"><button class="' + (S.view === 'num' ? 'on' : '') + '" data-act="view" data-v="num" aria-label="Numbers" style="width:40px;min-height:34px">' + ICON.hash + '</button>' +
    '<button class="' + (S.view === 'graph' ? 'on' : '') + '" data-act="view" data-v="graph" aria-label="Graph" style="width:40px;min-height:34px">' + ICON.graph + '</button></div></div>';
  if (UI.picker) {
    h += '<div class="chips">' + PERIODS.map((l, i) => '<button class="chip ' + (UI.period === i ? 'on' : '') + '" data-act="period" data-i="' + i + '">' + l + '</button>').join('') + '</div>';
    if (UI.period === 4) h += '<div class="grid2"><label class="lbl">From<input class="inp" type="date" data-ui="from" value="' + UI.from + '"></label><label class="lbl">To<input class="inp" type="date" data-ui="to" value="' + UI.to + '"></label></div>';
  }
  if (!s) h += '<p class="m soft" style="margin:0">Connect your phone chat in Settings to see your profit here.</p>';
  else {
    h += '<div class="row end"><div><div class="s mut">Profit after tax</div><div class="big ' + (s.p >= 0 ? 'g' : 'r') + '">' + FS(s.p) + '</div></div>' +
      '<div class="s mut" style="text-align:right;line-height:1.5"><span class="num" style="color:var(--tx)">' + s.n + '</span> sales<br>GE tax <span class="num" style="color:var(--tx)">' + F(s.tx) + '</span></div></div>';
    if (S.view === 'graph') h += spark(s.pts, 90, '#5BD68A', true);
  }
  h += '</section>';
  // stack
  h += '<section class="card" aria-label="My GP stack"><div class="row"><div><div class="s mut">My GP stack</div><div class="num" style="font-size:1.4rem;font-weight:700">' + (m.stack ? F(m.stack) : 'Not set') + '</div></div>' +
    '<button class="btn ghost small" data-act="editStack">' + (UI.editStack ? 'Done' : m.stack ? 'Edit' : 'Set it') + '</button></div>';
  if (UI.editStack) h += '<label class="lbl">Cash plus everything in the GE right now (250m, 1.2b)<input class="inp" data-act-change="stack" inputmode="decimal" value="' + (S.stack ? short(m.stack) : '') + '" placeholder="200m" style="border-color:var(--gold);font-size:1.06rem"></label>';
  if (m.stack) {
    const pc = (n) => Math.min(100, n / m.stack * 100).toFixed(1) + '%';
    h += '<div class="bar"><span style="background:var(--blue);width:' + pc(m.offers) + '"></span><span style="background:var(--gold);width:' + pc(m.held) + '"></span><span style="background:var(--green);flex:1"></span></div>' +
      '<div class="grid3 xs mut"><div><span class="leg" style="background:var(--blue)"></span>In offers<div class="num m" style="color:var(--tx);font-weight:600">' + F(m.offers) + '</div></div>' +
      '<div><span class="leg" style="background:var(--gold)"></span>Items held<div class="num m" style="color:var(--tx);font-weight:600">' + F(m.held) + '</div></div>' +
      '<div><span class="leg" style="background:var(--green)"></span>Free to use<div class="num m g" style="font-weight:600">' + F(m.free) + '</div></div></div>' +
      '<p class="note" style="margin:0">Goes up and down by itself as sales finish. Spent GP on something else? Tap Edit. Picks only use your free GP' + (S.keep ? ' and never touch the ' + F(S.keep) + ' you keep aside' : '') + '.</p>';
  }
  h += '</section>';
  // best move
  const top = best[0];
  if (top) {
    const c = top.c, p = top.p;
    h += '<section class="card hero starcard" data-go="#/item/' + c.key + '" aria-label="Star: best move now"><div class="row"><span class="tags">' + heatTag('star') + (top.h.tag ? heatTag(top.h.tag) : '') + '</span><span class="tag fit">Fits your limits</span></div>' +
      '<div><h2 style="font:700 1.35rem \'Space Grotesk\',sans-serif">' + esc(finalName(c)) + '</h2><div class="m mut">' + esc(howTo(c)) + '</div></div>' +
      '<div class="grid3"><div class="cell"><div class="k">Buy' + (c.ins.length > 1 ? ' all ' + c.ins.length : '') + '</div><div class="v">' + F(c.cost) + '</div></div><div class="cell"><div class="k">Sell</div><div class="v">' + F(c.sell) + '</div></div><div class="cell"><div class="k">GE tax</div><div class="v">' + F(c.tax) + '</div></div></div>' +
      '<div class="row end" style="border-top:1px solid var(--line);padding-top:12px"><div><div class="s mut">' + possible(c, p) + '</div><div class="big g" style="font-size:1.75rem">' + FS(p.total) + '</div></div>' +
      '<div style="text-align:right"><div class="s mut">Worst if stuck</div><div class="num r" style="font-weight:600">' + F(-p.loss) + '</div><div class="xs mut">' + F(c.vol) + ' trades/hr</div></div></div>' +
      '<div class="clock cell" style="font-size:.81rem">' + ICON.clock + '<span><b style="color:var(--tx)">~' + T(c.t1) + '</b> buy to sell · uses <span class="num" style="color:var(--tx)">' + F(c.cost * p.amt) + '</span> GP and ' + c.slots + ' GE slot' + (c.slots > 1 ? 's' : '') + '</span></div>' +
      '<div class="btns"><a class="btn" href="#/item/' + c.key + '">See prices and steps</a><button class="btn ghost" style="flex:0 0 auto" data-act="placed" data-k="' + c.key + '">I placed it</button></div></section>';
  } else {
    h += '<section class="card hero"><h2>Nothing fits your limits right now</h2><p class="m soft" style="margin:0;line-height:1.45">Give it more time, lower the min profit or allow a bigger loss in Flips.</p><a class="btn" href="#/flips">Open Flips</a></section>';
  }
  // buy limit coming back
  if (st && (st.buys || []).length) {
    const now = Date.now() / 1000, b = st.buys.slice().sort((x, y) => x.t - y.t)[0], left = (b.t + 14400 - now) / 60;
    if (left > 0) h += '<a class="card info" href="#/trades" style="flex-direction:row;align-items:center;gap:12px">' + ICON.reset + '<div><div class="m" style="font-weight:600">Buy limit ready in ' + T(left) + '</div><div class="m soft">' + esc(b.n) + ': you can buy again at ' + hhmm(b.t + 14400) + '</div></div></a>';
  }
  if (best.length > 3) h += '<section style="display:flex;flex-direction:column;gap:8px"><div class="row"><h2 style="font:600 1rem \'Space Grotesk\',sans-serif">Next best</h2><a class="s gold" style="font-weight:600" href="#/flips">See all</a></div>' + best.slice(3, 7).map(pickCard).join('') + '</section>';
  h += '</div><p class="note" style="text-align:center">Prices from the OSRS Wiki live feed. Amounts are what can really sell in ' + winLbl() + '. Everything profitable is shown; turn on filters in any tab to narrow it. Skilling items are in their own tab.</p>';
  return h;
}

// ---------- Combine / Flips / Skilling (one list screen, three kinds) ----------
const LISTS = {
  combine: { t: 'Combine', d: 'Sets, spirit shields, boots, jewellery and other upgrades. Buy the parts, put them together, sell. Every one has steps inside.' },
  flips: { t: 'Flips', d: 'Plain buying and selling. No crafting, no combining.' },
  skilling: { t: 'Skilling', d: 'High-volume items you make yourself in the game. Shows the play time for the full buy limit and the profit per hour of play.' }
};
function vList(cat) {
  const L = LISTS[cat];
  let h = '<div class="top"><div><h1>' + L.t + '</h1>' + liveLine() + '</div><div class="tr">' + wrench() + '</div></div>' +
    '<p class="s mut" style="margin:0;line-height:1.4">' + L.d + '</p>' +
    searchBar();
  h += '<div class="row" style="flex-wrap:wrap;gap:8px"><div class="chips" role="radiogroup" aria-label="Sort">' + [[1, 'Most profit'], [0, 'Best for me'], [2, 'Fastest'], [3, 'Surprise me']].map(([v, l]) => '<button class="chip ' + (S.sort === v ? 'on' : '') + '" data-act="sort" data-v="' + v + '">' + l + '</button>').join('') + (S.sort === 3 ? '<button class="chip" data-act="shuffle">Shuffle again</button>' : '') + '</div>' +
    '<div class="seg in" role="radiogroup" aria-label="Show as">' + [['cards', 'Cards'], ['rows', 'Table']].map(([v, l]) => '<button class="' + ((S.listView || 'cards') === v ? 'on' : '') + '" data-act="setv" data-k="listView" data-v="' + v + '" style="padding:0 12px;min-height:34px">' + l + '</button>').join('') + '</div></div>';
  h += filterBar() + filterPanel();
  const rows = withRanks(cat, picks(cat)), N = S.showN || 25, nr = rows.filter(isRisky).length, shown = rows.slice(0, N);
  h += '<p class="s mut" style="margin:0;line-height:1.4"><span class="num" style="color:var(--tx)">' + rows.length + '</span> ' + (S.filt ? 'fit your filters' : 'profitable right now') +
    (nr && S.risk !== 'safe' ? ' (' + (rows.length - nr) + ' pass every safety check, ' + nr + ' riskier with a warning)' : '') + '. Amounts are what can really sell in <span style="color:var(--tx)">' + winLbl() + '</span>, from how fast each item trades.</p>';
  if (!rows.length) h += '<div class="empty">' + (S.heatFilter === 'fav' && S.filt ? 'No favourites here yet. Tap the star on any item to add it.' : (S.filt ? 'Nothing fits your filters right now. Pick "Everything" above to see all, or give it more time.' : 'Nothing profitable right now. Prices may still be loading.')) + '</div>';
  const rowsView = S.listView === 'rows';
  let body = '', divDone = false;
  shown.forEach((x, i) => {
    if (S.risk !== 'mixed' && isRisky(x) && !divDone) { divDone = true; body += '<div class="rdiv">' + ICON.warn + ' <span>Riskier or slow trades (' + nr + '). Each one says why on its card. Safe ones are ' + (i ? 'above' : 'none right now') + '.</span></div>'; }
    body += rowsView ? listRow(x) : pickCard(x);
  });
  h += rowsView ? '<div class="lrows">' + (shown.length ? '<div class="lrow lhead xs mut"><span>Item</span><span class="lr-c">Buy at</span><span class="lr-c">Sell at</span><span class="lr-c">Time</span><span style="text-align:right">Profit</span></div>' : '') + body + '</div>' : '<div class="list">' + body + '</div>';
  if (rows.length > N) h += '<div class="row" style="justify-content:center;gap:8px;flex-wrap:wrap"><span class="s mut">Showing ' + shown.length + ' of ' + rows.length + '</span><div class="chips"><button class="chip on" data-act="showN" data-v="' + (N + 25) + '">Show ' + Math.min(25, rows.length - N) + ' more</button><button class="chip" data-act="showN" data-v="100000">Show all ' + rows.length + '</button></div></div>';
  else if (N > 25 && rows.length > 25) h += '<div class="row" style="justify-content:center"><button class="chip" data-act="showN" data-v="25">Show fewer</button></div>';
  h += '<p class="note" style="margin:0;text-align:center">Order updates with every price refresh (every minute). Tap any item for its live prices, graph and steps.</p>';
  return h;
}
// One line per item: see many at once (List view). Tap opens the item.
function listRow(x) {
  const c = x.c, p = x.p, tag = x.h ? x.h.tag : '', each = c.cat === 'combine', big = each ? c.profit : p.total;
  const why = isRisky(x) ? '<span class="tag bad">' + esc(c.risky && c.cat !== 'skilling' ? c.risky[0] : 'slow: one takes ~' + T(c.t1)) + '</span>' : '';
  const old = c.ageMin > 20 ? '<span class="tag">last trade ' + T(c.ageMin) + ' ago</span>' : '';
  return '<a class="lrow' + (isRisky(x) ? ' rk' : '') + '" href="#/item/' + c.key + '"><span class="lr-n"><span class="nm">' + esc(finalName(c).replace(/^Combining /, '')) + '</span>' +
    '<span class="lr-sub xs mut">' + F(c.cost) + ' → ' + F(c.sell) + ' · ~' + T(c.t1) + '</span>' +
    (tag || why || old ? '<span class="lr-tags">' + (tag ? heatTag(tag) : '') + why + old + '</span>' : '') + '</span>' +
    '<span class="lr-c num s">' + F(c.cost) + '</span><span class="lr-c num s">' + F(c.sell) + '</span><span class="lr-c s">~' + T(c.t1) + '</span>' +
    '<span class="lr-p"><span class="num g" style="font-weight:700">' + FS(big) + '</span><span class="xs mut">' + (each ? 'each' : 'for ' + F(Math.max(1, p.amt))) + '</span></span></a>';
}
// ---------- saved filters: change them, save with a name, tap a saved one to use it again ----------
function applyF(f) { for (const k of FKEYS) if (f[k] != null) S[k] = f[k]; }
function filterBar() {
  const cur = curF(), sets = S.fsets || [];
  const every = !S.filt && (S.risk || 'first') === 'first';
  return '<div class="fbar" aria-label="Saved filters"><span class="xs mut">My filters</span><div class="chips">' +
    '<button class="chip ' + (every && !sets.some((x) => sameF(cur, x.f)) ? 'on' : '') + '" data-act="fall">Everything</button>' +
    sets.map((x, i) => '<button class="chip ' + (sameF(cur, x.f) ? 'on' : '') + '" data-act="fuse" data-i="' + i + '">' + esc(x.n) + '</button>').join('') +
    '<button class="chip" data-act="fnew">+ New filter</button></div></div>';
}
function filterPanel() {
  const D = UI.fd || curF(), dirty = !!UI.fd && !sameF(UI.fd, curF()), m = money();
  const act = (S.fsets || []).find((x) => sameF(curF(), x.f));
  const chipRow = (label, items, k) => '<div style="display:flex;flex-direction:column;gap:6px"><span class="s mut">' + label + '</span><div class="chips">' + items.map(([v, l]) => '<button class="chip ' + (String(D[k]) === String(v) ? 'on' : '') + '" data-act="fd" data-k="' + k + '" data-v="' + v + '">' + l + '</button>').join('') + '</div></div>';
  const sw = (k, t, d) => '<div class="set"><div><div class="t">' + t + '</div><div class="d">' + d + '</div></div><button class="sw" role="switch" aria-checked="' + !!D[k] + '" aria-label="' + esc(t) + '" data-act="fdsw" data-k="' + k + '"></button></div>';
  let h = '<details class="card" aria-label="Filters"' + (UI.filtersOpen || dirty ? ' open' : '') + ' data-filters><summary class="row"><h2>Filters</h2><span class="s mut">' + (dirty ? '<b class="gold">Not saved yet</b>' : act ? 'Using "' + esc(act.n) + '"' : S.filt ? 'On' : 'Off, showing everything') + '</span></summary>' +
    sw('filt', 'Use filters', D.filt ? 'Only items that fit the settings below' : 'Off: every item that trades and makes a profit') +
    sw('useGp', 'Only what my GP can buy', (m.free != null ? 'Free GP ' + F(m.free) : 'Budget ' + F(S.budget))) +
    chipRow('Riskier trades (price just jumped, falling, a drop back costs more than you win, or one takes over 4 hours)', [['first', 'Show after the safe ones'], ['safe', 'Hide them'], ['mixed', 'Mix in by profit']], 'risk');
  if (D.filt) h += chipRow('Time I have (buy to sell)', TIMES, 'time') +
    chipRow('Min profit per trade', [[0, 'Any'], [1e4, '10k'], [5e4, '50k'], [1e5, '100k'], [2.5e5, '250k'], [5e5, '500k'], [1e6, '1m']], 'minProfit') +
    chipRow('Max loss if stuck', [[1e6, '1m'], [5e6, '5m'], [2e7, '20m'], [1e15, 'Any']], 'maxLoss') +
    chipRow('Item price', [['0-0', 'Any'], ['0-100000', 'Under 100k'], ['100000-10000000', '100k to 10m'], ['10000000-0', 'Over 10m']], 'price') +
    chipRow('Trades at least', [[0, 'Any'], [10, '10/hr'], [50, '50/hr'], [200, '200/hr']], 'minVol') +
    chipRow('Tags', [['all', 'All'], ['fav', 'Favourites'], ['nolava', 'Skip too hot'], ['hot', 'Hot'], ['cooling', 'Cooling down'], ['perfect', 'Perfect'], ['moment', 'OK'], ['cold', 'Cold']], 'heatFilter');
  if (dirty) h += '<div class="fsave"><label class="lbl">Name it to keep it for next time<input class="inp" data-fname maxlength="24" placeholder="' + esc(act ? act.n : 'e.g. Quick flips') + '" value="' + esc(UI.fname || (act ? act.n : '')) + '"></label>' +
    '<div class="btns"><button class="btn small" data-act="fsave">Save and show</button><button class="btn ghost small" data-act="fshow">Show without saving</button><button class="btn ghost small" data-act="fundo">Undo</button></div>' +
    '<p class="xs mut" style="margin:0">The list updates when you tap Save or Show. Same name replaces that saved filter.</p></div>';
  else if (act) h += '<div class="btns"><button class="btn danger small" data-act="fdel" data-i="' + S.fsets.indexOf(act) + '">' + (UI.fdelArm === act.n ? 'Tap again to delete "' + esc(act.n) + '"' : 'Delete "' + esc(act.n) + '"') + '</button></div>';
  return h + '</details>';
}

// ---------- Item ----------
function vItem(key) {
  let c = key[0] === 'i' ? null : Engine.byKey(key);
  const id = key[0] === 'i' ? +key.slice(1) : c ? c.outs[0].id : +key.slice(1);
  if (!c && key[0] === 'f') c = null;
  const p0 = Engine.price(id), nm = c ? finalName(c) : Engine.name(id), fav = S.favs.includes(c ? c.key : 'i' + id);
  if (!UI.hist[id] && !UI.histErr[id]) Engine.history(id).then((d) => { UI.hist[id] = d; if (UI.route === 'item') softRender(150); }).catch((e) => { UI.histErr[id] = e.message; if (UI.route === 'item') render(); });
  let h = '<div class="top"><button class="back" data-act="back" aria-label="Back">' + ICON.back + '</button><span class="s mut">' + (p0 ? 'Prices ' + ago(p0.fresh) : '') + '</span>' +
    '<button class="star ' + (fav ? 'on' : '') + '" data-act="fav" data-k="' + (c ? c.key : 'i' + id) + '" aria-label="Favourite" aria-pressed="' + fav + '">' + ICON.star + '</button></div>';
  h += '<div class="cols"><div><h1>' + esc(nm) + '</h1><div class="m mut" style="margin-top:3px">' + (c ? esc(howTo(c)) + ' · ' : '') + 'buy limit ' + (Engine.limit(c ? c.ins[0].id : id) || '?') + ' every 4 hours</div></div>';
  const oc = c ? null : openCombos().find((x) => x.real.some((y) => y.id === id));   // a part of a combo you are making: show that combo's estimate
  h += liveCard(id, c ? cardIds(c) : [id]) + myTradeCard(oc ? Object.assign(myTrade(oc.c) || {}, { title: oc.c.name }) : myTrade(c, id)) + tradeHistCard(id);
  h += waysCard(id, c ? c.key : 'i' + id);
  if (c && c.risky) h += '<div class="card riskcard"><div class="m" style="font-weight:600">Risky right now</div><ul class="s">' + c.risky.map(r => '<li>' + esc(r) + '</li>').join('') + '</ul><div class="xs mut">Shown after the safe trades in your lists, with this warning.</div></div>';
  if (!p0) return h + '</div>';
  if (c) { const pz = Engine.plan(c, S.filt ? S.time : 1440, S.useGp ? budget() : Infinity);
    h += '<section class="card offer" data-k="' + c.key + '" aria-label="Your offers"><div class="row"><h2>Your offers</h2><div style="text-align:right"><div class="pf' + (c.profit < 0 ? ' r' : ' g') + '">' + FS(c.profit) + '</div><div class="xs mut">profit each</div></div></div>' + rangeBar(c, pz, 'each') + cardParts(c, pz, true) +
      '<div class="grid3"><div class="cell"><div class="k">' + (c.ins.length > 1 ? 'Parts cost' : 'Buy at') + '</div><div class="v m" data-pcost="' + full(c.cost) + '">' + full(c.cost) + '</div></div><div class="cell"><div class="k">If stuck</div><div class="v m r">' + F(-c.stuck) + '</div><div class="xs mut">selling back now</div></div><div class="cell"><div class="k">' + possible(c, pz).replace(' of ' + F(c.limit), '') + '</div><div class="v m g">' + FS(pz.total) + '</div></div></div></section>'; }
  if (c && c.kind === 'recipe') h += howCard(c);
  if (c) { const hh = Engine.heat(c); if (hh.tag) h += '<section class="card h-' + hh.tag + '"><div class="tags">' + heatTag(hh.tag) + '</div><p class="m soft" style="margin:0;line-height:1.45">' + HEAT[hh.tag].d + '</p><p class="note" style="margin:0">' + heatWhy(hh) + '</p></section>'; else h += '<p class="note" style="margin:0">' + heatWhy(hh) + '</p>'; }
  // price range + chart
  const H = UI.hist[id], rk = ['r5', 'r60', 'r360', 'r1440'][UI.range], R = H ? H[rk] : null;
  h += '<section class="card" aria-label="Price range"><div class="row"><h2>Real price range' + (c && c.kind === 'recipe' ? ': ' + esc(Engine.name(id)) : '') + '</h2><div class="seg in">' +
    ['5m', '1h', '6h', '24h'].map((l, i) => '<button class="' + (UI.range === i ? 'on' : '') + '" data-act="range" data-i="' + i + '" style="min-height:32px;min-width:38px;font-size:.75rem">' + l + '</button>').join('') + '</div></div>';
  if (UI.histErr[id]) h += '<div class="err">Price history did not load: ' + esc(UI.histErr[id]) + '</div>';
  else if (!R) h += '<p class="note">Loading price history…</p>';
  else {
    h += chart(R.pts);
    h += '<div style="display:flex;gap:14px;font-size:.75rem" class="soft"><span><span class="leg" style="background:var(--gold)"></span>Sell price (where sell offers fill)</span><span><span class="leg" style="background:var(--blue)"></span>Buy price (where buy offers fill)</span></div>';
    const rg = (x) => (x ? F(x.lo) + ' – ' + F(x.hi) : 'no trades');
    const rec = c && c.kind === 'recipe';
    h += '<div class="grid2"><div class="cell"><div class="k">' + (rec ? 'Sell fast for' : 'Realistic buy') + '</div><div class="v" style="color:#9CCBFF">' + rg(R.buy) + '</div><div class="xs mut">' + (rec ? 'Selling right away, lower price' : 'Offer <span class="num" style="color:var(--tx)">' + F(p0.buy) + '</span>') + '</div></div>' +
      '<div class="cell"><div class="k">Realistic sell</div><div class="v" style="color:var(--gold2)">' + rg(R.sell) + '</div><div class="xs mut">List at <span class="num" style="color:var(--tx)">' + F(p0.sell) + '</span></div></div></div>' +
      '<p class="note" style="margin:0">Based on ' + full((R.buy ? R.buy.n : 0) + (R.sell ? R.sell.n : 0)) + ' trades. The middle 70% of trades, so one odd trade is left out.</p>';
  }
  h += '</section>';
  h += histCard(id);
  if (c) {
    const p = Engine.plan(c, S.time, budget());
    h += '<section class="card" aria-label="How long it takes"><div class="row"><h2>How long it takes</h2><span class="num gold" style="font-weight:700">~' + T(c.t1) + '</span></div>' +
      '<div class="grid3" style="text-align:center"><div class="cell"><div class="k">Buy</div><div class="v m">~' + T(c.buyMin) + '</div></div><div class="cell"><div class="k">' + (c.kind === 'flip' ? 'Collect' : 'Make') + '</div><div class="v m">~' + T(Math.max(c.craftMin, 0.5)) + '</div></div><div class="cell"><div class="k">Sell</div><div class="v m">~' + T(c.sellMin) + '</div></div></div>' +
      '<p class="m soft" style="margin:0;line-height:1.45">' + (p.amt > 0 ? 'In your <b style="color:var(--tx)">' + timeWords(S.time) + '</b> you can really do <b style="color:var(--tx)">' + p.amt + (c.limit ? ' of ' + c.limit : '') + '</b>. About ' + (c.rate >= 1 ? Math.round(c.rate) : c.rate.toFixed(1)) + ' sell each hour.' : 'This takes longer than your ' + timeWords(S.time) + '. Pick more time in Flips to see it.') + '</p>' +
      '<p class="note" style="margin:0">From how many really traded in the last hours. You get about 1 in 4 of the trades at your price.</p></section>';
    if (c.cat === 'combine') h += orderCard(c, Math.max(1, p.amt));
    if (c.cat === 'skilling') h += playCard(c, p);
    const amt = Math.max(1, p.amt);
    h += '<section class="card" aria-label="Your profit"><h2>Your profit</h2>' +
      '<div class="line"><span class="soft">Sell</span><span class="num">' + full(c.sell) + '</span></div>' +
      '<div class="line"><span class="soft">GE tax (2%)</span><span class="num r">' + full(-c.tax) + '</span></div>' +
      '<div class="line"><span class="soft">Buy' + (c.ins.length > 1 ? ' ' + c.ins.length + ' parts' : '') + '</span><span class="num r">' + full(-c.cost) + '</span></div>' +
      '<div class="line tot"><span>Each</span><span class="num ' + (c.profit >= 0 ? 'g' : 'r') + '">' + (c.profit >= 0 ? '+' : '') + full(c.profit) + '</span></div>' +
      '<div class="line tot" style="border:0;padding:0"><span>Doing ' + amt + '</span><span class="num ' + (c.profit >= 0 ? 'g' : 'r') + '">' + (c.profit >= 0 ? '+' : '') + full(c.profit * amt) + '</span></div>' +
      '<div class="line s mut"><span>Break-even sell price</span><span class="num">' + full(Math.ceil((c.cost) / 0.98)) + '</span></div>' +
      '<div class="line s mut"><span>Worst if stuck (sell parts back now)</span><span class="num r">' + full(-c.stuck * amt) + '</span></div>' +
      '<div class="line s mut"><span>If you sell right away instead</span><span class="num ' + (c.instantProfit >= 0 ? 'g' : 'r') + '">' + (c.instantProfit >= 0 ? '+' : '') + full(c.instantProfit) + ' each</span></div></section>';
    h += '<section style="display:flex;flex-direction:column;gap:8px" aria-label="What to buy"><h2>What to buy</h2>' + c.ins.map((x) =>
      '<a class="item" style="flex-direction:row;justify-content:space-between;align-items:center;padding:10px 12px;border-radius:12px" href="#/item/i' + x.id + '"><div style="min-width:0"><div class="m" style="font-weight:600">' + esc(x.label) + '</div><div class="xs mut">Now ' + F(x.p.low) + ' – ' + F(x.p.high) + ' · ' + ago(x.p.fresh) + '</div>' + (x.rune || c.kind !== 'recipe' ? '' : '<div class="xs" style="color:var(--gold2)">Never pay more than ' + F(x.unit + c.profit / x.qty) + ' each (above it you lose money)</div>') + '</div><div class="num m" style="font-weight:600">' + full(x.cost) + '</div></a>' + (x.rune ? '' : ((staleInfo(x.id) || {}).html || ''))).join('') +
      (c.type === 'ge_set' ? '<p class="note" style="margin:0">Then talk to a Grand Exchange clerk, choose Sets, and put the pieces together.</p>' : '') + '</section>';
  }
  h += '<section style="display:flex;flex-direction:column;gap:8px"><h2>Check prices elsewhere</h2><div class="links">' +
    '<a href="https://prices.runescape.wiki/osrs/item/' + id + '" target="_blank" rel="noopener">Wiki prices</a><a href="https://www.ge-tracker.com/item/' + id + '" target="_blank" rel="noopener">GE Tracker</a>' +
    '<a href="https://secure.runescape.com/m=itemdb_oldschool/viewitem?obj=' + id + '" target="_blank" rel="noopener">Official GE</a><a href="https://oldschool.runescape.wiki/w/Special:Lookup?type=item&amp;id=' + id + '" target="_blank" rel="noopener">Wiki page</a></div></section>';
  h += '</div><div class="btns"><button class="btn" data-act="placed" data-k="' + (c ? c.key : 'i' + id) + '">I placed ' + (c && c.ins.length > 1 ? 'the buy offers' : 'a buy offer') + '</button><button class="btn danger" style="flex:0 0 auto" data-act="hide" data-k="' + (c ? c.key : 'i' + id) + '">Hide</button></div>';
  return h;
}
function chart(pts) {
  const v = pts.filter((x) => x.avgHighPrice || x.avgLowPrice);
  if (v.length < 2) return '<p class="note">Too few trades in this window for a chart. Try 6h or 24h.</p>';
  const all = []; v.forEach((x) => { if (x.avgHighPrice) all.push(x.avgHighPrice); if (x.avgLowPrice) all.push(x.avgLowPrice); });
  const mn = Math.min(...all), mx = Math.max(...all), sp = mx - mn || 1, t0 = v[0].timestamp, t1 = v[v.length - 1].timestamp, ts = t1 - t0 || 1, W = 320, Hh = 120;
  const line = (f) => v.filter((x) => x[f]).map((x) => ((x.timestamp - t0) / ts * W).toFixed(1) + ',' + (Hh - 8 - (x[f] - mn) / sp * (Hh - 16)).toFixed(1)).join(' ');
  return '<svg class="chart" viewBox="0 0 ' + W + ' ' + Hh + '" height="' + Hh + '" role="img" aria-label="Price chart"><line x1="0" y1="8" x2="' + W + '" y2="8" stroke="#2E261D" stroke-dasharray="3 4"/><line x1="0" y1="' + (Hh - 8) + '" x2="' + W + '" y2="' + (Hh - 8) + '" stroke="#2E261D" stroke-dasharray="3 4"/>' +
    '<polyline points="' + line('avgHighPrice') + '" fill="none" stroke="#E2B04A" stroke-width="2" stroke-linejoin="round"/><polyline points="' + line('avgLowPrice') + '" fill="none" stroke="#7CB8FF" stroke-width="2" stroke-linejoin="round"/>' +
    '<text x="2" y="20" fill="#9A8E78" font-size="10">' + F(mx) + '</text><text x="2" y="' + (Hh - 12) + '" fill="#9A8E78" font-size="10">' + F(mn) + '</text></svg>';
}

// ---------- price history: 24h, 1 week, 1 month, 1 year, all time ----------
// Real trade prices from the Wiki price feed (up to 1 year); all time = the Wiki's long-run GE price history.
const HRANGE = [['24h', '5m', 86400], ['1 week', '1h', 7 * 86400], ['1 month', '6h', 30 * 86400], ['1 year', '24h', 365 * 86400], ['All time', 'all', 0]];
const HCACHE = {};
async function loadHist(id, step) {
  if (step === 'all') {
    const r = await fetch('https://api.weirdgloop.org/exchange/history/osrs/all?id=' + id);
    if (!r.ok) throw new Error('HTTP ' + r.status);
    const j = await r.json(), a = j[String(id)] || [];
    return a.map((x) => ({ timestamp: Math.round(x.timestamp / 1000), avgHighPrice: x.price, avgLowPrice: null, guide: true }));
  }
  return await Engine.series(id, step);
}
function histCard(id) {
  const i = UI.hr == null ? 3 : UI.hr, [label, step, span] = HRANGE[i], k = id + '|' + step, c = HCACHE[k];
  if (!c) { HCACHE[k] = { loading: true }; loadHist(id, step).then((d) => { HCACHE[k] = { d, at: Date.now() }; if (UI.route === 'item') softRender(150); }).catch((e) => { HCACHE[k] = { err: e.message, at: Date.now() }; if (UI.route === 'item') render(); }); }
  else if (c.at && Date.now() - c.at > (step === '5m' ? 3e5 : 36e5)) delete HCACHE[k];   // refresh old data next time
  let h = '<section class="card hist" aria-label="Price history"><div class="row"><h2>Price history</h2><span class="xs mut">' + (step === 'all' ? 'GE price, daily' : 'real trades') + '</span></div>' +
    '<div class="seg in hseg">' + HRANGE.map((r, j) => '<button class="' + (j === i ? 'on' : '') + '" data-act="hrange" data-i="' + j + '">' + r[0] + '</button>').join('') + '</div>';
  const cc = HCACHE[k];
  if (!cc || cc.loading) return h + '<p class="note">Loading ' + label + ' of prices…</p></section>';
  if (cc.err) return h + '<div class="err">Price history did not load: ' + esc(cc.err) + '</div></section>';
  const now = Date.now() / 1000, pts = cc.d.filter((x) => (x.avgHighPrice || x.avgLowPrice) && (!span || now - x.timestamp <= span + 3600));
  if (pts.length < 2) return h + '<div class="stale">' + ICON.warn + '<div>Too few trades in the last ' + label + ' to draw a chart. Try a longer range.</div></div></section>';
  return h + histChart(pts, step) + '</section>';
}
function histChart(pts, step) {
  // thin out very long series so the phone stays fast
  const v = pts.length > 700 ? pts.filter((_, j) => j % Math.ceil(pts.length / 700) === 0 || j === pts.length - 1) : pts;
  const val = (x) => x.avgHighPrice && x.avgLowPrice ? (x.avgHighPrice + x.avgLowPrice) / 2 : x.avgHighPrice || x.avgLowPrice;
  let mn = Infinity, mx = -Infinity; pts.forEach((x) => { for (const p of [x.avgHighPrice, x.avgLowPrice]) if (p) { if (p < mn) mn = p; if (p > mx) mx = p; } });
  const sp = mx - mn || 1, t0 = v[0].timestamp, t1 = v[v.length - 1].timestamp, ts = t1 - t0 || 1, W = 340, Hh = 150, top = 10, bot = 22;
  const X = (t) => ((t - t0) / ts * W).toFixed(1), Y = (p) => (top + (1 - (p - mn) / sp) * (Hh - top - bot)).toFixed(1);
  const line = (f) => v.filter((x) => x[f]).map((x) => X(x.timestamp) + ',' + Y(x[f])).join(' ');
  const fmtD = (t) => { const d = new Date(t * 1000); return step === '5m' ? d.toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' }) : step === 'all' || step === '24h' ? d.toLocaleDateString('en-GB', { month: 'short', year: '2-digit' }) : d.toLocaleDateString('en-GB', { day: 'numeric', month: 'short' }); };
  let hiP = null, loP = null; for (const x of pts) { const a = val(x); if (!hiP || a > val(hiP)) hiP = x; if (!loP || a < val(loP)) loP = x; }
  const first = val(pts[0]), last = val(pts[pts.length - 1]), ch = first ? (last - first) / first * 100 : 0;
  const guide = step === 'all';
  const svg = '<svg class="chart hchart" viewBox="0 0 ' + W + ' ' + Hh + '" preserveAspectRatio="none" role="img" aria-label="Price history chart">' +
    [0, 0.5, 1].map((q) => '<line x1="0" x2="' + W + '" y1="' + (top + q * (Hh - top - bot)).toFixed(1) + '" y2="' + (top + q * (Hh - top - bot)).toFixed(1) + '" stroke="#2E261D" stroke-dasharray="3 4"/>').join('') +
    (guide ? '' : '<polyline points="' + line('avgLowPrice') + '" fill="none" stroke="#7CB8FF" stroke-width="1.6" stroke-linejoin="round"/>') +
    '<polyline points="' + line('avgHighPrice') + '" fill="none" stroke="#E2B04A" stroke-width="1.8" stroke-linejoin="round"/>' +
    '<text x="3" y="' + (top + 10) + '" fill="#9A8E78" font-size="10">' + F(mx) + '</text><text x="3" y="' + (Hh - bot - 3) + '" fill="#9A8E78" font-size="10">' + F(mn) + '</text>' +
    '<text x="2" y="' + (Hh - 6) + '" fill="#9A8E78" font-size="10">' + fmtD(t0) + '</text><text x="' + (W / 2) + '" y="' + (Hh - 6) + '" fill="#9A8E78" font-size="10" text-anchor="middle">' + fmtD(t0 + ts / 2) + '</text><text x="' + (W - 2) + '" y="' + (Hh - 6) + '" fill="#9A8E78" font-size="10" text-anchor="end">' + fmtD(t1) + '</text></svg>';
  const dl = (x) => new Date(x.timestamp * 1000).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' }) + (step === '5m' || step === '1h' ? ' ' + new Date(x.timestamp * 1000).toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' }) : '');
  return svg + '<div style="display:flex;gap:14px;font-size:.75rem" class="soft">' + (guide ? '<span><span class="leg" style="background:var(--gold)"></span>GE guide price (daily)</span>' : '<span><span class="leg" style="background:var(--gold)"></span>Sell price</span><span><span class="leg" style="background:var(--blue)"></span>Buy price</span>') + '</div>' +
    '<div class="grid2"><div class="cell"><div class="k">Change</div><div class="v m ' + (ch >= 0 ? 'g' : 'r') + '">' + (ch >= 0 ? '+' : '') + ch.toFixed(1) + '%</div><div class="xs mut">' + F(first) + ' → ' + F(last) + '</div></div>' +
    '<div class="cell"><div class="k">Range</div><div class="v m">' + F(val(loP)) + ' – ' + F(val(hiP)) + '</div><div class="xs mut">low ' + dl(loP) + '<br>high ' + dl(hiP) + '</div></div></div>' +
    (guide ? '<p class="note" style="margin:0">All time is the official GE guide price, one point per day since ' + new Date(pts[0].timestamp * 1000).getFullYear() + '. It moves slower than real trades.</p>' : '');
}

// ---------- your trade history (the PC watcher sends every buy and sale on <channel>-hist) ----------
// a row: [item id, 0 buy / 1 sale, qty, price each, time, profit, tax, sale id, likely]
let ATX = { h: null, at: -1, n: -1, v: [] };
function allTx() {   // v42: cached until the history or the live state changes
  const H = Sync.history(), st0 = Sync.cached() || {}, n0 = H.length + (st0.recent || []).length + (st0.buys || []).length;
  if (ATX.h === H && ATX.at === st0.at && ATX.n === n0) return ATX.v;
  ATX = { h: H, at: st0.at, n: n0, v: allTx0() }; return ATX.v;
}
function allTx0() {
  let rows = Sync.history();
  const st = Sync.cached() || {};
  const live = (st.buys || []).map((b) => [b.it, 0, b.q, null, b.t]).concat((st.recent || []).map((c) => [idByName(c.n) || 0, 1, c.q, c.p, c.t, c.m > 0 ? null : c.pr, c.tx, c.c, c.e ? 1 : 0]));
  if (!rows.length) rows = live;   // no history message yet: use the recent sales and buys from the status message
  else {   // v36: the history comes at most hourly; add the newer sales and buys the status message already has
    const top = rows.reduce((m, r) => Math.max(m, r[4] || 0), 0), seen = new Set(rows.map((r) => r[0] + '|' + r[1] + '|' + r[4]));
    rows = rows.concat(live.filter((r) => r[4] > top - 3600 && !seen.has(r[0] + '|' + r[1] + '|' + r[4])));
  }
  return rows.map((r) => ({ id: r[0], s: r[1] ? 's' : 'b', q: r[2], p: r[3], t: r[4], pr: r[5], tx: r[6] || 0, cid: r[7], est: !!r[8] })).sort((a, b) => b.t - a.t);
}
const pct = (v) => (v >= 0 ? '+' : '') + (v * 100).toFixed(1) + '%';
function tdate(ts) {
  const d = new Date(ts * 1000), t = new Date(), k = (x) => x.toDateString();
  if (k(d) === k(t)) return 'Today'; if (k(d) === k(new Date(t - 864e5))) return 'Yesterday';
  return d.toLocaleDateString('en-GB', { weekday: 'short', day: 'numeric', month: 'short' });
}
function itemSum(id) {
  const tx = allTx().filter((x) => x.id === id), pos = posFor([id]), sum = (a, f) => a.reduce((t, x) => t + f(x), 0);
  const b = tx.filter((x) => x.s === 'b'), s = tx.filter((x) => x.s === 's');
  const real = sum(s, (x) => x.pr || 0), unreal = pos ? pos.unreal : 0;
  return { tx, pos, nb: sum(b, (x) => x.q), spent: sum(b, (x) => (x.p || 0) * x.q), ns: sum(s, (x) => x.q), got: sum(s, (x) => x.p * x.q - x.tx), tax: sum(s, (x) => x.tx),
    real, unk: s.filter((x) => x.pr == null).length, unreal, total: real + unreal };
}
function saleForm(x) {
  return '<div class="editf"><div class="s" style="font-weight:600">Fix this sale</div><div class="grid2"><label class="lbl">Sold how many<input class="inp" data-eq inputmode="decimal" value="' + x.q + '"></label><label class="lbl">Sold at, each<input class="inp" data-ep value="' + full(x.p) + '"></label></div>' +
    (x.pr == null ? '<label class="lbl">You paid, each (missing)<input class="inp" data-ec inputmode="decimal" placeholder="e.g. 20.1k"></label>' : '') +
    '<div class="btns"><button class="btn small" data-act="saveSale" data-c="' + x.cid + '">Save</button><button class="btn ghost small" data-act="editSale" data-c="' + x.cid + '">Close</button></div></div>';
}
function txRow(x, showName) {
  const sale = x.s === 's', tot = sale ? x.p * x.q - x.tx : (x.p || 0) * x.q;
  return '<div class="txr"' + (showName ? ' data-go="#/item/i' + x.id + '"' : '') + '><div class="txl"><span class="pt ' + x.s + '">' + (sale ? 'SOLD' : 'BOUGHT') + '</span><div style="min-width:0">' +
    (showName ? '<a class="nml s" style="font-weight:600" href="#/item/i' + x.id + '">' + esc(Engine.name(x.id)) + '</a>' : '') +
    '<div class="xs mut">' + (sale && x.cid ? '<b class="tid">T' + x.cid + '</b> · ' : '') + full(x.q) + ' x ' + (x.p == null ? 'price?' : full(x.p)) + ' · ' + hhmm(x.t) + (x.est ? ' · likely' : '') + '</div></div></div>' +
    '<div class="txv"><div class="num s">' + (x.p == null ? '–' : (sale ? '+' : '-') + F(tot)) + '</div>' + (sale ? '<div class="xs num ' + (x.pr == null ? 'mut' : x.pr >= 0 ? 'g' : 'r') + '">' + (x.pr == null ? 'cost?' : FS(x.pr)) + '</div>' : '<div class="xs mut">paid</div>') + '</div>' +
    (sale && x.cid ? '<button class="txe" data-act="editSale" data-c="' + x.cid + '" aria-label="Fix this sale">Edit</button>' : '<span class="txe-sp"></span>') + '</div>' +
    (sale && x.cid && UI.editSale === x.cid ? saleForm(x) : '');
}
function txList(rows, showName) {
  let h = '', last = '';
  for (const x of rows) { const d = tdate(x.t); if (d !== last) { h += '<div class="txday">' + d + '</div>'; last = d; } h += txRow(x, showName); }
  return h;
}
function sinceTxt() { const st = Sync.cached(); return st && st.since ? new Date(st.since * 1000).toLocaleString('en-GB', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' }) : ''; }
// item page: everything you did with this item, totals first, the full list folded away
function tradeHistCard(id) {
  const m = itemSum(id); if (!m.tx.length && !m.pos) return '';
  let h = '<section class="card tradehist" aria-label="Your trades with this item"><div class="row"><h2>Your trades with this item</h2><div style="text-align:right"><div class="pf ' + (m.total >= 0 ? 'g' : 'r') + '">' + FS(m.total) + '</div><div class="xs mut">total profit / loss</div></div></div>';
  h += '<div class="grid3"><div class="cell"><div class="k">From sales</div><div class="v m">' + gl(m.real) + '</div><div class="xs mut">' + (m.unk ? m.unk + ' missing cost' : 'realized') + '</div></div>' +
    '<div class="cell"><div class="k">What you hold</div><div class="v m">' + (m.pos && m.pos.held ? gl(m.unreal) : '–') + '</div><div class="xs mut">' + (m.pos && m.pos.held ? 'if sold now' : 'nothing held') + '</div></div>' +
    '<div class="cell"><div class="k">Trades</div><div class="v m">' + m.tx.length + '</div><div class="xs mut">' + (m.tx.length ? 'last ' + tdate(m.tx[0].t).toLowerCase() : '') + '</div></div></div>';
  h += '<div class="grid2"><div class="cell"><div class="k">Bought</div><div class="v m">' + full(m.nb) + '</div><div class="xs mut">for ' + F(m.spent) + '</div></div><div class="cell"><div class="k">Sold</div><div class="v m">' + full(m.ns) + '</div><div class="xs mut">got ' + F(m.got) + ' after ' + F(m.tax) + ' tax</div></div></div>';
  if (m.tx.length) h += '<button class="txhead" data-act="txOpen" aria-expanded="' + !!UI.txOpen + '"><span>Transaction history (' + m.tx.length + ')</span><span class="mut">' + (UI.txOpen ? 'Hide −' : 'Show +') + '</span></button>' +
    (UI.txOpen ? '<div class="txlist">' + txList(m.tx, false) + '</div>' : '');
  return h + '<p class="note" style="margin:0">Since ' + sinceTxt() + ' (your stats reset). Sales show profit after the 2% GE tax.</p></section>';
}
// item page: live prices, and your position on the same card when you have one
function holdForm(id, pos) {
  return '<div class="editf"><div class="s" style="font-weight:600">Fix what you hold</div><div class="grid2"><label class="lbl">How many you hold<input class="inp" data-eq inputmode="decimal" value="' + (Math.round(pos.held * 100) / 100) + '"></label><label class="lbl">Paid each (average)<input class="inp" data-ep value="' + full(pos.held ? pos.cost / pos.held : 0) + '"></label></div>' +
    '<p class="xs mut" style="margin:0">Use this if the app has the amount or price wrong. 0 removes it.</p><div class="btns"><button class="btn small" data-act="saveHold" data-id="' + id + '">Save</button><button class="btn ghost small" data-act="editHold" data-id="' + id + '">Close</button></div></div>';
}
function offerForm(o) {
  return '<div class="editf"><div class="s" style="font-weight:600">Change offer O' + o.i + '</div><div class="grid2"><label class="lbl">How many<input class="inp" data-eq inputmode="decimal" value="' + o.q + '"></label><label class="lbl">Price each<input class="inp" data-ep value="' + full(o.p) + '"></label></div>' +
    '<p class="xs mut" style="margin:0">Changed it in the game? Put the new numbers here so alerts stay right.</p><div class="btns"><button class="btn small" data-act="saveOffer" data-i="' + o.i + '">Save</button><button class="btn ghost small" data-act="editOffer" data-i="' + o.i + '">Close</button></div></div>';
}
function offerStatus(o) {
  const p = Engine.price(o.it), buy = o.s === 'b';
  let s = 'Placed ' + T((Date.now() / 1000 - o.t) / 60) + ' ago';
  if (p) {
    if (buy) s += o.p >= p.low ? ' · should fill soon (sellers at ' + F(p.low) + ')' : ' · below the market, sellers want ' + F(p.low) + '+';
    else s += o.p <= p.high ? ' · should sell soon (buyers pay ' + F(p.high) + ')' : ' · above the market, buyers pay ' + F(p.high);
  }
  return s;
}
function offerBlock(o) {
  const buy = o.s === 'b';
  return '<div class="poff"><div class="row s"><span><span class="pt ' + o.s + '">' + (buy ? 'BUYING' : 'SELLING') + '</span> <b class="tid">O' + o.i + '</b> <span class="num">' + full(o.q) + ' x ' + full(o.p) + '</span></span><span class="tag" style="flex:none">' + (o.src === 'dink' ? 'RuneLite: exact' : 'Price watch') + '</span></div>' +
    '<div class="prog"><span style="width:' + Math.min(100, (o.g || 0) / o.q * 100).toFixed(1) + '%"></span></div>' +
    '<div class="xs soft">' + (o.g > 0 ? full(o.g) + ' of ' + full(o.q) + (buy ? ' bought' : ' sold') + ' · ' : '') + esc(offerStatus(o)) + '</div>' +
    (UI.partOf === o.i ? partForm(o) : '') + (UI.editOffer === o.i ? offerForm(o) : '') +
    '<div class="btns">' + (buy ? '<button class="btn small" data-act="partOpen" data-i="' + o.i + '">Bought some</button>' : '') + '<button class="btn ghost small" data-act="done" data-i="' + o.i + '">' + (buy ? 'All bought' : 'It filled') + '</button><button class="btn ghost small" data-act="editOffer" data-i="' + o.i + '">Edit</button><button class="btn danger small" data-act="cancel" data-i="' + o.i + '">Cancel</button></div></div>';
}
function posMain(id, pos, link) {
  const p = Engine.price(id), avg = pos.held ? pos.cost / pos.held : 0, ps = p ? saSell(id) : 0;
  const cb = comboOf(id), nm = '<div class="nm">' + esc(Engine.name(id)) + (link ? ' <span class="mut">›</span>' : '') + (cb ? ' <span class="tag">part of ' + esc(cb.c.name) + '</span>' : '') + '</div>';
  let h = (link ? '<a class="ptop" href="#/item/i' + id + '">' : '<div class="ptop">') + '<div style="min-width:0">' + (link ? nm : '<h2 style="margin:0">Your position</h2>') +
    '<div class="xs mut">' + (pos.held ? 'You hold ' + full(Math.round(pos.held * 100) / 100) + ' · paid ' + full(avg) + ' each · ' + F(pos.cost) + ' in total' : 'Offer waiting, nothing held yet') + '</div></div>' +
    (pos.held ? '<div style="text-align:right;flex:none"><div class="pf ' + (pos.unreal >= 0 ? 'g' : 'r') + '">' + FS(pos.unreal) + '</div><div class="xs mut">' + pct(pos.unreal / (pos.cost || 1)) + ' at the stay ahead price</div></div>' : '') + (link ? '</a>' : '</div>');
  if (pos.held && p) h += '<div class="pnow xs soft"><span>Sell at <b class="num">' + full(ps) + '</b></span><span>Worth ' + F(pos.held * (ps - Engine.tax(ps, id))) + ' after tax</span></div>';
  else if (pos.held) h += '<div class="xs" style="color:var(--red)">No live price right now. Values use what you paid.</div>';
  h += pos.offers.map(offerBlock).join('');
  if (UI.editHold === id && pos.held) h += holdForm(id, pos);
  if (pos.held) h += '<div class="btns"><button class="btn small" data-act="sellHeld" data-id="' + id + '">Sell it</button><button class="btn ghost small" data-act="editHold" data-id="' + id + '">Edit</button><a class="btn ghost small" href="#/stuck/' + id + '">Stuck?</a></div>';
  return h;
}
function liveCard(id, ids) {
  const p = Engine.price(id), pos = posFor(ids);
  let h = '<section class="card livecard" aria-label="Live price and your position"><div class="row"><h2>Live price</h2><span class="xs mut">' + (p ? 'updated ' + ago(p.fresh) : 'no live trades') + '</span></div>';
  if (p) {
    // v26: the prices YOU put in the GE: buy offer at the buy price, sell offer at the sell price
    const m = p.low - Engine.tax(p.low, id) - p.high;   /* v63: the stay-ahead prices are in the card above; this one is the "right away" view */
    h += '<div class="grid2"><div class="cell"><div class="k">Buy right away</div><div class="v m">' + full(p.high) + '</div><div class="xs mut">fills at once, costs more</div></div><div class="cell"><div class="k">Sell right away</div><div class="v m">' + full(p.low) + '</div><div class="xs mut">sells at once, pays less</div></div></div>' +
      '<div class="pnow xs soft"><span>Rushing both sides <b class="num ' + (m > 0 ? 'g' : 'r') + '">' + FS(m) + '</b> each</span><span>' + F(p.vol) + ' trades an hour</span></div>';
  } else h += ((staleInfo(id, 0) || {}).html || '<div class="err">No recent trades for this item.</div>');
  if (pos) h += '<div class="livepos">' + posMain(id, pos, false) + '</div>';
  return h + '</section>';
}
// Trades: one tile per item you are buying, selling or holding
function posTile(id) {
  const pos = posFor([id]); if (!pos) return '';
  return '<div class="ptile" data-go="#/item/i' + id + '">' + posMain(id, pos, true) + '</div>';
}
// ---------- Trades ----------
function vTrades() {
  const st = Sync.cached(), s = stats(0);
  let h = '<div class="top"><h1>Trades</h1><div class="tr"><button class="btn small" data-act="add">' + (UI.add ? 'Close' : '+ Add trade') + '</button>' + wrench() + '</div></div>';
  if (UI.add) h += addForm();
  h += searchBar();
  if (!S.topic) return h + noTopicCard('Your trade list');
  if (!st) return h + '<div class="empty">' + (Sync.error ? 'Could not reach your channel: ' + esc(Sync.error) : 'Waiting for the first update from your PC watcher. It sends one every few minutes.') + '</div>';
  const open = st.open || [], now = Date.now() / 1000, tx = allTx();
  // positions, biggest first
  const ids = [...new Set([...open.map((o) => o.it), ...(st.hold || []).map((x) => x.k)])].map((id) => {
    const pos = posFor([id]), p = Engine.price(id);
    return { id, pos, w: pos ? pos.held * (p ? (p.rawSell || p.sell) : (pos.cost / (pos.held || 1))) + pos.offers.reduce((a, o) => a + o.q * o.p, 0) : 0 };
  }).filter((x) => x.pos).sort((a, b) => b.w - a.w);
  const unreal = ids.reduce((a, x) => a + x.pos.unreal, 0), held = ids.reduce((a, x) => a + x.pos.cost, 0);
  const real = tx.filter((x) => x.s === 's' && x.pr != null).reduce((a, x) => a + x.pr, 0);
  h += '<div class="grid3 tsum"><div class="card"><div class="xs mut">Profit today</div><div class="num ' + (s && s.p < 0 ? 'r' : 'g') + '">' + (s ? FS(s.p) : '–') + '</div></div>' +
    '<div class="card"><div class="xs mut">Open positions</div><div class="num">' + gl(unreal) + '</div><div class="xs mut">' + F(held) + ' in items</div></div>' +
    '<div class="card"><div class="xs mut">Since reset</div><div class="num">' + gl(real + unreal) + '</div><div class="xs mut">sold ' + FS(real) + '</div></div></div>';
  const ms = missList(); if (ms.length) h += '<section class="needs" aria-label="Needs details"><h2>Needs details (' + ms.length + ')</h2>' + ms.map((m) => missCard(m, false)).join('') + '</section>';
  h += combosCard(false);
  h += '<section class="tsec" aria-label="Your positions"><div class="row"><h2 style="margin:0">Your positions (' + ids.length + ')</h2><span class="xs mut">tap a name for live prices</span></div>' +
    (ids.length ? ids.map((x) => posTile(x.id)).join('') : '<div class="empty">Nothing bought, held or waiting. Tap + Add trade, or trade in RuneLite and it shows up here.</div>') + '</section>';
  // history: every buy and sale, newest first, grouped by day
  const f = UI.txf || 'all', rows = tx.filter((x) => f === 'all' || x.s === f), n = UI.txn || 25;
  h += '<section class="card" aria-label="History"><div class="row"><h2 style="margin:0">History</h2><span class="xs mut">since ' + sinceTxt() + '</span></div>' +
    '<div class="chips">' + [['all', 'All (' + tx.length + ')'], ['b', 'Buys'], ['s', 'Sales']].map((c) => '<button class="chip ' + (f === c[0] ? 'on' : '') + '" data-act="txf" data-v="' + c[0] + '">' + c[1] + '</button>').join('') + '</div>' +
    (rows.length ? '<div>' + txList(rows.slice(0, n), true) + '</div>' + (rows.length > n ? '<button class="btn ghost small" data-act="txMore">Show more (' + (rows.length - n) + ' older)</button>' : '') : '<p class="s mut" style="margin:0">Nothing here yet.</p>') +
    (tx.some((x) => x.s === 's' && x.pr == null) ? '<p class="note" style="margin:0">"cost?" means I do not know what you paid. Tap Edit on that sale and add it.</p>' : '') + '</section>';
  // GE slots and buy limits, folded away
  const slots = S.members ? 8 : 3, used = open.length;
  const buys = {}; for (const b of st.buys || []) { const k = b.it; if (!buys[k]) buys[k] = { n: b.n, q: 0, t: b.t, it: k }; buys[k].q += b.q; buys[k].t = Math.min(buys[k].t, b.t); }
  const bl = Object.values(buys);
  h += '<details class="card" aria-label="GE slots and buy limits"><summary><h2 style="margin:0">GE slots ' + used + ' of ' + slots + (bl.length ? ' · buy limits' : '') + '</h2></summary>' +
    '<div style="display:grid;grid-template-columns:repeat(' + slots + ',1fr);gap:5px">' + Array.from({ length: slots }, (_, i) => '<span style="height:10px;border-radius:3px;background:' + (i < used ? (open[i].s === 'b' ? 'var(--blue)' : 'var(--gold)') : 'var(--line2)') + '"></span>').join('') + '</div>' +
    bl.map((b) => { const lim = Engine.limit(b.it), left = (b.t + 14400 - now) / 60; return '<div class="set"><div><div class="t">' + esc(b.n) + '</div><div class="d">' + full(b.q) + (lim ? ' of ' + full(lim) : '') + ' used' + (lim ? ' · ' + full(Math.max(0, lim - b.q)) + ' left now' : '') + '</div></div><div style="text-align:right"><div class="num m b" style="font-weight:600">' + (left > 0 ? 'in ' + T(left) : 'ready') + '</div><div class="xs mut">at ' + hhmm(b.t + 14400) + '</div></div></div>'; }).join('') + '</details>';
  h += '<p class="note" style="text-align:center">Updated ' + (st.at ? ago(now - st.at) : '–') + ' from your PC. RuneLite trades are exact; phone trades are watched against live prices and marked "likely" until you collect. Edits wait in the Send to PC bar.</p>';
  return h;
}
function partForm(o) {
  const left = Math.max(0, o.q - (o.g || 0));
  return '<div class="partf"><div class="s" style="font-weight:600">Took some out early? Add what you got:</div><div class="grid2"><label class="lbl">How many<input class="inp" data-pq inputmode="numeric" placeholder="' + full(left) + '"></label><label class="lbl">Paid each<input class="inp" data-pp value="' + full(o.p) + '"></label></div>' +
    '<p class="xs mut" style="margin:0">They go into what you hold. When you sell them I close this with the profit and add it to your total. The rest of the offer keeps waiting.</p><div class="btns"><button class="btn small" data-act="partSave" data-i="' + o.i + '">Save</button><button class="btn ghost small" data-act="partOpen" data-i="' + o.i + '">Close</button></div></div>';
}
function addForm() {
  const a = UI.add || {}, p = a.id ? Engine.price(a.id) : null;
  let h = '<form class="card hero" data-form="trade" aria-label="Add a trade" onsubmit="return false">' +
    '<div class="seg in"><button type="button" class="' + (UI.side === 'b' ? 'on' : '') + '" data-act="side" data-v="b">I\'m buying</button><button type="button" class="' + (UI.side === 's' ? 'on' : '') + '" data-act="side" data-v="s">I\'m selling</button><button type="button" class="' + (UI.side === 'h' ? 'on' : '') + '" data-act="side" data-v="h">I bought it</button></div>' +
    '<label class="lbl">Item<input class="inp" data-additem placeholder="e.g. masori mask" value="' + esc(a.name || '') + '" autocomplete="off"></label><div id="addsug"></div>' +
    '<div class="grid2"><label class="lbl">How many<input class="inp" data-addq inputmode="numeric" value="' + (a.q || 1) + '"></label><label class="lbl">' + (UI.side === 'h' ? (UI.tot ? 'Paid in total' : 'Paid each') : 'Price each') + '<input class="inp" data-addp placeholder="' + (UI.side === 'h' && UI.tot ? '54m' : '13.9m') + '" value="' + (a.price ? full(a.price) : '') + '"></label></div>' +
    (UI.side === 'h' ? '<div class="chips"><button type="button" class="chip ' + (UI.tot ? '' : 'on') + '" data-act="tot" data-v="0">Price each</button><button type="button" class="chip ' + (UI.tot ? 'on' : '') + '" data-act="tot" data-v="1">Total paid</button></div><p class="xs mut" style="margin:0">Bought some or all of it already (even part of an offer)? It goes into what you hold, and when you sell it I close it with the profit.</p>' : '');
  if (p) h += '<p class="s mut" style="margin:0">Market now: sellers at <span class="num" style="color:var(--tx)">' + F(p.low) + '</span>, buyers pay <span class="num" style="color:var(--tx)">' + F(p.high) + '</span> · ' + ago(p.fresh) + '</p>';
  if (a.parts && a.parts.length > 1) h += '<div class="chips">' + a.parts.map((x, i) => '<button type="button" class="chip ' + (x.id === a.id ? 'on' : '') + '" data-act="part" data-i="' + i + '">' + esc(x.label) + '</button>').join('') + '</div><p class="note" style="margin:0">Add one offer per part. Tap a part to fill it in.</p>';
  h += '<button type="button" class="btn" data-act="sendTrade">' + (UI.side === 'h' ? 'Save what I bought' : 'Watch this offer') + '</button></form>';
  return h;
}

// ---------- Settings ----------
function vSettings() {
  const st = Sync.cached(), standalone = window.navigator.standalone || matchMedia('(display-mode: standalone)').matches;
  const steps = [
    { ok: standalone || S.done.home, t: 'Add to Home Screen', s: standalone ? 'Done' : 'Open in Safari to do this', how: ['Open this page in Safari', 'Tap Share, then Add to Home Screen', 'Open Coffer from the new icon'], btn: 'home' },
    { ok: !!S.done.ntfy, t: 'Alerts on your phone', s: S.done.ntfy ? 'Done' : 'Alerts come through the free ntfy app', how: ['Install ntfy from the App Store', 'Tap +, add your channel, allow notifications', 'Bought, sold and stuck alerts then ring even when Coffer is closed'], btn: 'ntfy' },
    { ok: !!(S.topic && st), t: 'Phone chat channel', s: S.topic ? (st ? 'Connected · last update ' + ago(Date.now() / 1000 - st.at) : 'Added, waiting for your PC') : 'Not added yet', how: ['Type your channel name below (the same one as in the ntfy app)', 'Coffer then shows your trades and profit', 'Your channel name stays only on this phone'] },
    { ok: !!(st && (st.open || []).concat(st.recent || []).some((x) => x.src === 'dink' || x.e === false)), t: 'RuneLite exact trades', s: 'Dink sends your GE trades to the PC watcher', how: ['RuneLite, Dink settings, Grand Exchange', 'Set Min Value to 0', 'Webhook box: http://localhost:8765/dink'] },
    { ok: !!S.done.win, t: 'Start with Windows', s: S.done.win ? 'Done' : 'Alerts stop if the PC restarts until this is on', how: ['Ask Claude to turn on autostart for the watcher', 'It then starts by itself, hidden'], btn: 'win' }
  ];
  const nDone = steps.filter((x) => x.ok).length;
  let h = '<div class="top"><button class="back" data-act="back" aria-label="Back">' + ICON.back + '</button><h1 style="flex:1">Settings</h1></div><div class="cols"><section class="card" aria-label="Setup helper"><div class="row"><h2>Setup helper</h2><span class="num s gold">' + nDone + ' of ' + steps.length + ' done</span></div><div class="prog"><span style="width:' + (nDone / steps.length * 100) + '%;background:var(--gold)"></span></div>' +
    steps.map((x, i) => '<div class="step"><button data-act="step" data-i="' + i + '" aria-expanded="' + (UI.openStep === i) + '"><span class="badge ' + (x.ok ? 'ok' : '') + '">' + (x.ok ? '✓' : i + 1) + '</span><span style="flex:1;min-width:0"><span style="display:block;font-size:.87rem;font-weight:600">' + x.t + '</span><span style="display:block;font-size:.75rem;color:' + (x.ok ? 'var(--green2)' : 'var(--gold2)') + '">' + esc(x.s) + '</span></span>' + ICON.chev(UI.openStep === i) + '</button>' +
      (UI.openStep === i ? '<ol>' + x.how.map((y) => '<li>' + esc(y) + '</li>').join('') + '</ol>' + (x.btn && !x.ok ? '<button class="btn ghost small" style="margin-left:38px;width:calc(100% - 38px)" data-act="markdone" data-v="' + x.btn + '">I did this</button>' : '') : '') + '</div>').join('') +
    '<label class="lbl" style="margin-top:4px">Phone chat channel<input class="inp" data-set="topic" value="' + esc(S.topic) + '" placeholder="gp-..." autocapitalize="off" autocorrect="off" spellcheck="false"></label>' +
    '<button class="btn ghost small" data-act="testSync">Test the connection</button></section>';
  const inp = (label, key, val, ph) => '<label class="lbl">' + label + '<input class="inp" data-gp="' + key + '" value="' + val + '" placeholder="' + ph + '" inputmode="decimal"></label>';
  const chips = (label, items, cur, key) => '<div style="display:flex;flex-direction:column;gap:6px"><span class="s mut">' + label + '</span><div class="chips">' + items.map(([v, l]) => '<button class="chip ' + (cur === v ? 'on' : '') + '" data-act="setv" data-k="' + key + '" data-v="' + v + '">' + l + '</button>').join('') + '</div></div>';
  const sw = (key, on, t, d, grp) => '<div class="set"><div><div class="t">' + t + '</div><div class="d">' + d + '</div></div><button class="sw" role="switch" aria-checked="' + on + '" aria-label="' + esc(t) + '" data-act="toggle" data-k="' + key + '"' + (grp ? ' data-g="' + grp + '"' : '') + '></button></div>';
  h += '<section class="card" aria-label="How I trade"><h2>How I trade</h2><div class="grid3">' + inp('Min profit', 'minProfit', short(S.minProfit), '100k') + inp('Max loss', 'maxLoss', S.maxLoss >= 1e15 ? 'any' : short(S.maxLoss), '5m') + inp('Budget', 'budget', short(S.budget), '200m') + '</div>' +
    '<div class="grid2">' + inp('My GP stack now', 'stack', S.stack ? short(Math.round(money().stack)) : '', '200m') + inp('Keep aside, never trade', 'keep', S.keep ? short(S.keep) : '', '10m') + '</div>' +
    '<p class="note" style="margin:0">Type 200k, 2m or 1.5b. Your stack updates itself after each sale; picks use the smaller of your budget and your free GP.</p>' +
    chips('Time I usually have per trade', TIMES.filter((t) => t[0] >= 30), S.time, 'time') +
    chips('Hide items that trade slower than', [[0, 'Any'], [10, '10/hr'], [50, '50/hr'], [200, '200/hr']], S.minVol, 'minVol') +
    '<div style="display:flex;flex-direction:column;gap:6px"><span class="s mut">Account</span><div class="seg in"><button class="' + (S.members ? 'on' : '') + '" data-act="setv" data-k="members" data-v="1">Members (8 slots)</button><button class="' + (!S.members ? 'on' : '') + '" data-act="setv" data-k="members" data-v="0">Free (3 slots)</button></div></div>' +
    chips('Riskier trades in the lists (Home always shows only safe ones; backtest: safe ones won 88% vs 71%)', [['first', 'After the safe ones'], ['safe', 'Hide them'], ['mixed', 'Mix in by profit']], S.risk || 'first', 'risk') +
    sw('onlySafe', S.onlySafe, 'Only safe flips', 'Hide trades that lose money if you sell instantly') +
    sw('skipTax', S.skipTax, 'Skip tax-heavy items', 'Hide items where the GE tax is bigger than your profit') +
    '<div style="display:flex;flex-direction:column;gap:6px"><span class="s mut">Cards show</span><div class="seg in">' + [['simple', 'Simple'], ['full', 'Full details']].map(([v, l]) => '<button class="' + ((S.detail || 'simple') === v ? 'on' : '') + '" data-act="detail" data-v="' + v + '">' + l + '</button>').join('') + '</div><span class="xs mut">Simple keeps cards clean; the prices and meters of every item are inside the item page. Full also shows them on the cards.</span></div></section>';
  h += '<section class="card" aria-label="Coffer notifications" style="gap:0"><h2 style="margin-bottom:4px">Coffer notifications</h2>' +
    '<div class="set"><div><div class="t">Offer filled pop-ups from Coffer</div><div class="d">' + (!('Notification' in window) ? 'This browser has no pop-ups; you still get the banner inside the app.' : Notification.permission === 'denied' ? 'Blocked in your phone or browser settings. Allow notifications for Coffer there, then turn this on.' : 'A banner inside the app always shows when a buy or sell offer fills. This also shows a phone or PC pop-up with the Coffer logo while Coffer is open. Closed app: the ntfy alert from your PC covers it.') + '</div></div><button class="sw" role="switch" aria-checked="' + !!(S.sysNotif && 'Notification' in window && Notification.permission === 'granted') + '" aria-label="Offer filled pop-ups" data-act="sysNotif"></button></div>' +
    '<button class="btn ghost small" data-act="testFill" style="margin-top:8px">Show a test notification</button></section>';
  h += '<section class="card" aria-label="Alerts" style="gap:0"><h2 style="margin-bottom:4px">Alerts (sent by your PC to the ntfy app)</h2>' +
    sw('fill', S.alerts.fill, 'Bought or sold', 'With price, tax and profit or loss', 'alerts') +
    sw('slow', S.alerts.slow, 'Offer not filling', 'After 15 min, with a price that fills now', 'alerts') +
    sw('limit', S.alerts.limit, 'Buy limit reset', 'When you can buy an item again', 'alerts') +
    sw('stuck', S.alerts.stuck, 'Stuck guard', 'When finishing a set would lose money', 'alerts') +
    sw('daily', S.alerts.daily, 'Daily summary', 'Profit, tax and best item of the day', 'alerts') +
    '<label class="set" style="font-size:.87rem;font-weight:600">Daily summary time<input class="inp" type="time" data-set="summaryAt" value="' + S.summaryAt + '" style="width:auto"></label></section>';
  const q = S.quiet, nd = q.days.length;
  h += '<section class="card" aria-label="Quiet hours"><div class="row"><div><h2>Quiet hours</h2><div class="s mut">' + (q.on ? 'On · ' + q.from + ' to ' + q.to + (nd === 7 ? ', every day' : ', ' + nd + ' days a week') : 'Off · alerts any time') + '</div></div>' +
    '<button class="sw" role="switch" aria-checked="' + q.on + '" aria-label="Quiet hours" data-act="toggle" data-k="on" data-g="quiet"></button></div>';
  if (q.on) {
    h += '<div class="grid2"><label class="lbl">From<input class="inp" type="time" data-quiet="from" value="' + q.from + '"></label><label class="lbl">To<input class="inp" type="time" data-quiet="to" value="' + q.to + '"></label></div>' +
      '<div style="display:flex;flex-direction:column;gap:6px"><span class="s mut">On these days</span><div class="days">' + ['S', 'M', 'T', 'W', 'T', 'F', 'S'].map((l, i) => '<button class="' + (q.days.includes(String(i)) ? 'on' : '') + '" data-act="day" data-i="' + i + '" aria-pressed="' + q.days.includes(String(i)) + '" aria-label="' + ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'][i] + '">' + l + '</button>').join('') + '</div></div>' +
      sw('let', q.let, 'Let sales through anyway', 'Bought and sold alerts still ring', 'quiet') +
      '<p class="note" style="margin:0">Other alerts still arrive during quiet hours, but silently.</p>';
  }
  h += '</section>';
  h += '<section class="card" aria-label="Tag guide" style="gap:8px"><h2>What the tags mean</h2>' + ['star', 'hot', 'cooling', 'perfect', 'moment', 'cold', 'lava', 'crash'].map((k) => '<div style="display:flex;flex-direction:column;gap:4px;align-items:flex-start">' + heatTag(k) + '<span class="s soft" style="line-height:1.4">' + HEAT[k].d + '</span></div>').join('') +
    '<p class="note" style="margin:0">Best for me sorting pushes Too hot and Crashing flips down and Hot and Cooling down ones up, so you get in before the crowd. Rules of thumb from the last hour vs the last 24 hours.</p></section>';
  h += '<section class="card" aria-label="Display"><h2>Display</h2>' +
    chips('Numbers', [['short', '2.34m'], ['full', '2,340,000']], S.numFmt, 'numFmt') +
    chips('Profit shows as', [['num', 'Numbers'], ['graph', 'Graph']], S.view, 'view') +
    chips('Text size', [['s', 'Small'], ['m', 'Normal'], ['l', 'Large']], S.size, 'size') +
    chips('Theme', [['dark', 'Dark'], ['black', 'Pure black']], S.theme, 'theme') + '</section>';
  h += '<section class="card" aria-label="My data"><h2>My data</h2>' +
    '<div class="set"><div><div class="t">Export my sales</div><div class="d">Spreadsheet file (CSV) of recent sales and daily totals</div></div><button class="btn ghost small" data-act="export">Export</button></div>' +
    '<div class="set"><div><div class="t">Hidden items (' + S.hidden.length + ')</div><div class="d">' + (S.hidden.length ? S.hidden.map((k) => esc((Engine.byKey(k) || { name: Engine.name(+k.slice(1)) }).name)).join(', ') : 'Items you hid never show in picks') + '</div></div>' + (S.hidden.length ? '<button class="btn ghost small" data-act="unhide">Show all</button>' : '') + '</div>' +
    '<p class="note" style="margin:0"><b>App version ' + APP_V.replace('gpe-', '') + '</b>. Prices: OSRS Wiki live feed (checked every minute while open). Realistic prices use the last hour of trades. Prices older than 20 min are left out of picks. Fan-made, not made or endorsed by Jagex.</p></section></div>';
  return h;
}

// ---------- router + render ----------
function render() {
  const v = $('#view');
  const fn = { now: vNow, combine: () => vList('combine'), flips: () => vList('flips'), skilling: () => vList('skilling'), item: () => vItem(UI.arg), trades: vTrades, favs: vFavs, night: vNight, settings: vSettings, stuck: () => vStuck(+UI.arg), rescue: () => vRescue(UI.arg) }[UI.route] || vNow;
  try { v.innerHTML = fn(); initSliders(); rollNumbers(); UI.fresh = false; drawMiss(); drawChance(); } catch (e) { v.innerHTML = '<div class="err">Something went wrong: ' + esc(e.message) + '</div>'; console.error(e); }
  const navOn = UI.route === 'item' ? ((Engine.byKey(UI.arg) || {}).cat || '') : ['stuck', 'rescue'].includes(UI.route) ? 'trades' : UI.route;
  document.querySelectorAll('#nav a').forEach((a) => a.classList.toggle('on', a.dataset.tab === navOn));
  if (['combine', 'flips', 'skilling'].includes(UI.route) && UI.q) showSug();
}
// v66: background loads (price graphs, history) ask for one shared redraw instead of one each, and never while you are clicking or typing
let SOFT = 0, PRESS = 0;
document.addEventListener('pointerdown', () => { PRESS = Date.now(); }, true);
document.addEventListener('pointerup', () => { PRESS = 0; }, true); document.addEventListener('pointercancel', () => { PRESS = 0; }, true);
function softRender(ms) {
  if (SOFT) return;
  SOFT = setTimeout(function go() { if (document.hidden) { SOFT = 0; return; } if (typing() || (PRESS && Date.now() - PRESS < 1500)) { SOFT = setTimeout(go, 300); return; } SOFT = 0; render(); }, ms || 600);
}
function route() {
  const h = location.hash.replace(/^#\/?/, '') || 'now';
  const [r, ...rest] = h.split('/'); const arg = rest.join('/');
  const changed = r !== UI.route || arg !== UI.arg;
  UI.route = r; UI.arg = arg || '';
  render();
  if (changed) window.scrollTo(0, 0);
}
function showSug() {
  const box = $('#sug'); if (!box) return;
  const res = Engine.search(UI.q, 8);
  box.innerHTML = res.length ? '<div class="sug">' + res.map((r) => '<button data-act="goItem" data-id="' + r.id + '">' + esc(r.name) + '</button>').join('') + '</div>' : (UI.q.length >= 2 ? '<p class="note">No item found.</p>' : '');
}
function showAddSug(q) {
  const box = $('#addsug'); if (!box) return;
  const res = Engine.search(q, 6);
  box.innerHTML = res.length && !(UI.add && UI.add.name === q) ? '<div class="sug">' + res.map((r) => '<button type="button" data-act="addPick" data-id="' + r.id + '">' + esc(r.name) + '</button>').join('') + '</div>' : '';
}

// ---------- actions ----------
// Changes for the PC watcher wait in the "Send to PC" bar. One tap copies them all and opens your
// GP chat; you paste and send. A newer change of the same setting replaces the older one.
function cmdKey(line) { const m = line.match(/^(set (?:alert \w+|quiet|summary|minprofit|maxloss|budget))/); return m ? m[1] : null; }
function sendCmd(line, okMsg, now) {
  if (!S.topic) { toast('Add your phone chat channel in Settings first.'); return; }
  const k = cmdKey(line);
  S.pending = (S.pending || []).filter((x) => !k || cmdKey(x) !== k).concat([line]); save();
  if (now) ACT.sendPending(); else { drawPending(); if (okMsg) toast(okMsg); }
}
function drawPending() {
  let bar = $('#pending'); const n = (S.pending || []).length;
  if (!n) { if (bar) bar.remove(); return; }
  if (!bar) { bar = document.createElement('div'); bar.id = 'pending'; document.getElementById('app').appendChild(bar); }
  bar.innerHTML = '<span><b>' + n + '</b> change' + (n > 1 ? 's' : '') + ' for your PC</span><button class="btn small" data-act="sendPending">Send to PC</button><button class="back" data-act="clearPending" aria-label="Discard changes" style="width:38px;height:38px;color:var(--mut)">✕</button>';
}
const watcherSet = {
  minProfit: () => 'set minprofit ' + Math.round(S.minProfit), maxLoss: () => 'set maxloss ' + Math.round(Math.min(S.maxLoss, 1e13)), budget: () => 'set budget ' + Math.round(S.budget)
};
function pushQuiet() { const q = S.quiet; if (S.topic) sendCmd('set quiet ' + (q.on ? 'on' : 'off') + ' ' + q.from + '-' + q.to + ' days ' + (q.days || '0') + ' let ' + (q.let ? 'on' : 'off')); }
function startAdd(key) {
  let parts = [];
  if (key[0] === 'i') parts = [{ id: +key.slice(1), label: Engine.name(+key.slice(1)), q: 1, price: (Engine.price(+key.slice(1)) || {}).buy }];
  else {
    const c = Engine.byKey(key); if (!c) return;
    const amt = Math.max(1, Engine.plan(c, S.time, budget()).amt);
    parts = c.ins.map((x) => ({ id: x.id, label: Engine.name(x.id), q: Math.max(1, Math.round(x.qty * amt)), price: Math.round(x.p.buy) }));
  }
  const f = parts[0];
  UI.add = { id: f.id, name: f.label, q: f.q, price: f.price, parts }; UI.side = 'b';
  location.hash = '#/trades'; render();
}
const ACT = {
  refresh: async () => { toast('Updating prices…'); await refreshPrices(true); },
  picker: () => { UI.picker = !UI.picker; render(); },
  period: (el) => { UI.period = +el.dataset.i; UI.picker = UI.period === 4; render(); },
  view: (el) => { S.view = el.dataset.v; save(); render(); },
  detail: (el) => { S.detail = el.dataset.v; save(); render(); },
  bed: (el) => { S.bed = +el.dataset.v; save(); render(); },
  wake: (el) => { S.wake = +el.dataset.v; save(); render(); },
  nightRe: () => { Night.run(nightCfg(), nightTick); render(); },
  slReset: (el) => { delete UI.slide[el.dataset.k]; slPaint(el.dataset.k); },
  editStack: () => { UI.editStack = !UI.editStack; render(); if (UI.editStack) { const i = $('[data-act-change=stack]'); if (i) i.focus(); } },
  placed: (el) => startAdd(el.dataset.k),
  tab: (el) => { UI.tab = el.dataset.v; render(); },
  time: (el) => { S.time = +el.dataset.v; save(); render(); },
  minp: (el) => { S.minProfit = +el.dataset.v; save(); render(); },
  maxl: (el) => { S.maxLoss = +el.dataset.v; save(); render(); },
  sort: (el) => { S.sort = +el.dataset.v; save(); render(); },
  shuffle: () => { UI.seed = (Math.random() * 1e9) | 0; render(); },
  filt: () => { S.filt = !S.filt; save(); render(); },
  useGp: () => { S.useGp = !S.useGp; save(); render(); },
  drops: () => { UI.dropsOpen = !UI.dropsOpen; render(); },
  showN: (el) => { S.showN = +el.dataset.v; save(); render(); },
  heatf: (el) => { S.heatFilter = el.dataset.v; save(); render(); },
  // v24 saved filters: chips change a draft; Save / Show puts it to use and refreshes the list
  sysNotif: async () => {
    if (!('Notification' in window)) return toast('This browser has no pop-ups. The in-app banner still shows.');
    if (S.sysNotif && Notification.permission === 'granted') { S.sysNotif = false; save(); render(); return toast('Pop-ups off. The in-app banner still shows.'); }
    let p = Notification.permission; if (p === 'default') { try { p = await Notification.requestPermission(); } catch (e) { p = 'denied'; } }
    S.sysNotif = p === 'granted'; save(); render(); toast(p === 'granted' ? 'Pop-ups on. Filled offers now show a Coffer notification.' : 'Notifications are blocked for Coffer in your settings.');
  },
  testFill: () => notifyFill('Buy offer filled', 'Test: bought 1 x Amulet of torture at 16,144,532. This is how a filled offer looks.', '#/trades', ''),

  fd: (el) => { UI.fd = UI.fd || curF(); const k = el.dataset.k; let v = el.dataset.v; if (['time', 'minProfit', 'maxLoss', 'minVol'].includes(k)) v = +v; UI.fd[k] = v; if (k !== 'risk') UI.fd.filt = true; UI.filtersOpen = true; UI.fdelArm = ''; render(); },
  fdsw: (el) => { UI.fd = UI.fd || curF(); UI.fd[el.dataset.k] = !UI.fd[el.dataset.k]; UI.filtersOpen = true; render(); },
  fnew: () => { UI.fd = UI.fd || curF(); UI.fd.filt = true; UI.fname = ''; UI.filtersOpen = true; if (!['combine', 'flips', 'skilling'].includes(UI.route)) { location.hash = '#/flips'; return; } render(); const d = $('[data-filters]'); if (d) d.scrollIntoView({ block: 'start', behavior: 'smooth' }); },
  fsave: () => {
    const inp = $('[data-fname]'), act = (S.fsets || []).find((x) => sameF(curF(), x.f));
    S.fsets = S.fsets || [];
    const n = ((inp && inp.value.trim()) || (act && act.n) || 'My filter ' + (S.fsets.length + 1)).slice(0, 24);
    applyF(UI.fd || curF());
    const f = curF(), at = S.fsets.findIndex((x) => x.n.toLowerCase() === n.toLowerCase());
    if (at >= 0) S.fsets[at] = { n, f }; else S.fsets.push({ n, f });
    S.fset = n; S.showN = 25; UI.fd = null; UI.fname = ''; UI.filtersOpen = false; save(); render(); scrollTo(0, 0); toast('Saved "' + n + '". The list now uses it. Tap it under Filters any time.');
  },
  fshow: () => { applyF(UI.fd || curF()); S.showN = 25; UI.fd = null; UI.filtersOpen = false; UI.fname = ''; save(); render(); toast('Filters on. Not saved as a named filter.'); },
  fundo: () => { UI.fd = null; UI.fname = ''; render(); },
  fuse: (el) => { const x = (S.fsets || [])[+el.dataset.i]; if (!x) return; applyF(x.f); S.fset = x.n; S.showN = 25; UI.fd = null; UI.filtersOpen = false; UI.fdelArm = ''; save(); render(); toast('Showing "' + x.n + '"'); },
  fall: () => { S.filt = false; S.risk = 'first'; S.fset = ''; S.showN = 25; UI.fd = null; UI.fdelArm = ''; save(); render(); toast('Showing everything that makes a profit'); },
  fdel: (el) => {
    const i = +el.dataset.i, x = (S.fsets || [])[i]; if (!x) return;
    if (UI.fdelArm !== x.n) { UI.fdelArm = x.n; render(); return; }
    S.fsets.splice(i, 1); UI.fdelArm = ''; if (S.fset === x.n) S.fset = ''; save(); render(); toast('Deleted "' + x.n + '". Your filters stay as they are.');
  },
  back: () => { if (history.length > 1) history.back(); else location.hash = '#/now'; },
  rhave: (el) => { const id = +el.dataset.id, x = UI.res.c.ins.find((y) => y.id === id); if (UI.res.have[id]) delete UI.res.have[id]; else UI.res.have[id] = { q: x.qty, paid: Math.round(x.unit) }; render(); },
  rdo: (el) => { const cmds = JSON.parse(el.dataset.cmds || '[]'); if (!cmds.length) return toast('Nothing to send for this one.'); cmds.forEach((l) => sendCmd(l)); toast('Added ' + cmds.length + ' line' + (cmds.length > 1 ? 's' : '') + '. Do it in the game, then tap Send to PC.'); },
  fav: (el) => { const k = el.dataset.k, i = S.favs.indexOf(k); if (i >= 0) S.favs.splice(i, 1); else S.favs.push(k); save(); render(); toast(i >= 0 ? 'Removed from favourites' : 'Added to favourites'); },
  hide: (el) => { const k = el.dataset.k; if (!S.hidden.includes(k)) S.hidden.push(k); save(); toast('Hidden. Show it again in Settings, My data.'); ACT.back(); },
  range: (el) => { UI.range = +el.dataset.i; render(); },
  hrange: (el) => { UI.hr = +el.dataset.i; render(); },
  goItem: (el) => { location.hash = '#/item/i' + el.dataset.id; },
  add: () => { UI.add = UI.add ? null : { q: 1 }; render(); },
  side: (el) => { UI.side = el.dataset.v; readAdd(); render(); },
  missEdit: (el) => { const c = +el.dataset.c; UI.missEdit = UI.missEdit === c ? null : c; UI.missTot = false; render(); const i = $('[data-mp]'); if (i) i.focus(); },
  missLater: (el) => { missDone(el.dataset.c); toast('Kept in Trades with a red border until you fill it in.'); render(); },
  missIgnore: (el) => { const c = +el.dataset.c; S.missIgn = (S.missIgn || []).concat([c]).slice(-60); missDone(c); sendCmd('ignore ' + c, null, true); toast('Ignored. It stays out of your profit total.'); render(); },
  missTot: (el) => { UI.missTot = el.dataset.v === '1'; render(); },
  missSave: (el) => {
    const c = +el.dataset.c, m = missList().find((x) => x.c === c); if (!m) return;
    const v = parseGp(($('[data-mp]') || {}).value || ''); if (!v) return toast('Type what you paid, like 9000 or 54m.');
    const total = UI.missTot ? v : v * m.q;
    S.missIgn = (S.missIgn || []).concat([c]).slice(-60); missDone(c); sendCmd('cost ' + c + ' total ' + Math.round(total), null, true); toast('Saved. The profit is added once your PC confirms.'); render();
  },
  chanceGo: (el) => { const k = el.dataset.k; S.chanceSeen = Object.assign(S.chanceSeen || {}, { [k]: Date.now() }); save(); UI.chance = null; location.hash = '#/item/' + k; },
  chanceNo: (el) => { const k = el.dataset.k, now = Date.now(), cs = S.chanceSeen || {}; for (const x in cs) if (now - cs[x] > 864e5) delete cs[x]; cs[k] = now; S.chanceSeen = cs; save(); UI.chance = null; render(); },
  tot: (el) => { readAdd(); UI.tot = el.dataset.v === '1'; render(); },
  partOpen: (el) => { UI.partOf = UI.partOf === +el.dataset.i ? null : +el.dataset.i; render(); },
  partSave: (el) => {
    const o = ((Sync.cached() || {}).open || []).find((x) => x.i === +el.dataset.i); if (!o) return toast('That offer is gone. Pull to refresh.');
    const q = parseInt(($('[data-pq]') || {}).value, 10), p = parseGp(($('[data-pp]') || {}).value || '');
    if (!q || q < 1) return toast('How many did you get?');
    if (!p) return toast('Type what you paid each, like 9000.');
    sendCmd('bought ' + o.n + ' x' + q + ' ' + Math.round(p), null, true); UI.partOf = null; render();
  },
  part: (el) => { const p = UI.add.parts[+el.dataset.i]; Object.assign(UI.add, { id: p.id, name: p.label, q: p.q, price: p.price }); render(); },
  addPick: (el) => { readAdd(); const id = +el.dataset.id, p = Engine.price(id); Object.assign(UI.add, { id, name: Engine.name(id), price: UI.add.price || (p ? Math.round(UI.side === 's' ? p.sell : p.buy) : 0) }); render(); },
  sendTrade: () => {
    readAdd(); const a = UI.add;
    if (!a.name) return toast('Pick an item first.');
    if (!a.price) return toast('Type a price, like 13.9m.');
    const verb = { b: 'b', s: 's', h: 'bought' }[UI.side], q = Math.max(1, a.q), each = UI.side === 'h' && UI.tot ? a.price / q : a.price;
    sendCmd(verb + ' ' + a.name + ' x' + q + ' ' + Math.round(each), 'Added. Tap Send to PC when you are done adding.');
    if (a.parts && a.parts.length > 1) { const i = a.parts.findIndex((x) => x.id === a.id), nx = a.parts[i + 1]; if (nx) { Object.assign(a, { id: nx.id, name: nx.label, q: nx.q, price: nx.price }); render(); return; } }
    UI.add = null; render();
  },
  ttab: (el) => { UI.tradesTab = el.dataset.v; render(); },
  // Trades and item page: history list and edits (each edit waits in the Send to PC bar)
  txOpen: () => { UI.txOpen = !UI.txOpen; render(); },
  txf: (el) => { UI.txf = el.dataset.v; UI.txn = 25; render(); },
  txMore: () => { UI.txn = (UI.txn || 25) + 50; render(); },
  editSale: (el) => { const c = +el.dataset.c; UI.editSale = UI.editSale === c ? null : c; render(); },
  editHold: (el) => { const i = +el.dataset.id; UI.editHold = UI.editHold === i ? null : i; render(); },
  editOffer: (el) => { const i = +el.dataset.i; UI.editOffer = UI.editOffer === i ? null : i; render(); },
  saveSale: (el) => {
    const f = el.closest('.editf'), c = +el.dataset.c, x = allTx().find((t) => t.cid === c);
    const q = parseFloat(f.querySelector('[data-eq]').value.replace(/,/g, '')), p = parseGp(f.querySelector('[data-ep]').value), ce = f.querySelector('[data-ec]'), cost = ce && ce.value.trim() ? parseGp(ce.value) : 0;
    if (!(q > 0) || !p) { toast('Fill in how many and the price, like 20 and 20.6k.'); return; }
    if (ce && ce.value.trim() && !cost) { toast('What you paid should look like 20100 or 20.1k.'); return; }
    if (!x || q !== x.q || p !== Math.round(x.p)) sendCmd('fixsale ' + c + ' ' + q + ' ' + p);
    if (cost) sendCmd('cost ' + c + ' ' + cost);
    UI.editSale = null; render(); toast('Saved. Tap Send to PC so your PC updates it.');
  },
  saveHold: (el) => {
    const f = el.closest('.editf'), id = +el.dataset.id, q = parseFloat(f.querySelector('[data-eq]').value.replace(/,/g, '')), p = parseGp(f.querySelector('[data-ep]').value);
    if (!(q >= 0) || (q > 0 && !p)) { toast('Fill in how many and what you paid each.'); return; }
    sendCmd('fixhold ' + id + ' ' + q + ' ' + (p || 0)); UI.editHold = null; render(); toast('Saved. Tap Send to PC so your PC updates it.');
  },
  saveOffer: (el) => {
    const f = el.closest('.editf'), i = el.dataset.i, q = parseFloat(f.querySelector('[data-eq]').value.replace(/,/g, '')), p = parseGp(f.querySelector('[data-ep]').value);
    if (!(q > 0) || !p) { toast('Fill in how many and the price.'); return; }
    sendCmd('edit ' + i + ' ' + q + ' ' + p); UI.editOffer = null; render(); toast('Saved. Tap Send to PC so your PC updates it.');
  },
  sellHeld: (el) => {
    const id = +el.dataset.id, pos = posFor([id]), p = Engine.price(id);
    UI.add = { id, name: Engine.name(id), q: pos ? Math.floor(pos.held) : 1, price: p ? Math.round(p.rawSell || p.sell) : null }; UI.side = 's';
    if (location.hash !== '#/trades') location.hash = '#/trades'; else render(); scrollTo(0, 0);
  },
  done: (el) => { const i = el.dataset.i, o = (Sync.cached().open || []).find((x) => String(x.i) === i); const v = prompt('It filled at what price each?', o ? short(o.p) : ''); if (v === null) return; const p = parseGp(v); sendCmd('done ' + i + (p ? ' ' + p : ''), null, true); },
  cancel: (el) => { if (confirm('Stop watching offer O' + el.dataset.i + '? (Cancel it in the game too.)')) sendCmd('cancel ' + el.dataset.i, null, true); },
  step: (el) => { const i = +el.dataset.i; UI.openStep = UI.openStep === i ? -1 : i; render(); },
  markdone: (el) => { S.done[el.dataset.v] = true; save(); render(); },
  testSync: async () => { if (!S.topic) return toast('Type your channel name first.'); toast('Checking…'); await Sync.refresh(S.topic); toast(Sync.state ? 'Connected. Last update ' + ago(Date.now() / 1000 - Sync.state.at) : Sync.error ? 'Could not connect: ' + Sync.error : 'Reached ntfy, but no update from your PC yet. Is the watcher running?'); render(); },
  setv: (el) => {
    const k = el.dataset.k; let v = el.dataset.v;
    if (k === 'members') v = v === '1'; else if (['time', 'minVol'].includes(k)) v = +v;
    S[k] = v; save(); render();
  },
  toggle: (el) => {
    const k = el.dataset.k, g = el.dataset.g;
    if (g === 'alerts') { S.alerts[k] = !S.alerts[k]; save(); render(); if (S.topic) sendCmd('set alert ' + k + ' ' + (S.alerts[k] ? 'on' : 'off')); return; }
    if (g === 'quiet') { S.quiet[k] = !S.quiet[k]; save(); render(); pushQuiet(); return; }
    S[k] = !S[k]; save(); render();
  },
  day: (el) => { const i = el.dataset.i, d = S.quiet.days; S.quiet.days = d.includes(i) ? d.replace(i, '') : (d + i).split('').sort().join(''); save(); render(); pushQuiet(); },
  export: () => {
    const st = Sync.cached(); if (!st) return toast('Nothing to export yet.');
    const rows = [['type', 'date', 'item', 'qty', 'price', 'tax', 'profit']];
    for (const c of st.recent || []) rows.push(['sale', new Date(c.t * 1000).toISOString(), c.n, c.q, c.p, c.tx, c.pr == null ? '' : c.pr]);
    for (const k of Object.keys(st.days || {}).sort()) rows.push(['day total', k, '', st.days[k][2], '', st.days[k][1], st.days[k][0]]);
    for (const k of Object.keys(st.months || {}).sort()) rows.push(['month total', k, '', st.months[k][2], '', st.months[k][1], st.months[k][0]]);
    const csv = rows.map((r) => r.map((x) => '"' + String(x).replace(/"/g, '""') + '"').join(',')).join('\n');
    const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([csv], { type: 'text/csv' })); a.download = 'gp-edge-sales-' + today() + '.csv'; a.click();
  },
  unhide: () => { S.hidden = []; save(); render(); },
  sendPending: () => {
    const lines = S.pending || []; if (!lines.length) return;
    const text = lines.join('\n');
    const done = () => { S.pending = []; save(); drawPending(); setTimeout(() => refreshSync(true), 40000); };
    if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(text).catch(() => {});
    window.open(Sync.chatUrl(S.topic), '_blank', 'noopener');
    toast('Copied. In your GP chat: tap the message box, Paste, Send.');
    done();
  },
  clearPending: () => { if (confirm('Discard the changes waiting for your PC?')) { S.pending = []; save(); drawPending(); } }
};
function readAdd() {
  if (!UI.add) return;
  const n = $('[data-additem]'), q = $('[data-addq]'), p = $('[data-addp]');
  if (n) { if (n.value !== UI.add.name) { UI.add.name = n.value; const hit = Engine.search(n.value, 1)[0]; UI.add.id = hit && hit.name.toLowerCase() === n.value.trim().toLowerCase() ? hit.id : UI.add.id; } }
  if (q) UI.add.q = parseInt(q.value, 10) || 1;
  if (p) UI.add.price = parseGp(p.value) || 0;
}
document.addEventListener('click', (e) => {
  const el = e.target.closest('[data-act]'); if (!el || !ACT[el.dataset.act]) return;
  e.preventDefault(); ACT[el.dataset.act](el);
});
// v24: whole cards open their item (Star card, trade tiles, history rows); buttons and links inside keep their own job
document.addEventListener('click', (e) => {
  const g = e.target.closest('[data-go]'); if (!g || e.defaultPrevented) return;
  if (e.target.closest('a,button,input,select,textarea,label,summary,[data-act],.editf,[data-slide],[data-pslide]')) return;
  location.hash = g.dataset.go;
});
document.addEventListener('keydown', (e) => { if (e.key === 'Enter' && e.target.matches && e.target.matches('[data-fname]')) { e.preventDefault(); ACT.fsave(); } });
document.addEventListener('input', (e) => {
  const t = e.target;
  if (t.matches('[data-fname]')) UI.fname = t.value;
  if (t.matches('[data-search]')) { UI.q = t.value; showSug(); }
  if (t.matches('[data-additem]')) showAddSug(t.value);
});
document.addEventListener('change', (e) => {
  const t = e.target;
  if (t.matches('[data-ui]')) { UI[t.dataset.ui] = t.value; render(); }
  if (t.matches('[data-act-change=stack]')) { const v = parseGp(t.value); if (v != null) { S.stack = v; S.stackAt = Date.now(); save(); if (S.topic) sendCmd('set stack ' + Math.round(v)); UI.editStack = false; render(); toast('GP stack saved.'); } else toast('Type it like 250m or 1.2b.'); }
  if (t.matches('[data-gp]')) {
    const k = t.dataset.gp, raw = t.value.trim().toLowerCase();
    const v = k === 'maxLoss' && (raw === 'any' || raw === '') ? 1e15 : parseGp(raw);
    if (v == null && !(k === 'stack' || k === 'keep')) { toast('Type it like 200k, 2m or 1.5b.'); return; }
    if (k === 'stack') { S.stack = v || 0; S.stackAt = Date.now(); if (S.topic && v) sendCmd('set stack ' + Math.round(v)); } else S[k] = v || 0;
    if (k === 'budget') S.budgetAt = Date.now();
    save(); if (watcherSet[k] && S.topic) sendCmd(watcherSet[k]()); toast('Saved.');
  }
  if (t.matches('[data-set]')) {
    const k = t.dataset.set; S[k] = t.value.trim(); save();
    if (k === 'topic') { refreshSync(true); toast('Channel saved.'); }
    if (k === 'summaryAt' && S.topic) sendCmd('set summary ' + S.summaryAt);
  }
  if (t.matches('[data-rpaid]')) { const v = parseGp(t.value), id = +t.dataset.rpaid; if (v != null && UI.res && UI.res.have[id]) { UI.res.have[id].paid = v; render(); } }
  if (t.matches('[data-quiet]')) { S.quiet[t.dataset.quiet] = t.value; save(); render(); pushQuiet(); }
});
document.addEventListener('toggle', (e) => { if (e.target.matches && e.target.matches('[data-filters]')) UI.filtersOpen = e.target.open; }, true);
window.addEventListener('hashchange', route);

// ---------- live updates ----------
const typing = () => { const a = document.activeElement; return SLD || a && (a.tagName === 'INPUT' || a.tagName === 'SELECT'); };
async function refreshPrices(force) {
  try {
    await Engine.refreshLatest();
    if (force || Date.now() - Engine.st.at.vol > 3e5) await Engine.refreshVolumes();
  } catch (e) { if (force) toast('Price feed did not answer. Trying again soon.'); }
  try { trackDrops(); } catch (e) { console.error(e); }
  UI.fresh = true;
  if (force) { if (!typing()) render(); } else softRender(30);
}
async function refreshSync(force) {
  if (!S.topic) return;
  const before = UI.stAt;   // v37: the live stream may already have updated the state before this runs
  await Sync.refresh(S.topic);
  const st = Sync.state;
  try { adoptCfg(st); } catch (e) { console.error(e); }
  try { celebrateSales(st); } catch (e) { console.error(e); }
  try { notifyBuys(st); } catch (e) { console.error(e); }
  if (st && st.reply && st.reply.t > UI.lastReply && UI.lastReply) toast(st.reply.msg.slice(0, 160));
  if (st && st.reply) UI.lastReply = st.reply.t;
  UI.stAt = st && st.at;
  if (force) { if (!typing()) render(); } else if (st && st.at !== before) softRender(30);
}
setInterval(() => { if (!document.hidden) refreshPrices(false); }, 60000);
Sync.onLive = () => refreshSync(false);   // v37: Firebase pushes each change: fills show within seconds
setInterval(() => { if (!document.hidden) refreshSync(false); }, 20000);   // backup check every 20s (skipped while the live stream is up)
document.addEventListener('visibilitychange', () => { if (!document.hidden) { refreshPrices(false); refreshSync(false); } });

(async function start() {
  applyLook();
  Sync.cached();
  drawPending();
  try { await Engine.init(); }
  catch (e) { $('#view').innerHTML = '<div class="err">Could not load live prices: ' + esc(e.message) + '. Check your internet and reopen the app.</div>'; return; }
  try { trackDrops(); } catch (e) { console.error(e); }
  route();
  refreshSync(true);
  if ('serviceWorker' in navigator && (location.protocol === 'https:' || location.hostname === 'localhost')) navigator.serviceWorker.register('sw.js').catch(() => {});
  // iPhone keeps a Home Screen app paused instead of restarting it: check for a new version every time it comes back
  document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible') checkUpdate(true); });
  setInterval(() => checkUpdate(false), 15 * 60 * 1000);
})();
// ---------- updates ----------
async function checkUpdate(onOpen) {
  try {
    const t = await (await fetch('sw.js?u=' + Date.now(), { cache: 'no-store' })).text();
    const m = t.match(/const CACHE = '([^']+)'/); if (!m || m[1] === APP_V) return;
    if (navigator.serviceWorker) { const r = await navigator.serviceWorker.getRegistration(); if (r) r.update(); }
    const busy = document.activeElement && /INPUT|TEXTAREA|SELECT/.test(document.activeElement.tagName);
    const tried = sessionStorage.getItem('gpe-upd') === m[1];   // reload once per new version, never in a loop
    if (onOpen && !busy && !tried) { sessionStorage.setItem('gpe-upd', m[1]); location.reload(); return; }   // just opened: load the new version straight away
    if (!document.getElementById('upd')) { const b = document.createElement('button'); b.id = 'upd'; b.className = 'updbar'; b.textContent = 'New version ready, tap to update'; b.onclick = () => location.reload(); document.getElementById('app').appendChild(b); }
  } catch (e) { /* offline: try again later */ }
}
