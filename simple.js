// Coffer v29: the simple layout (Robinhood style). A few big numbers, clean rows, one main button.
// Every screen keeps an "Advanced" way into the full detail screens from app.js, nothing is removed.
// Loaded after app.js; it swaps in simple versions of Home, Trades and the item page while S.simple is on.

// What worked before, from the user's own GE history (July to 22 Dec 2026, 1,024 trades) and his FlipFinder journal,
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
// how well a trade matches what has made money before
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
/* v64: the picks for you, in order: the safe ones that fit your record first, then the rest. Home and Mini use the same list */
function homePool(N) {
  const safe = bestMoves().map((x) => Object.assign(x, { fit: fitsRecord(x.c) })).sort((a, b) => holdRank(b.c) - holdRank(a.c) || b.fit.score - a.fit.score || b.score - a.score);   // v74: trades that hold come first
  if (N <= safe.length) return { safe, pool: safe };
  const seen = new Set(safe.map((x) => x.c.key));
  return { safe, pool: safe.concat(picks('combine').concat(picks('flips')).filter((x) => !seen.has(x.c.key)).sort((a, b) => holdRank(b.c) - holdRank(a.c) || b.score - a.score).map((x) => Object.assign(x, { fit: fitsRecord(x.c), extra: true }))) };
}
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
  // what you are in right now (v55: first, right under your profit; cheap leftovers folded into one line)
  h += comboRows();
  const held = st ? [...new Set([...(st.open || []).map((o) => o.it), ...(st.hold || []).map((x) => x.k)])].map((id) => ({ id, pos: posFor([id]) })).filter((x) => x.id > 0 && x.pos && !comboOf(x.id) && !isHiddenPos(x.id)) : [];
  const big = held.filter((x) => !isSmallPos(x.pos)), small = held.filter((x) => isSmallPos(x.pos));
  if (held.length) h += '<section>' + sHead('Your positions', '<a class="s gold" href="#/trades">All trades</a>') + big.slice(0, 6).map((x) => {
    const pz = x.pos; return sRow({ href: '#/item/i' + x.id, id: x.id, t: Engine.name(x.id), s: pz.held ? 'You hold ' + full(Math.round(pz.held * 100) / 100) + ' · paid ' + F(pz.cost / pz.held) + ' · sell at <b class="sa-p">' + F(saSell(x.id)) + '</b>' : 'Buy offer waiting' + stillTag(pz), v: pz.held ? FS(pz.unreal) : 'offer', cls: pz.held ? pillCls(pz.unreal) : '' });
  }).join('') + smallLine(small) + '</section>';
  // picks that match what makes you money
  // v32: "More options" keeps loading picks as you scroll: the safe ones first, then everything else profitable (marked Riskier)
  const N = UI.homeN || 6, { safe, pool } = homePool(N), best = pool.slice(0, N);
  h += '<section>' + sHead('Picks for you', '<a class="s gold" href="#/discover">See all</a>') +
    (best.length ? best.map((x, i) => sRow({ href: '#/item/' + x.c.key, id: i < 12 ? x.c.outs[0].id : 0, t: shortName(x.c), badge: x.extra && isRisky(x) ? 'Riskier' : x.fit.bad.length ? '' : 'Fits you', s: saRow(x.c, ''), v: FS(x.p.total), cls: 'up' })).join('')
      : '<p class="s mut">Nothing safe fits right now. Check again in a few minutes.</p>') +
    (N < safe.length + 1 || pool.length > N ? '<button class="btn ghost smore" data-act="homeMore" data-auto="1">More options</button>' : '') +
    '<p class="xs mut" style="margin:6px 2px 0">Sorted by what has made you money: combos first, done within an hour. Prices and profit are the stay ahead ones: your offers sit just in front of other flippers.' + (N > safe.length ? ' After the ' + safe.length + ' safe picks come the rest, riskier ones marked.' : '') + '</p></section>';
  h += '<!--glance--><section class="sglance">' + sHead('Today at a glance') + hourTiles() + winLossCard() + '</section>';
  h += '<button class="btn ghost small sadv" data-act="advHome">Advanced home</button>';
  return h;
}
vNow = function () { return S.simple && !UI.advHome ? vNowSimple() : (S.simple ? '<button class="btn ghost small sadv" data-act="advHome">Simple home</button>' : '') + _vNowFull(); };

// ---------- Discover: Combine, Flips and Skilling in one tab ----------
function vDiscover() {
  const cat = S.dcat || 'combine', rows = withRanks(cat, picks(cat)), N = S.showN || 25, shown = rows.slice(0, N);
  let h = '<div class="top"><div><h1>Discover</h1>' + liveLine() + '</div><div class="tr">' + wrench() + '</div></div>' + searchBar() +
    '<div class="seg in sseg">' + [['combine', 'Combine'], ['flips', 'Flips'], ['skilling', 'Skilling']].map(([k, l]) => '<button class="' + (cat === k ? 'on' : '') + '" data-act="dcat" data-v="' + k + '">' + l + '</button>').join('') + '</div>' +
    '<div class="row" style="gap:8px;align-items:flex-start">' + sortChips() +
    '<button class="chip ' + (UI.showF ? 'on' : '') + '" data-act="showF">Filters' + (S.filt ? ' (on)' : '') + '</button></div>' + sortNote() + profLine();
  if (UI.showF) h += filterBar() + filterPanel();
  // v55: the "combos win 83%" note moved to Profile (less text above the list)
  h += '<section class="slist">' + (shown.length ? shown.map((x, i) => { const f = fitsRecord(x.c); return sRow({ href: '#/item/' + x.c.key, id: i < 12 ? x.c.outs[0].id : 0, t: shortName(x.c), badge: !f.bad.length ? 'Fits you' : isRisky(x) ? 'Riskier' : '', s: saRow(x.c, ''), v: FS(x.p.total), cls: 'up' }); }).join('')
    : '<div class="empty">Nothing ' + (S.filt ? 'fits your filters' : 'profitable') + ' right now.</div>') + '</section>';
  if (rows.length > N) h += '<button class="btn ghost smore" data-act="showN" data-v="' + (N + 25) + '" data-auto="1">More options (' + (rows.length - N) + ' more)</button>';
  return h;
}

// ---------- v39: two sell prices: Predicted (where the price is heading in the next minutes) and Fast (sell now) ----------
// the price you can sell at right now can be low while the last trade was higher and the price is climbing.
// Predicted reads the last 3 hours in 5-minute steps: the trend of the last 90 minutes, the latest real trade and how often
// the price has touched each level, then projects 30 minutes ahead (never above the recent top). Fast = today's live price.
function hist5(id) {
  const k = id + '|5m', c = HCACHE[k];
  if (!c || (c.at && !c.loading && Date.now() - c.at > 3e5)) {
    HCACHE[k] = { loading: true, d: c && c.d };
    loadHist(id, '5m').then((d) => { HCACHE[k] = { d, at: Date.now() }; if (UI.route === 'item') softRender(150); })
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
  const q = outQty || 1, prof = (T0) => (T0 - Engine.tax(T0, id)) * q - baseCost;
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
// have worked before (5pm to 11pm did best in his history).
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
      '<div class="sr-s">' + (parts.length > 1 ? 'Buy ' + parts.map((y) => esc(y.label) + ' at ' + F(y.unit)).join(', ') : 'Buy ' + full(tt.amt) + ' at ' + full(c.cost)) + ' · sell ' + (c.outs.length === 1 ? 'at ' + full(c.outs[0].p.sell) : 'all') + '</div>' +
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
  const k = rows.length + '|' + rows[0].t + '|' + ymd(new Date()) + '|' + rows.reduce((t, r) => t + (r.pr || 0) + (r.p || 0) * 1e-3, 0); if (MYH.k === k) return MYH.v;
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
  const pw = Math.round(s.w / s.n * 100), nm = (r) => (r.cid ? '<b class="tid">T' + r.cid + '</b> ' : '') + esc(Engine.name(r.id) || '?') + (r.q > 1 ? ' x' + full(r.q) : '');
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
  if (UI.hr == null) UI.hr = 0;   // simple view opens on the last 24 hours: trades are held a day at most
  const c = key[0] === 'i' ? null : Engine.byKey(key), id = c ? c.outs[0].id : +key.slice(1), p = Engine.price(id), fav = S.favs.includes(c ? c.key : 'i' + id);
  let h = '<div class="top"><button class="back" data-act="back" aria-label="Back">' + ICON.back + '</button><span class="s mut">' + (p ? 'Prices ' + ago(p.fresh) : '') + '</span>' +
    '<button class="star ' + (fav ? 'on' : '') + '" data-act="fav" data-k="' + (c ? c.key : 'i' + id) + '" aria-label="Favourite" aria-pressed="' + fav + '">' + ICON.star + '</button></div>';
  h += '<div class="stitle"><h1>' + esc(c ? shortName(c) : Engine.name(id)) + '</h1><div class="s mut">' + (c ? esc(howTo(c)) : 'Plain item') + '</div></div>';
  // v33: buy limit, how many an hour, profit an hour (a plain item is priced as a flip)
  const lim0 = Engine.limit(id), hc = c || Engine.byKey('f' + id) || (p ? { ins: [{ p, qty: 1 }], outs: [{ p, qty: 1 }], limit: lim0, profit: 0, cost: p.buy, t1: 1e9 } : null), hr = hourly(hc), lim = hc ? hc.limit : lim0;
  h += '<div class="shrs"><span><b>' + (lim ? full(lim) : 'No') + '</b> buy limit' + (lim ? ' / 4h' : '') + '</span>' +
    (hr ? '<span>Buy <b>' + (hr.buy >= 1 ? '~' : '') + perH(hr.buy) + '</b>/hr</span><span>Sell <b>' + (hr.sell >= 1 ? '~' : '') + perH(hr.sell) + '</b>/hr</span><span class="' + (hr.perHour > 0 ? 'g' : 'mut') + '"><b>' + (hr.perHour > 0 ? FS(hr.perHour) : '–') + '</b>/hr ' + (c && c.kind !== 'flip' ? 'profit' : 'flipping') + '</span>' : '<span class="mut">No profitable flip right now</span>') + '</div>' +
    (hr && hr.perHour > 0 ? '<div class="xs mut" style="margin:-2px 0 4px">' + full(hr.amt) + ' at ' + FS(hr.total / hr.amt) + ' = ' + FS(hr.total) + ' profit ÷ ' + T(hr.min) + ' to buy and sell = ' + FS(hr.perHour) + '/hr</div>' : '');
  // v31: price the sale from today's real sales (fast / medium / patient), not one flat average
  const held = !c && p ? posFor([id]) : null, paidEach = held && held.held ? held.cost / held.held : 0;
  const tiers = !p ? null : c ? (c.outs.length === 1 ? sellTiers(id, c.sell - c.tax - c.profit, c.outs[0].qty) : null) : sellTiers(id, paidEach || p.buy, 1);
  const rec = tiers && tiers.list ? tiers.list[0] : null;   // v39: Predicted
  if (c) h += '<div class="sbig ' + ((rec ? rec.pr : c.profit) >= 0 ? 'g' : 'r') + '">' + FS(rec ? rec.pr : c.profit) + '</div><div class="s mut" style="margin-top:-6px">' + (rec ? 'profit each at the predicted sell price ' + full(rec.p) + ' (likely in ' + rec.txt + ')' : 'profit each, after tax · about ' + T(c.t1) + ' to fill') + '</div>';
  else if (p) h += '<div class="sbig">' + full(rec ? rec.p : p.sell) + '</div><div class="s mut" style="margin-top:-6px">' + (rec ? 'predicted sell price (likely in ' + rec.txt + ')' : 'sell price') + ' · ' + F(p.vol) + ' trades an hour</div>';
  h += histCard(id);
  if (p) {
    const ab = c ? null : aheadBuy(id), as = aheadSell(id, tiers), buy = c ? c.cost : paidEach || (ab ? ab.p : p.buy), sell = as ? as.p : rec ? rec.p : c ? c.sell : p.sell;   // v43: the stay-ahead prices
    h += '<div class="grid3 sstats"><div><div class="xs mut">Buy at</div><div class="num">' + full(buy) + '</div></div><div><div class="xs mut">Sell at</div><div class="num">' + full(sell) + '</div></div><div><div class="xs mut">Time</div><div class="num">' + (c ? '~' + T(c.t1) : F(p.vol) + '/h') + '</div></div></div>';
    if (c) h += partsCard(c);
    h += tiersCard(tiers, c ? 'Profit counts every part at its buy-offer price, after GE tax.' : paidEach ? 'Profit counts what you paid (' + full(Math.round(paidEach)) + ' each), after GE tax.' : 'Profit if you buy at ' + full(p.buy) + (+id === 13190 ? ', after the 10% fee to make the bond tradeable again (bonds pay no GE tax).' : ', after GE tax.'));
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
  const ids = [...new Set([...(st.open || []).map((o) => o.it), ...(st.hold || []).map((x) => x.k)])].map((id) => ({ id, pos: posFor([id]) })).filter((x) => x.id > 0 && x.pos && !isHiddenPos(x.id));   // plates and other combo parts without an item id show in the combo rows
  const smallT = ids.filter((x) => isSmallPos(x.pos) && !comboOf(x.id) && !x.pos.offers.length);   // v55: cheap leftovers fold into one line
  h += '<section>' + sHead('Positions (' + ids.length + ')') + (ids.length ? ids.filter((x) => !smallT.includes(x)).map((x) => {
    const pz = x.pos, cb = comboOf(x.id);
    return sRow({ href: '#/item/i' + x.id, id: x.id, t: Engine.name(x.id), badge: cb ? 'part of ' + esc(cb.c.name) : '', s: pz.held ? 'You hold ' + full(Math.round(pz.held * 100) / 100) + ' · paid ' + F(pz.cost / pz.held) + (pz.offers.length ? ' · offer ' + pz.offers.map((o) => 'O' + o.i).join(', ') + ' open' : '') : 'Buy offer ' + pz.offers.map((o) => 'O' + o.i + ' ' + full(o.g || 0) + ' of ' + full(o.q)).join(', ') + stillTag(pz), v: pz.held ? FS(pz.unreal) : 'offer', cls: pz.held ? pillCls(pz.unreal) : '' });
  }).join('') + smallLine(smallT) : '<p class="s mut">Nothing bought or waiting.</p>') + '</section>';
  h += recordCard();
  const n = UI.txn || 15;
  h += '<section class="card"><h2>History</h2><p class="xs mut" style="margin:0">Every trade has an ID: <b class="tid">T12</b> = a finished trade, <b class="tid">O34</b> = an open offer. Tell Claude the ID to fix or change one.</p>' + (tx.length ? txList(tx.slice(0, n), true) + (tx.length > n ? '<button class="btn ghost small" data-act="txMore">Show more</button>' : '') : '<p class="s mut">Nothing yet.</p>') + '</section>';
  h += '<button class="btn ghost small sadv" data-act="advTrades">Advanced trades view (slots, limits, edits)</button>';
  return h;
}
vTrades = function () { return S.simple && !UI.advTrades ? vTradesSimple() : (S.simple ? '<button class="btn ghost small sadv" data-act="advTrades">Simple trades view</button>' : '') + _vTradesFull(); };

// ---------- navigation ----------
const NAV_FULL = $('#nav').innerHTML;
const NAV_SIMPLE = '<a href="#/now" data-tab="now"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 10.5 12 3l9 7.5V20a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z"/></svg>Home</a>' +
  '<a href="#/discover" data-tab="discover"><svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/></svg>Discover</a>' +
  '<a href="#/trades" data-tab="trades"><svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="4" width="18" height="16" rx="2"/><path d="M7 9h10M7 13h6M7 17h8"/></svg>Trades</a>' +
  '<a href="#/profile" data-tab="profile"><svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="8" r="4"/><path d="M4 21c0-4 4-6 8-6s8 2 8 6"/></svg>Profile</a>';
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
  if (MORE_IO) MORE_IO.disconnect();   // v42: forget buttons from the last screen
  else MORE_IO = new IntersectionObserver((es) => { for (const e of es) if (e.isIntersecting && !UI.moreBusy) { UI.moreBusy = true; MORE_IO.unobserve(e.target); setTimeout(() => { UI.moreBusy = false; const el = e.target; if (document.body.contains(el)) ACT[el.dataset.act](el); }, 250); } }, { rootMargin: '200px' });
  document.querySelectorAll('[data-auto="1"]').forEach((el) => MORE_IO.observe(el));
}
const _render2 = render;
render = function () { _render2(); if (S.simple) watchMore(); };

// ======================= v41: combined sorting, trading profiles, Profile tab =======================
// ---------- combined sorting: tick several ("Most profit" + "Fastest") and each trade is ranked on all of them together ----------
const SORTK = {
  profit: { l: 'Most profit', v: (x) => x.p.total },
  best: { l: 'Best for me', v: (x) => x.score },
  fast: { l: 'Fastest', v: (x) => -x.c.t1 },
  safe: { l: 'Safest', v: (x) => (isRisky(x) ? -1e9 : 0) - (x.p.loss || 0) / Math.max(x.p.total, 1) - (x.c.safe ? 0 : 5) },
};
const SMAP = ['best', 'profit', 'fast'];
function curSorts() { if (!Array.isArray(S.sorts) || !S.sorts.length) S.sorts = [SMAP[S.sort] || 'profit']; return S.sorts.filter((k) => SORTK[k]); }
// each pick gets its place (0 = top) on every ticked list; the average place decides the order
function multiSort(rows) {
  const ks = curSorts(); if (rows.length < 2) return rows;
  const place = new Map(rows.map((x) => [x, 0]));
  for (const k of ks) { const f = SORTK[k].v, srt = rows.slice().sort((a, b) => f(b) - f(a)); srt.forEach((x, i) => place.set(x, place.get(x) + i / (rows.length - 1))); }
  return rows.slice().sort((a, b) => place.get(a) - place.get(b));
}
function sortChips() {
  const ks = curSorts();
  return '<div class="chips" role="group" aria-label="Sort, tick more than one to combine">' + Object.entries(SORTK).map(([k, o]) => '<button class="chip ' + (ks.includes(k) ? 'on' : '') + '" aria-pressed="' + ks.includes(k) + '" data-act="sort2" data-v="' + k + '">' + o.l + '</button>').join('') + '</div>';
}
function sortNote() {
  const ks = curSorts(); if (ks.length < 2 || S.simple) return '';
  return '<p class="xs mut" style="margin:0">Combined: each trade is ranked on ' + ks.map((k) => SORTK[k].l.toLowerCase()).join(' + ') + ' together, best mix first.</p>';
}
Object.assign(ACT, {
  sort2: (el) => {
    const k = el.dataset.v, ks = curSorts().slice(), i = ks.indexOf(k);
    if (i >= 0) { if (ks.length > 1) ks.splice(i, 1); } else ks.push(k);
    S.sorts = ks; const m = SMAP.indexOf(ks.find((x) => SMAP.includes(x))); if (m >= 0) S.sort = m;
    S.showN = 25; UI.ranks = {}; save(); render();
  },
  sort: (el) => { S.sort = +el.dataset.v; S.sorts = [SMAP[S.sort]]; UI.ranks = {}; save(); render(); },
});

// ---------- trading profiles: one tap sets every filter to match a style ----------
const PROFILES = {
  high: { n: 'High risk, high reward', s: 'High risk', d: 'Big-profit trades, riskier ones mixed in. Bigger swings, bigger wins.',
    f: { filt: true, risk: 'mixed', time: 1440, minProfit: 2.5e5, maxLoss: 1e15, price: '0-0', minVol: 0, heatFilter: 'all', onlySafe: false }, sorts: ['profit'] },
  med: { n: 'Medium risk', s: 'Medium', d: 'A bit of everything: good profit, safe ones first. The everyday profile.',
    f: { filt: true, risk: 'first', time: 240, minProfit: 5e4, maxLoss: 2e7, price: '0-0', minVol: 10, heatFilter: 'nolava', onlySafe: false }, sorts: ['best', 'profit'] },
  low: { n: 'Low and slow', s: 'Low and slow', d: 'Easy, near-certain flips that sell quickly. Small, steady profit, no surprises.',
    f: { filt: true, risk: 'safe', time: 120, minProfit: 2e4, maxLoss: 5e6, price: '0-0', minVol: 30, heatFilter: 'nolava', onlySafe: false }, sorts: ['safe', 'profit'] },
};
function activeProfile() {
  const ks = curSorts().join('|');
  for (const [k, P] of Object.entries(PROFILES)) if (Object.entries(P.f).every(([a, b]) => String(S[a]) === String(b)) && P.sorts.join('|') === ks) return k;
  return '';
}
function profilePicker() {
  const a = activeProfile();
  return '<section class="card sprof" aria-label="Trading profile"><div class="row"><h2>Trading profile</h2><span class="s mut">' + (a ? 'On: ' + PROFILES[a].s : S.filt ? 'Your own filters' : 'Off') + '</span></div>' +
    '<p class="xs mut" style="margin:0">Pick one and Discover\'s filters and sorting switch to match it. Change any filter later and it becomes your own mix.</p>' +
    Object.entries(PROFILES).map(([k, P]) => '<button class="sprof-o' + (a === k ? ' on' : '') + '" data-act="prof" data-v="' + k + '" aria-pressed="' + (a === k) + '"><span class="sr-t">' + P.n + '</span><span class="sr-s">' + P.d + '</span></button>').join('') +
    '<button class="sprof-o' + (!a && !S.filt ? ' on' : '') + '" data-act="prof" data-v=""><span class="sr-t">No profile</span><span class="sr-s">Show everything that makes a profit, safe ones first.</span></button></section>';
}
Object.assign(ACT, {
  prof: (el) => {
    const k = el.dataset.v, P = PROFILES[k];
    if (P) { Object.assign(S, P.f); S.sorts = P.sorts.slice(); const m = SMAP.indexOf(P.sorts.find((x) => SMAP.includes(x))); if (m >= 0) S.sort = m; }
    else { S.filt = false; S.risk = 'first'; S.onlySafe = false; S.sorts = ['profit']; S.sort = 1; }
    S.fset = ''; S.showN = 25; UI.ranks = {}; UI.fd = null; save(); render(); toast(P ? P.n + ' profile on: Discover now shows ' + P.s.toLowerCase() + ' trades' : 'Profile off: showing everything');
  },
  pv: (el) => { UI.pv = el.dataset.v; render(); },
});

// ---------- every finished trade, matched to its buys (first in, first out), with the profiles it fits ----------
let TRC = { k: '', v: [] };
function tradeRecs() {
  const rows = allTx(); if (!rows.length) return [];
  const key = rows.length + '|' + rows[0].t + '|' + rows.reduce((t, r) => t + (r.pr || 0) + (r.p || 0) * 1e-3, 0); if (TRC.k === key) return TRC.v;
  const asc = rows.slice().sort((a, b) => a.t - b.t), q = {}, parts = {}, out = [];
  for (const c of Engine.allRecipes(true)) if (c.outs.length === 1 && !parts[c.outs[0].id]) parts[c.outs[0].id] = c.ins.filter((x) => !x.rune).map((x) => ({ id: x.id, n: x.qty / c.outs[0].qty }));
  const take = (id, n, before) => { const a = q[id] || []; let first = 0; while (n > 1e-9 && a.length && a[0].t <= before) { const u = Math.min(n, a[0].q); if (!first) first = a[0].t; a[0].q -= u; n -= u; if (a[0].q <= 1e-9) a.shift(); } return first; };
  for (const r of asc) {
    if (r.s === 'b') { (q[r.id] = q[r.id] || []).push({ t: r.t, q: r.q }); continue; }
    let start = take(r.id, r.q, r.t), combo = false;
    if (!start && parts[r.id]) for (const p of parts[r.id]) { const f = take(p.id, p.n * r.q, r.t); if (f) { combo = true; if (!start || f < start) start = f; } }
    if (r.pr == null) continue;   // unknown profit: its buys are used up, but it cannot be scored
    if (start && r.t - start > 3 * 86400) start = 0;
    const gross = (r.p || 0) * r.q, cap = Math.max(1, gross - (r.tx || 0) - r.pr), held = start ? (r.t - start) / 3600 : null;
    const pz = Engine.price(r.id), vol = pz ? pz.vol : 0;
    const high = cap >= 25e6 || vol < 15 || (held != null && held > 3) || Math.abs(r.pr) >= 1e6;
    const low = cap <= 8e6 && vol >= 40 && (held == null || held <= 1) && Math.abs(r.pr) < 5e5;
    const med = (cap >= 1e6 && cap <= 60e6 && (held == null || held <= 4)) || (!high && !low);
    out.push({ id: r.id, t: r.t, start, held, pr: r.pr, q: r.q, cap, combo, vol, cid: r.cid, prof: { high, med, low } });
  }
  TRC = { k: key, v: out }; return out;
}
const unionHrs = (list) => { const s = list.filter((x) => x.start).map((x) => [x.start, Math.max(x.t, x.start + 300)]).sort((a, b) => a[0] - b[0]); let tot = 0, a = 0, b = 0; for (const x of s) { if (x[0] > b) { tot += b - a; a = x[0]; b = x[1]; } else b = Math.max(b, x[1]); } return (tot + b - a) / 3600; };
function statsOf(list) {
  const n = list.length, w = list.filter((x) => x.pr > 0), pr = list.reduce((t, x) => t + x.pr, 0), hrs = unionHrs(list), hl = list.filter((x) => x.held != null);
  return { n, w: w.length, wr: n ? w.length / n : 0, pr, hrs, perH: hrs > 0.05 ? pr / hrs : null, avg: n ? pr / n : 0, held: hl.length ? hl.reduce((t, x) => t + x.held, 0) / hl.length : null, cap: n ? list.reduce((t, x) => t + x.cap, 0) / n : 0 };
}
const nmR = (r) => esc(Engine.name(r.id) || '?') + (r.q > 1 ? ' x' + full(r.q) : '');
const recLine = (r) => '<a class="line s" href="#/item/i' + r.id + '"><span>' + nmR(r) + '<br><span class="xs mut">' + (r.cid ? '<b class="tid">T' + r.cid + '</b> · ' : '') + new Date(r.t * 1000).toLocaleDateString(undefined, { day: 'numeric', month: 'short' }) + (r.held != null ? ' · held ' + hrsTxt(r.held) : '') + '</span></span><b class="num ' + (r.pr >= 0 ? 'g' : 'r') + '">' + FS(r.pr) + '</b></a>';
function statGrid(s) {
  const c = (l, v, cls) => '<div><div class="xs mut">' + l + '</div><div class="num ' + (cls || '') + '">' + v + '</div></div>';
  return '<div class="grid3 sstats">' + c('Profit', FS(s.pr), s.pr >= 0 ? 'g' : 'r') + c('Win rate', Math.round(s.wr * 100) + '%') + c('Trades', s.n) +
    c('Per hour', s.perH != null ? FS(s.perH) : '–', s.perH > 0 ? 'g' : '') + c('Avg per trade', FS(s.avg), s.avg >= 0 ? 'g' : 'r') + c('Avg hold', s.held != null ? hrsTxt(s.held) : '–') + '</div>';
}
function itemCounts(list) {
  const m = {}; for (const r of list) { const o = m[r.id] || (m[r.id] = { id: r.id, n: 0, pr: 0, last: 0 }); o.n++; o.pr += r.pr; o.last = Math.max(o.last, r.t); }
  return Object.values(m);
}
const itemLine = (o) => '<a class="line s" href="#/item/i' + o.id + '"><span>' + esc(Engine.name(o.id) || '?') + '<br><span class="xs mut">' + o.n + ' trade' + (o.n === 1 ? '' : 's') + '</span></span><b class="num ' + (o.pr >= 0 ? 'g' : 'r') + '">' + FS(o.pr) + '</b></a>';

// ---------- what your trades say about you ----------
function tendencies(list) {
  const out = []; if (list.length < 3) return out;
  const blocks = {}; for (const r of list) { const h = new Date(r.t * 1000).getHours(), b = Math.floor(h / 2) * 2; blocks[b] = (blocks[b] || 0) + r.pr; }
  const bb = Object.entries(blocks).sort((a, b) => b[1] - a[1])[0];
  if (bb && bb[1] > 0) out.push('Your best hours: <b>' + String(bb[0]).padStart(2, '0') + ':00 to ' + String(+bb[0] + 2).padStart(2, '0') + ':00</b> (' + FS(bb[1]) + ' from sales in that window).');
  const w = list.filter((x) => x.pr > 0 && x.held != null), l = list.filter((x) => x.pr <= 0 && x.held != null), av = (a) => a.reduce((t, x) => t + x.held, 0) / a.length;
  if (w.length && l.length) { const aw = av(w), al = av(l); out.push(al > aw * 1.3 ? 'You hold losing trades longer (' + hrsTxt(al) + ') than winners (' + hrsTxt(aw) + '). Selling a losing trade sooner frees the slot for a winner.' : 'Winners take about ' + hrsTxt(aw) + ' and losers ' + hrsTxt(al) + ': you cut losing trades at a good pace.'); }
  const cb = list.filter((x) => x.combo), fl = list.filter((x) => !x.combo);
  if (cb.length && fl.length) { const pc = cb.reduce((t, x) => t + x.pr, 0), pf = fl.reduce((t, x) => t + x.pr, 0); out.push('Combos: ' + cb.length + ' trades, ' + FS(pc) + '. Flips: ' + fl.length + ' trades, ' + FS(pf) + '. ' + (pc / cb.length > pf / fl.length ? 'Each combo earns more than each flip for you.' : 'Each flip earns more than each combo for you.')); }
  const big = list.filter((x) => x.cap >= 25e6), small = list.filter((x) => x.cap < 25e6), wr = (a) => Math.round(a.filter((x) => x.pr > 0).length / a.length * 100);
  if (big.length >= 2 && small.length >= 2) out.push('Big trades (over 25m in): ' + wr(big) + '% win. Smaller trades: ' + wr(small) + '% win.');
  const ic = itemCounts(list).filter((o) => o.n >= 1), byH = list.filter((x) => x.held != null && x.held > 0.02 && x.pr > 0).map((x) => ({ x, ph: x.pr / Math.max(x.held, 0.1) })).sort((a, b) => b.ph - a.ph)[0];
  if (byH) out.push('Fastest money: <b>' + esc(Engine.name(byH.x.id) || '?') + '</b> made ' + FS(byH.x.pr) + ' in ' + hrsTxt(byH.x.held) + ' (' + FS(byH.ph) + '/hr).');
  const loser = ic.filter((o) => o.pr < 0).sort((a, b) => a.pr - b.pr)[0];
  if (loser) out.push('Costs you the most: <b>' + esc(Engine.name(loser.id) || '?') + '</b> (' + FS(loser.pr) + ' over ' + loser.n + ' trade' + (loser.n === 1 ? '' : 's') + '). Worth a second look before trading it again.');
  return out;
}

// ---------- one quick, easy item to trade more often ----------
function tradeMoreTip(list) {
  const ic = {}; for (const o of itemCounts(list)) ic[o.id] = o;
  const now = Date.now() / 1000, cand = picks('flips', false, true).concat(picks('combine', false, true)).filter((x) => x.c.t1 <= 45 && x.p.total > 0 && !isRisky(x));
  let best = null;
  for (const x of cand) {
    const id = x.c.outs[0].id, o = ic[id], won = o && o.pr > 0, recent = o ? list.filter((r) => r.id === id && now - r.t < 7 * 86400).length : 0;
    const sc = x.p.perHour * (won ? 1.6 : 1) / (1 + recent);
    if (!best || sc > best.sc) best = { x, sc, o, recent };
  }
  if (!best) return '';
  const { x, o } = best, rounds = Math.max(1, Math.min(3, Math.floor(240 / Math.max(x.c.t1, 15)))), month = x.p.total * rounds * 30;
  return '<section class="card stip"><h2>Trade this more often</h2>' + sRow({ href: '#/item/' + x.c.key, id: 0, t: shortName(x.c), s: 'Quick and easy · ~' + T(x.c.t1) + ' to buy and sell · ' + FS(x.p.perHour) + '/hr', v: FS(x.p.total), cls: 'up' }) +
    '<p class="s" style="margin:0">' + (o ? 'You made ' + FS(o.pr) + ' on it over ' + o.n + ' trade' + (o.n === 1 ? '' : 's') + (best.recent ? '' : ', but not in the last week') + '. ' : 'You have not traded it yet. ') +
    'It sells fast and passes every safety check. Doing it ' + rounds + ' time' + (rounds === 1 ? '' : 's') + ' a day adds about <b class="g">' + FS(month) + '</b> a month.</p></section>';
}

// ---------- the month forecast ----------
function monthForecast(list) {
  const st = Sync.cached() || {}, days = st.days || {}, now = new Date(), ym = ymd(now).slice(0, 7), today = ymd(now);
  const dim = new Date(now.getFullYear(), now.getMonth() + 1, 0).getDate(), left = dim - now.getDate();
  const keys = Object.keys(days).sort(), active = keys.filter((k) => (days[k][2] || 0) > 0);
  if (!active.length) return '';
  const mtd = keys.filter((k) => k.slice(0, 7) === ym).reduce((t, k) => t + (days[k][0] || 0), 0);
  const first = new Date(keys[0] + 'T00:00:00'), span = Math.max(1, Math.round((now - first) / 864e5) + 1), ratio = Math.min(1, active.length / span);
  // a finished day counts in full; today counts only if it is already a typical day
  const full = active.filter((k) => k !== today).map((k) => days[k][0]), td = days[today] ? days[today][0] : 0;
  const sample = full.length ? full : [td];
  const avgDay = sample.reduce((t, v) => t + v, 0) / sample.length;
  // hours you trade on a day, and your real rate, from the matched trades
  const byDay = {}; for (const r of list) { const d = ymd(new Date(r.t * 1000)); (byDay[d] = byDay[d] || []).push(r); }
  const dh = Object.values(byDay).map((a) => unionHrs(a)).filter((h) => h > 0), hDay = dh.length ? dh.reduce((t, v) => t + v, 0) / dh.length : 0;
  const mh = myHour(), rate = mh ? mh.all : null;
  const byRate = rate != null && hDay ? rate * hDay : null, perDay = byRate != null ? (avgDay + byRate) / 2 : avgDay;
  const fc = mtd + left * ratio * perDay;
  const srt = sample.slice().sort((a, b) => a - b), pq = (p) => srt[Math.min(srt.length - 1, Math.floor(p * srt.length))];
  const lo = srt.length >= 4 ? mtd + left * ratio * pq(0.25) : mtd + (fc - mtd) * 0.65, hi = srt.length >= 4 ? mtd + left * ratio * pq(0.75) : mtd + (fc - mtd) * 1.35;
  const daysTxt = active.length + ' trading day' + (active.length === 1 ? '' : 's');
  return '<section class="card sfc"><div class="row"><h2>Month forecast</h2><span class="s mut">' + now.toLocaleDateString(undefined, { month: 'long' }) + '</span></div>' +
    '<div class="sbig ' + (fc >= 0 ? 'g' : 'r') + '">' + FS(fc) + '</div><div class="s mut" style="margin-top:-6px">expected by the end of the month (range ' + FS(Math.min(lo, hi)) + ' to ' + FS(Math.max(lo, hi)) + ')</div>' +
    '<div class="grid3 sstats"><div><div class="xs mut">So far</div><div class="num ' + (mtd >= 0 ? 'g' : 'r') + '">' + FS(mtd) + '</div></div><div><div class="xs mut">Per trading day</div><div class="num">' + FS(perDay) + '</div></div><div><div class="xs mut">Days left</div><div class="num">' + left + '</div></div></div>' +
    '<p class="xs mut" style="margin:0">How: so far this month + days left × how often you trade (' + Math.round(ratio * 100) + '% of days) × a trading day\'s profit. A day\'s profit mixes your average day (' + FS(avgDay) + ')' +
    (byRate != null ? ' with your real rate (' + FS(rate) + '/hr × ' + hrsTxt(hDay) + ' of trades a day = ' + FS(byRate) + ')' : '') + '. Based on ' + daysTxt + (active.length < 7 ? ': it gets more accurate every day you trade.' : '.') + '</p></section>';
}

// ---------- the Profile tab ----------
function vProfile() {
  const all = tradeRecs(), v = PROFILES[UI.pv] ? UI.pv : 'all', list = v === 'all' ? all : all.filter((r) => r.prof[v]);
  let h = '<div class="top"><div><h1>Profile</h1><div class="s mut">Your trading style and stats</div></div><div class="tr"><a class="back" href="#/settings" aria-label="Settings">' + ICON.gear + '</a></div></div>';
  h += profilePicker();
  if (!all.length) return h + '<div class="empty">Your stats show here after your first sale.</div>' + setLink();
  h += '<div class="seg in sseg">' + [['all', 'All'], ['high', 'High risk'], ['med', 'Medium'], ['low', 'Low and slow']].map(([k, l]) => '<button class="' + (v === k ? 'on' : '') + '" data-act="pv" data-v="' + k + '">' + l + '</button>').join('') + '</div>';
  const s = statsOf(list);
  h += '<section class="card"><div class="row"><h2>' + (v === 'all' ? 'All your trades' : PROFILES[v].n) + '</h2><span class="s mut">since ' + new Date(all[0].t * 1000).toLocaleDateString(undefined, { day: 'numeric', month: 'short' }) + '</span></div>' +
    (list.length ? statGrid(s) : '<p class="s mut" style="margin:0">No trades fit this profile yet.</p>') +
    (v === 'all' ? '' : '<p class="xs mut" style="margin:0">' + ({ high: 'Trades with 25m+ in, slow items (under 15 trades/hr), held over 3h, or a 1m+ swing.', med: 'Trades with 1m to 60m in, done within 4 hours, plus anything that is neither high nor low.', low: 'Trades under 8m in, busy items (40+ trades/hr), done within an hour, swing under 500k.' })[v] + ' A trade can fit more than one profile.</p>') + '</section>';
  if (v === 'all') {
    h += '<section class="card sptab"><h2>By profile</h2>' + Object.entries(PROFILES).map(([k, P]) => { const t = statsOf(all.filter((r) => r.prof[k])); return '<button class="line s" data-act="pv" data-v="' + k + '"><span>' + P.n + '<br><span class="xs mut">' + t.n + ' trades · ' + Math.round(t.wr * 100) + '% win' + (t.perH != null ? ' · ' + FS(t.perH) + '/hr' : '') + '</span></span><b class="num ' + (t.pr >= 0 ? 'g' : 'r') + '">' + FS(t.pr) + '</b></button>'; }).join('') + '</section>';
    h += monthForecast(all) + tradeMoreTip(all);
  }
  if (list.length) {
    const win = list.filter((r) => r.pr > 0).sort((a, b) => b.pr - a.pr).slice(0, 3), los = list.filter((r) => r.pr <= 0).sort((a, b) => a.pr - b.pr).slice(0, 3);
    h += '<section class="card"><h2>Biggest winners</h2>' + (win.length ? win.map(recLine).join('') : '<p class="s mut" style="margin:0">None yet.</p>') + '</section>';
    h += '<section class="card"><h2>Biggest losers</h2>' + (los.length ? los.map(recLine).join('') : '<p class="s mut" style="margin:0">No losing trades. Nice.</p>') + '</section>';
    const ic = itemCounts(list), most = ic.slice().sort((a, b) => b.n - a.n || b.pr - a.pr).slice(0, 5), least = ic.length > 5 ? ic.slice().sort((a, b) => a.n - b.n || b.pr - a.pr).slice(0, 3) : [];
    h += '<section class="card"><h2>Most traded</h2>' + most.map(itemLine).join('') + '</section>';
    if (least.length) h += '<section class="card"><h2>Least traded</h2>' + least.map(itemLine).join('') + '</section>';
    const td = tendencies(list);
    if (td.length) h += '<section class="card"><h2>Your tendencies</h2><ul class="s stend">' + td.map((x) => '<li>' + x + '</li>').join('') + '</ul></section>';
  }
  return h + setLink();
}
const setLink = () => '<a class="btn ghost" href="#/settings">Settings</a>';
if (!ICON.gear) ICON.gear = '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="3"/><path d="M12 2v3M12 19v3M2 12h3M19 12h3M4.9 4.9l2.1 2.1M17 17l2.1 2.1M4.9 19.1 7 17M17 7l2.1-2.1"/></svg>';
const _render3 = render;
render = function () {
  if (UI.route === 'profile') {
    const v = $('#view'); try { v.innerHTML = vProfile(); } catch (e) { v.innerHTML = '<div class="err">Something went wrong: ' + esc(e.message) + '</div>'; console.error(e); }
    const nav = $('#nav'); if (S.simple && nav.dataset.mode !== 's') { nav.innerHTML = NAV_SIMPLE; nav.dataset.mode = 's'; }
    nav.querySelectorAll('a').forEach((a) => a.classList.toggle('on', a.dataset.tab === 'profile'));
    return;
  }
  _render3();
  if (UI.route === 'settings' && S.simple) $('#nav').querySelectorAll('a').forEach((a) => a.classList.toggle('on', a.dataset.tab === 'profile'));
};
function profLine() { const a = activeProfile(); return '<a class="xs sprofline" href="#/profile">Profile: <b>' + (a ? PROFILES[a].n : S.filt ? 'your own filters' : 'none') + '</b> · change</a>'; }
const _vSettings41 = vSettings;
vSettings = function () { const full = _vSettings41(), i = full.indexOf('<section'); return i < 0 ? full + profilePicker() : full.slice(0, i) + profilePicker() + full.slice(i); };

// ---------- v42: Support box: type a message, it lands on your PC (support-inbox.md + a Windows notification) for Claude ----------
const SUPK = 'gpe-sup';
const supList = () => { try { return JSON.parse(localStorage.getItem(SUPK) || '[]'); } catch (e) { return []; } };
function supSheet() {
  const got = new Set(((Sync.sup || {}).got) || []), list = supList().slice(-5).reverse();
  return '<div class="ssup-bg" data-act="supClose"></div><div class="ssup" role="dialog" aria-modal="true" aria-label="Message Claude">' +
    '<div class="row"><h2>Message Claude</h2><button class="back ssup-x" data-act="supClose" aria-label="Close">&#10005;</button></div>' +
    '<p class="xs mut" style="margin:0">Anything to fix or change: a trade (use its ID, like T12 or O34), a screen, an idea. It goes straight to your PC, no other app.</p>' +
    '<textarea class="inp" data-sup maxlength="2000" rows="5" placeholder="e.g. T15 shows the wrong profit, it should be about 600k">' + esc(UI.supText || '') + '</textarea>' +
    '<div class="btns"><button class="btn small" data-act="supSend"' + (UI.supBusy ? ' disabled' : '') + '>' + (UI.supBusy ? 'Sending…' : 'Send') + '</button><button class="btn ghost small" data-act="supClose">Cancel</button></div>' +
    (list.length ? '<div class="ssup-list"><div class="xs mut">Your last messages</div>' + list.map((m) => '<div class="line s"><span>' + esc(m.t.length > 70 ? m.t.slice(0, 67) + '…' : m.t) + '<br><span class="xs mut">' + new Date(m.at * 1000).toLocaleString(undefined, { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' }) + '</span></span><span class="xs ' + (got.has(m.k) ? 'g' : 'mut') + '">' + (got.has(m.k) ? 'On your PC' : 'Waiting for your PC') + '</span></div>').join('') + '</div>' : '') +
    '</div>';
}
function drawSup() {
  let el = document.getElementById('supwrap');
  if (!UI.supOpen) { if (el) el.remove(); return; }
  if (!el) { el = document.createElement('div'); el.id = 'supwrap'; document.body.appendChild(el); }
  el.innerHTML = supSheet();
  const ta = el.querySelector('[data-sup]'); if (ta) { ta.addEventListener('input', () => { UI.supText = ta.value; }); if (!UI.supFocused) { UI.supFocused = true; ta.focus(); ta.setSelectionRange(ta.value.length, ta.value.length); } }
}
Object.assign(ACT, {
  supOpen: (el) => { if (!S.topic) return toast('Add your channel name in Settings first.'); UI.supOpen = true; UI.supFocused = false; if (el && el.dataset.pre && !UI.supText) UI.supText = el.dataset.pre; drawSup(); },
  supClose: () => { UI.supOpen = false; drawSup(); },
  supSend: async () => {
    const t = (UI.supText || '').trim(); if (!t) return toast('Type your message first.');
    UI.supBusy = true; drawSup();
    try {
      const k = await Sync.sendSupport(S.topic, t, location.hash.slice(0, 190), APP_V);
      const l = supList(); l.push({ k, t, at: Math.floor(Date.now() / 1000) }); localStorage.setItem(SUPK, JSON.stringify(l.slice(-20)));
      UI.supText = ''; toast('Sent. It reaches your PC within about 30 seconds.');
    } catch (e) { toast('Could not send: ' + (e.message || e) + '. Check your internet and try again.'); }
    UI.supBusy = false; drawSup();
  },
});
Sync.onSup = () => { if (UI.supOpen) drawSup(); };
const supBtn = (pre) => '<button class="btn ghost ssup-btn" data-act="supOpen"' + (pre ? ' data-pre="' + esc(pre) + '"' : '') + '>' + ICON.chat + ' Message Claude</button>';
ICON.chat = '<svg viewBox="0 0 24 24" aria-hidden="true" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2"><path d="M21 12a8 8 0 0 1-11.6 7.1L4 20l1-4.6A8 8 0 1 1 21 12z"/></svg>';
// where the button shows: top of Profile, top of Settings, and on each item page (with the item filled in)
const _vProfile42 = vProfile;
vProfile = function () { const h = _vProfile42(), i = h.indexOf('<section'); return i < 0 ? h + supBtn() : h.slice(0, i) + supBtn() + h.slice(i); };
const _vSettings42 = vSettings;
vSettings = function () { const h = _vSettings42(), i = h.indexOf('<section'); return i < 0 ? h + supBtn() : h.slice(0, i) + supBtn() + h.slice(i); };
const _vItem42 = vItem;
vItem = function (key) { const h = _vItem42(key); let nm = ''; try { const c = key[0] === 'i' ? null : Engine.byKey(key); nm = c ? c.name : Engine.name(+key.slice(1)); } catch (e) { /* ignore */ } return h + supBtn(nm ? 'About ' + nm + ': ' : ''); };

// ======================= v43: stay-ahead prices + cleaner price chart =======================
// Other flippers park buy offers at the recent instant-sell price and sell offers at the recent instant-buy price.
// Stay ahead: buy one "tick" above the buyers and sell one tick under the sellers, so your offers fill first.
// When the price is climbing, lean into where it is heading (a little more on the buy, the predicted price on the sell),
// capped so it never chases: nothing above today's recent top, and the buy always leaves room for profit after tax.
function tickOf(price) { return price < 1000 ? 1 : price < 1e5 ? Math.max(1, Math.round(price * 0.0005)) : Math.ceil(price * 0.0004 / 100) * 100; }
function raw5(id) { hist5(id); const c = HCACHE[id + '|5m']; return c && c.d ? c.d : null; }
function aheadBuy(id) {
  const p = Engine.price(id); if (!p) return null;
  const d = raw5(id), now = Date.now() / 1000, tick = tickOf(p.low || p.buy);
  const lows = d ? d.filter((x) => x.avgLowPrice && now - x.timestamp <= 3 * 3600).map((x) => ({ p: x.avgLowPrice, t: x.timestamp })) : [];
  const tr = trendOf(lows, 90), base = Math.max(p.low || 0, p.buy || 0);
  let b = base + tick, why = 'one tick above other buyers';
  if (tr.slope > 0 && tr.n >= 4 && trendOf(lows, 30).slope >= 0) { const lean = Math.min(base + tr.slope * 20, base * 1.003); /* lean at most 0.3%: nothing risky */ if (lean > b) { b = lean; why = 'buyers are paying more each hour (+' + tr.pct.toFixed(1) + '%/hr), so it leans ahead'; } }
  const ceil = (p.high || b) - tick; if (b > ceil) { b = Math.max(base, ceil); why = 'as close to the sellers as it can go'; }
  return { p: Math.round(b), why, tick, base, rising: tr.slope > 0 };
}
function aheadSell(id, tiers) {
  const p = Engine.price(id); if (!p) return null;
  const tick = tickOf(p.high || p.sell), pr = tiers && tiers.list ? tiers.list[0] : null, climbing = tiers && tiers.rising;
  let s = (p.high || p.sell) - tick, why = 'one tick under other sellers';
  if (pr && !tiers.flat && climbing && pr.conf !== 'Low' && pr.p - tick > s) { s = pr.p - tick; why = 'the price is climbing: just under where it is heading'; }
  else if (tiers && tiers.t90 && tiers.t90.slope < 0) why = 'the price is falling: list now, one tick under other sellers';
  s = Math.max(s, p.sell || 0);
  return { p: Math.round(s), why, tick };
}
function aheadCard(id, c, tiers, paidEach) {
  const p = Engine.price(id); if (!p) return '';
  const outQ = c ? c.outs[0].qty : 1, sell = aheadSell(id, tiers); if (!sell) return '';
  let buyTot, buyLine;
  if (c) {
    const parts = c.ins.filter((x) => !x.rune);
    buyTot = parts.reduce((t, x) => { const b = aheadBuy(x.id); return t + (b ? b.p : x.p.buy) * x.qty; }, 0) + (c.runeCost || 0);
    buyLine = '<div class="line s"><span>Buy the parts<br><span class="xs mut">each one tick above other buyers (prices in What to buy)</span></span><b class="num">' + full(Math.round(buyTot)) + '</b></div>';
  } else {
    const b = aheadBuy(id); if (!b) return '';
    buyTot = paidEach || b.p;
    buyLine = '<div class="line s"><span>Buy at<br><span class="xs mut">' + (paidEach ? 'you already paid ' + full(Math.round(paidEach)) + ' each' : b.why) + '</span></span><b class="num">' + full(b.p) + '</b></div>';
  }
  const prof = (sell.p - Engine.tax(sell.p, id)) * outQ - buyTot, plain = c ? c.profit : (p.sell - Engine.tax(p.sell, id)) - (paidEach || p.buy), diff = prof - plain;
  return '<section class="card sahead"><div class="row"><h2>Stay ahead</h2><span class="tag safe">Fills first</span></div>' + buyLine +
    '<div class="line s"><span>Sell at<br><span class="xs mut">' + sell.why + '</span></span><b class="num">' + full(sell.p) + '</b></div>' +
    '<div class="line s" style="border-top:1px solid var(--line);padding-top:6px"><b>Profit' + (outQ > 1 ? ' (x' + full(outQ) + ')' : ' each') + '</b><b class="num ' + (prof >= 0 ? 'g' : 'r') + '">' + FS(prof) + '</b></div>' +
    '<p class="xs mut" style="margin:0">' + (Math.abs(diff) < 1 ? 'Same profit as the plain prices, but your offers sit at the front of the line.' : diff < 0 ? 'Gives up ' + FS(-diff).replace('+', '') + ' against the plain prices so your offers fill before other flippers\'.' : 'Makes ' + FS(diff) + ' more than the plain prices, ' + (/climbing/.test(sell.why) ? 'because the price is heading up.' : 'because you list just under other sellers instead of at the instant-sell price.')) +
    (prof < 0 ? ' <b class="r">Not worth it right now: the gap is too small after tax.</b>' : '') + '</p></section>';
}
// item page: put the card right after the sell-price card, and use the stay-ahead prices in What to buy
const _vItemSimple43 = vItemSimple;
vItemSimple = function (key) {
  let h = _vItemSimple43(key);
  try {
    const c = key[0] === 'i' ? null : Engine.byKey(key), id = key[0] === 'i' ? +key.slice(1) : c ? c.outs[0].id : +key.slice(1), p = Engine.price(id);
    if (!p || (c && c.outs.length !== 1)) return h;
    const held = !c ? posFor([id]) : null, paidEach = held && held.held ? held.cost / held.held : 0;
    const tiers = c ? sellTiers(id, c.sell - c.tax - c.profit, c.outs[0].qty) : sellTiers(id, paidEach || p.buy, 1);
    if (!tiers || !tiers.list) return h;
    const card = aheadCard(id, c, tiers, paidEach), i = h.indexOf('<section class="card stiers">');
    if (i < 0) return h + card;
    const j = h.indexOf('</section>', i) + 10; return h.slice(0, j) + card + h.slice(j);
  } catch (e) { console.error(e); return h; }
};
partsCard = function (c) {
  const parts = c.ins.filter((x) => !x.rune); if (parts.length < 2 && !c.fee) return '';
  let tot = c.runeCost || 0;
  const rows = parts.map((x) => { const a = aheadBuy(x.id), each = a ? a.p : x.p.buy; tot += each * x.qty; return '<div class="line s"><span>' + esc(x.label.replace(/ \(buy .*\)$/, '')) + (x.qty > 1 && !/ x[0-9]/.test(x.label) ? ' x' + full(x.qty) : '') + '<br><span class="xs mut">' + full(each) + ' each' + (a && a.rising ? ' · buyers paying more' : '') + '</span></span><span style="text-align:right"><b class="num">' + full(Math.round(each * x.qty)) + '</b><br><span class="xs mut">right away ' + full(Math.round(x.p.high * x.qty)) + '</span></span></div>'; }).join('');
  return '<section class="card"><h2>What to buy</h2>' + rows + (c.runeCost ? '<div class="line s"><span>Runes / fee</span><span class="num">' + full(Math.round(c.runeCost)) + '</span></div>' : '') +
    '<div class="line s" style="border-top:1px solid var(--line);padding-top:6px"><b>Total buy offers</b><b class="num">' + full(Math.round(tot)) + '</b></div>' +
    '<p class="xs mut" style="margin:0">Put each buy offer at the bold price: one tick above other buyers, so yours fills first. The small price buys it right away but costs more.</p></section>';
};

// ---------- price chart: labels outside the lines, room above and below, one-trade spikes smoothed, range that matches ----------
histChart = function (pts, step) {
  const v0 = pts.length > 700 ? pts.filter((_, j) => j % Math.ceil(pts.length / 700) === 0 || j === pts.length - 1) : pts;
  const guide = step === 'all';
  // a single odd trade (one person dumping or overpaying) pulls the line far for one point: replace it with its neighbours' middle
  const clean = (f) => v0.map((x, i) => { const y = x[f]; if (!y || guide) return y; const nb = v0.slice(Math.max(0, i - 2), i + 3).map((z) => z[f]).filter(Boolean).sort((a, b) => a - b); const m = nb[Math.floor(nb.length / 2)]; return Math.abs(y - m) / m > 0.025 ? m : y; });
  const hi = clean('avgHighPrice'), lo = clean('avgLowPrice'), all = hi.concat(guide ? [] : lo).filter(Boolean);
  let mn = Math.min(...all), mx = Math.max(...all); const pad = (mx - mn || mx * 0.02 || 1) * 0.1; const yMin = mn - pad, yMax = mx + pad, sp = yMax - yMin;
  const W = 340, H = 140, t0 = v0[0].timestamp, t1 = v0[v0.length - 1].timestamp, ts = t1 - t0 || 1;
  const X = (t) => ((t - t0) / ts * W).toFixed(1), Y = (p) => ((1 - (p - yMin) / sp) * H).toFixed(1);
  const line = (arr) => v0.map((x, i) => arr[i] ? X(x.timestamp) + ',' + Y(arr[i]) : null).filter(Boolean).join(' ');
  const yl = [yMax - pad, (mn + mx) / 2, yMin + pad];
  const fmtD = (t) => { const d = new Date(t * 1000); return step === '5m' ? d.toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' }) : step === 'all' || step === '24h' ? d.toLocaleDateString('en-GB', { month: 'short', year: '2-digit' }) : d.toLocaleDateString('en-GB', { day: 'numeric', month: 'short' }); };
  const svg = '<div class="hwrap"><svg class="chart hchart" viewBox="0 0 ' + W + ' ' + H + '" preserveAspectRatio="none" role="img" aria-label="Price history chart">' +
    yl.map((p) => '<line x1="0" x2="' + W + '" y1="' + Y(p) + '" y2="' + Y(p) + '" stroke="#2E261D" stroke-dasharray="3 4" vector-effect="non-scaling-stroke"/>').join('') +
    (guide ? '' : '<polyline points="' + line(lo) + '" fill="none" stroke="#7CB8FF" stroke-width="1.6" stroke-linejoin="round" vector-effect="non-scaling-stroke"/>') +
    '<polyline points="' + line(hi) + '" fill="none" stroke="#E2B04A" stroke-width="1.8" stroke-linejoin="round" vector-effect="non-scaling-stroke"/></svg>' +
    '<div class="hy">' + yl.map((p) => '<span>' + F(p) + '</span>').join('') + '</div></div>' +
    '<div class="hx xs mut"><span>' + fmtD(t0) + '</span><span>' + fmtD(t0 + ts / 2) + '</span><span>' + fmtD(t1) + '</span></div>';
  // change and range from the same cleaned line you see
  const mid = v0.map((x, i) => hi[i] && lo[i] && !guide ? (hi[i] + lo[i]) / 2 : hi[i] || lo[i]), idx = mid.map((m, i) => [m, i]).filter((a) => a[0]);
  const first = idx[0][0], last = idx[idx.length - 1][0], ch = first ? (last - first) / first * 100 : 0;
  const loI = idx.reduce((a, b) => (b[0] < a[0] ? b : a)), hiI = idx.reduce((a, b) => (b[0] > a[0] ? b : a));
  const dl = (i) => { const d = new Date(v0[i].timestamp * 1000); return d.toLocaleDateString('en-GB', { day: 'numeric', month: 'short' }) + (step === '5m' || step === '1h' ? ' ' + d.toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' }) : ' ' + d.getFullYear()); };
  return svg + '<div style="display:flex;gap:14px;font-size:.75rem" class="soft">' + (guide ? '<span><span class="leg" style="background:var(--gold)"></span>GE guide price (daily)</span>' : '<span><span class="leg" style="background:var(--gold)"></span>Sell price</span><span><span class="leg" style="background:var(--blue)"></span>Buy price</span>') + '</div>' +
    '<div class="grid2"><div class="cell"><div class="k">Change</div><div class="v m ' + (ch >= 0 ? 'g' : 'r') + '">' + (ch >= 0 ? '+' : '') + ch.toFixed(1) + '%</div><div class="xs mut">' + F(first) + ' → ' + F(last) + '</div></div>' +
    '<div class="cell"><div class="k">Range</div><div class="v m">' + F(loI[0]) + ' – ' + F(hiI[0]) + '</div><div class="xs mut">low ' + dl(loI[1]) + '<br>high ' + dl(hiI[1]) + '</div></div></div>' +
    (guide ? '<p class="note" style="margin:0">All time is the official GE guide price, one point per day since ' + new Date(pts[0].timestamp * 1000).getFullYear() + '. It moves slower than real trades.</p>' : '<p class="xs mut" style="margin:0">Middle of buy and sell prices. One-off odd trades are smoothed out.</p>');
};

// ======================= v45: several game accounts on one profile =======================
// The PC watcher tags every trade with the game account that made it (RuneLite sends the player name).
// Pick an account at the top of Home or Profile: every page then shows only that account. "All accounts" adds them up.
// Records from before accounts existed belong to the main account.
const AVS = {
  sword: '<path d="M19 2h3v3L10 17l-3-3zM4 14l6 6-2 2-1.5-1.5L4 23l-3-3 2.5-2.5L2 16z"/>',
  shield: '<path d="M12 2 4 5v6c0 5 3.4 9.4 8 11 4.6-1.6 8-6 8-11V5z"/>',
  hat: '<path d="M12 1 5.5 18h13zM2 18h20v3H2z"/>',
  coin: '<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5.5" fill="rgba(0,0,0,.28)"/>',
  gem: '<path d="M6 3h12l4 6-10 13L2 9z"/>',
  skull: '<path d="M12 2a8 8 0 0 0-8 8c0 3 1.4 5 3 6.2V21h10v-4.8c1.6-1.2 3-3.2 3-6.2a8 8 0 0 0-8-8z"/><circle cx="9" cy="11" r="2.2" fill="rgba(0,0,0,.55)"/><circle cx="15" cy="11" r="2.2" fill="rgba(0,0,0,.55)"/>',
  fish: '<path d="M1 12c3-5.5 9.5-6.5 15-3.2L22 5v14l-6-3.8C10.5 18.5 4 17.5 1 12z"/>',
  crown: '<path d="M2 7l5 4 5-7 5 7 5-4-2 12H4zM4 20h16v2H4z"/>'
};
const AVC = ['#B8862E', '#3E8E5A', '#3B6FB5', '#A8423A', '#7A4FA8', '#2E8C8C', '#C26A2B', '#5D6470'];
let ACC = { sel: '', pics: {} };
try { ACC.sel = localStorage.getItem('gpe-acct') || ''; ACC.pics = JSON.parse(localStorage.getItem('gpe-accts') || '{}') || {}; } catch (e) { /* private mode */ }
function acSave() { try { localStorage.setItem('gpe-acct', ACC.sel); localStorage.setItem('gpe-accts', JSON.stringify(ACC.pics)); } catch (e) { /* ignore */ } }
Sync.cachedAll = Sync.cached; Sync.historyAll = Sync.history;
function acMain() { const st = Sync.cachedAll(); return (st && st.ac && st.ac.main) || 'Main'; }
let ACL = { st: null, h: null, v: [] };
function acList() {
  const st = Sync.cachedAll(), H = Sync.historyAll(); if (ACL.st === st && ACL.h === H) return ACL.v;
  const m = acMain(), out = [m], add = (n) => { if (n && !out.includes(n)) out.push(n); };
  for (const s of (st && st.ac && st.ac.seen) || []) add(s[0]);
  if (st) for (const k of ['open', 'hold', 'buys', 'recent']) for (const x of st[k] || []) add(x.a);
  for (const r of H) add(r[9]);
  ACL = { st, h: H, v: out }; return out;
}
const acMany = () => acList().length > 1;
function acCur() { const l = acList(); if (ACC.sel === 'all' && l.length > 1) return 'all'; return l.includes(ACC.sel) ? ACC.sel : acMain(); }
const acTrader = () => { const c = acCur(); return c === 'all' ? acMain() : c; };   // the account the tips are for
const acOf = (x) => (x && x.a) || acMain();
let ACV = {}, AHV = {};
Sync.history = function () {
  const H = Sync.historyAll(), cur = acCur(); if (cur === 'all' || !acMany()) return H;
  if (AHV.h === H && AHV.a === cur) return AHV.v;
  const m = acMain(), v = H.filter((r) => (r[9] || m) === cur); AHV = { h: H, a: cur, v }; return v;
};
Sync.cached = function () {
  const st = Sync.cachedAll(), cur = acCur(); if (!st || cur === 'all' || !acMany()) return st;
  const H = Sync.historyAll(); if (ACV.st === st && ACV.h === H && ACV.a === cur) return ACV.v;
  const m = acMain(), mine = (x) => (x.a || m) === cur;
  const v = Object.assign({}, st, { open: (st.open || []).filter(mine), hold: (st.hold || []).filter(mine), buys: (st.buys || []).filter(mine), recent: (st.recent || []).filter(mine), months: {} });
  // this account's own totals, from its own sales
  const sales = Sync.history().filter((r) => r[1]).map((r) => ({ n: Engine.name(r[0]), pr: r[5], tx: r[6] || 0, t: r[4], c: r[7] })), got = new Set(sales.map((s) => s.c));
  for (const c of v.recent) if (!got.has(c.c)) sales.push({ n: c.n, pr: c.m > 0 ? null : c.pr, tx: c.tx || 0, t: c.t, c: c.c });
  const days = {}; for (const s of sales) { const k = ymd(new Date(s.t * 1000)), d = days[k] || (days[k] = [0, 0, 0]); d[0] += s.pr || 0; d[1] += s.tx; d[2]++; }
  const k = sales.filter((s) => s.pr != null), by = {};
  for (const s of k) { const b = by[s.n] || (by[s.n] = [s.n, 0, 0, 0]); b[1] += s.pr; b[2]++; b[3] = Math.max(b[3], s.t); }
  const items = Object.values(by), cids = new Set(sales.map((s) => s.c));
  v.days = days;
  v.stats = { w: k.filter((s) => s.pr > 0).length, l: k.filter((s) => s.pr <= 0).length, gp: k.reduce((a, s) => a + s.pr, 0), cost: 0, tx: sales.reduce((a, s) => a + s.tx, 0), all: sales.length,
    best: items.filter((x) => x[1] > 0).sort((a, b) => b[1] - a[1]).slice(0, 5).map((x) => x.slice(0, 3)), worst: items.filter((x) => x[1] < 0).sort((a, b) => a[1] - b[1]).slice(0, 5).map((x) => x.slice(0, 3)),
    top: k.slice().sort((a, b) => b.pr - a.pr).slice(0, 3).map((s) => [s.n, s.pr, s.t]), bottom: k.filter((s) => s.pr < 0).sort((a, b) => a.pr - b.pr).slice(0, 3).map((s) => [s.n, s.pr, s.t]) };
  v.rz = items.sort((a, b) => b[3] - a[3]).slice(0, 15).map((x) => [x[0], x[1], x[3]]);
  v.miss = (st.miss || []).filter((x) => cids.has(x[0]));
  ACV = { st, h: H, a: cur, v }; return v;
};
// ---- per-account facts for the tips ----
function acToday(name) { const t0 = new Date(); t0.setHours(0, 0, 0, 0); const s = t0 / 1000, m = acMain(); return Sync.historyAll().filter((r) => r[1] && r[4] >= s && (r[9] || m) === name).reduce((a, r) => a + (r[5] || 0), 0); }
function acOpen(name) { const st = Sync.cachedAll(); return ((st && st.open) || []).filter((o) => acOf(o) === name); }
function acBought(id) {   // bought in the last 4 hours, per account (the GE buy limit counts per account)
  const st = Sync.cachedAll(), now = Date.now() / 1000, out = {};
  for (const b of (st && st.buys) || []) if (b.it === id && now - b.t < 14400) { const o = out[acOf(b)] || (out[acOf(b)] = { q: 0, t0: b.t }); o.q += b.q; o.t0 = Math.min(o.t0, b.t); }
  return out;
}
function avSvg(name, size) {
  const p = ACC.pics[name] || {}, keys = Object.keys(AVS); let h = 0; for (const ch of String(name)) h = (h * 31 + ch.charCodeAt(0)) >>> 0;
  const k = AVS[p.av] ? p.av : keys[h % keys.length], col = AVC[p.c != null ? p.c : h % AVC.length];
  return '<span class="av" style="width:' + size + 'px;height:' + size + 'px;background:' + col + '"><svg viewBox="0 0 24 24" aria-hidden="true">' + AVS[k] + '</svg></span>';
}
function acLine(name) { const n = acOpen(name).length, td = acToday(name); return (n ? n + ' offer' + (n > 1 ? 's' : '') + ' in' : 'no offers in') + (td ? ' · today ' + FS(td) : ''); }
function acctBar() {
  const l = acList(), cur = acCur(), m = acMain();
  let h = '<div class="acctbar"><button class="acct" data-act="acctMenu" aria-expanded="' + !!UI.acctOpen + '">' +
    (cur === 'all' ? '<span class="av av-all" style="width:38px;height:38px">' + l.length + '</span>' : avSvg(cur, 38)) +
    '<span class="acct-t"><b>' + esc(cur === 'all' ? 'All accounts' : cur) + '</b><small>' + (cur === 'all' ? l.length + ' accounts added up' : (cur === m ? 'Main account · ' : '') + acLine(cur)) + '</small></span>' +
    '<svg class="acct-c" viewBox="0 0 24 24" aria-hidden="true"><path d="m6 9 6 6 6-6"/></svg></button>';
  if (UI.acctOpen) {
    h += '<div class="acctmenu" role="menu">' + l.map((n) => '<button class="acct-o ' + (n === cur ? 'on' : '') + '" data-act="acctSet" data-n="' + esc(n) + '" role="menuitem">' + avSvg(n, 30) +
      '<span class="acct-t"><b>' + esc(n) + '</b><small>' + (n === m ? 'Main · ' : '') + acLine(n) + '</small></span></button>').join('');
    if (l.length > 1) h += '<button class="acct-o ' + (cur === 'all' ? 'on' : '') + '" data-act="acctSet" data-n="all" role="menuitem"><span class="av av-all" style="width:30px;height:30px">' + l.length + '</span><span class="acct-t"><b>All accounts</b><small>every account added up</small></span></button>';
    else h += '<p class="xs mut" style="margin:6px 4px">To add another account, log into it in RuneLite with Dink on. It shows up here by itself after its first trade.</p>';
    if (cur !== 'all') {
      const p = ACC.pics[cur] || {};
      h += '<div class="acct-pics"><div class="xs mut">Picture for ' + esc(cur) + '</div><div class="avgrid">' + Object.keys(AVS).map((k) => '<button class="avpick ' + (p.av === k ? 'on' : '') + '" data-act="acctPic" data-k="' + k + '" aria-label="' + k + '"><span class="av" style="width:34px;height:34px;background:' + AVC[p.c != null ? p.c : 0] + '"><svg viewBox="0 0 24 24">' + AVS[k] + '</svg></span></button>').join('') + '</div>' +
        '<div class="avcols">' + AVC.map((c, i) => '<button class="avcol ' + (p.c === i ? 'on' : '') + '" data-act="acctCol" data-i="' + i + '" style="background:' + c + '" aria-label="Colour ' + (i + 1) + '"></button>').join('') + '</div></div>';
    }
    h += '</div>';
  }
  return h + '</div>';
}
// Home: what the other accounts are doing (put an idle one to work)
function acctNudge() {
  if (!acMany()) return '';
  const cur = acTrader(), others = acList().filter((n) => n !== cur && acCur() !== 'all');
  const idle = others.filter((n) => !acOpen(n).length), busy = others.filter((n) => acOpen(n).length);
  if (!others.length) return '';
  return '<div class="stip">' + (idle.length ? '<b>' + idle.map(esc).join(', ') + '</b> ' + (idle.length > 1 ? 'have' : 'has') + ' idle: 8 free slots each. Switch to put ' + (idle.length > 1 ? 'them' : 'it') + ' to work.' : '') +
    (busy.length ? (idle.length ? '<br>' : '') + busy.map((n) => esc(n) + ': ' + acOpen(n).length + (acOpen(n).length > 1 ? ' offers in' : ' offer in')).join(' · ') : '') + '</div>';
}
// item page: buy limit hand-off, same-item warning, and how many accounts the item has room for
function acctTips(id, c) {
  if (!acMany()) return '';
  const cur = acTrader(), l = acList(), ids = c ? cardIds(c) : [id], tips = [], now = Date.now() / 1000;
  for (const pid of [...new Set(ids)]) {
    const lim = Engine.limit(pid), b = acBought(pid), mine = b[cur];
    if (lim && mine && mine.q >= lim * 0.9) {
      const free = l.filter((n) => n !== cur && (!b[n] || b[n].q < lim * 0.5));
      const left = Math.max(1, Math.round((mine.t0 + 14400 - now) / 60));
      tips.push('<b>' + esc(cur) + '</b> bought ' + full(mine.q) + ' of ' + full(lim) + ' ' + esc(Engine.name(pid)) + ' (limit resets in ' + T(left) + ').' + (free.length ? ' <b>' + esc(free[0]) + '</b> has room: buy the rest there.' : ' Every account is near the limit.'));
    }
    const offs = (Sync.cachedAll().open || []).filter((o) => o.it === pid && acOf(o) !== cur);
    for (const o of offs) tips.push('<b>' + esc(acOf(o)) + '</b> already has a ' + (o.s === 'b' ? 'buy' : 'sell') + ' offer on ' + esc(Engine.name(pid)) + ' at ' + full(o.p) + '. Don\'t put the same offer on ' + esc(cur) + ': the two would outbid each other. Pick another trade for ' + esc(cur) + '.');
  }
  const out = c ? c.outs[0].id : id, p = Engine.price(out), lim = Engine.limit(c ? (c.ins.find((x) => x.id > 0) || {}).id || out : out);
  if (p && p.vol && lim) {
    const room = (p.vol * 4) / (lim * 1.5), k = Math.max(1, Math.min(l.length, Math.floor(room)));
    tips.push(k >= l.length ? 'Room for all ' + l.length + ' accounts: about ' + F(p.vol) + ' trade an hour, enough for each account\'s limit of ' + full(lim) + '.' : 'Use ' + (k === 1 ? 'one account' : k + ' accounts') + ' on this: only about ' + F(p.vol) + ' trade an hour, so more accounts would compete for the same buyers.');
  }
  return tips.length ? '<section class="card sacct"><div class="row"><h2>Your accounts</h2>' + avSvg(cur, 22) + '</div>' + tips.map((t) => '<p class="s" style="margin:0">' + t + '</p>').join('') + '</section>' : '';
}
// ---- hook into the pages ----
const _vNowSimple45 = vNowSimple;
vNowSimple = function () { return acctBar() + acctNudge() + _vNowSimple45(); };
const _vProfile45 = vProfile;
vProfile = function () {
  let h = acctBar() + _vProfile45();
  if (acMany() && acCur() !== 'all') {
    const tot = Sync.historyAll().filter((r) => r[1]).reduce((a, r) => a + (r[5] || 0), 0);
    h = h.replace('<section class="card">', '<button class="acct-tot" data-act="acctSet" data-n="all">All ' + acList().length + ' accounts together: <b class="' + (tot >= 0 ? 'g' : 'r') + '">' + FS(tot) + '</b> · see totals</button><section class="card">');
  }
  return h;
};
const _vItemSimple45 = vItemSimple;
vItemSimple = function (key) {
  const h = _vItemSimple45(key); if (!acMany()) return h;
  try {
    const c = key[0] === 'i' ? null : Engine.byKey(key), id = key[0] === 'i' ? +key.slice(1) : c ? c.outs[0].id : +key.slice(1), card = acctTips(id, c);
    const i = h.indexOf('<section class="card sahead">'); return i < 0 ? h + card : h.slice(0, i) + card + h.slice(i);
  } catch (e) { console.error(e); return h; }
};
// Discover: an item another account already has an offer on goes to the bottom, with a tag
const _picks45 = picks;
picks = function (cat) {
  const list = _picks45(cat); if (!acMany()) return list;
  const cur = acTrader(), busy = new Map(); for (const o of Sync.cachedAll().open || []) if (acOf(o) !== cur) busy.set(o.it, acOf(o));
  if (!busy.size) return list;
  const hit = (x) => cardIds(x.c).some((i) => busy.has(i)), a = [], b = [];
  for (const x of list) (hit(x) ? b : a).push(x);
  return a.concat(b);
};
const _sRow45 = sRow;
sRow = function (o) {
  if (acMany() && o.href && o.href.indexOf('#/item/') === 0) {
    const key = o.href.slice(7), c = key[0] === 'i' ? null : Engine.byKey(key), ids = c ? cardIds(c) : [+key.slice(1)], cur = acTrader();
    const who = ((Sync.cachedAll() || {}).open || []).find((x) => ids.includes(x.it) && acOf(x) !== cur);
    if (who) return _sRow45(o).replace('</div><div class="sr-s">', ' <span class="sbadge swarn">' + esc(acOf(who)) + ' has it</span></div><div class="sr-s">');
  }
  return _sRow45(o);
};
Object.assign(ACT, {
  acctMenu: () => { UI.acctOpen = !UI.acctOpen; render(); },
  acctSet: (el) => { ACC.sel = el.dataset.n; UI.acctOpen = false; acSave(); render(); toast(ACC.sel === 'all' ? 'Showing all accounts added up' : 'Showing ' + ACC.sel); },
  acctPic: (el) => { const n = acCur(); ACC.pics[n] = Object.assign({}, ACC.pics[n], { av: el.dataset.k }); acSave(); render(); },
  acctCol: (el) => { const n = acCur(); ACC.pics[n] = Object.assign({}, ACC.pics[n], { c: +el.dataset.i }); acSave(); render(); }
});

// ======================= v46: buy limit marks, overnight buys, parts bought vs used =======================
// never hide a trade because its 4-hour limit is used up; mark it with the time until you can buy again,
// and show "bought X of the limit" on each card.
function limInfo(id) {
  const lim = Engine.limit(id); if (!lim) return null;
  const b = acBought(id)[acTrader()]; if (!b) return { lim, q: 0, left: 0 };
  return { lim, q: b.q, left: Math.max(1, Math.round((b.t0 + 14400 - Date.now() / 1000) / 60)) };
}
function limFor(c, id) {   // a combo: the part closest to its limit
  const ids = c ? c.ins.filter((x) => !x.rune && x.id > 0).map((x) => x.id) : [id];
  let best = null; for (const i of ids) { const l = limInfo(i); if (l && l.q > 0 && (!best || l.q / l.lim > best.q / best.lim)) best = Object.assign({ id: i }, l); }
  return best;
}
function limTag(l, pre, short) {
  if (!l || !l.q) return '';
  const full = l.q >= l.lim;
  return '<span class="slim' + (full ? ' full' : '') + '">' + (pre || '') + (full ? (short ? 'limit used · ' : 'limit used · buy again in ') + T(l.left) : short ? F(l.q) + '/' + F(l.lim) + ' bought · resets ' + T(l.left) : 'bought ' + F(l.q) + ' of ' + F(l.lim) + ' · resets in ' + T(l.left)) + '</span>';
}
// Overnight: a part you have held (or had a buy offer on) for more than 4 hours, with no other part of that combo,
// is its own trade for that one item, not a combo you are in the middle of.
function isOvernight(id) {
  const st = Sync.cached(); if (!st) return false; const now = Date.now() / 1000;
  const h = (st.hold || []).find((x) => x.k === id), o = (st.open || []).find((x) => x.it === id && x.s === 'b');
  return !!((h && h.t && now - h.t > 14400) || (o && o.t && now - o.t > 14400));
}
const _openCombos46 = openCombos;
openCombos = function () { return _openCombos46().filter((x) => !(x.real.length && x.real.every((y) => isOvernight(y.id)))); };
const _sRow46 = sRow;
sRow = function (o) {
  let h = _sRow46(o);
  if (!o.href || o.href.indexOf('#/item/') !== 0) return h;
  try {
    const key = o.href.slice(7), c = key[0] === 'i' ? null : Engine.byKey(key), id = c ? 0 : +key.slice(1);
    if (!c && !o.badge && isOvernight(id)) h = h.replace('</div><div class="sr-s">', ' <span class="sbadge snight">Overnight</span></div><div class="sr-s">');
    const l = limFor(c, id); if (l) h = h.replace('<div class="sr-s">', '<div class="sr-lim">' + limTag(l, c && c.ins.length > 1 ? Engine.name(l.id) + ' ' : '', true) + '</div><div class="sr-s">');
  } catch (e) { console.error(e); }
  return h;
};
const _vItemSimple46 = vItemSimple;
vItemSimple = function (key) {
  let h = _vItemSimple46(key);
  try {
    const c = key[0] === 'i' ? null : Engine.byKey(key), id = key[0] === 'i' ? +key.slice(1) : c ? c.outs[0].id : +key.slice(1), l = limFor(c, c ? 0 : id);
    if (l) h = h.replace(' buy limit / 4h</span>', ' buy limit / 4h</span>' + limTag(l, c && c.ins.length > 1 ? Engine.name(l.id) + ': ' : ''));
    if (!c && isOvernight(id)) h = h.replace('<div class="shrs">', '<div class="stip"><b>Overnight buy.</b> This buy is bigger than the 4-hour buy limit, so it fills over several limit windows. It counts as its own trade for this one item, not as part of a combo.</div><div class="shrs">');
  } catch (e) { console.error(e); }
  return h;
};
// Parts: how many of each combo part you bought, how many your sold combos used, and how many are left.
let PARTS = { k: null, v: [] };
function partUse() {
  const tx = allTx(), st = Sync.cached() || {}, k = tx.length + '|' + (tx[0] ? tx[0].t : 0) + '|' + (st.at || 0) + '|' + acCur();
  if (PARTS.k === k) return PARTS.v;
  const recs = Engine.allRecipes(true).filter((c) => c.cat === 'combine' && c.type !== 'disassembly'), COMP = Engine.COMP || {};
  // parts that come from several items (Armadylean plates from a helmet, chainskirt or chestplate) are counted in plates
  const srcOf = {}; for (const ck in COMP) for (const [sid, n] of COMP[ck].src) srcOf[sid] = { ck, n };
  const rows = {}, row = (rk, name, unit) => rows[rk] || (rows[rk] = { rk, id: typeof rk === 'number' ? rk : 0, name, unit, bought: 0, sold: 0, held: 0, need: 0, made: {}, src: {} });
  const partIds = new Set(); for (const c of recs) for (const x of c.ins) if (!x.rune && !x.comp && x.id > 0 && !srcOf[x.id]) partIds.add(x.id);
  const loose = (id, n0) => { if (srcOf[id] !== undefined) return; const nm = String(n0 || Engine.name(id) || '').toLowerCase(); srcOf[id] = null; for (const ck in COMP) if (nm && nm === COMP[ck].label.toLowerCase().replace(/s$/, '')) srcOf[id] = { ck, n: 1 }; };   // a loose plate or component counts as 1
  const put = (id, f, q, n0) => {
    loose(id, n0);
    if (srcOf[id]) { const s = srcOf[id], r = row('c' + s.ck, COMP[s.ck].label, COMP[s.ck].label.split(' ').pop()); r[f] += q * s.n; if (f === 'bought') r.src[id] = (r.src[id] || 0) + q; }
    else if (partIds.has(id)) row(id, Engine.name(id), '')[f] += q;
  };
  for (const x of tx) put(x.id, x.s === 'b' ? 'bought' : 'sold', x.q);
  for (const h of st.hold || []) put(h.k, 'held', h.q, h.n);
  const byOut = {}; for (const c of recs) { if (c.outs.length !== 1) continue; const o = c.outs[0].id; (byOut[o] = byOut[o] || []).push(c); }
  // only the combos you made count: sold minus the ones you bought ready-made (a flip)
  const outQ = {}; for (const x of tx) if (byOut[x.id]) { const o = outQ[x.id] || (outQ[x.id] = { s: 0, b: 0 }); o[x.s === 's' ? 's' : 'b'] += x.q; }
  for (const oid in outQ) {
    const made = Math.max(0, outQ[oid].s - outQ[oid].b); if (!made) continue;
    const per = {};
    for (const c of byOut[oid]) for (const y of c.ins) {
      if (y.rune || !(y.id > 0)) continue;
      const rk = y.comp ? 'c' + y.comp : y.id; if (per[rk] == null) per[rk] = (y.comp ? y.compQty : y.qty) / c.outs[0].qty;
    }
    for (const rk in per) { const r = rows[rk] || rows[+rk]; if (r && r.bought) { r.need += per[rk] * made; r.made[oid] = (r.made[oid] || 0) + made; } }
  }
  const val = (r) => r.id ? r.bought * (Engine.price(r.id)?.buy || 0) : Object.entries(r.src).reduce((a, [sid, q]) => a + q * (Engine.price(+sid)?.buy || 0), 0);
  const v = Object.values(rows).filter((r) => r.bought > 0).map((r) => Object.assign(r, { used: Math.max(0, r.bought - r.sold - r.held), v: val(r) })).sort((a, b) => b.v - a.v);
  PARTS = { k, v }; return v;
}
function partsUseCard() {
  const v = partUse(); if (!v.length) return '';
  const q = (n) => full(Math.round(n * 100) / 100);
  let h = '<section class="card sparts"><div class="row"><h2>Parts: bought vs used</h2><span class="xs mut">since tracking</span></div>' +
    '<div class="sp-row sp-head xs mut"><span>Part</span><span>Bought</span><span>Used</span><span>Left</span></div>';
  for (const r of v.slice(0, UI.partsAll ? 99 : 15)) {
    const diff = Math.round(r.need - r.used), made = Object.entries(r.made).map(([id, n]) => q(n) + ' ' + Engine.name(+id)).join(', ');
    const from = r.id ? '' : 'Bought as ' + Object.entries(r.src).map(([sid, n]) => q(n) + ' ' + Engine.name(+sid)).join(', ') + ', counted in ' + r.unit + '. ';
    let note = from + (made ? 'Went into ' + made + (r.sold ? ' · sold ' + q(r.sold) + ' as is' : '') : r.sold ? 'Sold ' + q(r.sold) + ' as is' : 'Not used yet');
    if (made && diff > 0) note += ' · <span class="g">' + q(diff) + ' came from your bank</span>';
    else if (made && diff < 0) note += ' · <span class="r">' + q(-diff) + ' not accounted for</span>';
    h += (r.id ? '<a class="sp-row" href="#/item/i' + r.id + '">' : '<div class="sp-row">') + '<span class="sp-n">' + esc(r.name) + (r.id && isOvernight(r.id) ? ' <span class="sbadge snight">Overnight</span>' : '') + '<small>' + note + '</small></span><span>' + q(r.bought) + '</span><span>' + q(r.used) + '</span><span class="' + (r.held ? 'gold' : 'mut') + '">' + q(r.held) + '</span>' + (r.id ? '</a>' : '</div>');
  }
  if (v.length > 15) h += '<button class="btn ghost small" data-act="partsAll">' + (UI.partsAll ? 'Show fewer' : 'Show all ' + v.length + ' parts') + '</button>';
  return h + '<p class="xs mut" style="margin:0">Used = bought minus sold as is minus left. "Came from your bank" means your combos needed more than you bought here, so the rest was already yours.</p></section>';
}
ACT.partsAll = () => { UI.partsAll = !UI.partsAll; render(); };
const _vTradesSimple46 = vTradesSimple;
vTradesSimple = function () { const h = _vTradesSimple46(), i = h.indexOf('<section class="card"><h2>History</h2>'); return i < 0 ? h + partsUseCard() : h.slice(0, i) + partsUseCard() + h.slice(i); };

// ======================= v47: flip or combine, Home search, and six accuracy checks (our own code) =======================
// Ideas from studying how another open-source flipping tool works, rewritten from scratch for Coffer:
// tax-free items (engine.js), how old each price is, is my offer still competitive, stalled offers (the watcher pushes),
// the exact 4-hour buy-limit window, and price checks (1 item bought or sold at the instant price = the true price now).

// --- Overnight, as defined: a buy bigger than the 4-hour buy limit (it fills over several limit windows) ---
isOvernight = function (id) {
  const st = Sync.cached(); if (!st) return false; const lim = Engine.limit(id); if (!lim) return false;
  const o = (st.open || []).find((x) => x.it === id && x.s === 'b');
  if (o && o.q > lim) return true;
  const h = (st.hold || []).find((x) => x.k === id);
  return !!(h && h.q > lim);
};

// --- price checks from the watcher: [id, 'b' or 's', price, time] ---
function ckOf(id) {
  const st = Sync.cachedAll(), out = {}; const now = Date.now() / 1000;
  for (const c of (st && st.ck) || []) if (c[0] === id && now - c[3] < 600) out[c[1]] = { p: c[2], t: c[3] };
  return out;
}
// the instant prices right now: the wiki's, or your own price check when it is newer
function liveSides(id) {
  const l = Engine.st.latest && Engine.st.latest[id]; if (!l) return null;
  const ck = ckOf(id), r = { high: l.high, low: l.low, ht: l.highTime || 0, lt: l.lowTime || 0, chk: false };
  if (ck.b && ck.b.t > r.ht) { r.high = ck.b.p; r.ht = ck.b.t; r.chk = true; }
  if (ck.s && ck.s.t > r.lt) { r.low = ck.s.p; r.lt = ck.s.t; r.chk = true; }
  return r;
}
const ageMin = (t) => (t ? Math.max(0, Math.round((Date.now() / 1000 - t) / 60)) : 9999);

// --- stay-ahead prices: use a fresher price check, and don't lean on a side that has not traded for 30+ minutes ---
const _aheadBuy47 = aheadBuy;
aheadBuy = function (id) {
  const r = _aheadBuy47(id), s = liveSides(id); if (!r || !s) return r;
  if (s.chk && s.low) { const b = s.low + r.tick, cap = (s.high || b) - r.tick; r.p = Math.round(Math.max(s.low, Math.min(b, cap))); r.why = 'from your price check ' + T(Math.max(1, ageMin(s.lt))) + ' ago: one tick above it'; r.base = s.low; return r; }
  if (ageMin(s.lt) >= 30 && r.p > r.base + r.tick) { r.p = Math.round(r.base + r.tick); r.why = 'nobody bought it for ' + T(ageMin(s.lt)) + ', so no lean: one tick above the last buy'; r.old = true; }
  return r;
};
const _aheadSell47 = aheadSell;
aheadSell = function (id, tiers) {
  const r = _aheadSell47(id, tiers), s = liveSides(id); if (!r || !s) return r;
  if (s.chk && s.high) { r.p = Math.round(s.high - r.tick); r.why = 'from your price check ' + T(Math.max(1, ageMin(s.ht))) + ' ago: one tick under it'; return r; }
  if (ageMin(s.ht) >= 30 && s.high) { const plain = Math.round(Math.max(s.high - r.tick, (Engine.price(id) || {}).sell || 0)); if (r.p > plain) { r.p = plain; r.why = 'nobody sold it for ' + T(ageMin(s.ht)) + ', so no lean: one tick under the last sale'; r.old = true; } }
  return r;
};

// --- how old the prices are: a slow item's "price" can be an hour old ---
function ageTip(id) {
  const s = liveSides(id); if (!s) return '';
  const a = ageMin(s.ht), b = ageMin(s.lt); if (Math.max(a, b) < 15) return '';
  return '<div class="stip sold"><b>Old prices.</b> Last instant buy ' + (a >= 9999 ? 'unknown' : T(a) + ' ago') + ', last instant sell ' + (b >= 9999 ? 'unknown' : T(b) + ' ago') + '. The real price may have moved: a price check (buy 1, then sell 1 at once) shows it now.</div>';
}

// --- is my offer still competitive? ---
function offerCheck(o) {
  const s = liveSides(o.it); if (!s || !s.high || !s.low) return null;
  const tick = tickOf(s.low), stall = ageMin(o.f || o.t), left = o.q - (o.g || 0);
  let cls, txt, fix = '';
  if (o.s === 'b') {
    if (o.p >= s.high) { cls = 'ok'; txt = 'ahead of sellers'; fix = 'fills now; you may be paying more than needed'; }
    else if (o.p >= s.low) { cls = 'in'; txt = 'in range'; fix = 'sellers ask ' + full(s.high); }
    else { cls = 'out'; txt = 'below other buyers'; fix = 'raise to at least ' + full(s.low + tick); }
  } else {
    if (o.p <= s.low) { cls = 'ok'; txt = 'under buyers'; fix = 'sells now; you may be selling too cheap'; }
    else if (o.p <= s.high) { cls = 'in'; txt = 'in range'; fix = 'buyers pay ' + full(s.low); }
    else { cls = 'out'; txt = 'above other sellers'; fix = 'lower to at most ' + full(s.high - tick); }
  }
  return { cls, txt, fix, stall: left > 0 && stall >= 15 && stall < 9999 ? stall : 0 };
}
function offerTags(id) {
  const st = Sync.cached(); if (!st) return '';
  return (st.open || []).filter((o) => o.it === id).map((o) => { const k = offerCheck(o); if (!k) return ''; return '<span class="soff ' + k.cls + '">' + (o.s === 'b' ? 'Buy' : 'Sell') + ' ' + k.txt + (k.stall ? ' · no fill ' + T(k.stall) : '') + '</span>'; }).join('');
}
function offerCard(id) {
  const st = Sync.cached(); if (!st) return '';
  const os = (st.open || []).filter((o) => o.it === id); if (!os.length) return '';
  return '<section class="card soffc"><h2>Your offers right now</h2>' + os.map((o) => {
    const k = offerCheck(o); if (!k) return '';
    return '<div class="soff-r"><div><b class="tid">O' + o.i + '</b> ' + (o.s === 'b' ? 'Buy' : 'Sell') + ' ' + F(o.q) + ' at <b class="num">' + full(o.p) + '</b>' + (o.g ? ' · ' + F(o.g) + ' done' : '') + '</div>' +
      '<div class="s"><span class="soff ' + k.cls + '">' + k.txt + '</span> ' + esc(k.fix) + (k.stall ? '. <span class="r">No fill for ' + T(k.stall) + '.</span>' : '') + '</div></div>';
  }).join('') + '<p class="xs mut" style="margin:0">Green = beats the market, blue = in the normal range, red = other offers go first.</p></section>';
}

// --- exact buy-limit window: it starts at the first buy after the last window ran out and lasts 4 hours ---
function limWindow(id, acct) {
  const st = Sync.cachedAll(), now = Date.now() / 1000;
  const fills = ((st && st.buys) || []).filter((b) => b.it === id && acOf(b) === acct).sort((a, b) => a.t - b.t);
  let w0 = 0, used = 0;
  for (const b of fills) { if (!w0 || b.t >= w0 + 14400) { w0 = b.t; used = 0; } used += b.q; }
  return w0 && now < w0 + 14400 ? { q: used, t0: w0 } : null;
}
limInfo = function (id) {
  const lim = Engine.limit(id); if (!lim) return null;
  const w = limWindow(id, acTrader()); if (!w) return { lim, q: 0, left: 0 };
  return { lim, q: w.q, left: Math.max(1, Math.round((w.t0 + 14400 - Date.now() / 1000) / 60)) };
};

// --- flip or combine: what this item makes, priced with what you paid and live prices for the other parts ---
const USE47 = { at: -1, m: {}, all: [] };
function usesOf(id) {
  const at = (Engine.st.at && Engine.st.at.latest) || 0, sAt = (Sync.cached() || {}).at || 0;
  if (USE47.at !== at || USE47.sAt !== sAt) { USE47.at = at; USE47.sAt = sAt; USE47.m = {}; USE47.all = Engine.allRecipes(true).filter((c) => c.kind === 'recipe' && !c.ammo).map(AH); }
  if (USE47.m[id]) return USE47.m[id];
  const p = Engine.price(id), pz = posFor([id]), paid = pz && pz.held ? pz.cost / pz.held : 0, each = paid || (p ? saBuy(id) : 0);
  /* every sale priced the same way as the Stay ahead card: one tick under the other sellers, never under the usual sell price */
  const sp = (x) => saSell(x) || 0;
  const sell1 = p ? sp(id) : 0, flip = p ? sell1 - Engine.tax(sell1, id) - each : null, list = [];
  for (const c of USE47.all) {
    const part = c.ins.find((x) => x.id === id && !x.rune); if (!part || c.outs.some((o) => o.id === id)) continue;
    let sell = 0, tx = 0; for (const o of c.outs) { const v = sp(o.id); sell += v * o.qty; tx += Engine.tax(v, o.id) * o.qty; }
    const others = c.cost - part.cost, profit = sell - tx - others - each * part.qty;
    list.push({ c, part, profit, others, sell, gain: profit - (flip || 0) * part.qty, need: c.ins.filter((x) => x !== part && !x.rune) });
  }
  list.sort((a, b) => b.profit - a.profit);
  return (USE47.m[id] = { list, flip, sell1, each, paid, held: pz ? pz.held : 0 });
}
function useCard(id) {
  const u = usesOf(id); if (!u.list.length) return '';
  /* the flip row uses the exact Stay ahead sell price of this page (it can lean up when the price is climbing) */
  const tiers = sellTiers(id, u.each, 1), as = aheadSell(id, tiers), s1 = as ? as.p : u.sell1, flip = u.flip == null ? null : s1 - Engine.tax(s1, id) - u.each;
  const best = u.list[0], flipBetter = flip != null && flip * best.part.qty >= best.profit;
  const row = (title, sub, v, on) => '<div class="suse-r' + (on ? ' on' : '') + '"><div><div class="sr-t">' + title + '</div><div class="xs mut">' + sub + '</div></div><span class="pill ' + pillCls(v) + '">' + FS(v) + '</span></div>';
  let h = '<section class="card suse"><div class="row"><h2>Flip or combine?</h2><span class="xs mut">' + (u.paid ? 'you paid ' + F(u.paid) + ' each' : 'at the buy price ' + F(u.each)) + '</span></div>';
  if (flip != null) h += row('Flip it', 'sell at ' + full(s1) + ', after tax', flip, flipBetter);
  u.list.slice(0, 3).forEach((x, i) => {
    const qty = x.part.comp && typeof CUNIT !== 'undefined' && CUNIT[x.part.comp] ? x.part.compQty + ' ' + CUNIT[x.part.comp][x.part.compQty === 1 ? 0 : 1] + ' from ' : x.part.qty !== 1 ? F(x.part.qty) + ' x ' : '';
    h += '<a class="suse-a" href="#/item/' + x.c.key + '">' + row('Make ' + esc(shortName(x.c)), 'uses ' + qty + esc(Engine.name(id)) + (x.need.length ? ' + buy ' + x.need.map((n) => esc(n.label) + ' at ' + F(n.unit)).join(', ') : '') + ' · sell at ' + F(x.sell), x.profit, i === 0 && !flipBetter) + '</a>';
  });
  h += '<p class="xs mut" style="margin:0">' + (flipBetter ? 'Flipping pays more right now.' : 'Combining pays ' + F(best.profit - (flip || 0) * best.part.qty) + ' more than flipping ' + (best.part.qty !== 1 ? F(best.part.qty) + ' of them' : 'it') + ', at live prices for the other parts.') + '</p></section>';
  return h;
}

// --- item page: flip-or-combine card, old-price note, offer check ---
const _vItemSimple47 = vItemSimple;
vItemSimple = function (key) {
  let h = _vItemSimple47(key);
  try {
    const c = key[0] === 'i' ? null : Engine.byKey(key), id = key[0] === 'r' ? (c ? c.outs[0].id : 0) : +key.slice(1);
    if (key[0] !== 'r') {
      const card = useCard(id);
      if (card) { const i0 = h.indexOf('<section class="card sacct">'), i1 = h.indexOf('<section class="card sahead">'), i = i0 >= 0 ? i0 : i1; h = i < 0 ? h.replace('<div class="btns">', card + '<div class="btns">') : h.slice(0, i) + card + h.slice(i); }
      const oc = offerCard(id); if (oc) h = h.replace('<div class="btns">', oc + '<div class="btns">');
    }
    const at = ageTip(id); if (at) h = h.replace('<div class="shrs">', at + '<div class="shrs">');
  } catch (e) { console.error(e); }
  return h;
};

// --- list rows (Discover, positions): combine option and offer check ---
const _sRow47 = sRow;
sRow = function (o) {
  let h = _sRow47(o);
  if (!o.href || !/^#\/item\/[if]\d+$/.test(o.href)) return h;
  try {
    const id = +o.href.slice(8), u = usesOf(id), best = u.list[0];
    const extra = [];
    if (best && best.profit > 0 && (u.flip == null || best.profit > u.flip * best.part.qty)) extra.push('<span class="suse-t">Combine into ' + esc(shortName(best.c)) + ': <b class="g">' + FS(best.profit) + '</b></span>');
    const ot = offerTags(id); if (ot) extra.push(ot);
    if (extra.length) h = h.replace('<div class="sr-s">', '<div class="sr-lim">' + extra.join(' ') + '</div><div class="sr-s">');
  } catch (e) { console.error(e); }
  return h;
};

// --- Home: search any item ---
const _vNowSimple47 = vNowSimple;
vNowSimple = function () {
  const h = _vNowSimple47(), i = h.indexOf('<section class="shero"');
  return i < 0 ? h : h.slice(0, i) + searchBar() + h.slice(i);
};
const _render47 = render;
render = function () { _render47(); if (UI.route === 'now' && UI.q && S.simple) showSug(); };

// --- your record leaves out margin checks (1 bought and 1 sold at once, to read the price) ---
const CHK47 = new Set(JSON.parse(localStorage.getItem('gpe-chk') || '[]'));
let CHKST = null;
function chkSeen() {
  const st = Sync.cachedAll(); let add = false; const k0 = st ? st.at + '|' + (st.recent || []).length : ''; if (k0 === CHKST || !Engine.st.at.map) return; CHKST = k0;
  for (const r of (st && st.recent) || []) if (r.k) { const k = (idByName(r.n) || 0) + '|' + r.t; if (!CHK47.has(k)) { CHK47.add(k); add = true; } }
  if (add) localStorage.setItem('gpe-chk', JSON.stringify([...CHK47].slice(-200)));
}
const _allTx47 = allTx;
allTx = function () { chkSeen(); return _allTx47(); };
const _recordCard47 = recordCard;
recordCard = function () {
  const _a = allTx; allTx = function () { return _a().filter((x) => !(x.s === 's' && CHK47.has(x.id + '|' + x.t))); };
  try { return _recordCard47(); } finally { allTx = _a; }
};
// --- search: items you hold or have offers on first, then the busiest items (not the shortest names) ---
showSug = function () {
  const box = $('#sug'); if (!box) return;
  const st = Sync.cached() || {}, mine = new Set([...(st.hold || []).map((x) => x.k), ...(st.open || []).map((o) => o.it)]);
  const res = Engine.search(UI.q, 60).map((r) => { const p = Engine.price(r.id); return Object.assign({ mine: mine.has(r.id), vol: p ? p.vol * Math.max(1, p.sell || 1) : 0, sell: p ? p.sell : 0 }, r); })
    .sort((a, b) => (b.mine - a.mine) || (b.vol - a.vol)).slice(0, 8);
  box.innerHTML = res.length ? '<div class="sug">' + res.map((r) => '<button data-act="goItem" data-id="' + r.id + '">' + esc(r.name) + (r.mine ? ' <span class="sbadge">yours</span>' : '') + (r.sell ? ' <span class="xs mut">' + F(r.sell) + '</span>' : '') + '</button>').join('') + '</div>' : (UI.q.length >= 2 ? '<p class="note">No item found.</p>' : '');
};

// ======================= v48: say exactly what to buy and do; rare items (Torva) shown with an old-price warning =======================
const _howTo48 = howTo;
howTo = function (c) {
  if (!c || c.kind === 'flip' || c.cat === 'skilling' || c.type === 'disassembly') return _howTo48(c);
  const parts = [...new Set(c.ins.filter((x) => !x.rune).map((x) => Engine.name(x.id) + (x.comp ? ' (for its ' + (x.comp === 'A' ? 'Armadylean plates' : x.comp === 'B' ? 'Bandosian components' : 'crystal shards') + ')' : '') + (x.qty > 1 && !x.comp ? ' x' + x.qty : '')))].join(' + ');
  const out = Engine.name(c.outs[0].id);
  if (c.type === 'ge_set') return 'Buy ' + parts + ', swap them for the set at a GE clerk, sell the ' + out;
  let step = '';
  try {
    const g = typeof HOW !== 'undefined' && typeof howKey === 'function' ? HOW[howKey(c)] : null, w = out.toLowerCase().replace(/\(.*\)/g, '').trim().split(' ');
    if (g && g.steps) step = g.steps.find((s) => w.some((x) => x.length > 3 && s.toLowerCase().includes(x))) || (g.steps.length === 1 ? g.steps[0] : '');
  } catch (e) { step = ''; }
  return 'Buy ' + parts + '. ' + (step ? step.replace(/^[^:]{1,40}: /, '').replace(/^./, (m) => m.toUpperCase()) : 'Combine them' + (c.req ? ' (' + c.req + ')' : '')) + (/\.$/.test(step) ? '' : '.') + ' Sell the ' + out + '.';
};
// list rows: a combo whose price is old says so
const _sRow48 = sRow;
sRow = function (o) {
  let h = _sRow48(o);
  if (!o.href || !/^#\/item\/r\d+$/.test(o.href)) return h;
  try { const c = Engine.byKey(o.href.slice(7)); if (c && c.ageMin >= 60) h = h.replace('<div class="sr-s">', '<div class="sr-lim"><span class="soff old">last trade ' + T(Math.round(c.ageMin)) + ' ago</span></div><div class="sr-s">'); } catch (e) { console.error(e); }
  return h;
};

// ======================= v49: sector boxes on Discover (under the filters, one set per tab) =======================
// The tab still opens on the full list (filters and sorting as before); a sector box narrows it, tap it again to see everything.
const SI = (d) => '<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">' + d + '</svg>';
const SICON = {
  gem: SI('<path d="M6 3h12l3 6-9 12L3 9z"/><path d="M3 9h18M9 3l3 6 3-6M12 9v12"/>'),
  helm: SI('<path d="M4 14a8 8 0 0 1 16 0v4H4z"/><path d="M9 18v-5h6v5M12 6V3"/>'),
  set: SI('<rect x="4" y="4" width="7" height="7" rx="1"/><rect x="13" y="4" width="7" height="7" rx="1"/><rect x="4" y="13" width="7" height="7" rx="1"/><rect x="13" y="13" width="7" height="7" rx="1"/>'),
  shield: SI('<path d="M12 3l8 3v6c0 5-3.5 8-8 9-4.5-1-8-4-8-9V6z"/>'),
  crystal: SI('<path d="M12 2l5 7-5 13-5-13z"/><path d="M7 9h10"/>'),
  boot: SI('<path d="M7 3h5v9l7 3v4H5V3z"/><path d="M5 19h14"/>'),
  ring: SI('<circle cx="12" cy="14" r="6"/><path d="M9 4h6l-3 4z"/>'),
  sword: SI('<path d="M14 4h6v6L9 21l-3-3z"/><path d="M5 15l4 4M3 21l3-3"/>'),
  apart: SI('<path d="M4 12h6M14 12h6M7 8l-3 4 3 4M17 8l3 4-3 4"/>'),
  bolt: SI('<path d="M13 2L4 14h7l-1 8 9-12h-7z"/>'),
  wave: SI('<path d="M3 17l4-6 4 4 4-8 6 10"/>'),
  pct: SI('<path d="M5 19L19 5"/><circle cx="7" cy="7" r="2.5"/><circle cx="17" cy="17" r="2.5"/>'),
  coin: SI('<circle cx="12" cy="12" r="8"/><path d="M12 7v10M9.5 9.5h4a1.5 1.5 0 0 1 0 3h-3a1.5 1.5 0 0 0 0 3h4"/>'),
  flask: SI('<path d="M9 3h6M10 3v6L5 19a1.5 1.5 0 0 0 1.3 2h11.4a1.5 1.5 0 0 0 1.3-2L14 9V3"/><path d="M7.5 15h9"/>'),
  arrow: SI('<path d="M4 20L20 4M14 4h6v6M4 20l2-5 3 3z"/>'),
  log: SI('<rect x="3" y="8" width="18" height="8" rx="4"/><circle cx="17" cy="12" r="2"/>'),
  spark: SI('<path d="M12 3v4M12 17v4M3 12h4M17 12h4M6 6l2.5 2.5M15.5 15.5L18 18M6 18l2.5-2.5M15.5 8.5L18 6"/>'),
  herb: SI('<path d="M12 21V10M12 10c0-4 3-7 7-7 0 4-3 7-7 7zM12 14c0-3-2.5-5-6-5 0 3 2.5 5 6 5z"/>'),
  all: SI('<path d="M4 6h16M4 12h16M4 18h16"/>'),
};
const rx = (re) => (c) => re.test(c.name);
const SECTORS = {
  combine: [
    { k: 'big', t: 'Expensive', i: 'gem', f: (c) => c.cost >= 5e7 },
    { k: 'mt', t: 'Masori & Torva', i: 'helm', f: rx(/masori|torva/i) },
    { k: 'sets', t: 'Set building', i: 'set', f: (c) => c.type === 'ge_set' },
    { k: 'shield', t: 'Shields & wards', i: 'shield', f: rx(/spirit shield|ward\b|dragonfire|wyvern/i) },
    { k: 'crystal', t: 'Crystal', i: 'crystal', f: rx(/saeldor|faerdhinen|crystal/i) },
    { k: 'boots', t: 'Boots', i: 'boot', f: rx(/boots/i) },
    { k: 'jewel', t: 'Jewelry', i: 'ring', f: rx(/necklace|amulet|ring of|bracelet/i) },
    { k: 'weapon', t: 'Weapons', i: 'sword', f: (c) => /godsword|lance|blowpipe|staff|wand|voidwaker|bow\b|chainmace|sceptre|saeldor|macuahuitl/i.test(c.name) && c.type !== 'ge_set' },
    { k: 'apart', t: 'Take apart', i: 'apart', f: (c) => c.type === 'disassembly' },
    { k: 'quick', t: 'Quick (30 min)', i: 'bolt', f: (c) => c.t1 <= 30 },
  ],
  flips: [
    { k: 'big', t: 'Expensive', i: 'gem', f: (c) => c.cost >= 1e7 },
    { k: 'vol', t: 'High volume', i: 'wave', f: (c) => c.vol >= 500 },
    { k: 'quick', t: 'Quick (10 min)', i: 'bolt', f: (c) => c.t1 <= 10 },
    { k: 'margin', t: 'Big margin', i: 'pct', f: (c) => c.cost > 0 && c.profit / c.cost >= 0.03 },
    { k: 'cheap', t: 'Under 100k', i: 'coin', f: (c) => c.cost < 1e5 },
    { k: 'gear', t: 'Weapons & armour', i: 'sword', f: rx(/sword|scimitar|whip|bow\b|crossbow|staff|wand|mace|hammer|axe|dagger|rapier|spear|hasta|claws|helm|platebody|platelegs|plateskirt|chainbody|shield|body|chaps|legs|boots|gloves|cape|coif|hood|robe/i) },
    { k: 'jewel', t: 'Jewelry', i: 'ring', f: rx(/necklace|amulet|ring\b|ring of|bracelet/i) },
    { k: 'supplies', t: 'Potions & food', i: 'flask', f: rx(/\(\d\)$|potion|brew|restore|shark|anglerfish|karambwan|manta|pie|stew|pizza/i) },
    { k: 'ammo', t: 'Runes & ammo', i: 'arrow', f: rx(/ rune$|arrow|bolts?\b|dart|javelin|knife|chinchompa/i) },
    { k: 'mats', t: 'Skilling stuff', i: 'log', f: rx(/logs|ore$|bar$|plank|seed|weed|grimy|hide|leather|essence|bones|ashes|scale|fang|herb|dust/i) },
  ],
  skilling: [
    { k: 'bolts', t: 'Bolts', i: 'arrow', f: (c) => /bolts/i.test(c.name) && !/\(e\)/.test(c.name) },
    { k: 'ench', t: 'Enchanting', i: 'spark', f: (c) => c.act === 3 || /\(e\)/.test(c.name) },
    { k: 'ammo', t: 'Darts & arrows', i: 'bolt', f: rx(/darts|arrows/i) },
    { k: 'herb', t: 'Herblore', i: 'herb', f: rx(/potion|clean|unf/i) },
    { k: 'big', t: 'Most profit', i: 'gem', f: (c) => c.profit * Math.max(1, c.limit || 1) >= 1e6 },
  ],
};
let SECF = null;
const _picks49 = picks;
picks = function (cat, a, b) { const r = _picks49(cat, a, b); return SECF && cat === SECF.cat ? r.filter((x) => SECF.f(x.c)) : r; };
function sectorBar(cat) {
  const list = SECTORS[cat]; if (!list) return '';
  const all = picks(cat), cur = (UI.dsec || {})[cat] || '';
  return '<section class="ssec" aria-label="Sectors"><div class="ssec-h"><span class="xs mut">Sectors</span>' + (cur ? '<button class="xs gold ssec-x" data-act="dsec" data-v="">Show all ' + all.length + '</button>' : '') + '</div><div class="ssec-g">' +
    list.map((s) => { const n = all.filter((x) => s.f(x.c)).length; return '<button class="ssec-b' + (cur === s.k ? ' on' : '') + (n ? '' : ' none') + '" data-act="dsec" data-v="' + s.k + '" aria-pressed="' + (cur === s.k) + '">' + SICON[s.i] + '<span>' + esc(s.t) + '</span><b>' + n + '</b></button>'; }).join('') +
    '</div></section>';
}
const _vDiscover49 = vDiscover;
vDiscover = function () {
  const cat = S.dcat || 'combine', cur = (UI.dsec || {})[cat], sec = cur ? (SECTORS[cat] || []).find((s) => s.k === cur) : null;
  const bar = sectorBar(cat);
  SECF = sec ? { cat, f: sec.f } : null;
  let h; try { h = _vDiscover49(); } finally { SECF = null; }
  const i = h.indexOf('<section class="slist">');
  return i < 0 ? h + bar : h.slice(0, i) + bar + (sec ? '<p class="xs mut ssec-n">' + esc(sec.t) + ' only · tap it again to see everything</p>' : '') + h.slice(i);
};
ACT.dsec = (el) => { const cat = S.dcat || 'combine'; UI.dsec = UI.dsec || {}; const v = el.dataset.v; UI.dsec[cat] = UI.dsec[cat] === v ? '' : v; S.showN = 25; render(); };
const _dcat49 = ACT.dcat;
ACT.dcat = (el) => { UI.dsec = {}; return _dcat49(el); };   // a new tab opens on its full list

// ======================= v50: Masori / Torva and every combo: the numbers, where to get plates and components =======================
const CUNIT = { A: ['plate', 'plates', /armadylean plate/i], B: ['component', 'components', /bandosian component/i], C: ['shard', 'shards', /crystal shard/i] };
const buyAt = (id) => { const a = aheadBuy(id), p = Engine.price(id); return a ? a.p : p ? p.buy : 0; };
// every source item for a component, cheapest per piece first
function compSources(key) {
  return (Engine.COMP[key] ? Engine.COMP[key].src : []).map(([id, n]) => { const b = buyAt(id); return b ? { id, n, buy: b, per: b / n, now: ((Engine.price(id) || {}).high || b) / n } : null; }).filter(Boolean).sort((a, b) => a.per - b.per);
}
function looseHeld(key) { const st = Sync.cached(); return ((st && st.hold) || []).filter((h) => CUNIT[key] && CUNIT[key][2].test(h.n || '')).reduce((a, h) => a + h.q, 0); }
// what this combo costs with your buy offers, what it sells for, and the worst case (buy and sell everything at once)
function comboNums(c) {
  let cost = (c.runeCost || 0) + (c.fee || 0), worstCost = cost;
  for (const x of c.ins) { if (x.rune) continue; cost += buyAt(x.id) * x.qty; worstCost += ((x.p && x.p.high) || x.unit) * x.qty; }
  let sell = 0, tx = 0, worstNet = 0;
  const one = c.outs.length === 1, o0 = c.outs[0];
  for (const o of c.outs) {
    const tiers = one ? sellTiers(o.id, cost, o.qty) : null, a = aheadSell(o.id, tiers), v = a ? a.p : o.unit, low = (o.p && o.p.low) || v;
    sell += v * o.qty; tx += Engine.tax(v, o.id) * o.qty; worstNet += (low - Engine.tax(low, o.id)) * o.qty;
  }
  const profit = sell - tx - cost;
  return { cost, sell, tx, net: sell - tx, profit, margin: cost ? profit / cost : 0, worst: worstNet - worstCost, lim: c.limit || 0, o0 };
}
function numsCard(c) {
  const n = comboNums(c), cell = (k, v, cls) => '<div><div class="xs mut">' + k + '</div><div class="num ' + (cls || '') + '">' + v + '</div></div>';
  return '<section class="card snums"><div class="row"><h2>The numbers</h2><span class="xs mut">per ' + esc(Engine.name(n.o0.id)) + '</span></div><div class="grid3 sstats">' +
    cell('You pay', F(n.cost)) + cell('You get (after tax)', F(n.net)) + cell('Profit', FS(n.profit), n.profit >= 0 ? 'g' : 'r') +
    cell('Margin', (n.margin * 100).toFixed(1) + '%', n.margin >= 0.01 ? 'g' : n.margin > 0 ? '' : 'r') + cell('If you rush it', FS(n.worst), n.worst >= 0 ? 'g' : 'r') + cell('Full limit (' + F(n.lim) + ')', n.lim ? FS(n.profit * n.lim) : '–', n.profit >= 0 ? 'g' : 'r') +
    '</div><p class="xs mut" style="margin:0">You pay = your buy offers one tick above other buyers. You get = one tick under other sellers, minus the 2% tax (' + F(n.tx) + '). If you rush it = buy everything right away and sell right away. Takes about ' + T(c.t1) + '.</p></section>';
}
// where to get the plates / components: every armour piece, how many it gives, the price per piece, the cheapest marked
function compCard(c) {
  const parts = c.ins.filter((x) => x.comp && CUNIT[x.comp]); if (!parts.length) return '';
  return parts.map((x) => {
    const key = x.comp, [one, many] = CUNIT[key], src = compSources(key); if (!src.length) return '';
    const have = Math.floor(looseHeld(key)), need = Math.max(0, x.compQty - have), best = src[0];
    const rows = src.map((s, i) => '<div class="scomp-r' + (i === 0 ? ' on' : '') + '"><div><div class="sr-t">' + (i === 0 ? '<span class="gold">&#9733;</span> ' : '') + esc(Engine.name(s.id)) + '</div><div class="xs mut">gives ' + s.n + ' ' + (s.n === 1 ? one : many) + ' · ' + full(s.buy) + '</div></div><div class="num">' + F(s.per) + '<div class="xs mut">per ' + one + '</div></div></div>').join('');
    // for exactly what this recipe needs: the cheapest buy with the fewest left over
    const opts = src.map((s) => { const u = Math.ceil(need / s.n); return { s, u, cost: u * s.buy, left: u * s.n - need }; }).sort((a, b) => (a.cost - a.left * best.per) - (b.cost - b.left * best.per));
    const exact = src.map((s) => { const u = Math.ceil(need / s.n); return { s, u, cost: u * s.buy, left: u * s.n - need }; }).sort((a, b) => a.cost - b.cost)[0];
    const pick = opts[0], say = (o) => 'buy ' + (o.u > 1 ? o.u + ' x ' : '') + esc(Engine.name(o.s.id)) + ' (' + F(o.cost) + ')' + (o.left ? ', ' + o.left + ' ' + (o.left === 1 ? one : many) + ' left over for the next one' : ', nothing left over');
    let tip = need === 0 ? 'You already hold ' + have + ' ' + many + ': enough, nothing to buy.' : 'This needs ' + x.compQty + ' ' + (x.compQty === 1 ? one : many) + (have ? ' (you hold ' + have + ', so ' + need + ' more)' : '') + ': ' + say(pick) + '.';
    if (need && exact && exact.s.id !== pick.s.id && exact.cost < pick.cost) tip += ' Paying the least today: ' + say(exact) + '.';
    return '<section class="card scomp"><div class="row"><h2>Where to get the ' + many + '</h2><span class="xs mut">&#9733; cheapest per ' + one + '</span></div>' + rows + '<p class="s" style="margin:6px 0 0">' + tip + '</p></section>';
  }).join('');
}
// "What to buy": a component line shows the piece you buy and the price per plate, not the armour price as "each"
partsCard = function (c) {
  const parts = c.ins.filter((x) => !x.rune); if (parts.length < 2 && !c.fee) return '';
  let tot = (c.runeCost || 0) + (c.fee || 0);
  const rows = parts.map((x) => {
    const each = buyAt(x.id), cost = each * x.qty, now = ((x.p && x.p.high) || each) * x.qty; tot += cost;
    if (x.comp && CUNIT[x.comp]) { const n = Math.round(x.compQty / x.qty), [one, many] = CUNIT[x.comp];
      return '<div class="line s"><span>' + esc(Engine.COMP[x.comp].label) + ' x' + x.compQty + '<br><span class="xs mut">from ' + esc(Engine.name(x.id)) + ' (gives ' + n + '): ' + full(Math.round(each / n)) + ' per ' + one + '</span></span><span class="num"><b>' + full(Math.round(cost)) + '</b><br><span class="xs mut">right away ' + full(Math.round(now)) + '</span></span></div>'; }
    return '<div class="line s"><span>' + esc(Engine.name(x.id)) + (x.qty !== 1 ? ' x' + full(x.qty) : '') + '<br><span class="xs mut">' + full(each) + ' each</span></span><span class="num"><b>' + full(Math.round(cost)) + '</b><br><span class="xs mut">right away ' + full(Math.round(now)) + '</span></span></div>';
  }).join('');
  return '<section class="card"><h2>What to buy</h2>' + rows + (c.runeCost || c.fee ? '<div class="line s"><span>Runes / fee</span><span class="num">' + full(Math.round((c.runeCost || 0) + (c.fee || 0))) + '</span></div>' : '') +
    '<div class="line s" style="border-top:1px solid var(--line);padding-top:6px"><b>Total buy offers</b><b class="num">' + full(Math.round(tot)) + '</b></div>' +
    '<p class="xs mut" style="margin:0">Put each buy offer at the bold price: one tick above other buyers, so yours fills first. The small price buys it right away but costs more.</p></section>';
};
// combo page: the numbers right under the title, where to get plates/components after What to buy
const _vItemSimple50 = vItemSimple;
vItemSimple = function (key) {
  let h = _vItemSimple50(key);
  try {
    if (key[0] === 'r') {
      const c = Engine.byKey(key);
      if (c && c.kind === 'recipe') {
        const nc = numsCard(c), i = h.indexOf('<section class="card hist"'); h = i < 0 ? h : h.slice(0, i) + nc + h.slice(i);
        h = h.replace(/<div class="grid3 sstats"><div><div class="xs mut">Buy at<\/div>[\s\S]*?Time<\/div><div class="num">[^<]*<\/div><\/div><\/div>/, '');   /* The numbers already shows pay, get and time */
        const cc = compCard(c); if (cc) { const j = h.indexOf('<h2>What to buy</h2>'); if (j >= 0) { const e = h.indexOf('</section>', j) + 10; h = h.slice(0, e) + cc + h.slice(e); } else { const k = h.indexOf('<section class="card sahead">'); h = k < 0 ? h + cc : h.slice(0, k) + cc + h.slice(k); } }
      }
    } else {
      // an armour piece that gives plates / components: say what it gives and how it compares
      const id = +key.slice(1);
      for (const k in Engine.COMP) {
        const s = Engine.COMP[k].src.find((x) => x[0] === id); if (!s || !CUNIT[k]) continue;
        const src = compSources(k), me = src.find((x) => x.id === id), rank = src.indexOf(me); if (!me) continue;
        const card = '<section class="card scomp"><div class="row"><h2>Gives ' + s[1] + ' ' + (s[1] === 1 ? CUNIT[k][0] : CUNIT[k][1]) + '</h2><span class="xs mut">' + F(me.per) + ' per ' + CUNIT[k][0] + '</span></div>' +
          src.map((x, i) => '<div class="scomp-r' + (x.id === id ? ' on' : '') + '"><div><div class="sr-t">' + (i === 0 ? '<span class="gold">&#9733;</span> ' : '') + esc(Engine.name(x.id)) + '</div><div class="xs mut">gives ' + x.n + ' · ' + full(x.buy) + '</div></div><div class="num">' + F(x.per) + '<div class="xs mut">per ' + CUNIT[k][0] + '</div></div></div>').join('') +
          '<p class="s" style="margin:6px 0 0">' + (rank === 0 ? 'This is the cheapest way to get ' + CUNIT[k][1] + ' right now.' : esc(Engine.name(src[0].id)) + ' gives them ' + F(me.per - src[0].per) + ' cheaper per ' + CUNIT[k][0] + ' right now.') + '</p></section>';
        const j = h.indexOf('<section class="card suse">'); h = j < 0 ? h.replace('<div class="btns">', card + '<div class="btns">') : h.slice(0, j) + card + h.slice(j);
      }
    }
  } catch (e) { console.error(e); }
  return h;
};
// flip or combine on an armour piece: also the combos it feeds through its plates / components
const _usesOf50 = usesOf;
usesOf = function (id) {
  const u = _usesOf50(id); if (u._v50) return u; u._v50 = true;
  const keys = Object.keys(Engine.COMP).filter((k) => Engine.COMP[k].src.some((s) => s[0] === id)); if (!keys.length) return u;
  const sp = (x) => saSell(x) || 0;
  for (const c of USE47.all) {
    const part = c.ins.find((x) => x.comp && keys.includes(x.comp)); if (!part || part.id === id) continue;   // already counted when this piece is the cheapest
    const n = Engine.COMP[part.comp].src.find((s) => s[0] === id)[1], qty = part.compQty / n;
    let sell = 0, tx = 0; for (const o of c.outs) { const v = sp(o.id); sell += v * o.qty; tx += Engine.tax(v, o.id) * o.qty; }
    const profit = sell - tx - (c.cost - part.cost) - u.each * qty;
    u.list.push({ c, part: Object.assign({}, part, { qty }), profit, sell, gain: profit - (u.flip || 0) * qty, need: c.ins.filter((x) => x !== part && !x.rune) });
  }
  u.list.sort((a, b) => b.profit - a.profit);
  return u;
};
// list rows for combos: add the margin
const _sRow50 = sRow;
sRow = function (o) {
  let h = _sRow50(o);
  if (S.simple || !o.href || !/^#\/item\/r\d+$/.test(o.href)) return h;   /* v63: the simple rows show buy, sell and profit; the margin is on the item page */
  try { const c = Engine.byKey(o.href.slice(7)); if (c && c.cost > 0) h = h.replace(/(<div class="sr-s">[\s\S]*?)(<\/div>)/, '$1 · <span class="' + (c.profit / c.cost >= 0.01 ? 'g' : '') + '">' + (c.profit / c.cost * 100).toFixed(1) + '% margin</span>$2'); } catch (e) { console.error(e); }
  return h;
};

// ======================= v51: rank by your record: combos and items you win on first, bulk thin-margin items last =======================
// 22.12 data: combos made ~+8.9m, bulk items (superior dragon bones, onyx bolts) lost ~-1.8m. Your last 14 days of sales tune it.
const RW = { tx: null };
function recBook() {
  const tx = allTx(); if (RW.tx === tx) return RW;
  if (!RW.outs) RW.outs = new Set(Engine.allRecipes().filter((c) => c.cat === 'combine').map((c) => c.outs[0].id));
  const now = Date.now() / 1000, items = {}; let cS = 0, cN = 0, fS = 0, fN = 0;
  for (const r of tx) {
    if (r.s !== 's' || r.pr == null || now - r.t > 14 * 86400) continue;
    const o = items[r.id] || (items[r.id] = { n: 0, w: 0, l: 0, pr: 0 }); o.n++; o.pr += r.pr; if (r.pr > 0) o.w++; else o.l++;
    if (RW.outs.has(r.id)) { cS += r.pr; cN++; } else { fS += r.pr; fN++; }
  }
  Object.assign(RW, { tx, items, combo: cN ? cS / cN : 0, flip: fN ? fS / fN : 0, cN, fN, wc: {} }); return RW;
}
const outId = (c) => (c.outs && c.outs[0] && c.outs[0].id) || c.id;
const isBulk = (c) => { const u = (c.outs && c.outs[0] && c.outs[0].unit) || c.cost, m = c.cost > 0 ? c.profit / c.cost : 0; return c.cat === 'flips' && u < 1e5 && (m < 0.02 || c.profit < 10); };
function recWeight(c) {
  if (S.recRank === false || !c || c.cat === 'skilling') return 1;
  const b = recBook(); if (b.wc[c.key] != null) return b.wc[c.key];
  const m = c.cost > 0 ? c.profit / c.cost : 0, unit = (c.outs && c.outs[0] && c.outs[0].unit) || c.cost;
  let w = 1;
  if (c.cat === 'combine' && (!b.cN || b.combo > 0)) w *= 1.3;   /* combos: your best kind of trade, unless they stop paying */
  if (isBulk(c)) w *= c.profit < 10 ? 0.35 : 0.6;                                        /* cheap item, thin margin: one price tick eats it */
  if (m < 0.005) w *= 0.75; else if (m >= 0.015 && unit >= 5e6) w *= 1.1;
  const r = b.items[outId(c)];
  if (r) w *= r.pr > 0 ? 1 + Math.min(0.3, 0.1 * r.w) : Math.max(0.6, 1 - 0.15 * Math.max(1, r.l));
  return (b.wc[c.key] = Math.max(0.4, Math.min(1.8, w)));
}
// the sort keys use the weight too (combined sorting runs inside picks)
SORTK.profit.v = (x) => rkOf(x) * recWeight(x.c);
SORTK.best.v = (x) => x.score * recWeight(x.c);
const _picks51 = picks;
picks = function (cat, a, b) {
  const r = _picks51(cat, a, b); if (S.recRank === false || cat === 'skilling') return r;
  r.forEach((x) => { x.rw = recWeight(x.c); x.score *= x.rw; });
  const ks = curSorts(); if (ks.length !== 1 || (ks[0] !== 'profit' && ks[0] !== 'best')) return r;
  const grp = !b && (S.risk || 'first') === 'first' ? (x) => (isRisky(x) ? 1 : 0) : () => 0;
  const key = ks[0] === 'profit' ? (x) => rkOf(x) * x.rw : (x) => x.score;
  return r.map((x, i) => [x, i]).sort((p, q) => grp(p[0]) - grp(q[0]) || key(q[0]) - key(p[0]) || p[1] - q[1]).map((p) => p[0]);
};
// best plan (hourly rate) leans the same way
bestPlan = function () {
  const k = Engine.st.at.latest + '|' + ((Sync.cached() || {}).at || 0) + '|' + (S.recRank !== false);
  if (BEST.k === k && Date.now() - BEST.at < 30000) return BEST.v;
  const all = picks('combine', true, true).concat(picks('flips', true, true)).filter((x) => x.h.tag !== 'lava' && x.h.tag !== 'crash' && x.c.cost >= 50);
  const m = money(), cash = m.stack ? m.free : Infinity;
  all.forEach((x) => { x.rank = tradeTime(x.c, cash).perHour / Math.max(1, x.c.slots) * recWeight(x.c); });
  BEST = { at: Date.now(), k, v: fillSlots(all.sort((a, b) => b.rank - a.rank)) };
  return BEST.v;
};
// "How this fits your record": your own result on this item, and the bulk warning
const _fits51 = fitsRecord;
fitsRecord = function (c) {
  const f = _fits51(c);
  try {
    const r = recBook().items[outId(c)];
    if (r) { const t = 'You ' + (r.pr > 0 ? 'made ' + FS(r.pr) : 'lost ' + F(-r.pr)) + ' on it: ' + r.w + ' win' + (r.w === 1 ? '' : 's') + ', ' + r.l + ' loss' + (r.l === 1 ? '' : 'es') + ' in 2 weeks'; if (r.pr > 0) { f.good.push(t); f.score += 1; } else { f.bad.push(t); f.score -= 1; } }
    if (isBulk(c)) { f.bad.push('Cheap bulk item with a thin margin: a small price move wipes it out'); f.score -= 1; }
  } catch (e) { console.error(e); }
  return f;
};
// Discover: say the list is ranked for you, with a switch back to the plain order
const _vDiscover51 = vDiscover;
vDiscover = function () {
  let h = _vDiscover51(); if ((S.dcat || 'combine') === 'skilling') return h;
  const on = S.recRank !== false;
  const note = '<p class="xs mut srec">' + (on ? 'Ranked for you: your winners first, thin bulk items last.' : 'Plain order: by the numbers only.') + ' <button class="srec-b" data-act="recrank">' + (on ? 'Plain order' : 'Rank for me') + '</button></p>';
  const i = h.indexOf('<section class="slist">'); return i < 0 ? h : h.slice(0, i) + note + h.slice(i);
};
ACT.recrank = () => { S.recRank = S.recRank === false; BEST.at = 0; save(); render(); };
// ---------- v51b: your consistent winners go first, carry a badge and get their own sector box ----------
/* a winner: 3+ sales of it in 2 weeks, 3 of 4 or more made money, and it made money overall. The list grows as you trade. */
function isWinner(c) { const r = c && recBook().items[outId(c)]; return !!(r && r.n >= 3 && r.w / r.n >= 0.75 && r.pr > 0); }
const _recWeight51 = recWeight;
recWeight = function (c) {
  const w = _recWeight51(c); if (w === 1 && (S.recRank === false || !c || c.cat === 'skilling')) return w;
  const b = recBook(), k = 'W' + c.key; if (b.wc[k] != null) return b.wc[k];
  return (b.wc[k] = isWinner(c) ? Math.min(2.2, w * 1.4) : w);
};
SICON.star = SI('<path d="M12 3l2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1L3.2 9.5l6.1-.9z"/>');
for (const cat of ['combine', 'flips']) SECTORS[cat].unshift({ k: 'win', t: 'Your winners', i: 'star', f: (c) => isWinner(c) });
const _sRow51 = sRow;
sRow = function (o) {
  let h = _sRow51(o);
  try { const m = o.href && /^#\/item\/([ri]\d+)$/.exec(o.href); if (m && h.indexOf('swin') < 0) { const c = Engine.byKey(m[1]); if (c && isWinner(c)) h = h.replace('<div class="sr-t">', '<div class="sr-t"><span class="swin">&#9733; Your winner</span> '); } } catch (e) { console.error(e); }
  return h;
};
// v51c: ranked for you: cheap bulk items always sit below the rest (their huge totals beat any weight)
const _picks51c = picks;
picks = function (cat, a, b) {
  const r = _picks51c(cat, a, b); if (S.recRank === false || cat !== 'flips') return r;
  return r.filter((x) => !isBulk(x.c)).concat(r.filter((x) => isBulk(x.c)));
};

// ======================= v52: Coffer's own phone alerts (web push, Coffer logo, no daily limit) =======================
// The phone makes a private alert address; the app sends it to your PC through the support mailbox (/in, only the PC
// can read it). The PC encrypts each alert for this phone and sends it; the push service only sees an encrypted blob.
const PUSHKEY = 'BDT1hdGp--zfHUJVr5a7DAXddx-jAv-yugPApZaRvp9VNX5J_YQMD8siUt7p_fSky3hYT8DnsExtp4gUUj50psI';
const u8 = (s) => { s = s.replace(/-/g, '+').replace(/_/g, '/'); while (s.length % 4) s += '='; return Uint8Array.from(atob(s), (c) => c.charCodeAt(0)); };
const isIOS = () => /iPhone|iPad|iPod/.test(navigator.userAgent);
const isApp = () => navigator.standalone === true || matchMedia('(display-mode: standalone)').matches;
function pushState() {
  if (!('serviceWorker' in navigator)) return 'none';
  if (!('PushManager' in window) || typeof Notification === 'undefined') return isIOS() && !isApp() ? 'install' : 'none';
  if (Notification.permission === 'denied') return 'denied';
  return UI.pushSub ? 'on' : 'off';
}
function checkPushSub() { if (!('serviceWorker' in navigator) || !('PushManager' in window)) return; navigator.serviceWorker.ready.then((r) => r.pushManager.getSubscription()).then((s) => { const was = UI.pushSub; UI.pushSub = !!s; if (was !== UI.pushSub) render(); }).catch(() => {}); }
setTimeout(checkPushSub, 1500);
function alertsCard(small) {
  const st = pushState();
  const txt = { on: 'On for this ' + (isIOS() ? 'phone' : 'device') + '. Trade alerts come from Coffer, with the Coffer logo.', off: 'Get your trade alerts straight from Coffer, with the Coffer logo and no daily limit.', install: 'On iPhone, alerts work in the Coffer app: tap Share, then Add to Home Screen, and open Coffer from there.', denied: 'Alerts are blocked for Coffer. Turn them on in Settings, Notifications, Coffer.', none: 'This browser cannot get app alerts. Use Coffer from your Home Screen.' }[st];
  if (small && st !== 'off') return '';
  const btns = st === 'off' ? '<button class="btn" data-act="pushon">Turn on alerts</button>' : st === 'on' ? '<button class="btn ghost" data-act="pushtest">Send a test</button> <button class="btn ghost" data-act="pushoff">Turn off</button>' : '';
  return '<section class="card salert"><div class="row"><h2>Phone alerts</h2><span class="tag ' + (st === 'on' ? 'ok' : '') + '">' + (st === 'on' ? 'On' : 'Off') + '</span></div><p class="s" style="margin:0 0 8px">' + txt + '</p>' + (btns ? '<div class="salert-b">' + btns + '</div>' : '') + '</section>';
}
const sendBox = (t) => Sync.sendSupport(S.topic, t, '#/settings', APP_V);
const pushLog = (m) => { try { sendBox('COFFER-PUSHLOG ' + (isIOS() ? 'iPhone' : 'PC') + ' ' + APP_V + ' app=' + isApp() + ' ' + m).catch(() => {}); } catch (e) { /* offline */ } };   /* v53: tell the PC why alerts did not turn on */
Object.assign(ACT, {
  pushon: async () => {
    try {
      const perm = await Notification.requestPermission(); if (perm !== 'granted') { pushLog('permission=' + perm); toast('Alerts not allowed. You can allow them later in your phone settings.'); render(); return; }
      const reg = await navigator.serviceWorker.ready;
      let sub = await reg.pushManager.getSubscription();
      if (!sub) sub = await reg.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: u8(PUSHKEY) });
      await sendBox('COFFER-SUB ' + JSON.stringify(Object.assign(sub.toJSON(), { dev: isIOS() ? 'iPhone' : 'PC' })));
      UI.pushSub = true; toast('Alerts on. Your PC sends a test alert in a few seconds.'); render();
    } catch (e) { console.error(e); pushLog('error: ' + (e && e.name ? e.name + ' ' : '') + (e && e.message ? e.message : e)); toast('Could not turn alerts on: ' + (e && e.message ? e.message : e)); }
  },
  pushoff: async () => {
    try { const reg = await navigator.serviceWorker.ready, sub = await reg.pushManager.getSubscription(); if (sub) { await sendBox('COFFER-UNSUB ' + sub.endpoint); await sub.unsubscribe(); } UI.pushSub = false; toast('Alerts off for this device.'); render(); }
    catch (e) { toast('Could not turn alerts off: ' + (e && e.message ? e.message : e)); }
  },
  pushtest: async () => { try { const reg = await navigator.serviceWorker.ready, sub = await reg.pushManager.getSubscription(); await sendBox('COFFER-PUSHTEST ' + (sub ? sub.endpoint : '')); toast('Asked your PC for a test alert. It comes in a few seconds.'); } catch (e) { toast('Not sent: ' + (e && e.message ? e.message : e)); } },
});
const _vSettings52 = vSettings;
vSettings = function () { const h = _vSettings52(), i = h.indexOf('<section'); return i < 0 ? h + alertsCard() : h.slice(0, i) + alertsCard() + h.slice(i); };
const _vNowSimple52 = vNowSimple;
vNowSimple = function () { let h = _vNowSimple52(); const c = alertsCard(true); if (c) { const i = h.indexOf('<section class="shero"'); h = i < 0 ? h : h.slice(0, i) + c + h.slice(i); } return h; };

// ======================= v52: DO NOT MISS. A gold pop-up for the rare trade your PC found and checked twice =======================
const HOTSEEN = 'gpe-hot-seen';
function hotSeen() { try { return JSON.parse(localStorage.getItem(HOTSEEN) || '{}'); } catch (e) { return {}; } }
function hotNow() { const h = Sync.hot; if (!h || !h.key || h.exp * 1000 < Date.now()) return null; return hotSeen()[h.at] ? null : h; }
function iconOf(id) {
  let nm = ''; try { nm = Engine.name(id) || ''; } catch (e) { /* unknown item */ }   /* the Wiki names each picture after the item */
  return nm ? 'https://oldschool.runescape.wiki/images/' + encodeURIComponent(nm.replace(/ /g, '_')) + '.png' : 'icons/logo-coin.png';
}
const hm = (t) => new Date(t * 1000).toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' });
function hotClose(open) {
  const h = Sync.hot, el = document.querySelector('.hotm'); if (h) { const s = hotSeen(); s[h.at] = 1; const ks = Object.keys(s); if (ks.length > 40) delete s[ks[0]]; localStorage.setItem(HOTSEEN, JSON.stringify(s)); }
  if (el) el.remove(); if (open && h) location.hash = '#/item/' + h.key;
}
function showHot(force) {
  const h = force || hotNow(); if (!h || document.querySelector('.hotm')) return;
  let c = null; try { c = Engine.byKey(h.key); } catch (e) { /* not in this version */ }
  const nowPr = c && typeof c.profit === 'number' ? c.profit : null, moved = nowPr != null && nowPr < h.pr * 0.5;
  const left = Math.max(0, Math.round((h.exp * 1000 - Date.now()) / 60000));
  const line = (k, v, cls) => '<div class="hotm-l"><span>' + k + '</span><b class="' + (cls || '') + '">' + v + '</b></div>';
  const el = document.createElement('div'); el.className = 'hotm'; el.setAttribute('role', 'dialog'); el.setAttribute('aria-modal', 'true'); el.setAttribute('aria-label', 'Do not miss: ' + h.n);
  el.innerHTML = '<div class="hotm-card"><div class="hotm-top">DO NOT MISS</div>' +
    '<div class="hotm-frame"><img alt="" src="' + iconOf(h.id) + '" onerror="this.onerror=null;this.src=\'icons/logo-coin.png\'"></div>' +
    '<h2>' + esc(h.n) + '</h2><div class="hotm-pr">' + FS(h.pr) + ' <span>each</span></div><div class="hotm-act">Act now!</div>' +
    '<div class="hotm-ls">' + line(h.how === 'Make' ? 'Buy the parts for' : 'Buy at', F(h.buy)) + line('Sell at', F(h.sell)) +
    (h.rush != null ? line('Even buying and selling at once', FS(h.rush), h.rush >= 0 ? 'g' : 'r') : '') + line('Normal profit', FS(h.med)) +
    line('Checked twice', hm(h.c1) + ' and ' + hm(h.c2)) + line('Trades last hour', String(h.vol)) +
    (nowPr != null ? line('Coffer right now', FS(nowPr) + ' each', moved ? 'r' : 'g') : '') + '</div>' +
    (moved ? '<p class="hotm-warn">The price moved since your PC checked. Open it and check before you buy.</p>' : '<p class="hotm-note">Your PC found this, checked it twice and it is still live. Good for about ' + left + ' more min.</p>') +
    '<div class="hotm-b"><button class="btn" data-hot="open">Open it</button><button class="btn ghost" data-hot="no">Not now</button></div></div>';
  el.addEventListener('click', (e) => { const b = e.target.closest('[data-hot]'); if (b) hotClose(b.dataset.hot === 'open'); else if (e.target === el) hotClose(false); });
  document.body.appendChild(el); try { if (navigator.vibrate && (!navigator.userActivation || navigator.userActivation.hasBeenActive)) navigator.vibrate([120, 60, 120]); } catch (e) { /* no vibration */ }
  const b = el.querySelector('[data-hot="open"]'); if (b) b.focus();
}
Sync.onHot = () => showHot();
const _render52 = render;
render = function () { _render52(); try { showHot(); } catch (e) { console.error(e); } };

// ======================= v53: alerts card shows its state and version, and tells the PC when alerts cannot turn on =======================
let pushNoted = '';
const _alertsCard53 = alertsCard;
alertsCard = function (small) {
  const h = _alertsCard53(small); if (!h) return h; const st = pushState();
  if (!small && st !== 'on' && st !== 'off' && pushNoted !== st) { pushNoted = st; pushLog('state=' + st + ' perm=' + (typeof Notification === 'undefined' ? 'none' : Notification.permission)); }
  return h.replace(/<\/section>$/, '<p class="s" style="margin:8px 0 0;opacity:.6">Coffer ' + APP_V.replace('gpe-', '') + ' · ' + st + '</p></section>');
};

// ======================= v54: same parts, several things to make (zenyte shard + onyx): show the best one now and the others =======================
function altsLine(x) {
  const a = (x.alts || []).filter((y) => y.c && y.c.outs && y.c.outs.length === 1); if (a.length < 2) return '';
  a.sort((p, q) => q.profit - p.profit);
  const nm = (c) => c.outs[0].label.replace(/ \(.*\)$/, '');
  return '<div class="salts"><div class="xs mut">With these parts you can make ' + a.length + ' things. Best right now:</div>' + a.map((y, i) =>
    '<a class="line s" href="#/item/' + y.c.key + '"><span>' + (i === 0 ? '<b class="gold">&#9733; ' + esc(nm(y.c)) + '</b>' : esc(nm(y.c))) + '</span><span class="num ' + (y.profit >= 0 ? 'g' : 'r') + '">' + FS(y.profit) + ' each</span></a>').join('') + '</div>';
}
const _comboTradeCard54 = comboTradeCard;
comboTradeCard = function (x) { const h = _comboTradeCard54(x), al = altsLine(x); if (!al) return h; const i = h.lastIndexOf('<p class="xs mut"'); return i < 0 ? h : h.slice(0, i) + al + h.slice(i); };
const _comboRows54 = comboRows;
comboRows = function () {
  const combos = combosNow(); if (!combos.length) return '';
  return '<section>' + sHead('Your combos') + combos.map((x) => {
    const t = myTrade(x.c), ready = !x.missing.length, v = t ? t.total : 0, n = (x.alts || []).length;
    const more = n > 1 ? ' <span class="xs mut">(best of ' + n + ')</span>' : '';
    return sRow({ href: '#/item/' + x.c.key, t: x.c.name.replace(/ \(from .*\)$/, ''), badge: ready ? 'Ready' : '', s: (ready ? '<b class="gold">Make and sell at ' + F(AH(x.c).sell) + '</b>' : 'Still to buy: ' + x.missing.map((y) => esc(y.label.replace(/ \(.*\)$/, '')) + ' at <b class="sa-p">' + F(saBuy(y.id)) + '</b>').join(', ') + ' &#8594; sell <b class="sa-p">' + F(AH(x.c).sell) + '</b>') + more, v: FS(v), cls: pillCls(v) });
  }).join('') + '</section>';
};

// ======================= v54: Profile, every recent finished trade in a scroll box: bought at, sold at, profit and % =======================
Object.assign(ACT, { rtF: (el) => { UI.rtF = el.dataset.f; render(); } });
function recentTradesCard() {
  const all = allTx().filter((x) => x.s === 's').sort((a, b) => b.t - a.t); if (!all.length) return '';
  const f = UI.rtF || 'all', list = all.filter((x) => f === 'all' || (f === 'win' ? x.pr > 0 : f === 'loss' ? x.pr != null && x.pr < 0 : true));
  const win = all.filter((x) => x.pr > 0).length, loss = all.filter((x) => x.pr != null && x.pr < 0).length;
  const chip = (k, l) => '<button class="chip ' + (f === k ? 'on' : '') + '" data-act="rtF" data-f="' + k + '">' + l + '</button>';
  const when = (t) => new Date(t * 1000).toLocaleString('en-GB', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' });
  const rows = list.map((x) => {
    const q = x.q || 1, known = x.pr != null, cost = known ? x.p * q - (x.tx || 0) - x.pr : null, pct = known && cost > 0 ? x.pr / cost * 100 : null;
    const nm = x.n || Engine.name(x.id) || 'Item';
    return '<a class="rt-r" href="#/item/i' + x.id + '"><div class="rt-a"><b>' + esc(nm) + (q > 1 ? ' <span class="mut">x' + full(q) + '</span>' : '') + '</b><span class="xs mut">' + when(x.t) + (x.cid ? ' · T' + x.cid : '') + '</span>' +
      '<span class="xs">' + (known ? 'Bought ' + F(cost / q) + ' &#8594; sold ' + F(x.p) : 'Sold ' + F(x.p) + ' · <span class="r">buy price unknown</span>') + '</span></div>' +
      '<div class="rt-b"><b class="num ' + (!known ? 'mut' : x.pr >= 0 ? 'g' : 'r') + '">' + (known ? FS(x.pr) : '?') + '</b><span class="xs num ' + (pct == null ? 'mut' : pct >= 0 ? 'g' : 'r') + '">' + (pct == null ? '' : (pct >= 0 ? '+' : '') + pct.toFixed(1) + '%') + '</span></div></a>';
  }).join('');
  const sum = list.reduce((a, x) => a + (x.pr || 0), 0);
  return '<section class="card rt"><div class="row"><h2>Recent trades</h2><span class="xs mut">' + all.length + ' sold · ' + win + ' won · ' + loss + ' lost</span></div>' +
    '<div class="chips">' + chip('all', 'All') + chip('win', 'Wins') + chip('loss', 'Losses') + '</div>' +
    '<div class="rt-list" tabindex="0" aria-label="Recent trades, scroll for more">' + (rows || '<p class="s mut">None yet.</p>') + '</div>' +
    '<div class="row xs mut" style="margin-top:6px"><span>Profit after GE tax. % = profit on what you paid.</span><b class="num ' + (sum >= 0 ? 'g' : 'r') + '">' + FS(sum) + '</b></div></section>';
}
const _vProfile54 = vProfile;
vProfile = function () { const h = _vProfile54(), c = recentTradesCard(); if (!c) return h; const i = h.indexOf('</section>'); return i < 0 ? h + c : h.slice(0, i + 10) + c + h.slice(i + 10); };

// ======================= v54: gold pop-up for both the PC's DO NOT MISS and the app's BIG CHANCE, with coin confetti =======================
function coinConfetti() {
  try { if (window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches) return; } catch (e) { /* ignore */ }
  const cv = document.createElement('canvas'); cv.className = 'coinfx'; cv.setAttribute('aria-hidden', 'true'); document.body.appendChild(cv);
  const dpr = Math.min(2, window.devicePixelRatio || 1), W = innerWidth, H = innerHeight; cv.width = W * dpr; cv.height = H * dpr;
  const g = cv.getContext('2d'); g.scale(dpr, dpr);
  const N = Math.min(140, Math.round(W * H / 5000)), cs = [];
  for (let i = 0; i < N; i++) { const burst = i < N * 0.45; cs.push({ x: burst ? W / 2 + (Math.random() - .5) * 60 : Math.random() * W, y: burst ? H * 0.42 : -20 - Math.random() * H * 0.5, vx: burst ? (Math.random() - .5) * 14 : (Math.random() - .5) * 2, vy: burst ? -6 - Math.random() * 10 : 2 + Math.random() * 3, r: 6 + Math.random() * 7, a: Math.random() * 6.28, va: .08 + Math.random() * .2 }); }
  const t0 = performance.now(), dur = 2600;
  const step = (t) => {
    const k = (t - t0) / dur; g.clearRect(0, 0, W, H);
    if (k < .18) { g.fillStyle = 'rgba(255,214,110,' + (.22 * (1 - k / .18)) + ')'; g.fillRect(0, 0, W, H); }   /* quick gold flash */
    for (const c of cs) {
      c.vy += .32; c.vx *= .99; c.x += c.vx; c.y += c.vy; c.a += c.va;
      const sx = Math.abs(Math.cos(c.a)) * c.r + .6;   /* the coin spins: it gets thin and wide */
      g.save(); g.globalAlpha = k > .75 ? Math.max(0, (1 - k) / .25) : 1; g.translate(c.x, c.y);
      const gr = g.createLinearGradient(-sx, -c.r, sx, c.r); gr.addColorStop(0, '#fff1b8'); gr.addColorStop(.45, '#f3c64e'); gr.addColorStop(1, '#a8741a');
      g.fillStyle = gr; g.beginPath(); g.ellipse(0, 0, sx, c.r, 0, 0, 6.283); g.fill();
      g.strokeStyle = 'rgba(120,80,10,.7)'; g.lineWidth = 1.2; g.stroke(); g.restore();
    }
    if (k < 1) requestAnimationFrame(step); else cv.remove();
  };
  requestAnimationFrame(step);
}
let HOT_CUR = null;
hotClose = function (open) {
  const h = HOT_CUR, el = document.querySelector('.hotm');
  if (h) {
    if (h.src === 'app') { S.chanceSeen = Object.assign(S.chanceSeen || {}, { [h.key]: Date.now() }); save(); UI.chance = null; }
    else { const s = hotSeen(); s[h.at] = 1; const ks = Object.keys(s); if (ks.length > 40) delete s[ks[0]]; localStorage.setItem(HOTSEEN, JSON.stringify(s)); }
  }
  if (el) el.remove(); HOT_CUR = null; if (open && h) location.hash = '#/item/' + h.key;
};
showHot = function (force) {
  let h = force || hotNow(); if (!h || document.querySelector('.hotm')) return;
  if (h.src !== 'app' && h.u > 1 && h.tot) h = Object.assign({}, h, { amt: h.u, each: h.pr, pr: h.tot });   /* v74: a quick trade in several pieces */
  HOT_CUR = h;
  let c = null; try { c = Engine.byKey(h.key); } catch (e) { /* not in this version */ }
  const nowPr = h.src !== 'app' && c && typeof c.profit === 'number' ? c.profit : null, moved = nowPr != null && nowPr < (h.each || h.pr) * 0.5;
  const left = Math.max(0, Math.round((h.exp * 1000 - Date.now()) / 60000));
  const line = (k, v, cls) => v == null || v === '' ? '' : '<div class="hotm-l"><span>' + k + '</span><b class="' + (cls || '') + '">' + v + '</b></div>';
  const el = document.createElement('div'); el.className = 'hotm'; el.setAttribute('role', 'dialog'); el.setAttribute('aria-modal', 'true'); el.setAttribute('aria-label', (h.src === 'app' ? 'Big chance: ' : 'Do not miss: ') + h.n);
  el.innerHTML = '<div class="hotm-card"><div class="hotm-top">' + (h.src === 'app' ? 'BIG CHANCE' : 'DO NOT MISS') + '</div>' +
    '<div class="hotm-frame"><img alt="" src="' + iconOf(h.id) + '" onerror="this.onerror=null;this.src=\'icons/logo-coin.png\'"></div>' +
    '<h2>' + esc(h.n) + '</h2><div class="hotm-pr">' + FS(h.pr) + ' <span>' + (h.amt > 1 ? 'for ' + full(h.amt) : 'each') + '</span></div><div class="hotm-act">Act now!</div>' +
    '<div class="hotm-ls">' + line(h.how === 'Make' ? 'Buy the parts for' : 'Buy at', h.buy ? F(h.buy) : null) + line('Sell at', h.sell ? F(h.sell) : null) +
    line('Profit each', h.each ? FS(h.each) : null) + line('Even buying and selling at once', h.rush != null ? FS(h.rush) : null, h.rush >= 0 ? 'g' : 'r') + line('Normal profit', h.med != null ? FS(h.med) : null) +
    line('Checked twice', h.c1 ? hm(h.c1) + ' and ' + hm(h.c2) : null) + line('Trades last hour', h.vol != null ? String(h.vol) : null) + line('Time to finish', h.t1 || null) +
    (nowPr != null ? line('Coffer right now', FS(nowPr) + ' each', moved ? 'r' : 'g') : '') + '</div>' +
    (moved ? '<p class="hotm-warn">The price moved since your PC checked. Open it and check before you buy.</p>' : '<p class="hotm-note">' + (h.src === 'app' ? 'Profits even if you buy and sell right away. Good while prices hold.' : 'Your PC found this, checked it twice and it is still live. Good for about ' + left + ' more min.') + '</p>') +
    '<div class="hotm-b"><button class="btn" data-hot="open">Open it</button><button class="btn ghost" data-hot="no">Not now</button></div></div>';
  el.addEventListener('click', (e) => { const b = e.target.closest('[data-hot]'); if (b) hotClose(b.dataset.hot === 'open'); else if (e.target === el) hotClose(false); });
  document.body.appendChild(el); coinConfetti();
  try { if (navigator.vibrate && (!navigator.userActivation || navigator.userActivation.hasBeenActive)) navigator.vibrate([120, 60, 120]); } catch (e) { /* no vibration */ }
  const b = el.querySelector('[data-hot="open"]'); if (b) b.focus();
};
/* the app's own BIG CHANCE now opens the same gold pop-up instead of the small banner */
drawChance = function () {
  const old = $('#chance'); if (old) { clearTimeout(old._t); old.remove(); }
  const ok = ['now', 'combine', 'flips', 'skilling', 'trades', 'favs'].includes(UI.route) && !UI.missSheet && !(S.pending || []).length && !document.querySelector('.hotm');
  if (!ok) return;
  const x = bigChance(); if (!x) return;
  const c = x.c, amt = Math.max(1, x.p.amt || 1), now = Math.floor(Date.now() / 1000);
  showHot({ src: 'app', at: 'c-' + c.key, exp: now + 1800, key: c.key, n: c.name, how: c.kind === 'flip' ? 'Flip' : 'Make', id: c.outs && c.outs[0] ? c.outs[0].id : c.id,
    pr: x.p.total, amt, buy: c.cost, sell: c.sell, rush: c.instantProfit * amt, t1: '~' + T(c.t1) });
};

// ======================= v54: speed tag, profit range, slower picks on Home, fast-trade box on the item card =======================
function speedTag(t1) {
  const m = +t1 || 0, k = m <= 30 ? ['fast', 'Fast'] : m <= 90 ? ['good', 'Good'] : m <= 240 ? ['slow', 'Slow'] : ['vslow', 'Very slow'];
  return '<span class="spd spd-' + k[0] + '">' + k[1] + '</span> ~' + T(m);
}
/* per item: selling at once (instant sell price) to selling patiently (one tick under other sellers) */
function profRange(c) {
  const hi = c.profit, lo = typeof c.instantProfit === 'number' ? c.instantProfit : hi, a = Math.min(lo, hi), b = Math.max(lo, hi);
  if (Math.abs(b - a) < Math.max(1000, Math.abs(b) * 0.05)) return '<b class="' + (b >= 0 ? 'g' : 'r') + '">' + FS(b) + '</b>';
  return '<b class="' + (a >= 0 ? 'g' : 'r') + '">' + FS(a) + '</b> to <b class="' + (b >= 0 ? 'g' : 'r') + '">' + FS(b) + '</b>';
}
function slowPicksCard() {
  let pool = []; try { pool = picks('combine').concat(picks('flips')); } catch (e) { return ''; }
  const list = pool.filter((x) => x.c.t1 > 90 && x.p.total >= 100000 && !isRisky(x)).sort((a, b) => b.p.total - a.p.total).slice(0, 4);
  if (!list.length) return '';
  return '<section>' + sHead('Slower, bigger profit') + list.map((x) => sRow({ href: '#/item/' + x.c.key, id: x.c.outs[0].id, t: shortName(x.c), s: saRow(x.c, ''), v: FS(x.p.total), cls: 'up' })).join('') +
    '<p class="xs mut" style="margin:6px 2px 0">These take longer to buy and sell, but pay more. Good for a slot you can leave alone.</p></section>';
}
const _vNowSimple54 = vNowSimple;
vNowSimple = function () { const h = _vNowSimple54(), c = slowPicksCard(), i = h.indexOf('<!--glance-->'); return c && i > 0 ? h.slice(0, i) + c + h.slice(i) : h + c; };
function fastBox(c) {
  let n = null; try { n = comboNums(c); } catch (e) { return ''; }
  if (!n || !isFinite(n.worst)) return '';
  const pat = n.profit, fs = typeof c.instantProfit === 'number' ? c.instantProfit : null;
  const box = (k, v, d) => '<div class="fb-c"><div class="xs mut">' + k + '</div><div class="num ' + (v >= 0 ? 'g' : 'r') + '">' + FS(v) + '</div><div class="xs soft">' + d + '</div></div>';
  return '<section class="card fastbox"><div class="row"><h2>What you make per item</h2><span>' + speedTag(c.t1) + '</span></div><div class="fb">' +
    box('Fast trade', n.worst, 'buy now and sell now') + (fs != null ? box('Sell at once', fs, 'buy with offers, sell now') : '') + box('Patient', pat, 'offers on both sides') + '</div>' +
    (n.worst < 0 ? '<p class="xs r" style="margin:6px 0 0">A fast trade loses money here. Use offers and wait.</p>' : '<p class="xs g" style="margin:6px 0 0">Even a fast trade makes money here.</p>') + '</section>';
}
const _vItem54 = vItem;
vItem = function (key) {
  const h = _vItem54(key); if (!S.simple || !key || key[0] === 'i') return h;
  let c = null; try { c = Engine.byKey(key); } catch (e) { return h; } if (!c) return h;
  const fb = fastBox(c); if (!fb) return h;
  const i = h.indexOf('<section class="card snums"'); return i < 0 ? h : h.slice(0, i) + fb + h.slice(i);
};

// ======================= v55: clean-up. Simple/Detailed switch on every screen, cheap leftovers in one line, rarely used cards folded, hide personal items =======================
const SMALL_POS = 500000;
function isSmallPos(pz) { return !!pz && !(pz.offers && pz.offers.length) && (pz.cost || 0) < SMALL_POS; }
function hiddenSet() { try { return new Set(JSON.parse(localStorage.getItem('gpe-hidden') || '[]')); } catch (e) { return new Set(); } }
function isHiddenPos(id) { return hiddenSet().has((acCur ? acCur() : '') + '|' + id); }
function smallLine(list) {
  if (!list || !list.length) return '';
  const paid = list.reduce((a, x) => a + (x.pos.cost || 0), 0), un = list.reduce((a, x) => a + (x.pos.unreal || 0), 0);
  return '<details class="ssmall"><summary><span>Small items (' + list.length + '): ' + esc(list.slice(0, 4).map((x) => Engine.name(x.id)).join(', ')) + (list.length > 4 ? '…' : '') + '</span><span class="num mut">' + F(paid) + '</span></summary>' +
    list.map((x) => sRow({ href: '#/item/i' + x.id, id: 0, t: Engine.name(x.id), s: 'You hold ' + full(Math.round((x.pos.held || 0) * 100) / 100) + ' · paid ' + F((x.pos.cost || 0) / Math.max(1, x.pos.held || 1)), v: FS(x.pos.unreal || 0), cls: pillCls(x.pos.unreal || 0) })).join('') +
    '<p class="xs mut" style="margin:4px 2px 0">Things under ' + F(SMALL_POS) + ' each, like runes for a combo. ' + (un ? 'Worth ' + FS(un) + ' against what you paid.' : '') + '</p></details>';
}
/* hide an item you bought to play with: it leaves your positions here, and your PC stops counting it as a trade */
Object.assign(ACT, {
  hidePos: async (el) => {
    const id = +el.dataset.id, a = acCur ? acCur() : '', hs = hiddenSet(); hs.add(a + '|' + id); localStorage.setItem('gpe-hidden', JSON.stringify([...hs]));
    try { await sendBox('COFFER-HIDE ' + id + ' ' + (a === 'all' ? '' : a)); } catch (e) { /* offline: hidden here anyway */ }
    toast('Hidden. It no longer counts as a trade.'); location.hash = '#/trades';
  },
  unhidePos: (el) => { const hs = hiddenSet(); hs.delete(el.dataset.k); localStorage.setItem('gpe-hidden', JSON.stringify([...hs])); toast('Shown again here. Tell Claude if your PC should count it again.'); render(); },
  vmode: () => { S.simple = !S.simple; UI.advHome = false; UI.advTrades = false; save(); render(); scrollTo(0, 0); },
});
function hideCard(id) {
  const st = Sync.cached(); const h = st && (st.hold || []).find((x) => x.k === id); if (!h) return '';
  return '<section class="card shide"><div class="row"><h2>Not a trade?</h2></div><p class="s mut" style="margin:0 0 8px">Bought this to play with, not to flip? Hide it: it leaves your trades and the profit numbers.</p><button class="btn ghost" data-act="hidePos" data-id="' + id + '">Hide it from my trades</button></section>';
}
const _vItem55 = vItem;
vItem = function (key) { const h = _vItem55(key); if (!key || key[0] !== 'i') return h; const c = hideCard(+key.slice(1)); if (!c) return h; const i = h.lastIndexOf('<button class="btn ghost small sup'); return i > 0 ? h.slice(0, i) + c + h.slice(i) : h + c; };
/* fold cards you rarely need: tap the title to open; remembers what you opened */
UI.fold = UI.fold || {};
function foldCards(titles, groupTitle) {
  const secs = [...document.querySelectorAll('#view > section.card, #view .cols > section.card')].filter((s) => { const h = s.querySelector('h2'); return h && titles.some((t) => h.textContent.trim().indexOf(t) === 0); });
  if (!secs.length) return;
  if (groupTitle) {
    const d = document.createElement('details'); d.className = 'card sfold sgroup'; d.open = !!UI.fold[groupTitle];
    d.innerHTML = '<summary><h2>' + esc(groupTitle) + ' <span class="xs mut">(' + secs.length + ')</span></h2></summary>';
    secs[0].before(d); secs.forEach((s) => d.appendChild(s)); d.addEventListener('toggle', () => { UI.fold[groupTitle] = d.open; });
    return;
  }
  for (const s of secs) {
    const h2 = s.querySelector('h2'), t = h2.textContent.trim(), d = document.createElement('details');
    d.className = s.className + ' sfold'; d.open = !!UI.fold[t];
    const sum = document.createElement('summary'), row = h2.closest('.row');
    sum.appendChild(row && row.parentElement === s ? row : h2); d.appendChild(sum);
    while (s.firstChild) d.appendChild(s.firstChild);
    s.replaceWith(d); d.addEventListener('toggle', () => { UI.fold[t] = d.open; });
  }
}
function tidyScreen() {
  const v = document.querySelector('#view'); if (!v) return;
  /* the switch, top right of every screen */
  const tr = v.querySelector('.top .tr');
  if (tr && !tr.querySelector('.vm-btn')) { const b = document.createElement('button'); b.className = 'vm-btn'; b.dataset.act = 'vmode'; b.setAttribute('aria-label', S.simple ? 'Show more details' : 'Back to the simple view'); b.innerHTML = S.simple ? '<span>Detailed</span>' : '<span>Simple</span>'; tr.prepend(b); }
  const add = tr && tr.querySelector('[data-act="add"]'); if (add && innerWidth < 480) { add.textContent = '+'; add.setAttribute('aria-label', 'Add a trade'); add.style.minWidth = '36px'; }
  if (!S.simple) return;
  const r = UI.route;
  if (r === 'settings') foldCards(['Trading profile', 'Setup helper', 'How I trade', 'Alerts (sent by', 'Quiet hours', 'What the tags mean', 'My data']);
  if (r === 'profile') {
    foldCards(['Trading profile']);
    foldCards(['By profile', 'Month forecast', 'Trade this more often', 'Most traded', 'Least traded', 'Your tendencies', 'All your trades'], 'More stats');
    const mc = [...v.querySelectorAll(':scope > .btn, :scope > button.btn')].find((b) => /Message Claude/.test(b.textContent)); if (mc) v.appendChild(mc);
  }
  if (r === 'trades') foldCards(['Parts: bought vs used', 'Your record']);
}
const _render55 = render;
render = function () { _render55(); try { tidyScreen(); } catch (e) { console.error(e); } };

// ======================= v57: gold DO NOT MISS banner with a countdown on every page, and the big-chance log (pattern) =======================
const HOTBAR = 'gpe-hotbar-x';
function hbHidden() { try { return JSON.parse(localStorage.getItem(HOTBAR) || '{}'); } catch (e) { return {}; } }
function hotLive() { const h = Sync.hot; if (!h || !h.key || h.ended || h.exp * 1000 <= Date.now()) return null; return hbHidden()[h.at] ? null : h; }
const _hotNow57 = hotNow;
hotNow = function () { const h = _hotNow57(); return h && h.ended ? null : h; };   /* your PC says it ended: no pop-up */
function hotBar() {
  let el = document.getElementById('hotbar'); const h = hotLive();
  if (!h) { if (el) el.remove(); document.body.classList.remove('has-hotbar'); return; }
  if (!el || el.dataset.at !== String(h.at)) {
    if (el) el.remove();
    el = document.createElement('div'); el.id = 'hotbar'; el.dataset.at = String(h.at); el.setAttribute('role', 'status');
    el.innerHTML = '<a class="hb-go" href="#/item/' + h.key + '"><span class="hb-tag">DO NOT MISS</span><span class="hb-n">' + (h.how === 'Make' ? 'Make ' : 'Flip ') + esc(h.n) + '</span><b class="hb-pr">' + FS(h.tot || h.pr) + '</b><span class="hb-t" aria-label="Time left"></span></a><button class="hb-x" aria-label="Hide this banner">&times;</button>';
    el.querySelector('.hb-x').addEventListener('click', (e) => { e.preventDefault(); const x = hbHidden(); x[h.at] = 1; const ks = Object.keys(x); if (ks.length > 30) delete x[ks[0]]; localStorage.setItem(HOTBAR, JSON.stringify(x)); hotBar(); });
    document.body.prepend(el); document.body.classList.add('has-hotbar');
  }
  const s = Math.max(0, Math.round(h.exp - Date.now() / 1000));
  el.querySelector('.hb-t').textContent = Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0');
  el.classList.toggle('hb-late', s < 300);
}
setInterval(() => { try { hotBar(); } catch (e) { /* next second */ } }, 1000);
const _onHot57 = Sync.onHot;
Sync.onHot = () => { try { hotBar(); } catch (e) { /* ignore */ } if (_onHot57) _onHot57(); };
Sync.onHotlog = () => { if (UI.route === 'now') render(); };
/* the pattern: how many big chances a day, at what hours, how long they last, which ones you got told about */
function bigChancesCard() {
  const L = (Sync.hotlog || []).filter((r) => r && r.at).sort((a, b) => b.at - a.at);
  const day = (t) => ymd(new Date(t * 1000)), today = ymd(new Date()), yd = ymd(new Date(Date.now() - 864e5));
  const tl = L.filter((r) => day(r.at) === today), real = (x) => x.filter((r) => !r.spike);
  const night = real(tl).filter((r) => new Date(r.at * 1000).getHours() < 8).length;
  const days = new Set(L.map((r) => day(r.at))).size || 1, avg = real(L).length / Math.max(1, Math.min(14, days));
  const hrs = new Array(24).fill(0); real(L).forEach((r) => { hrs[new Date(r.at * 1000).getHours()]++; });
  const mx = Math.max(1, ...hrs), best = hrs.map((n, i) => [n, i]).filter((x) => x[0]).sort((a, b) => b[0] - a[0]).slice(0, 3).map((x) => String(x[1]).padStart(2, '0') + ':00');
  const hl = Sync.hot, lasted = (r) => r.end ? 'lasted ' + Math.max(1, Math.round((r.end - r.at) / 60)) + ' min' : (hl && hl.key === r.key && !hl.ended && hl.exp * 1000 > Date.now() ? 'live now' : 'end not measured');
  const row = (r) => '<a class="bc-r" href="' + (r.key ? '#/item/' + r.key : '#/now') + '"><span class="bc-tm">' + (day(r.at) === today ? '' : day(r.at).slice(5).split('-').reverse().join('/') + ' ') + hm(r.at) + '</span><span class="bc-n">' + esc(r.n) +
    '<small>' + (r.spike ? 'short spike' : r.sent ? 'you got the alert' : 'no alert (daily limit)') + ' · ' + lasted(r) + (r.med ? ' · normal ' + FS(r.med) : '') + '</small></span><b class="' + (r.spike ? 'mut' : 'g') + '">' + FS(r.pr) + '</b></a>';
  const strip = '<div class="bc-hrs" aria-label="Big chances by hour of day">' + hrs.map((n, i) => '<i title="' + i + ':00 · ' + n + '" style="height:' + (4 + Math.round(26 * n / mx)) + 'px" class="' + (n ? 'on' : '') + '"></i>').join('') + '</div><div class="bc-ax xs mut"><span>00</span><span>06</span><span>12</span><span>18</span><span>24</span></div>';
  const open = !!(UI.fold && UI.fold['Big chances']);
  return '<details class="card sfold sbc"' + (open ? ' open' : '') + ' ontoggle="UI.fold=UI.fold||{};UI.fold[\'Big chances\']=this.open"><summary><div class="row"><h2>Big chances</h2><span class="s"><b class="gold">' + real(tl).length + '</b> today' + (night ? ' · ' + night + ' overnight' : '') + '</span></div></summary>' +
    (L.length ? '<div class="grid3 bc-k"><div><div class="xs mut">Today</div><b>' + real(tl).length + '</b></div><div><div class="xs mut">Yesterday</div><b>' + real(L.filter((r) => day(r.at) === yd)).length + '</b></div><div><div class="xs mut">A day, on average</div><b>' + (Math.round(avg * 10) / 10) + '</b></div></div>' +
      strip + (best.length ? '<p class="xs mut" style="margin:4px 0 8px">Most often around ' + best.join(', ') + '. Short spikes are price jumps that were gone before your PC could check them a second time.</p>' : '') +
      L.slice(0, 10).map(row).join('') : '<p class="s mut">No big chances logged yet. Your PC writes every one down, day and night, so a pattern shows here.</p>') + '</details>';
}
const _vNow57 = vNow;
vNow = function () {
  const h = _vNow57(); let c = ''; try { c = bigChancesCard(); } catch (e) { console.error(e); return h; }
  let i = h.indexOf('<!--glance-->'); if (i < 0) i = h.lastIndexOf('<button class="btn ghost small sadv"');
  return i > 0 ? h.slice(0, i) + c + h.slice(i) : h + c;
};

// ======================= v58: "Wait or sell?" on the item page when what you hold is under water =======================
const WS58 = {};
function wsVerdict(id, cost) {
  const c = WS58[id];
  if (!c || (c.at && Date.now() - c.at > 18e5 && !c.loading)) { WS58[id] = { loading: true }; Engine.series(id, '1h').then((d) => { WS58[id] = { d, at: Date.now() }; if (UI.route === 'item') softRender(150); }).catch(() => { WS58[id] = { err: 1, at: Date.now() }; }); return null; }
  if (c.loading || c.err) return null;
  const now = Date.now() / 1000, pts = c.d.filter((x) => x.avgHighPrice && x.timestamp >= now - 7 * 86400).map((x) => ({ t: x.timestamp, h: x.avgHighPrice }));
  if (pts.length < 12) return { k: 'few', txt: 'Too few trades this week to judge waiting against selling.' };
  const be = +id === 13190 ? Math.ceil(cost / 0.9) : cost * 0.02 / 0.98 >= 5e6 ? cost + 5e6 : Math.ceil(cost / 0.98);
  const share = pts.filter((x) => x.h >= be).length / pts.length, avg = (a) => a.reduce((s, v) => s + v, 0) / a.length;
  const r24 = pts.filter((x) => x.t >= now - 86400).map((x) => x.h), r72 = pts.filter((x) => x.t < now - 86400 && x.t >= now - 3 * 86400).map((x) => x.h);
  const trend = r24.length && r72.length ? (avg(r24) / avg(r72) - 1) * 100 : 0, hs = pts.map((x) => x.h).sort((a, b) => a - b), mid = hs[Math.floor(hs.length / 2)];
  const pc = Math.round(share * 100), tr = (trend >= 0 ? '+' : '') + trend.toFixed(1) + '%';
  if (share >= 0.35) return { k: 'wait', t: 'Wait', be, target: Math.max(be, mid), txt: 'This week it sold at your break-even or better in ' + pc + '% of hours (trend ' + tr + ' over a day). Put it up at about ' + F(Math.max(be, mid)) + ' and be patient.' };
  if (share >= 0.10 && trend >= -2) return { k: 'little', t: 'Wait a little', be, target: be, txt: 'It reached your break-even in ' + pc + '% of hours this week, trend ' + tr + '. Put it up at ' + F(be) + '. If it has not sold in about 6 hours, sell at once.' };
  return { k: 'sell', t: 'Sell and move on', be, txt: 'It reached your break-even in only ' + pc + '% of hours this week, trend ' + tr + '. Taking the loss frees the slot and the money for a better trade.' };
}
function waitSellCard(id) {
  const pz = posFor([id]); if (!pz || !pz.held || comboOf(id)) return '';   /* parts of a set you are building: the Stuck screen covers those */
  const cost = pz.cost / pz.held, p = Engine.price(id); if (!p) return '';
  const s63 = saSell(id), patient = s63 - Engine.tax(s63, id) - cost, now = p.low - Engine.tax(p.low, id) - cost;
  if (patient >= 0) return '';   /* not under water: nothing to decide */
  const v = wsVerdict(id, cost);
  const head = '<section class="card swait"><div class="row"><h2>Wait or sell?</h2>' + (v && v.t ? '<span class="ws-v ws-' + v.k + '">' + v.t + '</span>' : '') + '</div>';
  const nums = '<div class="grid3 ws-n"><div><div class="xs mut">You paid</div><b>' + F(cost) + '</b></div><div><div class="xs mut">Break-even sale</div><b>' + (v && v.be ? F(v.be) : '…') + '</b></div><div><div class="xs mut">Sell at once now</div><b class="r">' + FS(now * pz.held) + '</b></div></div>';
  return head + nums + '<p class="s" style="margin:8px 0 0">' + (v ? esc(v.txt) : 'Checking this week\'s prices…') + '</p><p class="xs mut" style="margin:6px 0 0">Based on the last 7 days of real trades. Your PC sends the same advice when one of your sales gets undercut.</p></section>';
}
const _vItem58 = vItem;
vItem = function (key) {
  const h = _vItem58(key); if (!key || key[0] !== 'i') return h;
  let c = ''; try { c = waitSellCard(+key.slice(1)); } catch (e) { console.error(e); return h; } if (!c) return h;
  const i = h.indexOf('<section class="card shide"'); if (i > 0) return h.slice(0, i) + c + h.slice(i);
  const j = h.lastIndexOf('<button class="btn ghost small sup'); return j > 0 ? h.slice(0, j) + c + h.slice(j) : h + c;
};

// ======================= v59: every item in the lists, most profitable to least; cash stack ignored unless "Fit my cash" is on =======================
if (!S.v59) { S.useGp = false; S.sorts = ['profit']; S.sort = 1; S.recRank = false; S.v59 = 1; save(); }   /* 23.12: see everything by default, plain profit order */
const _picks59 = picks;
picks = function (cat, a, b) {
  const r = _picks59(cat, a, b); if (!ALLV || a) return r;
  const val = (x) => (x.p && isFinite(rkOf(x)) ? rkOf(x) : x.c.profit), ks = curSorts();
  if (ks.length === 1 && ks[0] === 'profit') return r.slice().sort((x, y) => val(y) - val(x) || y.c.profit - x.c.profit);
  return r.filter((x) => x.c.profit > 0).concat(r.filter((x) => x.c.profit <= 0).sort((x, y) => val(y) - val(x)));   /* other sorts: losers still at the bottom */
};
function cashChip() { return '<button class="chip ' + (S.useGp ? 'on' : '') + '" data-act="fitcash" aria-pressed="' + !!S.useGp + '" title="Only show what your free GP can buy">Fit my cash' + (S.useGp ? ' (on)' : '') + '</button>'; }
ACT.fitcash = () => { S.useGp = !S.useGp; S.showN = 25; BEST.at = 0; save(); render(); toast(S.useGp ? 'Showing only what your free GP can buy' : 'Showing everything, whatever your cash'); };
function allNote(cat) {
  let n = 0, lose = 0; try { const r = picks(cat); n = r.length; lose = r.filter((x) => x.c.profit <= 0).length; } catch (e) { return ''; }
  return '<p class="xs mut sallnote">' + full(n) + ' items, most profitable first' + (lose ? ': the last ' + full(lose) + ' lose money right now' : '') + '. ' + (S.useGp ? 'Only what your free GP can buy.' : 'Your cash is not taken into account.') + '</p>';
}
const _vDiscover59 = vDiscover;
vDiscover = function () {
  let h; ALLV = true; try { h = _vDiscover59(); const cat = S.dcat || 'combine'; const note = allNote(cat), i = h.indexOf('<section class="slist">'); if (i > 0) h = h.slice(0, i) + note + h.slice(i); } finally { ALLV = false; }
  return h.replace('<button class="chip ' + (UI.showF ? 'on' : '') + '" data-act="showF">', cashChip() + '<button class="chip ' + (UI.showF ? 'on' : '') + '" data-act="showF">').replace('Nothing profitable right now.', 'Nothing here right now.');
};
const _vList59 = vList;
vList = function (cat) {
  let h; ALLV = true; try { h = _vList59(cat); } finally { ALLV = false; }
  return h.replace(' profitable right now', ' items, most profitable first (money losers at the bottom)').replace('<div class="seg in" role="radiogroup" aria-label="Show as">', cashChip() + '<div class="seg in" role="radiogroup" aria-label="Show as">');
};

// ======================= v60: Overnight picks. Slow big items that are cheaper at night and dearer the next afternoon (real trades, your time zone) =======================
const OVN_IDS = [10344, 20011, 12424, 12437, 23336, 10350, 10352, 12426, 10342, 20014, 10348, 10346, 10332, 10330, 10340, 10338, 12422, 12825, 12817, 12821, 26376, 26378, 26380];
const OVN_K = 'gpe-ovn';
let OVN_RUN = false;
function ovnCache() { try { return JSON.parse(localStorage.getItem(OVN_K) || 'null'); } catch (e) { return null; } }
function ovnStat(id, d) {
  const med = (a) => { const s = a.slice().sort((x, y) => x - y); return s.length ? s[Math.floor(s.length / 2)] : 0; };
  const days = {};
  for (const x of d) { const t = new Date(x.timestamp * 1000), k = ymd(t), h = t.getHours(); (days[k] = days[k] || { n: [], e: [] }); if (h < 9 && x.avgLowPrice) days[k].n.push(x.avgLowPrice); if (h >= 15 && x.avgHighPrice) days[k].e.push(x.avgHighPrice); }
  const rows = Object.keys(days).sort().map((k) => { const v = days[k]; if (!v.n.length || !v.e.length) return null; const b = v.n.reduce((s, y) => s + y, 0) / v.n.length, s = v.e.reduce((q, y) => q + y, 0) / v.e.length; return { k, b, s, net: s - Engine.tax(s, id) - b }; }).filter(Boolean);
  if (rows.length < 6) return null;
  const last = rows.slice(-7), buy = Math.round(med(last.map((r) => r.b))), sell = Math.round(med(last.map((r) => r.s)));
  return { id, days: rows.length, wins: rows.filter((r) => r.net > 0).length, edge: med(rows.map((r) => r.net / r.b * 100)), buy, sell, gain: sell - Engine.tax(sell, id) - buy };
}
async function ovnLoad() {
  if (OVN_RUN) return; OVN_RUN = true;
  const out = [];
  try {
    for (const id of OVN_IDS) {
      try { const d = await Engine.series(id, '1h'); const s = ovnStat(id, d || []); if (s) out.push(s); } catch (e) { /* skip this one */ }
      await new Promise((z) => setTimeout(z, 350));   /* gentle on the price site */
    }
    if (out.length) localStorage.setItem(OVN_K, JSON.stringify({ at: Date.now(), rows: out }));
  } finally { OVN_RUN = false; }
  if (UI.route === 'now') softRender();
}
function overnightCard() {
  const c = ovnCache();
  if (!c || Date.now() - c.at > 6 * 36e5) { setTimeout(ovnLoad, 1500); if (!c) return '<section class="card sovn"><div class="row"><h2>Overnight picks</h2></div><p class="s mut">Checking two weeks of night and day prices for 3rd Age and spirit shields…</p></section>'; }
  const good = c.rows.filter((r) => r.wins / r.days >= 0.6 && r.edge > 0.3 && r.gain > 0).sort((a, b) => b.wins / b.days * b.edge - a.wins / a.days * a.edge);
  const bad = c.rows.filter((r) => r.wins / r.days < 0.35 && r.edge < 0).map((r) => Engine.name(r.id).replace(/ \(damaged\)/, ''));
  const hr = new Date().getHours(), when = hr >= 21 || hr < 9 ? '<b class="gold">Good time now:</b> place the buys before you sleep.' : 'Place the buys from about 22:00; sell from 15:00 the next day.';
  const open = !!(UI.fold && UI.fold['Overnight picks']);
  const row = (r) => '<a class="bc-r" href="#/item/f' + r.id + '"><span class="bc-n">' + esc(Engine.name(r.id)) + '<small>Buy ~' + F(r.buy) + ' tonight · sell ~' + F(r.sell) + ' tomorrow · won ' + r.wins + ' of ' + r.days + ' days</small></span><b class="g">' + FS(r.gain) + '</b></a>';
  return '<details class="card sfold sovn"' + (open ? ' open' : '') + ' ontoggle="UI.fold=UI.fold||{};UI.fold[\'Overnight picks\']=this.open"><summary><div class="row"><h2>Overnight picks</h2><span class="s">' + (good.length ? '<b class="gold">' + good.length + '</b> worth it' : 'none right now') + '</span></div></summary>' +
    '<p class="xs mut" style="margin:6px 0 4px">' + when + ' Buy with offers at night (cheaper), sell the next afternoon or evening (dearer). Profit after tax, from the last two weeks of real trades.</p>' +
    (good.length ? good.map(row).join('') : '<p class="s mut">No item passes right now (needs a win on 6 of 10 days and +0.3% after tax).</p>') +
    (bad.length ? '<p class="xs r" style="margin:8px 0 0">Do not hold overnight: ' + esc([...new Set(bad)].join(', ')) + ' (cheaper by day, the wrong way round).</p>' : '') +
    '<p class="xs mut" style="margin:6px 0 0">Updated ' + T(Math.round((Date.now() - c.at) / 60000)) + ' ago. These trade a few times a day: a buy can take all night to fill.</p></details>';
}
const _vNow60 = vNow;
vNow = function () {
  const h = _vNow60(); let c = ''; try { c = overnightCard(); } catch (e) { console.error(e); return h; }
  let i = h.indexOf('<details class="card sfold sbc"'); if (i < 0) i = h.indexOf('<!--glance-->'); if (i < 0) i = h.lastIndexOf('<button class="btn ghost small sadv"');
  return i > 0 ? h.slice(0, i) + c + h.slice(i) : h + c;
};

// ======================= v61: small account picture top left, one menu top right (Night mode, Favourites, Settings) =======================
const ICON61 = { menu: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 7h16M4 12h16M4 17h16"/></svg>' };
const hm61 = (t) => { const d = new Date((t || 0) * 1000); return String(d.getHours()).padStart(2, '0') + ':' + String(d.getMinutes()).padStart(2, '0'); };
function nightOn() { if (S.nightMode && S.nightUntil && Date.now() / 1000 > S.nightUntil) { S.nightMode = false; save(); } return !!S.nightMode; }
function nextWake() { const w = S.wake == null ? 8 : S.wake, d = new Date(); d.setMinutes(0, 0, 0); d.setHours(w); if (d <= new Date()) d.setDate(d.getDate() + 1); return Math.floor(d / 1000); }
hdrTools = function () {
  const n = nightOn(), o = !!UI.hmenu;
  let h = '<button class="back" data-act="refresh" aria-label="Refresh prices">' + ICON.refresh + '</button><div class="hmenu"><button class="back hm-btn' + (n ? ' night' : '') + '" data-act="hmenu" aria-expanded="' + o + '" aria-label="Menu">' + (n ? ICON.moon : ICON61.menu) + '</button>';
  if (o) h += '<div class="hm-pop" role="menu">' +
    '<button class="hm-i" data-act="night" role="menuitemcheckbox" aria-checked="' + n + '">' + ICON.moon + '<span><b>Night mode</b><small>' + (n ? 'On · alerts off until ' + hm61(S.nightUntil) : 'Night picks, alerts off') + '</small></span><i class="hm-sw' + (n ? ' on' : '') + '"></i></button>' +
    '<a class="hm-i" href="#/favs" data-act="hmgo">' + ICON.star + '<span><b>Favourites</b><small>' + S.favs.length + ' saved</small></span></a>' +
    '<a class="hm-i" href="#/settings" data-act="hmgo">' + ICON.wrench + '<span><b>Settings</b></span></a></div>';
  return h + '</div>';
};
ACT.hmenu = () => { UI.hmenu = !UI.hmenu; UI.acctOpen = false; render(); };
ACT.hmgo = (el) => { UI.hmenu = false; const to = el.getAttribute('href'); if (location.hash === to) render(); else location.hash = to; };
ACT.night = () => {
  UI.hmenu = false;
  if (nightOn()) { S.nightMode = false; S.nightUntil = 0; save(); sendBox('COFFER-NIGHT off').catch(() => toast('Could not reach your PC: alerts come back when it gets the message')); toast('Night mode off: alerts are back on'); }
  else { S.nightMode = true; S.nightUntil = nextWake(); save(); sendBox('COFFER-NIGHT ' + S.nightUntil).catch(() => toast('Could not reach your PC: alerts may still come')); toast('Night mode on: no alerts until ' + hm61(S.nightUntil)); if (location.hash !== '#/now' && location.hash !== '') { location.hash = '#/now'; return; } }
  render();
};
// the big account bar becomes a small picture in the top left corner
const _acctBar61 = acctBar;
acctBar = function () { return ''; };
function acctMini() {
  const l = acList(), cur = acCur();
  const pic = cur === 'all' ? '<span class="av av-all" style="width:28px;height:28px">' + l.length + '</span>' : avSvg(cur, 28);
  let h = '<button class="acct-mini" data-act="acctMenu" aria-expanded="' + !!UI.acctOpen + '" aria-label="Account: ' + esc(cur === 'all' ? 'all accounts' : cur) + '">' + pic + '</button>';
  if (UI.acctOpen) {
    const full = _acctBar61(), i = full.indexOf('<div class="acctmenu"');
    if (i >= 0) h += '<div class="acct-pop"><div class="acct-now"><b>' + esc(cur === 'all' ? 'All accounts' : cur) + '</b><small>' + (cur === 'all' ? l.length + ' accounts added up' : acLine(cur)) + '</small></div>' + full.slice(i, full.length - 6) + '</div>';
  }
  return h;
}
ACT.acctMenu = () => { UI.acctOpen = !UI.acctOpen; UI.hmenu = false; render(); };
document.addEventListener('click', (e) => {
  if (UI.hmenu && !e.target.closest('.hmenu')) { UI.hmenu = false; render(); }
  else if (UI.acctOpen && !e.target.closest('.acct-wrap')) { UI.acctOpen = false; render(); }
});
const _tidy61 = tidyScreen;
tidyScreen = function () {
  _tidy61();
  document.body.classList.toggle('night-mode', nightOn());
  const top = document.querySelector('#view .top');
  const sl = top && top.querySelector('.tr > a[href="#/settings"]'); if (sl && !top.querySelector('.hmenu')) sl.outerHTML = hdrTools();   // Profile had its own settings icon
  if (top && !top.querySelector('.acct-wrap') && !top.querySelector('[data-act="back"]')) { const w = document.createElement('div'); w.className = 'acct-wrap'; try { w.innerHTML = acctMini(); } catch (e) { return; } top.insertBefore(w, top.firstChild); }
};
// Night mode: no pop-ups or system alerts in the app either
const _showHot61 = showHot;
showHot = function (f) { if (nightOn()) return; return _showHot61(f); };
const _notify61 = notifyFill;
notifyFill = function (t, b, href, cls) { if (!nightOn()) return _notify61(t, b, href, cls); const s = S.sysNotif; S.sysNotif = false; try { return _notify61(t, b, href, cls); } finally { S.sysNotif = s; } };

// ---------- Night mode home: good buys tonight, overnight dumps, slow flips ----------
let NH61 = 0;
function vNightHome() {
  try { Night.ensure(nightCfg(), () => { const t = Date.now(); if (UI.route === 'now' && t - NH61 > 1500) { NH61 = t; softRender(); } }); } catch (e) { console.error(e); }
  const N = Night.st || {}, res = (N.res || []).slice(0, 8);
  let h = '<div class="top"><div class="brand"><img class="logo" src="icons/logo-coin.png" alt=""><div><h1>Night mode</h1>' + liveLine() + '</div></div><div class="tr">' + wrench() + '</div></div>';
  h += '<section class="card snight"><div class="row"><div><h2>Alerts are off until ' + hm61(S.nightUntil) + '</h2><p class="xs mut" style="margin:4px 0 0">No phone, PC or app alerts tonight. Trades are still tracked; it is all waiting in Trades in the morning.</p></div><button class="btn small" data-act="night">Turn off</button></div></section>';
  let ov = ''; try { UI.fold = UI.fold || {}; if (UI.fold['Overnight picks'] == null) UI.fold['Overnight picks'] = true; ov = overnightCard().replace('<h2>Overnight picks</h2>', '<h2>Good buys tonight</h2>'); } catch (e) { console.error(e); }
  h += ov;
  h += '<section class="card sdump"><div class="row"><h2>Overnight dumps</h2><a class="xs gold" href="#/night">All ' + ((N.res || []).length || '') + '</a></div><p class="xs mut" style="margin:4px 0 6px">Busy items that bots dump at night and that come back by morning. Leave a low buy offer, sell when you wake up.</p>';
  if (N.status === 'loading' && !res.length) h += '<p class="s mut">Reading 15 days of night prices: ' + (N.total ? Math.round(N.done / N.total * 100) : 0) + '%…</p>';
  else if (!res.length) h += '<p class="s mut">No item passes every check tonight.</p>';
  h += res.map((r) => '<a class="bc-r" href="#/item/i' + r.id + '"><span class="bc-n">' + esc(r.n) + '<small>Offer ' + F(r.bid) + ' tonight · sell ' + F(r.sell) + ' in the morning · worked ' + Math.round(r.win * 100) + '% of nights</small></span><b class="g">' + FS(r.total) + '</b></a>').join('') + '</section>';
  let sl = []; try { sl = picks('combine').concat(picks('flips')).filter((x) => x.c.t1 > 90 && x.c.profit > 0 && x.p.total >= 1e5 && x.h.tag !== 'crash' && x.h.tag !== 'lava' && (!x.c.stuck || x.c.stuck < x.p.total)).sort((a, b) => b.p.total - a.p.total).slice(0, 6); } catch (e) { console.error(e); }
  if (sl.length) h += '<section class="card sdump"><div class="row"><h2>Slow flips</h2><span class="xs mut">take hours, pay more</span></div>' + sl.map((x) => '<a class="bc-r" href="#/item/' + x.c.key + '"><span class="bc-n">' + esc(shortName(x.c)) + '<small>' + (x.c.cat === 'combine' ? 'Combo' : 'Flip') + ' · about ' + T(x.c.t1) + ' to buy and sell · ' + FS(x.c.profit) + ' each</small></span><b class="g">' + FS(x.p.total) + '</b></a>').join('') + '</section>';
  return h;
}
const _vNow61 = vNow;
vNow = function () { return nightOn() ? vNightHome() : _vNow61(); };

// ======================= v61: Detailed mode shows a lot more =======================
// 1. item page: 7-day price graph with your own buys and sales on it, best hours, your record, buy-limit countdown
const H61 = {};
function series7(id) {
  const c = H61[id];
  if (!c || (!c.loading && Date.now() - c.at > 6e5)) {
    H61[id] = { loading: true, d: c && c.d, at: Date.now() };
    Engine.series(id, '1h').then((d) => { H61[id] = { d: d || [], at: Date.now() }; if (UI.route === 'item') softRender(150); }).catch(() => { H61[id] = { d: [], at: Date.now() }; });
  }
  return (H61[id] || {}).d;
}
function itemDetailCard(id) {
  const d = series7(id); if (!d) return '<section class="card sdet"><h2>Price, last 7 days</h2><p class="s mut">Loading…</p></section>';
  const now = Date.now() / 1000, t0 = now - 7 * 86400, pts = d.filter((x) => x.timestamp >= t0 && (x.avgHighPrice || x.avgLowPrice));
  if (pts.length < 6) return '<section class="card sdet"><h2>Price, last 7 days</h2><p class="s mut">Too few trades this week to draw it.</p></section>';
  const mine = allTx().filter((r) => r.id === id && r.t >= t0);
  const vals = []; pts.forEach((x) => { if (x.avgHighPrice) vals.push(x.avgHighPrice); if (x.avgLowPrice) vals.push(x.avgLowPrice); }); mine.forEach((r) => { if (r.p) vals.push(r.p); });
  vals.sort((a, b) => a - b); const lo = vals[Math.floor(vals.length * 0.02)], hi = vals[Math.ceil(vals.length * 0.98) - 1] || vals[vals.length - 1], sp = (hi - lo) || 1;
  const W = 320, H = 120, X = (t) => ((t - t0) / (now - t0)) * W, Y = (v) => H - 6 - (Math.min(hi, Math.max(lo, v)) - lo) / sp * (H - 14);
  const line = (k) => { let s = ''; pts.forEach((x) => { if (x[k]) s += (s ? 'L' : 'M') + X(x.timestamp).toFixed(1) + ' ' + Y(x[k]).toFixed(1); }); return s; };
  const near = (t, k) => { let b = null, bd = 1e9; for (const x of pts) { const dd = Math.abs(x.timestamp - t); if (x[k] && dd < bd) { bd = dd; b = x[k]; } } return b; };
  let days = ''; for (let i = 1; i < 7; i++) { const dt = new Date((t0 + i * 86400) * 1000); dt.setHours(0, 0, 0, 0); const x = X(dt / 1000); if (x > 0 && x < W) days += '<line class="dd" x1="' + x.toFixed(1) + '" y1="0" x2="' + x.toFixed(1) + '" y2="' + H + '"/>'; }
  const dots = mine.map((r) => { const v = r.p || near(r.t, r.s === 'b' ? 'avgLowPrice' : 'avgHighPrice'); return v ? '<circle class="' + (r.s === 'b' ? 'mb' : (r.pr != null && r.pr < 0 ? 'ml' : 'ms')) + '" cx="' + X(r.t).toFixed(1) + '" cy="' + Y(v).toFixed(1) + '" r="4"><title>' + (r.s === 'b' ? 'You bought ' : 'You sold ') + full(r.q) + ' at ' + full(v) + '</title></circle>' : ''; }).join('');
  // best hours (your clock)
  const byH = Array.from({ length: 24 }, () => ({ l: [], h: [] }));
  for (const x of pts) { const hr = new Date(x.timestamp * 1000).getHours(); if (x.avgLowPrice) byH[hr].l.push(x.avgLowPrice); if (x.avgHighPrice) byH[hr].h.push(x.avgHighPrice); }
  const avg = (a) => a.reduce((s, v) => s + v, 0) / a.length, all = pts.map((x) => x.avgHighPrice || x.avgLowPrice), dayAvg = avg(all);
  let bH = -1, bV = Infinity, sH = -1, sV = -Infinity;
  byH.forEach((o, i) => { if (o.l.length >= 2) { const v = avg(o.l); if (v < bV) { bV = v; bH = i; } } if (o.h.length >= 2) { const v = avg(o.h); if (v > sV) { sV = v; sH = i; } } });
  const pc = (v) => (v / dayAvg - 1) * 100, hh = (i) => String(i).padStart(2, '0') + ':00';
  const rb = recBook().items[id], li = typeof limInfo === 'function' ? limInfo(id) : null;
  const facts = [];
  if (bH >= 0) facts.push(['Cheapest to buy', 'around ' + hh(bH), F(bV) + ' (' + pc(bV).toFixed(1) + '%)']);
  if (sH >= 0) facts.push(['Best to sell', 'around ' + hh(sH), F(sV) + ' (+' + Math.max(0, pc(sV)).toFixed(1) + '%)']);
  facts.push(['Your record, 2 weeks', rb ? rb.w + ' win' + (rb.w === 1 ? '' : 's') + ', ' + rb.l + ' loss' + (rb.l === 1 ? '' : 'es') : 'no sales yet', rb ? (rb.n ? Math.round(rb.w / rb.n * 100) + '% won · ' : '') + FS(rb.pr) : '']);
  if (li) facts.push(['Buy limit', li.q ? full(li.q) + ' of ' + full(li.lim) + ' used' : 'all ' + full(li.lim) + ' free', li.q ? 'resets in ' + T(li.left) : 'every 4 hours']);
  return '<section class="card sdet"><div class="row"><h2>Price, last 7 days</h2><span class="xs mut"><i class="lg lg-b"></i>you bought <i class="lg lg-s"></i>you sold</span></div>' +
    '<svg class="det7" viewBox="0 0 ' + W + ' ' + H + '" preserveAspectRatio="none" aria-label="Price over the last 7 days">' + days + '<path class="ph" d="' + line('avgHighPrice') + '"/><path class="pl" d="' + line('avgLowPrice') + '"/>' + dots + '</svg>' +
    '<div class="row xs mut"><span>7 days ago</span><span><i class="lg lg-h"></i>sell price <i class="lg lg-l"></i>buy price</span><span>now</span></div>' +
    '<div class="detf">' + facts.map((f) => '<div><div class="xs mut">' + f[0] + '</div><div class="s"><b>' + f[1] + '</b></div><div class="xs mut">' + f[2] + '</div></div>').join('') + '</div></section>';
}
const _vItem61 = vItem;
vItem = function (key) {
  const h = _vItem61(key); if (S.simple || !key) return h;
  let id = 0; try { id = key[0] === 'r' ? outId(Engine.byKey(key)) : +key.slice(1); } catch (e) { return h; }
  let c = ''; try { c = itemDetailCard(id); } catch (e) { console.error(e); return h; }
  const i = h.indexOf('<section class="card swait"'), j = h.indexOf('<section class="card shide"'), k = h.lastIndexOf('<button class="btn ghost small sup');
  const at = i > 0 ? i : j > 0 ? j : k; return at > 0 ? h.slice(0, at) + c + h.slice(at) : h + c;
};
// 2. Home: profit by hour today, and each account's share
function todayHoursCard() {
  const t0 = new Date(); t0.setHours(0, 0, 0, 0); const s0 = t0 / 1000;
  const sales = allTx().filter((r) => r.s === 's' && r.pr != null && r.t >= s0);
  const by = Array(24).fill(0); sales.forEach((r) => { by[new Date(r.t * 1000).getHours()] += r.pr; });
  const tot = by.reduce((a, v) => a + v, 0), mx = Math.max(1, ...by.map(Math.abs)), W = 320, H = 70, bw = W / 24, nowH = new Date().getHours();
  const bars = by.map((v, i) => { const hgt = Math.abs(v) / mx * (H / 2 - 4); return '<rect class="' + (v >= 0 ? 'bp' : 'bn') + (i === nowH ? ' bnow' : '') + '" x="' + (i * bw + 1).toFixed(1) + '" y="' + (v >= 0 ? H / 2 - hgt : H / 2).toFixed(1) + '" width="' + (bw - 2).toFixed(1) + '" height="' + Math.max(v ? 1.5 : 0, hgt).toFixed(1) + '"><title>' + String(i).padStart(2, '0') + ':00 ' + FS(v) + '</title></rect>'; }).join('');
  const first = sales.length ? Math.min(...sales.map((r) => r.t)) : 0, hrs = first ? Math.max(1, (Date.now() / 1000 - first) / 3600) : 0;
  const best = by.indexOf(Math.max(...by));
  let acc = '';
  try { const l = acList(); if (l.length > 1) acc = '<div class="detacc">' + l.map((n) => { const v = acToday(n); return '<div class="row s"><span>' + avSvg(n, 18) + ' ' + esc(n) + '</span><b class="' + (v >= 0 ? 'g' : 'r') + '">' + FS(v) + '</b></div>'; }).join('') + '</div>'; } catch (e) { /* one account */ }
  return '<section class="card sdet"><div class="row"><h2>Today by the hour</h2><b class="' + (tot >= 0 ? 'g' : 'r') + '">' + FS(tot) + '</b></div>' +
    '<svg class="dethr" viewBox="0 0 ' + W + ' ' + H + '" preserveAspectRatio="none" aria-label="Profit for each hour today"><line class="mid" x1="0" y1="' + H / 2 + '" x2="' + W + '" y2="' + H / 2 + '"/>' + bars + '</svg>' +
    '<div class="row xs mut"><span>00:00</span><span>12:00</span><span>23:00</span></div>' +
    '<p class="xs mut" style="margin:4px 0 0">' + (sales.length ? sales.length + ' sales · ' + FS(tot / hrs) + ' an hour since your first sale today' + (by[best] > 0 ? ' · best hour ' + String(best).padStart(2, '0') + ':00 (' + FS(by[best]) + ')' : '') : 'No sales yet today.') + '</p>' + acc + '</section>';
}
const _vNow61b = vNow;
vNow = function () {
  const h = _vNow61b(); if (S.simple || nightOn()) return h;
  let c = ''; try { c = todayHoursCard(); } catch (e) { console.error(e); return h; }
  const i = h.indexOf('</section>'); return i > 0 ? h.slice(0, i + 10) + c + h.slice(i + 10) : h + c;
};
// 3. Trades: profit per item (count, wins, total, average hold time)
function itemTableCard() {
  const tx = allTx(), t0 = Date.now() / 1000 - 30 * 86400, rows = {};
  const buysBy = {}; tx.filter((r) => r.s === 'b').forEach((r) => { (buysBy[r.id] = buysBy[r.id] || []).push(r.t); });
  for (const r of tx) {
    if (r.s !== 's' || r.pr == null || r.t < t0) continue;
    const o = rows[r.id] || (rows[r.id] = { id: r.id, n: 0, w: 0, pr: 0, hold: [] }); o.n++; o.pr += r.pr; if (r.pr > 0) o.w++;
    const b = (buysBy[r.id] || []).filter((t) => t <= r.t && r.t - t < 7 * 86400); if (b.length) o.hold.push(r.t - Math.max(...b));
  }
  const list = Object.values(rows).sort((a, b) => b.pr - a.pr); if (!list.length) return '';
  const N = UI.tblAll ? list.length : 12, sum = list.reduce((a, r) => a + r.pr, 0);
  return '<section class="card sdet"><div class="row"><h2>Profit per item, 30 days</h2><b class="' + (sum >= 0 ? 'g' : 'r') + '">' + FS(sum) + '</b></div><div class="dett"><div class="dt-h xs mut"><span>Item</span><span>Sales</span><span>Won</span><span>Held</span><span>Profit</span></div>' +
    list.slice(0, N).map((r) => { const hd = r.hold.length ? r.hold.reduce((a, v) => a + v, 0) / r.hold.length / 60 : null; return '<a class="dt-r s" href="#/item/i' + r.id + '"><span class="dt-n">' + esc(Engine.name(r.id)) + '</span><span>' + r.n + '</span><span>' + Math.round(r.w / r.n * 100) + '%</span><span>' + (hd == null ? '–' : T(hd)) + '</span><b class="' + (r.pr >= 0 ? 'g' : 'r') + '">' + FS(r.pr) + '</b></a>'; }).join('') + '</div>' +
    (list.length > 12 ? '<button class="btn ghost small" data-act="tblAll">' + (UI.tblAll ? 'Show fewer' : 'Show all ' + list.length) + '</button>' : '') + '</section>';
}
ACT.tblAll = () => { UI.tblAll = !UI.tblAll; render(); };
const _vTrades61 = vTrades;
vTrades = function () { const h = _vTrades61(); if (S.simple) return h; let c = ''; try { c = itemTableCard(); } catch (e) { console.error(e); } return h + c; };
// 4. Discover: trades an hour, usual time to sell and the overnight edge under every row
let DET61 = false;
const _sRow61 = sRow;
sRow = function (o) {
  if (!DET61 || !o || !o.href || o.href.indexOf('#/item/') !== 0) return _sRow61(o);
  try {
    const key = o.href.slice(7), c = Engine.byKey(key); if (!c) return _sRow61(o);
    const id = outId(c), bits = [];
    if (c.vol >= 1) bits.push(F(c.vol) + ' trade/h'); else bits.push('under 1 trade/h');
    if (isFinite(c.sellMin) && c.sellMin > 0) bits.push('sells ~' + T(c.sellMin));
    const ov = (ovnCache() || { rows: [] }).rows.find((r) => r.id === id), nr = ((Night.st || {}).res || []).find((r) => r.id === id);
    if (ov) bits.push('night ' + (ov.edge >= 0 ? '+' : '') + ov.edge.toFixed(1) + '%'); else if (nr) bits.push('night dip ' + (nr.dip * 100).toFixed(1) + '%');
    if (bits.length) o = Object.assign({}, o, { s: o.s + '<span class="sr-d">' + bits.join(' · ') + '</span>' });
  } catch (e) { /* plain row */ }
  return _sRow61(o);
};
const _vDiscover61 = vDiscover;
vDiscover = function () { DET61 = !S.simple; try { return _vDiscover61(); } finally { DET61 = false; } };

// ======================= v62: colours. Losing = red; winning and better than the rest of the list = green; winning but average = yellow =======================
function pv62(t) {
  t = String(t || '').replace(/\/hr|each|\s/g, '');
  const m = t.match(/^([+\-\u2212]?)([\d.,]+)([kmb]?)/i); if (!m) return null;
  let v = parseFloat(m[2].replace(/,/g, '')); if (!isFinite(v)) return null;
  const u = m[3].toLowerCase(); v *= u === 'k' ? 1e3 : u === 'm' ? 1e6 : u === 'b' ? 1e9 : 1;
  return m[1] === '-' || m[1] === '\u2212' ? -v : v;
}
function colorFix() {
  const v = document.querySelector('#view'); if (!v) return;
  v.querySelectorAll('.g').forEach((el) => { if (el.children.length > 1) return; const x = pv62(el.textContent.trim()); if (x != null && x < 0) { el.classList.remove('g'); el.classList.add('r'); } });
  const groups = new Map();
  v.querySelectorAll('.pill.up, .pill.down').forEach((el) => { const g = el.closest('.slist, section, .card') || v; if (!groups.has(g)) groups.set(g, []); groups.get(g).push(el); });
  groups.forEach((els) => {
    const vals = els.map((el) => pv62(el.textContent.trim())), pos = vals.filter((x) => x != null && x > 0).sort((a, b) => a - b);
    const mid = pos.length >= 3 ? pos[Math.floor(pos.length / 2)] : 0;   /* the middle of this list: above it is green, the rest yellow */
    els.forEach((el, i) => { const x = vals[i]; if (x == null) return; el.classList.remove('up', 'down', 'mid'); el.classList.add(x < 0 ? 'down' : x === 0 || (pos.length >= 3 && x < mid) ? 'mid' : 'up'); });
  });
  /* the "other accounts are idle" tip goes under the header, not above it */
  const tip = v.firstElementChild, top = v.querySelector('.top');
  if (tip && top && tip.classList.contains('stip') && tip !== top && tip.nextElementSibling) top.after(tip);
}
const _tidy62 = tidyScreen;
tidyScreen = function () { _tidy62(); try { colorFix(); } catch (e) { console.error(e); } };
/* v62: in the full lists, an item too slow to finish in a buy-limit cycle showed 0: show its profit for one instead, and rank it by that */
const _picks62 = picks;
picks = function (cat, a, b) {
  const r = _picks62(cat, a, b); if (!ALLV || a) return r;
  let fixed = false;
  r.forEach((x) => { if (x.p && (!x.p.amt || !x.p.total) && x.c.profit) { x.p = Object.assign({}, x.p, { total: x.c.profit, amt: 1, one: true }); x.rk = x.c.odd ? x.c.plain : x.c.profit; fixed = true; } });
  const ks = curSorts(); if (!fixed || ks.length !== 1 || ks[0] !== 'profit') return r;
  return r.slice().sort((x, y) => rkOf(y) - rkOf(x));
};

// ======================= v63: the stay-ahead prices are THE prices. Lists, positions, combos and the top of every item use them; fast / predicted come second =======================
/* LITE = read only the price history already on the phone: a list of thousands of items never downloads anything */
let LITE = false;
const cached63 = (id, step, maxAge) => { const c = HCACHE[id + '|' + step]; return c && c.d && (!c.at || Date.now() - c.at < maxAge) ? c.d : null; };
const _hist563 = hist5;
hist5 = function (id) {
  if (!LITE) return _hist563(id);
  const d = cached63(id, '5m', 9e5); if (!d) return null; const now = Date.now() / 1000;
  return d.filter((x) => x.avgHighPrice && now - x.timestamp <= 3 * 3600).map((x) => ({ p: x.avgHighPrice, t: x.timestamp, v: x.highPriceVolume || 0 }));
};
const _raw563 = raw5;
raw5 = function (id) { return LITE ? cached63(id, '5m', 9e5) : _raw563(id); };
const _hist763 = hist7;
hist7 = function (id) { return LITE && !cached63(id, '1h', 1e12) ? null : _hist763(id); };
const SA63 = { k: '', b: new Map(), s: new Map(), c: new Map() };
function saMemo() {
  const k = Engine.st.at.latest + '|' + Engine.st.at.vol + '|' + ((Sync.cached() || {}).at || 0);
  if (SA63.k !== k) { SA63.k = k; SA63.b.clear(); SA63.s.clear(); SA63.c.clear(); }
  return SA63;
}
const hAt = (id) => { const a = HCACHE[id + '|5m'], b = HCACHE[id + '|1h']; return ((a && a.at) || 0) + '.' + ((b && b.at) || 0); };
function saGet(map, id, f) {
  const v = hAt(id), m = map.get(id); if (m && m.v === v) return m.p;
  const was = LITE; LITE = true; let p = null; try { p = f(); } finally { LITE = was; }
  map.set(id, { v, p }); return p;
}
/* the two prices to put in the GE */
function saBuyX(id) { return saGet(saMemo().b, +id, () => aheadBuy(+id)); }
function saSellX(id) { return saGet(saMemo().s, +id, () => { const t = sellTiers(+id, 0, 1); return aheadSell(+id, t && t.list ? t : null); }); }
function saBuy(id) { const a = saBuyX(id); return a ? a.p : (Engine.price(id) || {}).buy || 0; }
function saSell(id) { const a = saSellX(id); return a ? a.p : (Engine.price(id) || {}).sell || 0; }
/* a trade (flip, combo, set) with every part and the sale at the stay-ahead price. odd = the last sale was far above the usual price */
function AH(c) {
  if (!c || c.sa) return c;
  const memo = saMemo().c, v = c.outs.concat(c.ins).map((x) => (x.rune ? '' : hAt(x.id))).join(), m = memo.get(c.key);
  if (m && m.v === v) return m.r;
  let cost = (c.runeCost || 0) + (c.fee || 0), sell = 0, tx = 0;
  const ins = c.ins.map((x) => { if (x.rune) return x; const u = saBuy(x.id); cost += u * x.qty; return Object.assign({}, x, { unit: u, cost: u * x.qty }); });
  const outs = c.outs.map((o) => { const u = saSell(o.id), t = Engine.tax(u, o.id); sell += u * o.qty; tx += t * o.qty; return Object.assign({}, o, { unit: u, tax: t }); });
  const profit = sell - tx - cost, r = Object.assign({}, c, { sa: true, ins, outs, cost, sell, tax: tx, profit, plain: c.profit, plainSell: c.sell, roi: cost > 0 ? profit / cost : 0, odd: c.sell > 0 && sell > c.sell * 1.03 });
  memo.set(c.key, { v, r }); return r;
}
const _byKey63 = Engine.byKey;
Engine.byKey = function (key) { return AH(_byKey63(key)); };
const rkOf = (x) => (x.rk != null && x.c.odd ? x.rk : x.p.total);

/* one card line: what to buy at, what to sell at, profit each */
profRange = function (c) { const p = AH(c).profit; return '<b class="' + (p >= 0 ? 'g' : 'r') + '">' + FS(p) + '</b>'; };
function saRow(c0, pre) {
  const c = AH(c0), many = c.ins.filter((x) => !x.rune).length > 1;
  return '<span class="sa-line">' + (many ? 'Parts ' : 'Buy ') + '<b class="sa-p">' + F(c.cost) + '</b> &#8594; sell <b class="sa-p">' + F(c.sell) + '</b></span>' + pre + profRange(c) + ' each ' + speedTag(c.t1) + (c.odd ? ' · <span class="sa-odd">last sale unusually high</span>' : holdTag(c, ' · '));
}

/* the top of every item and combo: everything needed to place the offers, before anything else */
function saTop(key) {
  const c = Engine.byKey(key[0] === 'i' ? 'f' + key.slice(1) : key); if (!c || c.outs.length !== 1 && !c.outs.length) return '';
  const o = c.outs[0], id = o.id, combo = c.kind !== 'flip', parts = c.ins.filter((x) => !x.rune);
  const pz = combo ? null : posFor([id]), held = pz && pz.held ? pz.held : 0, paid = held ? pz.cost / held : 0;
  const mt = combo ? myTrade(c) : null, col = (v) => (v >= 0 ? 'g' : 'r'), pc = (v, base) => (base > 0 ? ' <span class="sa-pc">' + (v >= 0 ? '+' : '') + (v / base * 100).toFixed(1) + '%</span>' : '');
  const net = c.sell - c.tax, bx = combo ? null : saBuyX(id), sx = saSellX(id);
  const lim = limFor(combo ? c : null, id), left = c.limit ? (lim && lim.q ? Math.max(0, (lim.lim || 0) - lim.q) : null) : null;
  const s = liveSides(id) || {}, h = Engine.heat(c), mine = held ? net - paid : null;
  const big = held ? mine : c.profit, warn = [];
  const hl = holdOf(c); if (hl.k === 'n' && c.profit > 0) warn.push(hl.pk ? 'It paid in only ' + hl.pct + '% of the last hour' + (hl.ok ? '' : ', and not at the usual price') + '. The profit can be gone before your offers fill.' : 'At the usual prices this does not pay. The profit can be gone before your offers fill.');
  if (c.odd) warn.push('The last sale was unusually high. The usual sell price is about ' + full(Math.round(c.plainSell)) + ' (' + FS(c.plain) + ' each).');
  if (Math.max(ageMin(s.ht), ageMin(s.lt)) >= 60) warn.push('Old price: last bought ' + T(ageMin(s.ht)) + ' ago, last sold ' + T(ageMin(s.lt)) + ' ago. Do a price check first.');
  if (h && h.tag === 'crash') warn.push('The price is falling fast.'); else if (h && h.tag === 'lava') warn.push('Everyone is on it right now: the margin can close fast.');
  if (!held && c.profit < 0) warn.push('Loses money at these prices. Skip it for now.');
  let r = '<section class="card satop" aria-label="Stay ahead prices"><div class="row"><h2>Stay ahead</h2><span class="s">' + speedTag(c.t1) + '</span></div>' +
    '<div class="sa-two"><div><div class="xs mut">' + (combo ? 'Parts cost' : 'Buy at') + '</div><div class="sa-big">' + full(Math.round(c.cost)) + '</div></div><div><div class="xs mut">Sell at</div><div class="sa-big">' + full(Math.round(o.unit)) + '</div></div></div>' +
    '<div class="sa-pr"><span class="sa-v ' + col(big) + '">' + FS(big) + '</span>' + pc(big, held ? paid : c.cost) + '<span class="s mut">' + (held ? 'each on what you paid, after tax' : 'profit each, after tax') + '</span></div>';
  if (held) r += '<div class="line s"><span>You hold ' + full(Math.round(held * 100) / 100) + ' at ' + full(Math.round(paid)) + '</span><b class="num ' + col(mine) + '">' + (held > 1 ? 'total ' + FS(mine * held) : '') + '</b></div><div class="line s mut"><span>Buying more now</span><span class="num ' + col(c.profit) + '">' + FS(c.profit) + ' each</span></div>';
  const part = combo ? null : comboOf(id), pt = part ? myTrade(part.c) : null;   /* a part of a set you are building: what the finished set makes */
  if (pt) r += '<a class="line s sa-set" href="#/item/' + part.c.key + '"><span>Finish the ' + esc(part.c.name.replace(/ \(from .*\)$/, '')) + '</span><b class="num ' + col(pt.total) + '">' + FS(pt.total) + ' &#8250;</b></a>';
  if (mt && mt.bought.length) r += '<div class="line s"><span>With what you already paid</span><b class="num ' + col(mt.total) + '">' + FS(mt.total) + '</b></div>';
  if (combo && parts.length > 1) r += '<div class="sa-parts"><div class="xs mut">Buy offer for each part</div>' + parts.map((x) => '<div class="line s"><span>' + esc(Engine.name(x.id)) + (Math.abs(x.qty - 1) > 1e-6 ? ' x' + full(Math.round(x.qty * 100) / 100) : '') + '</span><b class="num">' + full(Math.round(x.unit)) + '</b></div>').join('') + '</div>';
  r += '<div class="sa-f"><div><div class="xs mut">Buy limit</div><b>' + (c.limit ? (left != null ? full(left) + ' of ' + full(lim.lim) + ' left' : full(c.limit)) : 'None') + '</b></div><div><div class="xs mut">Full limit</div><b class="' + col(c.profit) + '">' + (c.limit ? FS(c.profit * c.limit) : '–') + '</b></div><div><div class="xs mut">Last trade</div><b>' + T(Math.max(1, Math.min(ageMin(s.ht), ageMin(s.lt)))) + ' ago</b></div></div>';
  if (hl.pk && c.profit > 0) r += '<div class="line s"><span>Last hour</span><b class="num">paid ' + hl.pct + '% of the time, usually ' + FS(hl.med) + '</b></div>';
  if (warn.length) r += warn.map((w) => '<p class="s sa-w">' + w + '</p>').join('');
  const why = [bx && !held ? 'Buy: ' + bx.why : '', sx ? 'Sell: ' + sx.why : ''].filter(Boolean).join('. ');
  return r + (why ? '<p class="xs mut" style="margin:0">' + why + '.</p>' : '') + '</section>';
}
/* second place: the rushed prices, for when waiting is not an option */
fastBox = function (c) {
  let n = null; try { n = comboNums(c); } catch (e) { return ''; } if (!n || !isFinite(n.worst)) return '';
  const fs = typeof c.instantProfit === 'number' ? c.instantProfit : null;
  const box = (k, v, d) => '<div class="fb-c"><div class="xs mut">' + k + '</div><div class="num ' + (v >= 0 ? 'g' : 'r') + '">' + FS(v) + '</div><div class="xs soft">' + d + '</div></div>';
  return '<section class="card fastbox"><div class="row"><h2>If you are in a hurry</h2><span class="xs mut">per item</span></div><div class="fb">' + box('Stay ahead', c.profit, 'offers on both sides') + (fs != null ? box('Sell at once', fs, 'buy with offers, sell now') : '') + box('Fast trade', n.worst, 'buy now and sell now') + '</div></section>';
};
const cut63 = (h, start) => { const i = h.indexOf(start); if (i < 0) return [h, '']; const j = h.indexOf('</section>', i) + 10; return [h.slice(0, i) + h.slice(j), h.slice(i, j)]; };
const _vItem63 = vItem;
vItem = function (key) {
  let h = _vItem63(key); if (!key) return h;
  try {
    const top = saTop(key); if (!top) return h;
    const i = h.indexOf('<div class="stitle">');
    if (i >= 0) {
      h = h.replace(/<div class="sbig[^"]*">[^<]*<\/div><div class="s mut" style="margin-top:-6px">[\s\S]*?<\/div>/, '')   /* the predicted number that used to be on top */
        .replace(/<div class="grid3 sstats"><div><div class="xs mut">Buy at<\/div>[\s\S]*?Time<\/div><div class="num">[^<]*<\/div><\/div><\/div>/, '');
      h = cut63(h, '<section class="card sahead">')[0];
      const [a, fb] = cut63(h, '<section class="card fastbox">'); h = a;
      if (fb) { const t = h.indexOf('<section class="card stiers">'), b = h.indexOf('<div class="btns">'), at = t >= 0 ? t : b; h = at < 0 ? h + fb : h.slice(0, at) + fb + h.slice(at); }
      const j = h.indexOf('</div></div>', i) + 12; h = h.slice(0, j) + top + h.slice(j);
    } else { const j = h.indexOf('<section class="card livecard"'); h = j < 0 ? h : h.slice(0, j) + top + h.slice(j); }
  } catch (e) { console.error(e); }
  return h;
};
/* the first rows on screen: load their last 3 hours one by one, so the list shows the same price as the item page */
const WARM = { busy: false };
const nap63 = (ms) => new Promise((z) => (typeof MINI !== 'undefined' && MINI.w ? MINI.w : window).setTimeout(z, ms));
async function warm63(list) {
  if (WARM.busy || (!list && (document.hidden || !['now', 'discover'].includes(UI.route)))) return;
  const ids = list || []; if (!list) document.querySelectorAll('#view a.srow[href^="#/item/"]').forEach((a, n) => { if (n >= 8) return; const k = a.getAttribute('href').slice(7), c = k[0] === 'i' ? null : _byKey63(k); (c ? c.outs.concat(c.ins.filter((x) => !x.rune)).map((x) => x.id) : [+k.slice(1)]).forEach((i) => { if (!ids.includes(i)) ids.push(i); }); });
  const todo = ids.filter((i) => { const c = HCACHE[i + '|5m']; return !c || (c.at && !c.loading && Date.now() - c.at > 6e5); }).slice(0, 20); if (!todo.length) return;
  WARM.busy = true;
  try { for (const i of todo) { _hist563(i); await nap63(300); } await nap63(900); } finally { WARM.busy = false; }
  if (typeof drawMini === 'function') drawMini();
  if (['now', 'discover'].includes(UI.route) && !document.querySelector('.hm-pop, .acct-pop')) softRender();
}
const _tidy63 = tidyScreen;
tidyScreen = function () { _tidy63(); warm63().catch(() => {}); };

// ======================= v64: list or table view, and Mini: a small window that stays on top of the game (desktop) =======================
const isDesk = () => innerWidth >= 700 && matchMedia('(hover: hover) and (pointer: fine)').matches;
const TROUTES = ['now', 'discover', 'trades'];
const tview = () => S.lview === 'table' && TROUTES.includes(UI.route);
/* one table line. Same columns everywhere: item, buy, sell, profit each, time or amount, total */
const _sRow63 = sRow;
sRow = function (o) {
  const h = _sRow63(o); if (!tview() || !o.href) return h;
  try {
    const m = /^#\/item\/([a-z])(\d+)$/.exec(o.href); if (!m) return h;
    const P = innerWidth >= 900 ? (n) => full(Math.round(n)) : F, id = +m[2], pz = m[1] === 'i' ? posFor([id]) : null;
    let kind, buy, sell, each, mid, sub = '', tag = '', total = o.v, cls = o.cls || '';
    if (pz) {
      const off = pz.offers.find((x) => x.s === 'b'); kind = 'pos';
      buy = pz.held ? pz.cost / pz.held : off ? off.p : 0; sell = saSell(id); each = buy ? sell - Engine.tax(sell, id) - buy : null;
      mid = full(Math.round((pz.held || (off ? off.q : 0)) * 100) / 100);
      if (!pz.held) { total = off && sell ? FS(each * off.q) : '–'; cls = off && sell ? pillCls(each) : ''; sub = 'buy offer waiting' + stillTag(pz); }
    } else {
      const c = Engine.byKey(m[1] === 'i' ? 'f' + id : m[1] + id); if (!c) return h;
      const mine = /Your combos/.test(TCTX) ? combosNow().find((x) => x.c.key === c.key) : null;
      kind = mine ? 'combo' : 'pick'; buy = c.cost; sell = c.sell; each = c.profit; mid = mine ? (mine.missing.length ? mine.missing.length + ' to buy' : 'Ready') : '~' + T(c.t1);
      if (mine) sub = o.s; else { tag = kindTag(c); sub = c.odd ? '<span class="sa-odd">last sale unusually high</span>' : holdTag(c, ''); }
    }
    const nm = (/<div class="sr-t">([\s\S]*?)<\/div>/.exec(h) || [])[1] || esc(o.t), lim = (h.match(/<div class="sr-lim">[\s\S]*?<\/div>/g) || []).join('');
    return '<a class="srow trow" data-tk="' + kind + '" href="' + o.href + '"><div class="sr-l"><div class="sr-t">' + tag + nm + '</div>' + lim + (sub ? '<div class="sr-s">' + sub + '</div>' : '') + '</div>' +
      '<span class="tc">' + (buy ? P(buy) : '–') + '</span><span class="tc">' + (sell ? P(sell) : '–') + '</span><span class="tc tc-x ' + (each == null ? 'mut' : each >= 0 ? 'g' : 'r') + '">' + (each == null ? '–' : FS(each)) + '</span><span class="tc tc-x mut">' + mid + '</span><span class="pill ' + cls + '">' + total + '</span></a>';
  } catch (e) { console.error(e); return h; }
};
let TCTX = '';
const _comboRows63 = comboRows;
comboRows = function () { TCTX = 'Your combos'; try { return _comboRows63(); } finally { TCTX = ''; } };
const kindTag = (c) => '<span class="kt ' + (c.kind === 'flip' ? 'kt-f">Flip' : 'kt-c">Combine') + '</span> ';
const THEAD = { pick: ['Item', 'Buy', 'Sell', 'Each', 'Time', 'Total'], pos: ['Item', 'Paid', 'Sell at', 'Each', 'Amount', 'Profit'], combo: ['Item', 'Parts', 'Sell at', 'Each', 'Parts left', 'Your profit'] };
ACT.lview = (el) => { S.lview = el.dataset.v; S.listView = el.dataset.v === 'table' ? 'rows' : 'cards'; save(); render(); };
const viewSwitch = (act, cur) => '<div class="seg in vseg" role="group" aria-label="Show as">' + [['list', 'List'], ['table', 'Table']].map(([v, l]) => '<button class="' + (cur === v ? 'on' : '') + '" aria-pressed="' + (cur === v) + '" data-act="' + act + '" data-v="' + v + '">' + l + '</button>').join('') + '</div>';
const _tidy64 = tidyScreen;
tidyScreen = function () {
  _tidy64();
  const v = document.querySelector('#view'); if (!v) return;
  const tr = v.querySelector('.top .tr');
  if (tr && isDesk() && !tr.querySelector('.mini-btn')) { const b = document.createElement('button'); b.className = 'vm-btn mini-btn'; b.dataset.act = 'mini'; b.textContent = MINI.w ? 'Close mini' : 'Mini'; b.title = 'A small window that stays on top of the game'; tr.prepend(b); }
  const first = TROUTES.includes(UI.route) ? v.querySelector('a.srow') : null, tv = tview();
  document.body.classList.toggle('tview', !!first && tv); document.body.classList.remove('tcol');
  if (!first) return;
  let at = first; while (at.parentElement && at.parentElement !== v) at = at.parentElement;
  const sw = document.createElement('div'); sw.className = 'vsw'; sw.innerHTML = '<span class="xs mut">Show as</span>' + viewSwitch('lview', S.lview === 'table' ? 'table' : 'list'); at.before(sw);
  if (!tv) return;
  const done = new Set();
  v.querySelectorAll('a.trow').forEach((a) => { const p = a.parentElement; if (done.has(p) || p.tagName === 'DETAILS') return; done.add(p); const d = document.createElement('div'); d.className = 'trow thead xs mut'; d.innerHTML = THEAD[a.dataset.tk].map((t, i) => '<span class="' + (i === 0 ? '' : i === 3 || i === 4 ? 'tc tc-x' : 'tc') + '">' + t + '</span>').join(''); a.before(d); });
  /* wide screens: your trades on the left, the picks on the right */
  if (UI.route === 'now' && innerWidth >= 1200) {
    const secs = [...v.children].filter((s) => s.tagName === 'SECTION' && s.querySelector(':scope > a.trow')), mine = secs.filter((s) => /^Your (combos|positions)/.test((s.querySelector('h2') || {}).textContent || '')), rest = secs.filter((s) => !mine.includes(s));
    if (mine.length && rest.length) { const w = document.createElement('div'); w.className = 'tcols'; w.innerHTML = '<div class="tl"></div><div class="tr2"></div>'; secs[0].before(w); mine.forEach((s) => w.firstChild.append(s)); rest.forEach((s) => w.lastChild.append(s)); document.body.classList.add('tcol'); }
  }
};

// ---------- Mini ----------
const MINI = { w: null, prev: {}, at: 0, pip: false };
/* everything you are in right now: your offers, what you hold but have not listed, and the combos you are building */
function miniTrades() {
  const st = Sync.cached(); if (!st) return [];
  const combos = combosNow(), made = {};   /* a set you made: what its parts cost you, and how many you have parts for */
  combos.forEach((x) => { const t = myTrade(x.c), c = AH(x.c); if (x.missing.length || !t || t.total == null || c.outs.length !== 1) return; const hm = holdMap(); made[c.outs[0].id] = { cost: c.sell - c.tax - t.total, n: Math.min(...c.ins.filter((z) => !z.rune).map((z) => Math.floor(haveQty(z, hm) / z.qty + 1e-6))) }; });
  const hold = holdMap(), out = [], listed = {}, net = (p, id) => p - Engine.tax(p, id), nq = (q) => full(Math.round(q * 100) / 100);
  for (const o of st.open || []) {
    if (!(o.it > 0) || isHiddenPos(o.it)) continue;
    const id = o.it, b = o.s === 'b', k = offerCheck(o) || { cls: '', stall: 0 }, best = b ? saBuy(id) : saSell(id), left = Math.max(0, o.q - (o.g || 0)), h = hold[id], part = b ? comboOf(id) : null, sell = b ? saSell(id) : o.p, buy = b ? o.p : h ? h.paid : made[id] ? made[id].cost : 0;
    if (!b) listed[id] = (listed[id] || 0) + left;
    const front = b ? o.p >= best : o.p <= best, loss = b ? (part ? false : net(saSell(id), id) < best) : buy > 0 && net(best, id) < buy;
    let note = front ? 'In front' : k.cls === 'out' ? 'Others go first: ' + (b ? 'raise' : 'lower') + ' to ' + full(best) : 'Stay ahead price: ' + full(best);
    if (!front && loss) note += ' (no profit there)';
    if (k.stall) note += ' · no fill ' + T(k.stall);
    out.push({ key: 'i' + id, id: 'o' + o.i, n: Engine.name(id), tag: b ? 'Buying' : 'Selling', tc: b ? 'b' : 's', buy, sell: part ? 0 : sell, pr: part || !buy || !sell ? null : (net(sell, id) - buy) * o.q, q: nq(o.g || 0) + '/' + nq(o.q), note: (part ? 'Part of ' + esc(part.c.name.replace(/ \(from .*\)$/, '')) + ' · ' : '') + note, nc: front ? 'g' : k.cls === 'out' ? 'r' : 'mid' });
  }
  const inCombo = new Set(); combos.forEach((x) => x.real.forEach((y) => inCombo.add(y.id)));
  combos.forEach((x) => { const t = myTrade(x.c), c = AH(x.c), rd = !x.missing.length, oid = c.outs[0].id, more = rd && made[oid] ? made[oid].n - (listed[oid] || 0) : 0; if (rd && listed[oid] && more < 1) return; out.push({ key: c.key, id: c.key, n: c.name.replace(/ \(from .*\)$/, ''), tag: 'Combine', tc: 'c', buy: t && t.total != null ? c.sell - c.tax - t.total : c.cost, sell: c.sell, pr: t ? t.total : null, q: '', note: rd ? (listed[oid] ? 'Parts ready for ' + more + ' more' : 'Ready: make it and sell') : 'Still to buy: ' + x.missing.map((y) => esc(y.label.replace(/ \(.*\)$/, '')) + ' at ' + full(saBuy(y.id))).join(', '), nc: rd ? 'gold' : 'mut' }); });
  for (const x of st.hold || []) {
    const id = x.k, q = x.q - (listed[id] || 0); if (!(id > 0) || q <= 0 || inCombo.has(id) || isHiddenPos(id) || q * x.c < SMALL_POS) continue;
    const s = saSell(id); out.push({ key: 'i' + id, id: 'h' + id, n: Engine.name(id), tag: 'Holding', tc: 'h', buy: x.c, sell: s, pr: s ? (net(s, id) - x.c) * q : null, q: nq(q), note: 'Not for sale yet', nc: 'mut' });
  }
  return out;
}
function miniPicks(n) {
  return homePool(n).pool.slice(0, n).map((x) => { const c = AH(x.c), l = limFor(c, 0); return { key: c.key, id: 'p' + c.key, n: shortName(c), tag: c.kind === 'flip' ? 'Flip' : 'Combine', tc: c.kind === 'flip' ? 'f' : 'c', buy: c.cost, sell: c.sell, pr: c.profit, t1: c.t1, note: (x.extra && isRisky(x) ? '<span class="r">Riskier</span> · ' : '') + speedTag(c.t1) + (l && l.q ? ' · ' + limTag(l, '', true) : '') + (c.odd ? ' · <span class="sa-odd">last sale unusually high</span>' : ''), nc: 'mut' }; });
}
/* a number that lights up for a moment when it moves */
function mv(id, val, txt, cls) { const k = id, p = MINI.prev[k]; MINI.next[k] = val; return '<b class="mn ' + (cls || '') + (p != null && val != null && p !== val ? (val > p ? ' mup' : ' mdn') : '') + '">' + txt + '</b>'; }
function miniRow(x, table) {
  const a = '<a class="mr' + (table ? ' mt' : '') + '" data-mgo="' + x.key + '" href="#" title="Open in Coffer">', tag = '<span class="kt kt-' + x.tc + '">' + x.tag + '</span>', num = (v) => (v ? full(Math.round(v)) : '–');
  const buy = mv(x.id + 'b', x.buy, num(x.buy)), sell = mv(x.id + 's', x.sell, num(x.sell)), pr = mv(x.id + 'p', x.pr, x.pr == null ? '–' : FS(x.pr), x.pr == null ? 'mut' : x.pr >= 0 ? 'g' : 'r'), q = x.q ? ' <span class="mut">' + x.q + '</span>' : '';
  if (table) return a + '<span class="mt-n"><span class="mnm">' + esc(x.n) + q + '</span><small class="' + x.nc + '">' + tag + ' ' + x.note + '</small></span>' + buy + sell + pr + '</a>';
  return a + '<span class="ml1"><span class="mnm">' + tag + ' ' + esc(x.n) + q + '</span>' + pr + '</span><span class="ml2">' + (x.id[0] === 'r' ? 'Cost ' : 'Buy ') + buy + (x.sell ? ' &#8594; sell ' + sell : '') + (x.id[0] === 'p' ? ' <small class="ml3">' + x.note + '</small>' : '') + '</span>' + (x.id[0] === 'p' ? '' : '<small class="' + x.nc + '">' + x.note + '</small>') + '</a>';
}
function miniHtml() {
  const tb = S.mview === 'table', m = money(), s = stats(0), st = Sync.cached(), used = acOpen(acTrader()).length, slots = S.members ? 8 : 3, age = (Date.now() - Engine.st.at.latest) / 1000, hot = hotLive();
  MINI.next = {};
  const T1 = miniTrades(), P1 = miniPicks(S.mN || 8), hd = (c) => (tb ? '<div class="mr mt mh"><span>Item</span><span>' + c[0] + '</span><span>' + c[1] + '</span><span>' + c[2] + '</span></div>' : '');
  const h = '<header class="m-top"><div class="m-st"><span><small>Today</small><b class="' + (s && s.p < 0 ? 'r' : 'g') + '">' + (s ? FS(s.p) : '–') + '</b></span><span><small>Free GP</small><b>' + (m.stack ? F(m.free) : '–') + '</b></span><span><small>Free slots</small><b class="' + (used < slots ? 'gold' : '') + '">' + Math.max(0, slots - used) + ' of ' + slots + '</b></span></div>' + viewSwitch('mview', tb ? 'table' : 'list') + '</header>' +
    (hot ? '<a class="m-hot" data-mgo="' + hot.key + '" href="#"><b>DO NOT MISS</b> ' + (hot.how === 'Make' ? 'Make ' : 'Flip ') + esc(hot.n) + ' <b>' + FS(hot.tot || hot.pr) + '</b> <span id="m-hot">' + miniLeft(hot) + '</span></a>' : '') +
    (st && st.at && Date.now() / 1000 - st.at > 900 ? '<div class="m-warn">Your trades last updated ' + ago(Date.now() / 1000 - st.at) + '</div>' : '') +
    '<div class="m-body' + (tb ? ' m-tb' : '') + '"><section><h2>Your trades <span class="mut">' + T1.length + '</span></h2>' + (T1.length ? hd(['Buy', 'Sell', 'Profit']) + T1.map((x) => miniRow(x, tb)).join('') : '<p class="mut">' + (st ? 'Nothing bought or waiting.' : 'Waiting for your PC tracker.') + '</p>') + '</section>' +
    '<section><h2>Worth trading now</h2>' + (P1.length ? hd(['Buy', 'Sell', 'Each']) + P1.map((x) => miniRow(x, tb)).join('') : '<p class="mut">Nothing safe right now.</p>') + '</section></div>' +
    '<footer class="m-ft"><span><i class="dot ' + (age > 600 ? 'bad' : age > 180 ? 'old' : '') + '"></i> <span id="m-age">' + clkText() + '</span></span><span>Profit after tax, stay ahead prices</span></footer>';
  MINI.prev = MINI.next; return { h, ids: T1.concat(P1) };
}
const miniLeft = (x) => { const s = Math.max(0, Math.round(x.exp - Date.now() / 1000)); return Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0'); };
function drawMini() {
  const w = MINI.w; if (!w || w.closed) return;
  try {
    const d = w.document, el = d.getElementById('mini'); if (!el) return; const y = d.scrollingElement ? d.scrollingElement.scrollTop : 0, r = miniHtml();
    d.documentElement.className = document.documentElement.className; el.innerHTML = r.h; if (d.scrollingElement) d.scrollingElement.scrollTop = y; MINI.at = Date.now();
    const ids = []; r.ids.forEach((x) => { const c = x.key[0] === 'i' ? null : _byKey63(x.key); (c ? c.outs.concat(c.ins.filter((z) => !z.rune)).map((z) => z.id) : [+x.key.slice(1)]).forEach((i) => { if (i > 0 && !ids.includes(i)) ids.push(i); }); });
    warm63(ids).catch(() => {});   /* the same 3 hours of prices the item page uses */
  } catch (e) { console.error(e); }
}
function miniSetup(w) {
  const d = w.document; d.title = 'Coffer Mini'; d.documentElement.lang = 'en';
  const add = (t, o) => d.head.appendChild(Object.assign(d.createElement(t), o));
  add('meta', { name: 'viewport', content: 'width=device-width, initial-scale=1' });
  document.querySelectorAll('link[rel="stylesheet"]').forEach((l) => add('link', { rel: 'stylesheet', href: l.href }));
  d.body.className = 'mini'; d.body.innerHTML = '<div id="mini"></div>'; MINI.w = w; MINI.prev = {};
  d.addEventListener('click', (e) => {
    const v = e.target.closest('[data-act="mview"]'), g = e.target.closest('[data-mgo]');
    if (v) { S.mview = v.dataset.v; save(); drawMini(); const tb = S.mview === 'table'; try { if (tb ? w.innerWidth < 780 : w.innerWidth > 520) w.resizeTo(tb ? 860 : 400, w.outerHeight); } catch (x) { /* the browser kept the size */ } }
    else if (g) { e.preventDefault(); location.hash = '#/item/' + g.dataset.mgo; try { window.focus(); } catch (x) { /* it opens behind */ } }
  });
  w.addEventListener('pagehide', () => { if (MINI.w === w) { MINI.w = null; render(); } });
  /* a minimised main window sleeps, so Mini keeps the clock: prices every 30 seconds, trades every 20 seconds */
  w.setInterval(() => { if (document.hidden) refreshPrices(false); }, 30000);
  w.setInterval(() => { if (document.hidden) refreshSync(false); }, 20000);
  w.setInterval(() => {
    const a = d.getElementById('m-age'), t = d.getElementById('m-hot'), h = hotLive(); if (a) { a.textContent = clkText(); a.previousElementSibling.className = 'dot ' + clk().cls; }
    if (!!t !== !!h) drawMini(); else if (t) t.textContent = miniLeft(h);
  }, 1000);
  drawMini(); render();
}
ACT.mini = async () => {
  if (MINI.w && !MINI.w.closed) { MINI.w.close(); return; }
  const tb = S.mview === 'table', size = { width: tb ? 860 : 400, height: 620 };
  let w = null; MINI.pip = false;
  if ('documentPictureInPicture' in window) { try { w = await documentPictureInPicture.requestWindow(size); MINI.pip = true; } catch (e) { w = null; } }
  if (!w) w = window.open('', 'coffer-mini', 'popup,width=' + size.width + ',height=' + size.height);
  if (!w) return toast('Your browser blocked the Mini window. Allow pop-ups for Coffer and try again.');
  miniSetup(w); toast(MINI.pip ? 'Mini stays on top. Minimise this window, but keep it open.' : 'Mini is open. Keep this window open too. Use Chrome or Edge to keep Mini on top of the game.');
};
const _refP64 = refreshPrices; refreshPrices = async function (f) { await _refP64(f); drawMini(); };
const _refS64 = refreshSync; refreshSync = async function (f) { const a = (Sync.cached() || {}).at; await _refS64(f); if (MINI.w && (f || (Sync.cached() || {}).at !== a || Date.now() - MINI.at > 15000)) drawMini(); };
/* a new version never closes Mini by itself: the "New version ready" bar waits until you tap it */
const _chk64 = checkUpdate; checkUpdate = function (onOpen) { return _chk64(MINI.w ? false : onOpen); };

// ======================= v67: your local time next to the time of the prices, on every page =======================
// Two checks: when this app last loaded prices, and how old the newest real trade in them is (so a stuck price site shows too).
const FEED67 = { at: -1, t: 0 };
function feedNewest() {
  const L = Engine.st.latest, at = Engine.st.at.latest; if (!L || FEED67.at === at) return FEED67.t;
  let m = 0; for (const k in L) { const x = L[k]; if (x.highTime > m) m = x.highTime; if (x.lowTime > m) m = x.lowTime; }
  FEED67.at = at; FEED67.t = m; return m;
}
const hms67 = (ms) => { const d = new Date(ms), z = (n) => String(n).padStart(2, '0'); return z(d.getHours()) + ':' + z(d.getMinutes()) + ':' + z(d.getSeconds()); };
function clk() {
  const now = Date.now(), at = Engine.st.at.latest || 0, nt = feedNewest() * 1000, age = (now - at) / 1000, lag = (at - nt) / 1000;
  if (!at) return { cls: 'old', t: 'loading prices' };
  if (nt - now > 120000) return { cls: 'bad', t: 'this device\'s clock is behind' };
  if (age > 180) return { cls: age > 600 ? 'bad' : 'old', t: 'not refreshed since ' + hhmm(at / 1000) };
  if (lag > 420) return { cls: lag > 900 ? 'bad' : 'old', t: 'price site stuck at ' + hhmm(nt / 1000) };
  return { cls: '', t: 'prices ' + hms67(nt) };
}
const clkText = () => hms67(Date.now()) + ' · ' + clk().t;
liveLine = function () { const c = clk(); return '<button type="button" class="live ' + c.cls + '" data-act="clock" aria-label="Local time and price time"><span class="dot ' + c.cls + '"></span><span class="lt">' + clkText() + '</span></button>'; };
ACT.clock = () => {
  const c = clk(), v = Engine.st.at.vol;
  toast('Your time ' + hms67(Date.now()) + (c.cls ? ': ' + c.t : ': all fresh') + '. Prices loaded ' + hms67(Engine.st.at.latest) + ', newest trade in the game ' + hms67(feedNewest() * 1000) + (v ? ', hour averages ' + hhmm(v / 1000) : '') + '.');
};
let CLKTRY = 0;
setInterval(() => {
  if (document.hidden) return;
  const c = clk(), s = clkText();
  document.querySelectorAll('.live').forEach((l) => { const x = l.querySelector('.lt'); if (!x) return; x.textContent = s; const k = 'live ' + c.cls; if (l.className !== k) { l.className = k; l.querySelector('.dot').className = 'dot ' + c.cls; } });
  const at = Engine.st.at.latest; if (at && Date.now() - at > 90000 && Date.now() - CLKTRY > 20000) { CLKTRY = Date.now(); refreshPrices(false); }   /* missed a refresh: try again every 20 seconds */
}, 1000);
const _tidy67 = tidyScreen;
tidyScreen = function () {
  _tidy67();
  const top = document.querySelector('#view .top'); if (!top || document.querySelector('#view .liverow')) return;
  top.insertAdjacentHTML('afterend', '<div class="liverow' + (top.querySelector('.live') ? ' lr-m' : '') + '">' + liveLine() + '</div>');   /* phones: its own line, the header is too narrow */
};

// ======================= v67: Overnight combines. Buy the parts at night, sell the finished item the next day =======================
// Every combine worth 2m+: each past evening, offer 0.5% above that evening's price for every part, sell the finished item the next day at its average, after tax.
// Replayed 45 nights (Nov to Dec 2026) picking only from what was known each evening. At 80% over 30 nights, 1%+ margin and 300k+ a night: 293 picks, all parts filled 34% of the time, 86% of those made money, +1.65% after tax.
const OC_K = 'gpe-ovc2', OC = { run: false, done: 0, total: 0, tried: 0, c: undefined }, OC_MIN = 3e5, OC_REAL = 0.65;   /* least profit a night, and the share of the listed profit that replayed nights really made */
const ocPct = () => S.ocPct || 80, ocN = () => S.ocN || 30;
function ocCache() { if (OC.c === undefined) { try { OC.c = JSON.parse(localStorage.getItem(OC_K) || 'null'); } catch (e) { OC.c = null; } } return OC.c; }
const ocMed = (a) => { const s = a.slice().sort((x, y) => x - y); return s.length ? s[Math.floor(s.length / 2)] : 0; };
function ocDays(d) {   // one item, 6-hour history: the price that evening, the lowest and total trade of the night after it, and the next day's sale price
  const o = {};
  for (const x of d) {
    const t = new Date(x.timestamp * 1000), h = t.getHours(), k = new Date(t), night = h >= 20 || h < 8; if (h >= 20) k.setDate(k.getDate() + 1);
    const q = ymd(k), v = o[q] || (o[q] = { lo: 0, nv: 0, d: 0, dv: 0, l: 0, lv: 0, ev: 0 }), L = x.avgLowPrice, H = x.avgHighPrice;
    if (night) { if (L) { v.lo = v.lo ? Math.min(v.lo, L) : L; v.nv += x.lowPriceVolume; } continue; }
    if (H) { v.d += H * x.highPriceVolume; v.dv += x.highPriceVolume; }
    if (L) { v.l += L * x.lowPriceVolume; v.lv += x.lowPriceVolume; if (h >= 13) v.ev = L; }
  }
  for (const k in o) { const v = o[k]; v.s = v.dv ? v.d / v.dv : 0; v.ev = v.ev || (v.lv ? v.l / v.lv : 0); }
  return o;
}
const OC_UP = 1.005;   // offer 0.5% above the evening's price. Waiting for a cheaper price mostly fills when the item is falling, and those lost money
function ocBuild(r, i, A, days) {
  const opts = r.in.map(([w, q]) => (typeof w === 'string' ? Engine.COMP[w].src.map(([id, n]) => [id, q / n]) : [[w, q]]));
  const at = (id, k) => (A[id] && A[id][k]) || {}, rows = [], qn = [], qd = []; let fl = '', sell = 0;
  for (let j = 1; j < days.length; j++) {
    const e = days[j - 1], k = days[j]; let cost = r.fee || 0, get = 0, a = 1e9, b = 1e9, ok = true, fill = true;
    for (const o of opts) {
      let m = null; for (const [id, q] of o) { const p = at(id, e).ev * OC_UP; if (p && (!m || p * q < m.c)) m = { c: p * q, p, q, n: at(id, k) }; }
      if (!m) { ok = false; break; } cost += m.c; a = Math.min(a, (m.n.nv || 0) / m.q); if (!m.n.lo || m.n.lo > m.p) fill = false;
    }
    if (ok) for (const [id, q] of r.out) { const v = at(id, k); if (!v.s) { ok = false; break; } get += (v.s - Engine.tax(v.s, id)) * q; b = Math.min(b, v.dv / q); }
    rows.push(ok ? Math.round((get - cost) / 1000) : null); fl += ok && fill ? '1' : '0';
    if (ok) { qn.push(a); qd.push(b); sell = r.out.map(([id]) => Math.round(at(id, k).s)); }
  }
  if (!sell || rows.filter((x) => x != null).length < 7) return null;
  return { i, n: r.n, rows, fl, os: sell, v: Math.max(1, Math.floor(Math.min(ocMed(qn.slice(-30)), ocMed(qd.slice(-30))) * 0.15)) };   /* about one in seven of what trades */
}
async function ocLoad() {
  if (OC.run || OVN_RUN || !Engine.st.recipes || !Engine.st.latest || Date.now() - OC.tried < 6e5) return;
  OC.run = true; OC.tried = Date.now();
  try {
    const pr = (id) => { const l = Engine.st.latest[id] || {}; return l.low || l.high || 0; };
    const list = Engine.st.recipes.map((r, i) => ({ r, i })).filter((x) => !x.r.k && !x.r.off && x.r.out.reduce((a, o) => a + pr(o[0]) * o[1], 0) >= 2e6);
    const ids = new Set(); list.forEach(({ r }) => r.in.concat(r.out).forEach(([w]) => (typeof w === 'string' ? Engine.COMP[w].src.forEach((s) => ids.add(s[0])) : ids.add(w))));
    OC.total = ids.size; OC.done = 0; let bad = 0; const A = {}, all = new Set(), today = ymd(new Date());
    for (const id of ids) {
      try { A[id] = ocDays(await Engine.series(id, '6h')); Object.keys(A[id]).forEach((k) => all.add(k)); } catch (e) { bad++; }
      OC.done++; await new Promise((z) => setTimeout(z, 200));   /* gentle on the price site */
    }
    if (bad > ids.size * 0.1) return;   /* the site did not answer: keep the last good list, try again in 10 minutes */
    const days = [...all].filter((k) => k < today).sort().slice(-61);
    OC.c = { at: Date.now(), day: today, sets: list.map(({ r, i }) => ocBuild(r, i, A, days)).filter(Boolean) };
    try { localStorage.setItem(OC_K, JSON.stringify(OC.c)); } catch (e) { /* storage full: kept until the app closes */ }
  } finally { OC.run = false; if (UI.route === 'now') softRender(); }
}
function ocRate(s, n) {
  let c = 0, w = 0, f = 0; for (let j = Math.max(0, s.rows.length - n); j < s.rows.length; j++) if (s.rows[j] != null) { c++; if (s.rows[j] > 0) w++; if (s.fl[j] === '1') f++; }
  return { n: c, w, f, r: c ? w / c : 0 };
}
// tonight's numbers from live prices: the offer for each part, a careful profit and the sell price that gives it
function ocLive(s, r) {
  const L = Engine.st.latest || {}, V6 = Engine.st.v6 || {}, V24 = Engine.st.v24 || {}, off = (id) => { const p = (V6[id] || {}).avgLowPrice || (V24[id] || {}).avgLowPrice || (L[id] || {}).low; return p ? Math.ceil(p * OC_UP) : 0; };
  const parts = r.in.map(([w, q]) => (typeof w === 'string' ? Engine.COMP[w].src.map(([id, n]) => ({ id, q: q / n })) : [{ id: w, q }]).map((x) => Object.assign(x, { p: off(x.id) })).filter((x) => x.p).sort((x, y) => x.p * x.q - y.p * y.q)[0]);
  if (parts.some((x) => !x)) return null;
  const cost = parts.reduce((t, x) => t + x.p * x.q, r.fee || 0); let gross = 0, net = 0;
  r.out.forEach(([id, q], j) => { const p = (V24[id] || {}).avgHighPrice || s.os[j]; gross += p * q; net += (p - Engine.tax(p, id)) * q; });
  const each = Math.round(Math.min(net - cost, ocMed(s.rows.filter((x) => x != null).slice(-14)) * 1000));   /* never more than a normal night really made */
  const lim = Math.min(...parts.map((x) => (Engine.limit(x.id) ? Math.floor(Engine.limit(x.id) / x.q) : 1e9)));
  return { parts, cost: Math.round(cost), each, sell: Math.round(gross * (cost + each) / net), fee: r.fee || 0, lv: r.lv || '', q: Math.max(1, Math.min(s.v, lim, 15)) };
}
function ocRows() {
  const c = ocCache(); if (!c) return null;
  const rec = Engine.st.recipes || [];
  const all = c.sets.map((s) => {
    const r = rec[s.i], z = r && r.n === s.n ? ocLive(s, r) : null; if (!z) return null;
    const a = ocRate(s, ocN()), b = ocRate(s, 14);
    const why = z.each <= 0 ? 'loses at tonight\'s prices' : z.each * z.q < OC_MIN ? 'under 300k a night' : z.each < z.cost * 0.01 ? 'margin under 1%' : a.n < ocN() / 2 ? 'too few sales to judge' : a.r * 100 < ocPct() - 0.01 ? 'won too few nights' : b.r < 0.5 ? 'losing lately' : '';
    return Object.assign({ a, b, why, total: z.each * z.q }, s, z);
  }).filter(Boolean).sort((x, y) => y.total - x.total);
  return { at: c.at, good: all.filter((x) => !x.why), rest: all.filter((x) => x.why) };
}
function ocPlan(good) {   // what tonight's free GP and free slots can hold, best first
  const m = money(); let left = m.stack ? m.free : 0, sl = Math.max(0, (S.members ? 8 : 3) - acOpen(acTrader()).length), used = 0, win = 0; const t = [];
  if (!(left > 0)) return '';
  if (!sl) return '<p class="s" style="margin:8px 0 0">All your GE slots are taken. Free some to buy parts tonight.</p>';
  for (const x of good) { const q = Math.min(x.q, Math.floor(left / x.cost)); if (q < 1 || x.parts.length > sl) continue; left -= q * x.cost; used += q * x.cost; win += q * x.each; sl -= x.parts.length; t.push(q + ' x ' + x.n); }
  return t.length ? '<p class="s oc-plan">With your free ' + F(m.free) + ' tonight: <b>' + esc(t.join(', ')) + '</b>. Uses ' + F(used) + ', about <b class="g">' + FS(win * OC_REAL) + '</b> if every offer fills. On most nights only some do.</p>' : '<p class="s mut" style="margin:8px 0 0">None fits your free ' + F(m.free) + ' and free slots right now.</p>';
}
const ocName = (id) => Engine.name(id).replace(/ \(damaged\)/, ' (dmg)');
function ocRow(x) {
  const dots = x.rows.slice(-14).map((v) => '<i class="' + (v == null ? '' : v > 0 ? 'w' : 'l') + '"></i>').join('');
  return '<a class="bc-r oc-r" href="#/item/r' + x.i + '"><span class="bc-n">' + (x.q > 1 ? x.q + ' x ' : '') + esc(x.n) +
    '<small class="oc-w"><b class="' + (x.why ? 'mut' : 'g') + '">Won ' + x.a.w + ' of ' + x.a.n + ' nights (' + Math.round(x.a.r * 100) + '%)</b><span>all parts filled ' + x.a.f + '</span>' + (x.why ? ' <b class="r">' + x.why + '</b>' : '') + '<span class="oc-d" role="img" aria-label="Last 14 nights: won ' + x.b.w + ' of ' + x.b.n + '">' + dots + '</span></small>' +
    '<small>Buy parts ' + F(x.cost) + ' tonight · sell ' + F(x.sell) + ' tomorrow</small>' +
    '<small>' + esc(x.parts.map((p) => (p.q !== 1 ? full(Math.round(p.q * 100) / 100) + ' x ' : '') + ocName(p.id) + ' ' + F(p.p)).join(' + ') + (x.fee ? ' + fee ' + F(x.fee) : '')) + (x.lv ? ' · needs ' + esc(x.lv) : '') + '</small></span>' +
    '<b class="' + (x.each > 0 ? 'g' : 'r') + '">' + FS(x.total) + (x.q > 1 ? '<small class="oc-e">' + FS(x.each) + ' each</small>' : '') + '</b></a>';
}
function ocCard() {
  const c = ocCache(), T0 = 'Overnight combines', open = !!(UI.fold && UI.fold[T0]);
  if (!c || c.day !== ymd(new Date()) || Date.now() - c.at > 12 * 36e5) setTimeout(() => { ocLoad().catch((e) => console.error(e)); }, 2500);
  if (!c) return '<section class="card sovn soc"><div class="row"><h2>' + T0 + '</h2></div><p class="s mut">Checking 60 nights of prices for every big combine. This takes about a minute the first time.</p></section>';
  const R = ocRows(), g = R.good, best = g[0];
  const chips = (l, act, vals, cur, u, end) => '<div class="oc-c"><span class="xs mut">' + l + '</span>' + vals.map((v) => '<button type="button" class="chip' + (v === cur ? ' on' : '') + '" data-act="' + act + '" data-v="' + v + '" aria-pressed="' + (v === cur) + '">' + v + u + '</button>').join('') + (end ? '<span class="xs mut">' + end + '</span>' : '') + '</div>';
  return '<details class="card sfold sovn soc"' + (open ? ' open' : '') + ' ontoggle="UI.fold=UI.fold||{};UI.fold[\'' + T0 + '\']=this.open"><summary><div class="row"><h2>' + T0 + '</h2><span class="s">' + (best ? '<b class="gold">' + g.length + '</b> worth it · best <b class="g">' + FS(best.total) + '</b>' : 'none right now') + '</span></div></summary>' +
    '<p class="xs mut" style="margin:6px 0 8px">Put your idle GP to work: buy the parts at night (20:00 to 08:00), combine, sell the next day. Offers can be lower than Stay ahead, because you have all night. Profit is after tax.</p>' +
    chips('Won at least', 'ocPct', [60, 70, 80, 90], ocPct(), '%') + chips('of the last', 'ocN', [14, 30, 60], ocN(), '', 'nights') +
    ocPlan(g) + (g.length ? g.map(ocRow).join('') : '<p class="s mut">No combine passes. Try a lower percentage.</p>') +
    (R.rest.length ? '<button type="button" class="btn ghost small" style="margin-top:10px" data-act="ocAll" aria-expanded="' + !!UI.ocAll + '">' + (UI.ocAll ? 'Hide the ones left out' : 'Show the ' + R.rest.length + ' left out, and why') + '</button>' + (UI.ocAll ? R.rest.map(ocRow).join('') : '') : '') +
    '<p class="xs mut" style="margin:8px 0 0">Offers are 0.5% above tonight\'s going price. Won = it would have made money with every part bought. Replaying 45 past nights at 80%, all parts filled about 1 night in 3, 86% of those made money, and they made about two thirds of the profit listed here. If a part does not fill, leave its offer in or sell the parts you got. Past nights are no promise. Checked ' + T(Math.round((Date.now() - R.at) / 60000)) + ' ago.</p></details>';
}
Object.assign(ACT, {
  ocPct: (el) => { S.ocPct = +el.dataset.v; save(); render(); },
  ocN: (el) => { S.ocN = +el.dataset.v; save(); render(); },
  ocAll: () => { UI.ocAll = !UI.ocAll; render(); }
});
const _ovn67 = overnightCard;
overnightCard = function () { let h = ''; try { h = ocCard(); } catch (e) { console.error(e); } return h + _ovn67(); };
const _vNight67 = vNightHome;
vNightHome = function () { UI.fold = UI.fold || {}; if (UI.fold['Overnight combines'] == null) UI.fold['Overnight combines'] = true; return _vNight67(); };

// ======================= v74: does the profit hold? Your PC measures every trade over the last hour; without it, the usual price decides =======================
/* k: 'y' paid nearly all of the last hour and pays at the usual price too, 'n' may be gone soon, '' in between. Nothing is hidden, only marked and ordered. */
function holdOf(c) {
  if (!c || c.cat === 'skilling') return { k: '' };
  const p = Sync.pk, e = p && Date.now() / 1000 - p.at < 1500 ? p.st[c.key] : null, usual = c.sa ? c.plain : c.profit;
  if (e) return { pk: true, med: e[0], pct: e[1], ok: !!e[2], k: e[1] >= 90 && e[2] ? 'y' : e[1] < 60 || !e[2] ? 'n' : '' };
  return { k: usual <= 0 ? 'n' : '' };
}
const holdRank = (c) => ({ y: 2, '': 1, n: 0 }[holdOf(AH(c)).k]);
function holdTag(c, pre) { const h = holdOf(c); if (c.profit <= 0) return ''; return h.k === 'y' ? pre + '<span class="sa-hold">held all hour</span>' : h.k === 'n' ? pre + '<span class="sa-odd">may not last</span>' : ''; }
let HREC = { at: -1, v: [] };
function holdRecs() { const t = Engine.st.at.latest + Engine.st.at.vol; if (HREC.at !== t) HREC = { at: t, v: Engine.allRecipes(true) }; return HREC.v; }
/* an open buy offer: does it still pay at the price you offered? As a flip, or as a part of a set or combo. The best way counts. */
/* the other parts are already on order above their Stay ahead price: that comes off the same profit */
function overPaid(c, id) { const op = (Sync.cached() || {}).open || []; return c.ins.reduce((a, x) => { if (x.rune || x.id === id) return a; const f = op.find((y) => y.it === x.id && y.s === 'b'); return a + (f ? Math.max(0, f.p - x.unit) * x.qty : 0); }, 0); }
function stillPays(o) {
  const id = o.it, sell = saSell(id); let best = sell ? { v: sell - Engine.tax(sell, id) - o.p, as: '', c: Engine.byKey('f' + id) } : null;
  for (const c0 of holdRecs()) {
    if (c0.cat === 'skilling' || c0.hidden || c0.type === 'disassembly' && c0.outs.length > 1) continue;
    const x0 = c0.ins.find((x) => x.id === id); if (!x0) continue;
    const c = AH(c0), x = c.ins.find((y) => y.id === id), v = (c.profit - overPaid(c, id) + (x.unit - o.p) * x.qty) / x.qty;
    if (!best || v > best.v) best = { v, as: shortName(c0), c };
  }
  return best;
}
function stillText(o) {
  let s = null; try { s = stillPays(o); } catch (e) { return ''; } if (!s) return '';
  return s.v > 0 ? '<span class="sa-hold">still pays ' + FS(s.v) + ' each' + (s.as ? ' in ' + esc(s.as) : '') + '</span>' : '<span class="r">no longer pays: ' + FS(s.v) + ' each</span>';
}
function stillLine(o) { const t = stillText(o); return t ? '<br>' + t : ''; }
function stillTag(pz) { const o = pz && pz.offers.find((x) => x.s === 'b'), t = o ? stillText(o) : ''; return t ? ' · ' + t : ''; }
Sync.onPk = () => softRender(30);
// v75: the simulation account is gone. Forget its saved copy, and send an old link to Home
try { localStorage.removeItem('gpe-sim'); localStorage.removeItem('gpe-simtab'); } catch (e) { /* private mode */ }
if (/^#\/sim\b/.test(location.hash)) location.replace('#/now');
