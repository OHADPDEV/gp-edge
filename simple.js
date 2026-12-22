// Coffer v29: the simple layout (Robinhood style). A few big numbers, clean rows, one main button.
// Every screen keeps an "Advanced" way into the full detail screens from app.js, nothing is removed.
// Loaded after app.js; it swaps in simple versions of Home, Trades and the item page while S.simple is on.

// What worked for Ohad, from his own GE history (July to 22 Dec 2026, 1,024 trades) and his FlipFinder journal,
// matched against the wiki price graphs on 22.12.2026.
const REC = {
  combo: 'Your combos and sets win 83% of the time. Your plain flips win 33%.',
  fast: 'Combos you finished within an hour: 11 of 11 made money.',
  top: 'Selling in the top 30% of the day\'s price range: 93% made money. Selling in the bottom 40%: 32%.',
  hold: 'Trades held longer than a day lost 82m in total.'
};
if (S.simple == null) { S.simple = true; save(); }
UI.adv = UI.adv || {};

// ---------- small pieces ----------
// where a price sits in the last 24 hours: 0 = the day's low, 1 = the day's high
function pos24(id, price) {
  const hs = hist7(id); if (!hs || hs.err) return null;
  const all = hs.hi.concat(hs.lo).map((x) => x.p); if (all.length < 6) return null;
  const lo = Math.min(...all), hi = Math.max(...all);
  return { pos: (price - lo) / Math.max(1, hi - lo), lo, hi };
}
// how well a trade matches what has made Ohad money
function fitsRecord(c) {
  const good = [], bad = [];
  if (c.cat === 'combine') good.push('Combo: your best kind of trade'); else if (c.cat === 'flips') bad.push('Plain flip: yours win only 1 in 3');
  if (c.t1 <= 60) good.push('Done in about ' + T(c.t1)); else bad.push('Takes about ' + T(c.t1) + ': yours lose money after an hour');
  if (c.risky && c.risky.length) bad.push(c.risky[0]);
  return { good, bad, score: (c.cat === 'combine' ? 3 : 0) + (c.t1 <= 60 ? 2 : 0) - bad.length };
}
function miniSpark(id) {
  const hs = hist7(id); if (!hs || hs.hi.length < 3) return '<span class="ssp"></span>';
  const v = hs.hi.map((x) => x.p), mn = Math.min(...v), mx = Math.max(...v), sp = mx - mn || 1, w = 64, h = 26;
  const up = v[v.length - 1] >= v[0], xy = v.map((p, i) => (i / (v.length - 1) * w).toFixed(1) + ',' + (h - 3 - (p - mn) / sp * (h - 6)).toFixed(1)).join(' ');
  return '<svg class="ssp" viewBox="0 0 ' + w + ' ' + h + '" aria-hidden="true"><polyline points="' + xy + '" fill="none" stroke="' + (up ? 'var(--green)' : 'var(--red)') + '" stroke-width="1.8" stroke-linejoin="round"/></svg>';
}
// one clean row: name and a short line on the left, small graph and a value pill on the right
const shortName = (c) => finalName(c).replace(/^Combining /, '');
function sRow(o) {
  return '<a class="srow" href="' + o.href + '"><div class="sr-l"><div class="sr-t">' + esc(o.t) + (o.badge ? ' <span class="sbadge">' + o.badge + '</span>' : '') + '</div><div class="sr-s">' + o.s + '</div></div>' +
    (o.id ? miniSpark(o.id) : '') + '<span class="pill ' + (o.cls || '') + '">' + o.v + '</span></a>';
}
function sHead(t, link) { return '<div class="shead"><h2>' + t + '</h2>' + (link || '') + '</div>'; }
const pillCls = (v) => (v >= 0 ? 'up' : 'down');

// ---------- Home ----------
const _vNowFull = vNow;
function vNowSimple() {
  const s = stats(UI.period > 3 ? 0 : UI.period), m = money(), st = Sync.cached();
  let h = '<div class="top"><div class="brand"><img class="logo" src="icons/logo-coin.png" alt=""><div><h1>Coffer</h1>' + liveLine() + '</div></div><div class="tr">' + wrench() + '</div></div>';
  // the big number
  h += '<section class="shero" aria-label="Your profit"><div class="xs mut">' + ['Profit today', 'Profit this week', 'Profit this month', 'Profit this year'][UI.period > 3 ? 0 : UI.period] + '</div>' +
    '<div class="sbig ' + (s && s.p < 0 ? 'r' : 'g') + '">' + (s ? FS(s.p) : '–') + '</div>' +
    '<div class="s mut">' + (m.stack ? 'Stack ' + F(m.stack) + ' · free to use <span class="g">' + F(m.free) + '</span>' : 'Set your GP stack in Trades') + (s ? ' · ' + s.n + ' sale' + (s.n === 1 ? '' : 's') : '') + '</div>' +
    (s && s.pts.length > 1 ? spark(s.pts, 96, s.p >= 0 ? '#5BD68A' : '#FF8A7A', true) : '<div class="sflat"></div>') +
    '<div class="sper">' + ['1D', '1W', '1M', '1Y'].map((l, i) => '<button class="' + ((UI.period > 3 ? 0 : UI.period) === i ? 'on' : '') + '" data-act="period" data-i="' + i + '">' + l + '</button>').join('') + '</div></section>';
  // what you are in right now
  h += comboRows();
  const held = st ? [...new Set([...(st.open || []).map((o) => o.it), ...(st.hold || []).map((x) => x.k)])].map((id) => ({ id, pos: posFor([id]) })).filter((x) => x.pos && !comboOf(x.id)) : [];
  if (held.length) h += '<section>' + sHead('Your positions', '<a class="s gold" href="#/trades">All trades</a>') + held.slice(0, 6).map((x) => {
    const pz = x.pos; return sRow({ href: '#/item/i' + x.id, id: x.id, t: Engine.name(x.id), s: pz.held ? 'You hold ' + full(Math.round(pz.held * 100) / 100) + ' · paid ' + F(pz.cost / pz.held) : 'Buy offer waiting', v: pz.held ? FS(pz.unreal) : 'offer', cls: pz.held ? pillCls(pz.unreal) : '' });
  }).join('') + '</section>';
  // picks that match what makes you money
  const best = bestMoves().map((x) => Object.assign(x, { fit: fitsRecord(x.c) })).sort((a, b) => b.fit.score - a.fit.score || b.score - a.score).slice(0, 6);
  h += '<section>' + sHead('Picks for you', '<a class="s gold" href="#/discover">See all</a>') +
    (best.length ? best.map((x) => sRow({ href: '#/item/' + x.c.key, id: x.c.outs[0].id, t: shortName(x.c), badge: x.fit.bad.length ? '' : 'Fits you', s: (x.c.cat === 'combine' ? 'Combo' : 'Flip') + ' · ~' + T(x.c.t1) + ' · buy ' + F(x.c.cost), v: FS(x.p.total), cls: 'up' })).join('')
      : '<p class="s mut">Nothing safe fits right now. Check again in a few minutes.</p>') +
    '<p class="xs mut" style="margin:6px 2px 0">Sorted by what has made you money: combos first, done within an hour.</p></section>';
  h += '<button class="btn ghost small sadv" data-act="advHome">Advanced home</button>';
  return h;
}
vNow = function () { return S.simple && !UI.advHome ? vNowSimple() : (S.simple ? '<button class="btn ghost small sadv" data-act="advHome">Simple home</button>' : '') + _vNowFull(); };

// ---------- Discover: Combine, Flips and Skilling in one tab ----------
function vDiscover() {
  const cat = S.dcat || 'combine', rows = withRanks(cat, picks(cat)), N = S.showN || 25, shown = rows.slice(0, N);
  let h = '<div class="top"><div><h1>Discover</h1>' + liveLine() + '</div><div class="tr">' + wrench() + '</div></div>' + searchBar() +
    '<div class="seg in sseg">' + [['combine', 'Combine'], ['flips', 'Flips'], ['skilling', 'Skilling']].map(([k, l]) => '<button class="' + (cat === k ? 'on' : '') + '" data-act="dcat" data-v="' + k + '">' + l + '</button>').join('') + '</div>' +
    '<div class="row" style="gap:8px"><div class="chips">' + [[1, 'Most profit'], [0, 'Best for me'], [2, 'Fastest']].map(([v, l]) => '<button class="chip ' + (S.sort === v ? 'on' : '') + '" data-act="sort" data-v="' + v + '">' + l + '</button>').join('') + '</div>' +
    '<button class="chip ' + (UI.showF ? 'on' : '') + '" data-act="showF">Filters' + (S.filt ? ' (on)' : '') + '</button></div>';
  if (UI.showF) h += filterBar() + filterPanel();
  if (cat === 'flips') h += '<p class="xs mut" style="margin:0">' + REC.combo + '</p>';
  h += '<section class="slist">' + (shown.length ? shown.map((x, i) => { const f = fitsRecord(x.c); return sRow({ href: '#/item/' + x.c.key, id: i < 12 ? x.c.outs[0].id : 0, t: shortName(x.c), badge: !f.bad.length ? 'Fits you' : isRisky(x) ? 'Riskier' : '', s: 'Buy ' + F(x.c.cost) + ' · sell ' + F(x.c.sell) + ' · ~' + T(x.c.t1), v: FS(x.p.total), cls: 'up' }); }).join('')
    : '<div class="empty">Nothing ' + (S.filt ? 'fits your filters' : 'profitable') + ' right now.</div>') + '</section>';
  if (rows.length > N) h += '<button class="btn ghost small" data-act="showN" data-v="' + (N + 25) + '">Show more (' + (rows.length - N) + ')</button>';
  return h;
}

// ---------- item page ----------
const _vItemFull = vItem;
function vItemSimple(key) {
  if (UI.hr == null) UI.hr = 0;   // simple view opens on the last 24 hours: Ohad holds a day at most
  const c = key[0] === 'i' ? null : Engine.byKey(key), id = c ? c.outs[0].id : +key.slice(1), p = Engine.price(id), fav = S.favs.includes(c ? c.key : 'i' + id);
  let h = '<div class="top"><button class="back" data-act="back" aria-label="Back">' + ICON.back + '</button><span class="s mut">' + (p ? 'Prices ' + ago(p.fresh) : '') + '</span>' +
    '<button class="star ' + (fav ? 'on' : '') + '" data-act="fav" data-k="' + (c ? c.key : 'i' + id) + '" aria-label="Favourite" aria-pressed="' + fav + '">' + ICON.star + '</button></div>';
  h += '<div class="stitle"><h1>' + esc(c ? shortName(c) : Engine.name(id)) + '</h1><div class="s mut">' + (c ? esc(howTo(c)) : 'Plain item') + '</div></div>';
  if (c) h += '<div class="sbig ' + (c.profit >= 0 ? 'g' : 'r') + '">' + FS(c.profit) + '</div><div class="s mut" style="margin-top:-6px">profit each, after tax · about ' + T(c.t1) + ' to fill</div>';
  else if (p) h += '<div class="sbig">' + full(p.sell) + '</div><div class="s mut" style="margin-top:-6px">sell price · ' + F(p.vol) + ' trades an hour</div>';
  h += histCard(id);
  if (p) {
    const buy = c ? c.cost : p.buy, sell = c ? c.sell : p.sell;
    h += '<div class="grid3 sstats"><div><div class="xs mut">Buy at</div><div class="num">' + full(buy) + '</div></div><div><div class="xs mut">Sell at</div><div class="num">' + full(sell) + '</div></div><div><div class="xs mut">Time</div><div class="num">' + (c ? '~' + T(c.t1) : F(p.vol) + '/h') + '</div></div></div>';
    // when to sell, from where the price sits today
    const z = pos24(id, p.high || p.sell);
    const zt = !z ? '' : z.pos >= 0.7 ? '<span class="g">Good time to sell:</span> the price is near the top of today\'s range.' : z.pos < 0.4 ? '<span class="r">Low right now:</span> the price is near the bottom of today\'s range. If you hold it, wait to sell.' : 'The price is in the middle of today\'s range.';
    const f = c ? fitsRecord(c) : null;
    h += '<section class="card sfit"><h2>How this fits your record</h2>' + (f ? f.good.map((x) => '<div class="s"><span class="g">&#10003;</span> ' + esc(x) + '</div>').join('') + f.bad.map((x) => '<div class="s"><span class="r">!</span> ' + esc(x) + '</div>').join('') : '') +
      (zt ? '<div class="s">' + zt + '</div>' : '') + '<p class="xs mut" style="margin:0">' + REC.top + '</p></section>';
  }
  const oc = c ? null : openCombos().find((x) => x.real.some((y) => y.id === id));
  const mine = c ? combosNow().find((x) => x.c.key === c.key) : null;   // an open combo: show the part-by-part card with the ready graph
  h += mine ? comboTradeCard(mine) : myTradeCard(oc ? Object.assign(myTrade(oc.c) || {}, { title: oc.c.name }) : myTrade(c, id));
  const pz = posFor(c ? cardIds(c) : [id]);
  if (pz && !c) h += '<section class="card">' + posMain(id, pz, false) + '</section>';
  h += '<div class="btns"><button class="btn" data-act="advItem" data-k="' + key + '">' + (c ? 'Steps and offers' : 'Full details') + '</button>' + (c ? '<button class="btn ghost" style="flex:0 0 auto" data-act="placed" data-k="' + c.key + '">I placed it</button>' : '') + '</div>';
  return h;
}
vItem = function (key) {
  if (S.simple && !UI.adv[key]) return vItemSimple(key);
  return (S.simple ? '<button class="btn ghost small sadv" data-act="advItem" data-k="' + key + '">Back to simple view</button>' : '') + _vItemFull(key);
};

// ---------- Trades ----------
const _vTradesFull = vTrades;
function recordCard() {
  const sales = allTx().filter((x) => x.s === 's' && x.pr != null); if (!sales.length) return '';
  const tot = sales.reduce((a, x) => a + x.pr, 0), win = sales.filter((x) => x.pr > 0).length, best = sales.reduce((a, x) => (x.pr > a.pr ? x : a)), worst = sales.reduce((a, x) => (x.pr < a.pr ? x : a));
  return '<section class="card"><h2>Your record</h2><div class="grid3 sstats"><div><div class="xs mut">Sales</div><div class="num">' + sales.length + '</div></div><div><div class="xs mut">Made money</div><div class="num">' + Math.round(win / sales.length * 100) + '%</div></div><div><div class="xs mut">Average</div><div class="num ' + (tot >= 0 ? 'g' : 'r') + '">' + FS(tot / sales.length) + '</div></div></div>' +
    '<div class="s">Best: <b>' + esc(Engine.name(best.id)) + '</b> <span class="g">' + FS(best.pr) + '</span> · Worst: <b>' + esc(Engine.name(worst.id)) + '</b> <span class="r">' + FS(worst.pr) + '</span></div>' +
    '<details><summary class="s gold">What has worked for you</summary><ul class="s" style="margin:6px 0 0;padding-left:18px;line-height:1.5"><li>' + REC.combo + '</li><li>' + REC.fast + '</li><li>' + REC.top + '</li><li>' + REC.hold + '</li></ul></details></section>';
}
function vTradesSimple() {
  const st = Sync.cached(), s = stats(0);
  let h = '<div class="top"><h1>Trades</h1><div class="tr"><button class="btn small" data-act="add">' + (UI.add ? 'Close' : '+ Add') + '</button>' + wrench() + '</div></div>';
  if (UI.add) h += addForm();
  if (!S.topic) return h + noTopicCard('Your trade list');
  if (!st) return h + '<div class="empty">Waiting for the first update from your PC watcher.</div>';
  const tx = allTx(), real = tx.filter((x) => x.s === 's' && x.pr != null).reduce((a, x) => a + x.pr, 0);
  h += '<section class="shero"><div class="xs mut">Profit today</div><div class="sbig ' + (s && s.p < 0 ? 'r' : 'g') + '">' + (s ? FS(s.p) : '–') + '</div><div class="s mut">Since reset ' + FS(real) + ' · since ' + sinceTxt() + '</div></section>';
  const ms = missList(); if (ms.length) h += '<section class="needs"><h2>Needs details (' + ms.length + ')</h2>' + ms.map((m) => missCard(m, false)).join('') + '</section>';
  h += comboRows();
  const ids = [...new Set([...(st.open || []).map((o) => o.it), ...(st.hold || []).map((x) => x.k)])].map((id) => ({ id, pos: posFor([id]) })).filter((x) => x.pos);
  h += '<section>' + sHead('Positions (' + ids.length + ')') + (ids.length ? ids.map((x) => {
    const pz = x.pos, cb = comboOf(x.id);
    return sRow({ href: '#/item/i' + x.id, id: x.id, t: Engine.name(x.id), badge: cb ? 'part of ' + esc(cb.c.name) : '', s: pz.held ? 'You hold ' + full(Math.round(pz.held * 100) / 100) + ' · paid ' + F(pz.cost / pz.held) + (pz.offers.length ? ' · offer open' : '') : 'Buy offer waiting · ' + pz.offers.map((o) => full(o.g || 0) + ' of ' + full(o.q)).join(', '), v: pz.held ? FS(pz.unreal) : 'offer', cls: pz.held ? pillCls(pz.unreal) : '' });
  }).join('') : '<p class="s mut">Nothing bought or waiting.</p>') + '</section>';
  h += recordCard();
  const n = UI.txn || 15;
  h += '<section class="card"><h2>History</h2>' + (tx.length ? txList(tx.slice(0, n), true) + (tx.length > n ? '<button class="btn ghost small" data-act="txMore">Show more</button>' : '') : '<p class="s mut">Nothing yet.</p>') + '</section>';
  h += '<button class="btn ghost small sadv" data-act="advTrades">Advanced trades view (slots, limits, edits)</button>';
  return h;
}
vTrades = function () { return S.simple && !UI.advTrades ? vTradesSimple() : (S.simple ? '<button class="btn ghost small sadv" data-act="advTrades">Simple trades view</button>' : '') + _vTradesFull(); };

// ---------- navigation ----------
const NAV_FULL = $('#nav').innerHTML;
const NAV_SIMPLE = '<a href="#/now" data-tab="now"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 10.5 12 3l9 7.5V20a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z"/></svg>Home</a>' +
  '<a href="#/discover" data-tab="discover"><svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/></svg>Discover</a>' +
  '<a href="#/trades" data-tab="trades"><svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="4" width="18" height="16" rx="2"/><path d="M7 9h10M7 13h6M7 17h8"/></svg>Trades</a>' +
  '<a href="#/settings" data-tab="settings"><svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="3"/><path d="M12 2v3M12 19v3M2 12h3M19 12h3M4.9 4.9l2.1 2.1M17 17l2.1 2.1M4.9 19.1 7 17M17 7l2.1-2.1"/></svg>Settings</a>';
const _render = render;
render = function () {
  const nav = $('#nav'), want = S.simple ? NAV_SIMPLE : NAV_FULL; document.body.classList.toggle('simple', !!S.simple);
  if (nav.dataset.mode !== (S.simple ? 's' : 'f')) { nav.innerHTML = want; nav.dataset.mode = S.simple ? 's' : 'f'; }
  if (UI.route === 'discover') {
    const v = $('#view');
    try { v.innerHTML = vDiscover(); } catch (e) { v.innerHTML = '<div class="err">Something went wrong: ' + esc(e.message) + '</div>'; console.error(e); }
    if (UI.q) showSug();
  } else _render();
  if (S.simple) {
    const on = ['combine', 'flips', 'skilling', 'discover', 'item'].includes(UI.route) ? 'discover' : ['stuck', 'rescue'].includes(UI.route) ? 'trades' : UI.route;
    nav.querySelectorAll('a').forEach((a) => a.classList.toggle('on', a.dataset.tab === on));
  }
};
Object.assign(ACT, {
  advHome: () => { UI.advHome = !UI.advHome; render(); window.scrollTo(0, 0); },
  advTrades: () => { UI.advTrades = !UI.advTrades; render(); window.scrollTo(0, 0); },
  advItem: (el) => { const k = el.dataset.k; UI.adv[k] = !UI.adv[k]; render(); window.scrollTo(0, 0); },
  dcat: (el) => { S.dcat = el.dataset.v; S.showN = 25; save(); render(); },
  showF: () => { UI.showF = !UI.showF; render(); },
  simpleSw: () => { S.simple = !S.simple; save(); UI.advHome = UI.advTrades = false; render(); toast(S.simple ? 'Simple layout on' : 'Full layout on'); }
});

// ---------- settings: the layout switch ----------
const _vSettingsFull = vSettings;
vSettings = function () {
  const sw = '<section class="card" aria-label="Layout" style="gap:0"><div class="set"><div><div class="t">Simple layout</div><div class="d">Clean screens with the main numbers only. Every item and screen still has an Advanced button for all the details.</div></div><button class="sw" role="switch" aria-checked="' + !!S.simple + '" aria-label="Simple layout" data-act="simpleSw"></button></div></section>';
  const full = _vSettingsFull(), i = full.indexOf('<section');
  return i < 0 ? full + sw : full.slice(0, i) + sw + full.slice(i);
};
// combos you are making, one clean row each (the full part-by-part card is on the item page)
function comboRows() {
  const combos = combosNow(); if (!combos.length) return '';
  return '<section>' + sHead('Your combos') + combos.map((x) => {
    const t = myTrade(x.c), ready = !x.missing.length, v = t ? t.total : 0;
    return sRow({ href: '#/item/' + x.c.key, t: x.c.name, badge: ready ? 'Ready' : '', s: ready ? '<b class="gold">Combine and sell at ' + F(x.c.sell) + '</b>' : 'Still to buy: ' + esc(x.missing.map((y) => y.label.replace(/ \(.*\)$/, '')).join(', ')), v: FS(v), cls: pillCls(v) });
  }).join('') + '</section>';
}
