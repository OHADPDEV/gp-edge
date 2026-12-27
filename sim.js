// Coffer v71: חשבון הדמיה (simulation account). Two pretend portfolios of 1b GP each, run by your PC on live prices.
// Display only: nothing here can place an offer in the game, and nothing here is counted in your own trades or profit.
'use strict';
const SIM = { d: null, tab: 'fast', all: false };
try { SIM.d = JSON.parse(localStorage.getItem('gpe-sim') || 'null'); SIM.tab = localStorage.getItem('gpe-simtab') || 'fast'; } catch (e) { /* private mode */ }
Sync.onSim = (d) => { SIM.d = d; try { localStorage.setItem('gpe-sim', JSON.stringify(d)); } catch (e) { /* storage full */ } if (UI.route === 'sim') softRender(150); };
const SIM_IC = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 3h6M10 3v6l-5.5 9.5A1.7 1.7 0 0 0 6 21h12a1.7 1.7 0 0 0 1.5-2.5L14 9V3M7.5 15h9"/></svg>';
const simPct = (a, b) => { const v = b ? a / b * 100 : 0; return (v > 0 ? '+' : '') + v.toFixed(2) + '%'; };
const simTot = (d) => ({ real: d.fast.real + d.month.real, start: d.fast.start + d.month.start, eq: d.fast.eq + d.month.eq });
const simCls = (v) => (v > 0 ? 'g' : v < 0 ? 'r' : 'mut');

function simChart(p) {
  const L = p.line.slice(); if (L.length < 2) return '<p class="note">The graph starts after the first hour.</p>';
  const w = 318, h = 110, v = L.map((x) => x[1] - p.start), mn = Math.min(0, ...v), mx = Math.max(0, ...v), sp = mx - mn || 1, t0 = L[0][0], ts = L[L.length - 1][0] - t0 || 1;
  const X = (t) => ((t - t0) / ts * w).toFixed(1), Y = (a) => (8 + (mx - a) / sp * (h - 16)).toFixed(1), xy = L.map((x, i) => X(x[0]) + ',' + Y(v[i])).join(' '), c = v[v.length - 1] >= 0 ? 'var(--green)' : 'var(--red)';
  return '<svg class="chart simch" viewBox="0 0 ' + w + ' ' + h + '" role="img" aria-label="Value compared with the start, now ' + FS(v[v.length - 1]) + '"><line x1="0" x2="' + w + '" y1="' + Y(0) + '" y2="' + Y(0) + '" stroke="var(--line)" stroke-dasharray="4 4"/><polygon points="' + X(t0) + ',' + Y(0) + ' ' + xy + ' ' + w + ',' + Y(0) + '" fill="' + c + '" fill-opacity=".12"/><polyline points="' + xy + '" fill="none" stroke="' + c + '" stroke-width="2.5" stroke-linejoin="round"/></svg>' +
    '<div class="row xs mut"><span>' + whenAt(t0) + '</span><span>' + whenAt(L[L.length - 1][0]) + '</span></div>';
}
function simOpen(t) {
  const sell = t.s !== 'buy', left = t.u - t.f, part = t.o.filter((o) => o[0] === 'b'), many = !sell && part.length + 0 > 1 || (!sell && t.k[0] === 'r');
  const line = t.s === 'back' ? 'Selling the parts back' : sell ? 'Selling ' + full(t.f) + ' of ' + full(t.u) + ' at ' + full(t.tg) : many ? 'Buying the parts for ' + full(t.u) : 'Buying ' + full(t.f) + ' of ' + full(t.u) + (part[0] ? ' at ' + full(part[0][4]) : '');
  const parts = many ? part.map((o) => esc(o[5]) + ' ' + full(o[3]) + '/' + full(o[2]) + ' at ' + F(o[4])).join(' · ') : '', now = sell ? t.w + t.rv - t.paid : null;
  return '<a class="srow simr" href="#/item/' + (t.k[0] === 'r' ? t.k : 'i' + t.k.slice(1)) + '"><div class="sr-l"><div class="sr-t">' + (t.k[0] === 'r' ? '<span class="sbadge">Combine</span> ' : '') + esc(t.n) + '</div><div class="sr-s">' + line + '</div>' + (parts ? '<div class="sr-d">' + parts + '</div>' : '') +
    '<div class="sr-d">' + (sell ? 'Paid ' + F(t.paid) + ' · if sold now ' + FS(now) : 'Goal ' + FS(t.x)) + ' · open for ' + ago(Math.max(0, Date.now() / 1000 - t.t0)).replace(' ago', '') + '</div></div><span class="pill ' + (sell ? 'mid' : '') + '">' + (sell ? 'Selling' : 'Buying') + '</span></a>';
}
const simDone = (x) => '<a class="srow simr" href="#/item/' + (x[7][0] === 'r' ? x[7] : 'i' + x[7].slice(1)) + '"><div class="sr-l"><div class="sr-t">' + esc(x[1]) + '</div><div class="sr-s">' + (x[2] ? full(x[2]) + ' sold · ' : '') + 'paid ' + F(x[3]) + ' · ' + T((x[0] - x[5]) / 60) + '</div><div class="sr-d">' + esc(x[6]) + ' · ' + whenAt(x[0]) + '</div></div><span class="pill ' + pillCls(x[4]) + '">' + FS(x[4]) + '</span></a>';
function simPort(p, k) {
  const now = Date.now() / 1000, end = p.opened + p.days * 86400, left = end - now, un = p.eq - p.start - p.real, at = p.line.filter((x) => x[0] <= end).pop(), st = (l, v, c) => '<div><span class="xs mut">' + l + '</span><b class="num ' + (c || '') + '">' + v + '</b></div>';
  let h = '<section class="card simhero"><div class="row"><h2>' + (k === 'fast' ? 'Fast trades' : 'One month') + '</h2><span class="xs mut">' + (left > 0 ? (left > 172800 ? Math.ceil(left / 86400) + ' days left' : T(left / 60) + ' left') : k === 'fast' ? 'day ' + (Math.floor((now - p.opened) / 86400) + 1) : 'finished') + '</span></div>' +
    '<div class="big ' + simCls(p.real) + '">' + FS(p.real) + '</div><div class="s mut">Profit from finished trades, after tax · ' + simPct(p.real, p.start) + '</div>' + simChart(p) +
    '<div class="simst">' + st('Worth if sold now', (p.eq / 1e6).toLocaleString('en-US', { minimumFractionDigits: 1, maximumFractionDigits: 1 }) + 'm') + st('Open trades now', FS(un), simCls(un)) + st('Money at work', F(p.eq - p.cash) + ' <span class="xs mut">' + Math.round((1 - p.cash / p.eq) * 100) + '%</span>') + st('Slots in use', p.slots + ' of 8') + st('Finished trades', p.n) + st('Made a profit', p.n ? Math.round(p.win / p.n * 100) + '%' : '–') + '</div>' +
    (k === 'fast' && left <= 0 && at ? '<p class="note" style="margin:0">First 24 hours: <b class="' + simCls(at[1] - p.start) + '">' + FS(at[1] - p.start) + '</b> in total value. It keeps going, one day at a time.</p>' : '') + '</section>';
  h += '<section class="card"><div class="row"><h2>Open now</h2><span class="xs mut">' + p.open.length + ' trades</span></div>' + (p.open.length ? p.open.slice().sort((a, b) => (b.s === 'buy' ? 0 : 1) - (a.s === 'buy' ? 0 : 1) || b.paid - a.paid).map(simOpen).join('') : '<p class="s mut" style="margin:0">' + (k === 'month' ? 'Looking for the next trade worth 300k or more.' : 'Looking for the next good trade.') + '</p>') + '</section>';
  if (p.daily.length) h += '<section class="card"><h2>Day by day</h2>' + p.daily.map((x) => '<div class="row s"><span>Day ' + (x[0] + 1) + ' <span class="mut">' + x[2] + ' trades, ' + x[3] + ' won</span></span><b class="num ' + simCls(x[1]) + '">' + FS(x[1]) + '</b></div>').join('') + '</section>';
  if (p.done.length) { const n = SIM.all ? 60 : 8; h += '<section class="card"><h2>Finished trades</h2>' + p.done.slice(0, n).map(simDone).join('') + (p.done.length > n ? '<button class="btn ghost small" data-act="simAll">Show more</button>' : '') + '</section>'; }
  if (p.log.length) h += '<section class="card"><h2>Latest moves</h2>' + p.log.slice(0, 12).map((x) => '<div class="simlog"><span class="xs mut num">' + hhmm(x[0]) + '</span><span class="s"><b>' + ({ offer: 'Offer placed', bought: 'Bought', sold: 'Sold', parts: 'Selling parts' }[x[1]] || x[1]) + '</b> ' + (x[3] ? full(x[3]) + ' × ' : '') + esc(x[2]) + (x[1] === 'sold' ? ' <b class="' + simCls(x[5]) + '">' + FS(x[5]) + '</b>' : '') + '<br><span class="xs mut">' + esc(x[6]) + '</span></span></div>').join('') + '</section>';
  return h;
}
function vSim() {
  const d = SIM.d; let h = '<div class="top"><div class="brand"><h1 dir="rtl" lang="he">חשבון הדמיה</h1></div><div class="tr">' + hdrTools() + '</div></div>';
  if (!d) return h + '<section class="card"><h2>Waiting for your PC</h2><p class="s mut" style="margin:0">' + (S.topic ? 'The simulation runs on your PC and shows up here on its own.' : 'Connect this device to your PC first, in Settings.') + '</p></section>';
  const late = Date.now() / 1000 - d.upto > 1800;
  h += '<p class="s mut" style="margin:0">Pretend GP on live prices. Nothing is bought in the game, and none of it counts in your own profit.' + (late ? ' <span class="r">Last update ' + whenAt(d.upto) + ': is your PC on? It catches up on its own.</span>' : ' Prices up to ' + hhmm(d.upto) + '.') + '</p>';
  h += '<div class="seg simseg">' + [['fast', '24 hours'], ['month', 'One month']].map(([k, l]) => '<button data-act="simTab" data-k="' + k + '" class="' + (SIM.tab === k ? 'on' : '') + '" aria-pressed="' + (SIM.tab === k) + '">' + l + ' <b class="num">' + FS(d[k].real) + '</b></button>').join('') + '</div>';
  return h + simPort(d[SIM.tab], SIM.tab) + '<section class="card"><h2>How it works</h2><p class="note" style="margin:0">Each portfolio started with 1b and has its own 8 slots and buy limits. An offer fills only from trades that really happened at its price or better, and gets only part of them. GE tax is taken off every sale. Every 5 minutes it updates its prices: it raises a buy offer while the trade still pays, and drops it when the profit is gone. An offer that stops filling is not waited for: it sells what it got, finishes only the sets already started, and moves to the next trade. Slow items get a little longer. Items over 1m get a slightly better offer to be first in line. If expensive items suddenly fall, it stops buying them. Items that already made you money get a small push up the list. ' +
    (SIM.tab === 'fast' ? 'It takes trades that should make 300k or more and be done within about 3 hours, the ones that earn the most per slot and hour first.' : 'It takes the same kind of quick trades with smaller positions (up to 100m each), puts the profit back to work, and closes everything by day 30. Holding items and waiting for them to rise lost money in 4 of the 5 past months tested, so it trades the gap between buy and sell prices instead.') + '</p></section>';
}
ACT.simTab = (el) => { SIM.tab = el.dataset.k; SIM.all = false; try { localStorage.setItem('gpe-simtab', SIM.tab); } catch (e) { /* ignore */ } render(); };
ACT.simAll = () => { SIM.all = true; render(); };
ACT.simGo = () => { UI.acctOpen = false; if (location.hash === '#/sim') render(); else location.hash = '#/sim'; };
const _renderSim = render;
render = function () {
  if (UI.route !== 'sim') return _renderSim();
  const v = $('#view'), nav = $('#nav'); document.body.classList.toggle('simple', !!S.simple);
  if (nav.dataset.mode !== (S.simple ? 's' : 'f')) { nav.innerHTML = S.simple ? NAV_SIMPLE : NAV_FULL; nav.dataset.mode = S.simple ? 's' : 'f'; }
  try { v.innerHTML = vSim(); } catch (e) { v.innerHTML = '<div class="err">Something went wrong: ' + esc(e.message) + '</div>'; console.error(e); }
  nav.querySelectorAll('a').forEach((a) => a.classList.remove('on')); try { tidyScreen(); } catch (e) { console.error(e); }
};
// the account list (top left on the phone, left side on the desktop) gets a חשבון הדמיה entry
const simBtn = (cls, ic) => { const t = SIM.d ? simTot(SIM.d) : null; return '<button class="' + cls + (UI.route === 'sim' ? ' on' : '') + '" data-act="simGo" role="menuitem" title="חשבון הדמיה: pretend GP"><span class="av simav" style="width:' + ic + 'px;height:' + ic + 'px">' + SIM_IC + '</span><span class="' + (cls ? 'acct-t' : 'rl-t') + '"><b dir="rtl">חשבון הדמיה</b><small>Pretend GP' + (t ? ' · <span class="' + simCls(t.real) + '">' + FS(t.real) + '</span>' : '') + '</small></span></button>'; };
const _acctMiniSim = acctMini;
acctMini = function () { const h = _acctMiniSim(), i = h.indexOf('</div>', h.lastIndexOf('class="acct-o')); if (!UI.acctOpen) return h; const j = h.lastIndexOf('</button>', h.indexOf('acct-pics') > 0 ? h.indexOf('acct-pics') : h.length); return j < 0 ? h : h.slice(0, j + 9) + simBtn('acct-o', 30) + h.slice(j + 9); };
const _acctSetSim = ACT.acctSet;
ACT.acctSet = (el) => { _acctSetSim(el); if (UI.route === 'sim') location.hash = '#/now'; };
