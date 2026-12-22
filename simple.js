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
  h += staleNote() + moodBanner();
  // the big number
  h += '<section class="shero" aria-label="Your profit"><div class="xs mut">' + ['Profit today', 'Profit this week', 'Profit this month', 'Profit this year'][UI.period > 3 ? 0 : UI.period] + '</div>' +
    '<div class="sbig ' + (s && s.p < 0 ? 'r' : 'g') + '">' + (s ? FS(s.p) : '–') + '</div>' +
    '<div class="s mut">' + (m.stack ? 'Stack ' + F(m.stack) + ' · free to use <span class="g">' + F(m.free) + '</span>' : 'Set your GP stack in Trades') + (s ? ' · ' + s.n + ' sale' + (s.n === 1 ? '' : 's') : '') + '</div>' +
    (s && s.pts.length > 1 ? spark(s.pts, 96, s.p >= 0 ? '#5BD68A' : '#FF8A7A', true) : '<div class="sflat"></div>') +
    '<div class="sper">' + ['1D', '1W', '1M', '1Y'].map((l, i) => '<button class="' + ((UI.period > 3 ? 0 : UI.period) === i ? 'on' : '') + '" data-act="period" data-i="' + i + '">' + l + '</button>').join('') + '</div></section>';
  h += hourTiles() + winLossCard();
  // what you are in right now
  h += comboRows();
  const held = st ? [...new Set([...(st.open || []).map((o) => o.it), ...(st.hold || []).map((x) => x.k)])].map((id) => ({ id, pos: posFor([id]) })).filter((x) => x.id > 0 && x.pos && !comboOf(x.id)) : [];
  if (held.length) h += '<section>' + sHead('Your positions', '<a class="s gold" href="#/trades">All trades</a>') + held.slice(0, 6).map((x) => {
    const pz = x.pos; return sRow({ href: '#/item/i' + x.id, id: x.id, t: Engine.name(x.id), s: pz.held ? 'You hold ' + full(Math.round(pz.held * 100) / 100) + ' · paid ' + F(pz.cost / pz.held) : 'Buy offer waiting', v: pz.held ? FS(pz.unreal) : 'offer', cls: pz.held ? pillCls(pz.unreal) : '' });
  }).join('') + '</section>';
  // picks that match what makes you money
  // v32: "More options" keeps loading picks as you scroll: the safe ones first, then everything else profitable (marked Riskier)
  const N = UI.homeN || 6, safe = bestMoves().map((x) => Object.assign(x, { fit: fitsRecord(x.c) })).sort((a, b) => b.fit.score - a.fit.score || b.score - a.score);
  let pool = safe;
  if (N > safe.length) { const seen = new Set(safe.map((x) => x.c.key)); pool = safe.concat(picks('combine').concat(picks('flips')).filter((x) => !seen.has(x.c.key)).sort((a, b) => b.score - a.score).map((x) => Object.assign(x, { fit: fitsRecord(x.c), extra: true }))); }
  const best = pool.slice(0, N);
  h += '<section>' + sHead('Picks for you', '<a class="s gold" href="#/discover">See all</a>') +
    (best.length ? best.map((x, i) => sRow({ href: '#/item/' + x.c.key, id: i < 12 ? x.c.outs[0].id : 0, t: shortName(x.c), badge: x.extra && isRisky(x) ? 'Riskier' : x.fit.bad.length ? '' : 'Fits you', s: (x.c.cat === 'combine' ? 'Combo' : 'Flip') + ' · ~' + T(x.c.t1) + ' · buy ' + F(x.c.cost), v: FS(x.p.total), cls: 'up' })).join('')
      : '<p class="s mut">Nothing safe fits right now. Check again in a few minutes.</p>') +
    (N < safe.length + 1 || pool.length > N ? '<button class="btn ghost smore" data-act="homeMore" data-auto="1">More options</button>' : '') +
    '<p class="xs mut" style="margin:6px 2px 0">Sorted by what has made you money: combos first, done within an hour.' + (N > safe.length ? ' After the ' + safe.length + ' safe picks come the rest, riskier ones marked.' : '') + '</p></section>';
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
  if (rows.length > N) h += '<button class="btn ghost smore" data-act="showN" data-v="' + (N + 25) + '" data-auto="1">More options (' + (rows.length - N) + ' more)</button>';
  return h;
}

// ---------- v39: two sell prices: Predicted (where the price is heading in the next minutes) and Fast (sell now) ----------
// Ohad: the price you can sell at right now can be low while the last trade was higher and the price is climbing.
// Predicted reads the last 3 hours in 5-minute steps: the trend of the last 90 minutes, the latest real trade and how often
// the price has touched each level, then projects 30 minutes ahead (never above the recent top). Fast = today's live price.
function hist5(id) {
  const k = id + '|5m', c = HCACHE[k];
  if (!c || (c.at && !c.loading && Date.now() - c.at > 3e5)) {
    HCACHE[k] = { loading: true, d: c && c.d };
    loadHist(id, '5m').then((d) => { HCACHE[k] = { d, at: Date.now() }; if (UI.route === 'item' && !typing()) render(); })
      .catch((e) => { HCACHE[k] = { err: e.message, at: Date.now() }; });
  }
  const d = (HCACHE[k] || {}).d; if (!d) return null;
  const now = Date.now() / 1000;
  return d.filter((x) => x.avgHighPrice && now - x.timestamp <= 3 * 3600).map((x) => ({ p: x.avgHighPrice, t: x.timestamp, v: x.highPriceVolume || 0 }));
}
function trendOf(pts, mins) {   // straight-line fit over the last `mins` minutes: gp per minute, and % per hour
  const now = Date.now() / 1000, a = pts.filter((x) => now - x.t <= mins * 60); if (a.length < 4) return { slope: 0, pct: 0, n: a.length };
  const xs = a.map((x) => (x.t - now) / 60), ys = a.map((x) => x.p), mx = xs.reduce((s, v) => s + v, 0) / xs.length, my = ys.reduce((s, v) => s + v, 0) / ys.length;
  let num = 0, den = 0; for (let i = 0; i < xs.length; i++) { num += (xs[i] - mx) * (ys[i] - my); den += (xs[i] - mx) ** 2; }
  const slope = den ? num / den : 0; return { slope, pct: my ? slope * 60 / my * 100 : 0, n: a.length, level: my + slope * (0 - mx) };
}
function sellTiers(id, baseCost, outQty) {
  const p = Engine.price(id); if (!p) return null;
  const H5 = hist5(id), H = hist7(id);
  if (!H5 && !H) return { loading: true };
  const q = outQty || 1, prof = (T0) => (T0 - Engine.tax(T0)) * q - baseCost;
  const fast = Math.round(p.sell), dump = Math.round(p.low);
  const pts = H5 && H5.length >= 6 ? H5 : (H ? H.hi : []);
  const t90 = trendOf(pts, 90), t30 = trendOf(pts, 30), now = Date.now() / 1000;
  const lastTrade = p.high, lastAge = now - ((Engine.st.latest[id] || {}).highTime || 0);   // the newest real instant-buy trade
  const recent = pts.filter((x) => now - x.t <= 20 * 60).map((x) => x.p), level = Math.max(recent.length ? recent.reduce((s, v) => s + v, 0) / recent.length : fast, fast);
  const topRecent = Math.max(...pts.map((x) => x.p), lastTrade), top24 = H && H.hi.length ? pctl(H.hi, 0.95) : topRecent;
  const cap = Math.max(topRecent, top24) * 1.003;
  const climbing = t90.slope > 0 && t30.slope >= 0;
  let pred = level, why = [];
  if (climbing) { pred = level + t90.slope * 30; why.push('up ' + t90.pct.toFixed(1) + '% an hour lately'); }
  let byTrade = false;   // when falling, one high trade is a blip, not a target
  if (lastAge < 900 && lastTrade > pred && lastTrade > fast && (t90.slope >= 0 || t30.slope > 0)) { pred = lastTrade; byTrade = true; why.push('last trade ' + F(lastTrade) + ' ' + T(lastAge / 60) + ' ago'); }
  pred = Math.round(Math.max(fast, Math.min(pred, cap)));
  if (!why.length && pred > fast) why.push('trading around ' + F(level) + ' in the last 20 min');
  if (pred > fast && pred - fast < fast * 0.0015) pred = fast;   // a tiny edge is not worth waiting for
  const touched = pts.length ? shareOf(pts, (x) => x.p >= pred) : 0;
  let mins = pred <= fast ? 0 : climbing && t90.slope > 0 ? (pred - level) / t90.slope : touched > 0 ? 5 / touched : 90;
  if (byTrade && pred <= lastTrade) mins = Math.min(mins, touched > 0 ? 5 / touched : 20, 30);   // it already traded there minutes ago
  mins = pred <= fast ? 0 : Math.max(5, Math.min(120, mins));
  let conf = 0; if (climbing) conf++; if (t30.slope > 0) conf++; if (lastAge < 900 && lastTrade >= pred) conf++; if (touched >= 0.25) conf++; if (p.v5m >= 2) conf++;
  const confTxt = pred <= fast ? '' : conf >= 4 ? 'High' : conf >= 2 ? 'Medium' : 'Low';
  const predT = { k: 'pred', l: 'Predicted', p: pred, pr: prof(pred), txt: pred <= fast ? 'minutes' : '~' + T(mins), conf: confTxt, why: why.join(' · '), mins };
  const fastT = { k: 'fast', l: 'Fast', p: fast, pr: prof(fast), txt: 'minutes', dump, dumpPr: prof(dump) };
  return { rising: climbing, t90, t30, flat: pred <= fast, list: [predT, fastT] };
}
function tiersCard(st, note) {
  if (!st) return '';
  if (st.loading) return '<section class="card"><h2>Sell prices</h2><p class="s mut" style="margin:0">Reading the last 3 hours of trades…</p></section>';
  const [pr, fa] = st.list, gain = pr.pr - fa.pr;
  return '<section class="card stiers"><div class="row"><h2>Sell prices</h2>' + (st.rising ? '<span class="tag safe">Price climbing</span>' : st.t90 && st.t90.slope < 0 && st.t30 && st.t30.slope > 0 ? '<span class="tag safe">Bouncing back</span>' : st.t90 && st.t90.slope < 0 ? '<span class="tag warn">Price falling</span>' : '') + '</div>' +
    '<div class="stier rec"><div><div class="sr-t">Predicted' + (pr.conf ? ' <span class="sbadge">' + pr.conf + ' confidence</span>' : '') + '</div><div class="sr-s">' +
      (st.flat ? (st.t90 && st.t90.slope < 0 ? 'The price is falling: Fast is the best price now.' : 'No climb to wait for: Fast is the best price now.') : 'Likely in ' + pr.txt + (pr.why ? ' · ' + esc(pr.why) : '') + (gain > 0 ? ' · <span class="g">' + FS(gain) + ' more than Fast</span>' : '')) + '</div></div>' +
      '<div style="text-align:right"><div class="num" style="font-weight:700">' + full(pr.p) + '</div><div class="xs ' + (pr.pr >= 0 ? 'g' : 'r') + '">' + FS(pr.pr) + ' profit</div></div></div>' +
    '<div class="stier"><div><div class="sr-t">Fast</div><div class="sr-s">Sells in minutes at today\'s live price. Use it for a quick flip, or to free the slot for a better trade.</div></div>' +
      '<div style="text-align:right"><div class="num" style="font-weight:700">' + full(fa.p) + '</div><div class="xs ' + (fa.pr >= 0 ? 'g' : 'r') + '">' + FS(fa.pr) + ' profit</div></div></div>' +
    '<p class="xs mut" style="margin:0">Dump it right away at ' + full(fa.dump) + ' (' + FS(fa.dumpPr) + '). ' + (note || 'After GE tax.') + ' Predicted is an estimate from the last 3 hours, not a promise: if it has not filled by then, drop to Fast.</p></section>';
}
// what to buy for a combo: every part with the price to put your buy offer at
function partsCard(c) {
  const parts = c.ins.filter((x) => !x.rune); if (parts.length < 2 && !c.fee) return '';
  return '<section class="card"><h2>What to buy</h2>' + parts.map((x) => '<div class="line s"><span>' + esc(x.label) + (x.qty > 1 && !/ x[0-9]/.test(x.label) ? ' x' + full(x.qty) : '') + '</span><span style="text-align:right"><b class="num">' + full(Math.round(x.p.buy * x.qty)) + '</b><br><span class="xs mut">right away ' + full(Math.round(x.p.high * x.qty)) + '</span></span></div>').join('') +
    (c.runeCost ? '<div class="line s"><span>Runes / fee</span><span class="num">' + full(Math.round(c.runeCost)) + '</span></div>' : '') +
    '<div class="line s" style="border-top:1px solid var(--line);padding-top:6px"><b>Total buy offers</b><b class="num">' + full(Math.round(c.cost)) + '</b></div>' +
    '<p class="xs mut" style="margin:0">Put each buy offer at the bold price. The small price buys it right away but costs more.</p></section>';
}

// ---------- v31: market mood for the Home banner ----------
// Hot / OK / cold from three things: how much the big items trade this hour against their 24-hour
// normal, how many safe picks there are against what this phone usually sees, and the hours that
// have worked for Ohad (5pm to 11pm did best in his history).
let MOOD = { at: 0 };
function marketMood() {
  if (Date.now() - MOOD.at < 60000 && MOOD.v) return MOOD.v;
  let now = 0, norm = 0, items = 0;
  for (const k in Engine.st.latest) {
    const p = Engine.price(+k); if (!p || p.sell < 1e5 || !p.v24h) continue;
    now += p.v1h * p.sell; norm += p.v24h * p.sell; items++;
  }
  const vr = norm ? now / norm : 1, safe = bestMoves(), n = safe.length, gp = safe.slice(0, 10).reduce((a, x) => a + Math.max(0, x.p.total), 0);
  let hist = []; try { hist = JSON.parse(localStorage.getItem('gpe-mood') || '[]'); } catch (e) { hist = []; }
  const t = Date.now(); if (!hist.length || t - hist[hist.length - 1].t > 30 * 60000) { hist.push({ t, n, gp, vr }); hist = hist.filter((x) => t - x.t < 7 * 864e5); try { localStorage.setItem('gpe-mood', JSON.stringify(hist)); } catch (e) { } }
  const med = (a) => { const s = a.slice().sort((x, y) => x - y); return s.length ? s[Math.floor(s.length / 2)] : 0; };
  const baseN = hist.length >= 6 ? med(hist.map((x) => x.n)) : 0, baseGp = hist.length >= 6 ? med(hist.map((x) => x.gp)) : 0;
  const hr = new Date().getHours(), goodHour = hr >= 17 && hr <= 23;
  let score = (vr - 1) * 4 + (baseN ? (n / baseN - 1) * 2 : 0) + (baseGp ? (gp / baseGp - 1) : 0) + (goodHour ? 0.3 : -0.2) + (n < 3 ? -1 : 0);
  const kind = score >= 0.6 ? 'hot' : score <= -0.6 ? 'cold' : 'ok';
  const pct = Math.round((vr - 1) * 100);
  const why = [(pct >= 0 ? 'Trading ' + pct + '% above' : 'Trading ' + -pct + '% below') + ' a normal hour', n + ' safe pick' + (n === 1 ? '' : 's') + (baseN ? ' (usually ' + baseN + ')' : ''), goodHour ? 'your best hours (5pm to 11pm)' : 'outside your best hours (5pm to 11pm)'];
  MOOD = { at: Date.now(), v: { kind, vr, n, why, title: { hot: 'Hot time to trade', ok: 'OK time to trade', cold: 'Cold time to trade' }[kind], sub: { hot: 'Good volume and good profit. Offers fill fast.', ok: 'An average market. Stick to combos that finish within an hour.', cold: 'Slow and patchy. Offers take long; trade less or wait.' }[kind] } };
  return MOOD.v;
}
function moodBanner() {
  const m = marketMood();
  return '<section class="smood ' + m.kind + '" aria-label="Market right now"><div class="smood-dot"></div><div><div class="sr-t">' + m.title + '</div><div class="xs">' + m.sub + '</div><div class="xs mut" style="margin-top:3px">' + esc(m.why.join(' · ')) + '</div></div></section>';
}
// ---------- v34: per-hour numbers = profit ÷ the time it takes to buy and sell ----------
// Buy and sell speed: about 1 in 4 of the market's trades at your price, buy limit spread over its 4 hours.
function hourly(c) {
  if (!c) return null;
  let buy = Infinity, sell = Infinity;
  for (const x of c.ins) if (!x.rune && x.p) buy = Math.min(buy, 0.25 * x.p.lv / x.qty);
  for (const o of c.outs) if (o.p) sell = Math.min(sell, 0.25 * o.p.hv / o.qty);
  if (!isFinite(buy)) buy = 0; if (!isFinite(sell)) sell = 0;
  const cap = c.limit ? c.limit / 4 : Infinity, b = Math.min(buy, cap);
  return Object.assign({ limit: c.limit || 0, buy: b, sell }, tradeTime(c, Infinity));
}
// one full trade: how many (buy limit, what fills in 4 hours, your cash), the minutes from first buy to last sale, and profit ÷ hours
function tradeTime(c, cash, prof) {
  if (!c || !c.rate || c.t1 >= 1e8) return { amt: 0, min: 0, total: 0, perHour: 0 };
  const each = prof != null ? prof : c.profit;
  let amt = 1 + Math.floor(Math.max(0, 240 - c.t1) / 60 * c.rate);
  if (c.limit) amt = Math.min(amt, c.limit);
  if (isFinite(cash)) amt = Math.min(amt, Math.floor(cash / c.cost));
  if (amt < 1) return { amt: 0, min: 0, total: 0, perHour: 0 };
  const min = c.t1 + (amt - 1) / c.rate * 60, total = amt * each;
  return { amt, min, total, perHour: total / (min / 60) };
}
const perH = (n) => (n >= 10 ? F(Math.round(n)) : n >= 1 ? (Math.round(n * 10) / 10).toString() : n > 0 ? '<1' : '0');
// following the picks: each GE slot earns its own trade's profit ÷ its own buy-and-sell time, added up (8 slots, your free cash)
// fill up to 8 GE slots from a list in order, with your free cash, never two trades on the same item;
// each slot earns its own trade's profit ÷ its own buy-to-sell time, so the slots add up
function fillSlots(list) {
  const m = money(); let cash = m.stack ? m.free : Infinity, slots = 8, sum = 0, gp = 0, cost = 0; const used = new Set(), out = [];
  for (const x of list) {
    if (x.c.slots > slots || cardIds(x.c).some((i) => used.has(i))) continue;
    const tt = tradeTime(x.c, cash); if (tt.amt < 1 || tt.perHour <= 0) continue;
    out.push({ x, tt }); sum += tt.perHour; gp += tt.total; cost += tt.amt * x.c.cost; cash -= tt.amt * x.c.cost; slots -= x.c.slots; cardIds(x.c).forEach((i) => used.add(i));
    if (slots <= 0) break;
  }
  return { gp: sum, total: gp, cost, n: out.length, slots: 8 - slots, list: out, free: m.stack ? m.free : 0 };
}
// following "Picks for you" in the order Home shows them (fits your record first)
function expectedHour() {
  return fillSlots(bestMoves().map((x) => Object.assign(x, { fit: x.fit || fitsRecord(x.c) })).sort((a, b) => b.fit.score - a.fit.score || b.score - a.score));
}
// v35: the best hourly rate the market allows right now: every safe combo and flip (your filters ignored, nothing too hot
// or crashing), ranked by profit an hour per GE slot, then packed into your 8 slots and your free cash
let BEST = { at: 0 };
function bestPlan() {
  const k = Engine.st.at.latest + '|' + ((Sync.cached() || {}).at || 0);
  if (BEST.k === k && Date.now() - BEST.at < 30000) return BEST.v;
  const all = picks('combine', true, true).concat(picks('flips', true, true)).filter((x) => x.h.tag !== 'lava' && x.h.tag !== 'crash' && x.c.cost >= 50);   // under 50 gp the whole profit is one price tick
  const m = money(), cash = m.stack ? m.free : Infinity;
  all.forEach((x) => { x.rank = tradeTime(x.c, cash).perHour / Math.max(1, x.c.slots); });
  BEST = { at: Date.now(), k, v: fillSlots(all.sort((a, b) => b.rank - a.rank)) };
  return BEST.v;
}
function vBest() {
  const b = bestPlan();
  let h = '<div class="top"><button class="back" data-act="back" aria-label="Back">' + ICON.back + '</button><span class="s mut">Prices ' + ago((Engine.price(2) || {}).fresh || 0) + '</span><span></span></div>';
  h += '<div class="stitle"><h1>Best hourly plan</h1><div class="s mut">The ' + b.n + ' trades (' + b.slots + ' GE offers) that make the most an hour right now</div></div>';
  h += '<div class="sbig g">' + FS(b.gp) + '<span class="s mut"> /hr</span></div><div class="s mut" style="margin-top:-6px">' + FS(b.total) + ' profit · ' + b.slots + ' of 8 GE slots · needs ' + F(b.cost) + (b.free ? ' of your ' + F(b.free) + ' free' : '') + '</div>';
  h += '<section class="slist">' + b.list.map(({ x, tt }, i) => {
    const c = x.c, parts = c.ins.filter((y) => !y.rune);
    return '<a class="sbest" href="#/item/' + c.key + '"><div class="sb-n">' + (i + 1) + '</div><div class="sr-l"><div class="sr-t">' + esc(shortName(c)) + ' <span class="sbadge">' + (c.cat === 'combine' ? 'Combo' : 'Flip') + '</span></div>' +
      '<div class="sr-s">' + (parts.length > 1 ? 'Buy ' + parts.map((y) => esc(y.label) + ' at ' + F(y.p.buy)).join(', ') : 'Buy ' + full(tt.amt) + ' at ' + full(c.cost)) + ' · sell ' + (c.outs.length === 1 ? 'at ' + full(c.outs[0].p.sell) : 'all') + '</div>' +
      '<div class="sr-s">' + full(tt.amt) + ' × ' + FS(tt.total / tt.amt) + ' = ' + FS(tt.total) + ' ÷ ' + T(tt.min) + ' · ' + c.slots + ' slot' + (c.slots === 1 ? '' : 's') + '</div></div>' +
      '<div class="pill up">' + FS(tt.perHour) + '/hr</div></a>';
  }).join('') + '</section>';
  h += '<p class="xs mut">Each trade\'s profit ÷ the time it takes to buy and sell, added across your slots. Only safe trades, nothing too hot or crashing, nothing under 50 gp (one price tick wipes the profit), never two trades on the same item. Ranked by profit an hour per slot, then fitted to your free cash. Rechecks every 30 seconds with live prices.</p>';
  return h;
}
// your real number: each sale matched to the buys that started it (first in, first out; a combo to its parts),
// then total profit ÷ the hours you had trades running (time from first buy to sale, overlaps counted once)
let MYH = { k: '' };
function myHour() {
  const rows = allTx(); if (!rows.length) return null;
  const k = rows.length + '|' + rows[0].t; if (MYH.k === k) return MYH.v;
  const asc = rows.slice().sort((a, b) => a.t - b.t), q = {}, parts = {};
  for (const c of Engine.allRecipes(true)) if (c.outs.length === 1 && !parts[c.outs[0].id]) parts[c.outs[0].id] = c.ins.filter((x) => !x.rune).map((x) => ({ id: x.id, n: x.qty / c.outs[0].qty }));
  const take = (id, n, before) => { const a = q[id] || []; let first = 0; while (n > 1e-9 && a.length && a[0].t <= before) { const u = Math.min(n, a[0].q); if (!first) first = a[0].t; a[0].q -= u; n -= u; if (a[0].q <= 1e-9) a.shift(); } return first; };
  const spans = [], d0 = new Date(); d0.setHours(0, 0, 0, 0); let pr = 0, prT = 0;
  for (const r of asc) {
    if (r.s === 'b') { (q[r.id] = q[r.id] || []).push({ t: r.t, q: r.q }); continue; }
    let start = take(r.id, r.q, r.t);
    if (!start && parts[r.id]) for (const p of parts[r.id]) { const f = take(p.id, p.n * r.q, r.t); if (f && (!start || f < start)) start = f; }
    if (!start || r.pr == null || r.t - start > 3 * 86400) continue;   // no buy found (or older than 3 days): can't time it
    spans.push([start, Math.max(r.t, start + 300), r.pr, r.t * 1000 >= d0]); pr += r.pr; if (r.t * 1000 >= d0) prT += r.pr;
  }
  const hours = (list) => { const s = list.slice().sort((a, b) => a[0] - b[0]); let tot = 0, a = 0, b = 0; for (const x of s) { if (x[0] > b) { tot += b - a; a = x[0]; b = x[1]; } else b = Math.max(b, x[1]); } return (tot + b - a) / 3600; };
  const hAll = spans.length ? hours(spans) : 0, tSp = spans.filter((x) => x[3]), hT = tSp.length ? hours(tSp) : 0;
  MYH = { k, v: spans.length ? { all: pr / hAll, hrs: hAll, n: spans.length, pr, today: hT ? prT / hT : null, hrsT: hT } : null };
  return MYH.v;
}
const hrsTxt = (h) => (h >= 1 ? (Math.round(h * 10) / 10) + 'h' : Math.round(h * 60) + 'm');
function hourTiles() {
  const e = expectedHour(), mh = myHour(), b = bestPlan();
  return '<div class="grid2 shour"><div><div class="xs mut">Expected now</div><div class="num ' + (e.gp > 0 ? 'g' : '') + '">' + (e.gp > 0 ? FS(e.gp) : '–') + '<span class="xs mut"> /hr</span></div><div class="xs mut">' + e.n + ' pick' + (e.n === 1 ? '' : 's') + ' in your slots: each trade\'s profit ÷ its buy-to-sell time</div></div>' +
    '<div><div class="xs mut">Your real rate</div><div class="num ' + (mh && mh.all < 0 ? 'r' : 'g') + '">' + (mh ? FS(mh.all) : '–') + '<span class="xs mut"> /hr</span></div><div class="xs mut">' + (mh ? FS(mh.pr) + ' ÷ ' + hrsTxt(mh.hrs) + ' of trades running (' + mh.n + ' sales)' + (mh.today != null ? ' · today ' + FS(mh.today) + '/hr' : '') : 'no timed sales yet') + '</div></div></div>' +
    '<a class="sbesttile" href="#/best"><div><div class="xs mut">Best possible right now</div><div class="num g">' + (b.gp > 0 ? FS(b.gp) : '–') + '<span class="xs mut"> /hr</span></div><div class="xs mut">' + b.n + ' optimized trades for your 8 slots · tap to see them</div></div><span class="gold">&#8250;</span></a>';
}
// ---------- v36: wins vs losses for the period picked above (1D / 1W / 1M / 1Y), with the top winner and top loser ----------
function winLoss() {
  const i = UI.period > 3 ? 0 : UI.period, [a, b] = rangeFor(i);
  const sales = allTx().filter((r) => r.s === 's' && r.pr != null && (() => { const d = ymd(new Date(r.t * 1000)); return d >= a && d <= b; })());
  const w = sales.filter((r) => r.pr > 0), l = sales.filter((r) => r.pr <= 0), sum = (x) => x.reduce((t, r) => t + r.pr, 0);
  const top = w.slice().sort((x, y) => y.pr - x.pr)[0], bot = l.slice().sort((x, y) => x.pr - y.pr)[0];
  return { n: sales.length, w: w.length, l: l.length, gw: sum(w), gl: sum(l), top, bot };
}
function winLossCard() {
  const s = winLoss(); if (!s.n) return '';
  const pw = Math.round(s.w / s.n * 100), nm = (r) => esc(Engine.name(r.id) || '?') + (r.q > 1 ? ' x' + full(r.q) : '');
  return '<section class="card swl"><div class="row"><h2>Wins vs losses</h2><span class="s mut">' + ['today', 'this week', 'this month', 'this year'][UI.period > 3 ? 0 : UI.period] + '</span></div>' +
    '<div class="swl-bar" role="img" aria-label="' + pw + '% of sales made money"><span style="width:' + pw + '%"></span></div>' +
    '<div class="grid2"><div><div class="xs mut">Wins</div><div class="num g">' + s.w + ' · ' + FS(s.gw) + '</div></div><div style="text-align:right"><div class="xs mut">Losses</div><div class="num r">' + s.l + ' · ' + FS(s.gl) + '</div></div></div>' +
    '<div class="s mut">' + pw + '% of ' + s.n + ' sale' + (s.n === 1 ? '' : 's') + ' made money</div>' +
    (s.top ? '<a class="line s" href="#/item/i' + s.top.id + '"><span><span class="xs mut">Top winner</span><br>' + nm(s.top) + '</span><b class="num g">' + FS(s.top.pr) + '</b></a>' : '') +
    (s.bot ? '<a class="line s" href="#/item/i' + s.bot.id + '"><span><span class="xs mut">Top loser</span><br>' + nm(s.bot) + '</span><b class="num r">' + FS(s.bot.pr) + '</b></a>' : '') + '</section>';
}
// trades come from the PC watcher; say so when they have not updated for a while
function staleNote() {
  const st = Sync.cached(); if (!st || !st.at) return '';
  const age = Date.now() / 1000 - st.at; if (age < 900) return '';
  return '<div class="sstale">Your trades last updated ' + ago(age) + '. Is the PC on and RuneLite open? New sales show here as soon as it reconnects.</div>';
}
// ---------- item page ----------
const _vItemFull = vItem;
function vItemSimple(key) {
  if (UI.hr == null) UI.hr = 0;   // simple view opens on the last 24 hours: Ohad holds a day at most
  const c = key[0] === 'i' ? null : Engine.byKey(key), id = c ? c.outs[0].id : +key.slice(1), p = Engine.price(id), fav = S.favs.includes(c ? c.key : 'i' + id);
  let h = '<div class="top"><button class="back" data-act="back" aria-label="Back">' + ICON.back + '</button><span class="s mut">' + (p ? 'Prices ' + ago(p.fresh) : '') + '</span>' +
    '<button class="star ' + (fav ? 'on' : '') + '" data-act="fav" data-k="' + (c ? c.key : 'i' + id) + '" aria-label="Favourite" aria-pressed="' + fav + '">' + ICON.star + '</button></div>';
  h += '<div class="stitle"><h1>' + esc(c ? shortName(c) : Engine.name(id)) + '</h1><div class="s mut">' + (c ? esc(howTo(c)) : 'Plain item') + '</div></div>';
  // v33: buy limit, how many an hour, profit an hour (a plain item is priced as a flip)
  const lim0 = Engine.limit(id), hc = c || Engine.calcFlip(id) || (p ? { ins: [{ p, qty: 1 }], outs: [{ p, qty: 1 }], limit: lim0, profit: 0, cost: p.buy, t1: 1e9 } : null), hr = hourly(hc), lim = hc ? hc.limit : lim0;
  h += '<div class="shrs"><span><b>' + (lim ? full(lim) : 'No') + '</b> buy limit' + (lim ? ' / 4h' : '') + '</span>' +
    (hr ? '<span>Buy <b>~' + perH(hr.buy) + '</b>/hr</span><span>Sell <b>~' + perH(hr.sell) + '</b>/hr</span><span class="' + (hr.perHour > 0 ? 'g' : 'mut') + '"><b>' + (hr.perHour > 0 ? FS(hr.perHour) : '–') + '</b>/hr ' + (c && c.kind !== 'flip' ? 'profit' : 'flipping') + '</span>' : '<span class="mut">No profitable flip right now</span>') + '</div>' +
    (hr && hr.perHour > 0 ? '<div class="xs mut" style="margin:-2px 0 4px">' + full(hr.amt) + ' at ' + FS(hr.total / hr.amt) + ' = ' + FS(hr.total) + ' profit ÷ ' + T(hr.min) + ' to buy and sell = ' + FS(hr.perHour) + '/hr</div>' : '');
  // v31: price the sale from today's real sales (fast / medium / patient), not one flat average
  const held = !c && p ? posFor([id]) : null, paidEach = held && held.held ? held.cost / held.held : 0;
  const tiers = !p ? null : c ? (c.outs.length === 1 ? sellTiers(id, c.sell - c.tax - c.profit, c.outs[0].qty) : null) : sellTiers(id, paidEach || p.buy, 1);
  const rec = tiers && tiers.list ? tiers.list[0] : null;   // v39: Predicted
  if (c) h += '<div class="sbig ' + ((rec ? rec.pr : c.profit) >= 0 ? 'g' : 'r') + '">' + FS(rec ? rec.pr : c.profit) + '</div><div class="s mut" style="margin-top:-6px">' + (rec ? 'profit each at the predicted sell price ' + full(rec.p) + ' (likely in ' + rec.txt + ')' : 'profit each, after tax · about ' + T(c.t1) + ' to fill') + '</div>';
  else if (p) h += '<div class="sbig">' + full(rec ? rec.p : p.sell) + '</div><div class="s mut" style="margin-top:-6px">' + (rec ? 'predicted sell price (likely in ' + rec.txt + ')' : 'sell price') + ' · ' + F(p.vol) + ' trades an hour</div>';
  h += histCard(id);
  if (p) {
    const buy = c ? c.cost : p.buy, sell = rec ? rec.p : c ? c.sell : p.sell;
    h += '<div class="grid3 sstats"><div><div class="xs mut">Buy at</div><div class="num">' + full(buy) + '</div></div><div><div class="xs mut">Sell at</div><div class="num">' + full(sell) + '</div></div><div><div class="xs mut">Time</div><div class="num">' + (c ? '~' + T(c.t1) : F(p.vol) + '/h') + '</div></div></div>';
    if (c) h += partsCard(c);
    h += tiersCard(tiers, c ? 'Profit counts every part at its buy-offer price, after GE tax.' : paidEach ? 'Profit counts what you paid (' + full(Math.round(paidEach)) + ' each), after GE tax.' : 'Profit if you buy at ' + full(p.buy) + ', after GE tax.');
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
  const ids = [...new Set([...(st.open || []).map((o) => o.it), ...(st.hold || []).map((x) => x.k)])].map((id) => ({ id, pos: posFor([id]) })).filter((x) => x.id > 0 && x.pos);   // plates and other combo parts without an item id show in the combo rows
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
  if (UI.route === 'best') { const v = $('#view'); try { v.innerHTML = vBest(); } catch (e) { v.innerHTML = '<div class="err">Something went wrong: ' + esc(e.message) + '</div>'; console.error(e); } }
  else if (UI.route === 'discover') {
    const v = $('#view');
    try { v.innerHTML = vDiscover(); } catch (e) { v.innerHTML = '<div class="err">Something went wrong: ' + esc(e.message) + '</div>'; console.error(e); }
    if (UI.q) showSug();
  } else _render();
  if (S.simple) {
    const on = ['combine', 'flips', 'skilling', 'discover', 'item'].includes(UI.route) ? 'discover' : ['stuck', 'rescue'].includes(UI.route) ? 'trades' : UI.route === 'best' ? 'now' : UI.route;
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

// v32: a "More options" button loads more by itself when you scroll down to it (tap works too)
Object.assign(ACT, { homeMore: () => { UI.homeN = (UI.homeN || 6) + 10; render(); } });
let MORE_IO = null;
function watchMore() {
  if (!('IntersectionObserver' in window)) return;
  if (!MORE_IO) MORE_IO = new IntersectionObserver((es) => { for (const e of es) if (e.isIntersecting && !UI.moreBusy) { UI.moreBusy = true; MORE_IO.unobserve(e.target); setTimeout(() => { UI.moreBusy = false; const el = e.target; if (document.body.contains(el)) ACT[el.dataset.act](el); }, 250); } }, { rootMargin: '200px' });
  document.querySelectorAll('[data-auto="1"]').forEach((el) => MORE_IO.observe(el));
}
const _render2 = render;
render = function () { _render2(); if (S.simple) watchMore(); };
