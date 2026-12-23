// Coffer price engine.
// Live prices: OSRS Wiki real-time prices API (https://prices.runescape.wiki), fed by RuneLite players.
//   latest = last instant-buy (high) and instant-sell (low) price of every item
//   5m = average prices of the last 5 minutes (freshest realistic price, refreshed every minute)
//   1h / 6h / 24h = average prices and trade counts, used for trade times and trends
'use strict';
const Engine = (() => {
  const API = 'https://prices.runescape.wiki/api/v1/osrs';
  const SHARE = 0.25;          // you can expect to get about 1 in 4 of the trades at your price
  const MIN_SIDE_MIN = 2;      // even liquid items take a couple of minutes per side
  const st = { map: {}, latest: {}, v5: {}, v1: {}, v6: {}, v24: {}, recipes: [], at: { latest: 0, vol: 0, map: 0 } };
  const COMP = {
    A: { label: 'Armadylean plates', src: [[11826, 1], [11830, 3], [11828, 4]] },
    B: { label: 'Bandosian components', src: [[11834, 2], [11832, 3]] },
    C: { label: 'Crystal shards', src: [[23956, 250], [23959, 150]] }
  };

  async function getJSON(path) {
    const r = await fetch(API + '/' + path, { cache: 'no-store' });
    if (!r.ok) throw new Error('Price feed ' + path + ': ' + r.status);
    return r.json();
  }

  async function loadMapping() {
    try {
      const c = JSON.parse(localStorage.getItem('gpe-map') || 'null');
      if (c && Date.now() - c.at < 864e5) { st.map = c.items; st.at.map = c.at; return; }
    } catch (e) { /* refetch */ }
    const list = await getJSON('mapping');
    const items = {};
    for (const it of list) items[it.id] = [it.name, it.limit || 0, it.members ? 1 : 0, it.value || 0];
    st.map = items; st.at.map = Date.now();
    try { localStorage.setItem('gpe-map', JSON.stringify({ at: st.at.map, items })); } catch (e) { /* storage full: keep in memory */ }
  }
  async function loadRecipes() { st.recipes = await (await fetch('data/recipes.json')).json(); }
  async function refreshLatest() {
    const [l, f] = await Promise.all([getJSON('latest'), getJSON('5m').catch(() => null)]);
    st.latest = l.data; if (f && f.data) { st.v5 = f.data; st.at.v5 = (f.timestamp || 0) * 1000; } st.at.latest = Date.now();
  }
  async function refreshVolumes() {
    const [a, b, c] = await Promise.all([getJSON('1h'), getJSON('6h'), getJSON('24h')]);
    st.v1 = a.data; st.v6 = b.data; st.v24 = c.data; st.at.vol = Date.now();
  }
  async function series(id, step) { return (await getJSON('timeseries?id=' + id + '&timestep=' + step)).data || []; }
  async function init() { await Promise.all([loadMapping(), loadRecipes(), refreshLatest(), refreshVolumes()]); }

  const name = (id) => (st.map[id] ? st.map[id][0] : 'Item ' + id);
  const limit = (id) => (st.map[id] ? st.map[id][1] : 0);
  const members = (id) => (st.map[id] ? st.map[id][2] === 1 : true);
  // GE tax: 2% of the price each (rounded down), at most 5m each; nothing under 50 gp, and nothing on the items the game lists as tax-free (from the OSRS Wiki list)
  const NOTAX = ['old school bond', 'energy potion', 'bronze arrow', 'bronze dart', 'iron arrow', 'iron dart', 'mind rune', 'steel arrow', 'steel dart', 'bass', 'bread', 'cake', 'cooked chicken', 'cooked meat', 'herring', 'lobster', 'mackerel', 'meat pie', 'pike', 'salmon', 'shrimps', 'tuna', 'ardougne teleport', 'camelot teleport', 'civitas illa fortis teleport', 'falador teleport', 'games necklace(8)', 'kourend castle teleport', 'lumbridge teleport', 'ring of dueling(8)', 'teleport to house', 'varrock teleport', 'chisel', 'gardening trowel', 'glassblowing pipe', 'hammer', 'needle', 'pestle and mortar', 'rake', 'saw', 'secateurs', 'seed dibber', 'shears', 'spade', 'watering can'];
  let noTaxIds = null, noTaxAt = 0;
  const taxFree = (id) => {
    if (!id || !st.map) return false;
    if (!noTaxIds || noTaxAt !== st.at.map) {
      noTaxIds = new Set(); noTaxAt = st.at.map;
      for (const k in st.map) { const n = String(st.map[k][0]).toLowerCase(); if (NOTAX.includes(n) || (n.startsWith('energy potion(')) || n === 'watering can(0)') noTaxIds.add(+k); }
    }
    return noTaxIds.has(+id);
  };
  // Old school bond: no GE tax, but a bond bought on the GE arrives untradeable and costs 10% of the bond price to make tradeable again before you can resell it (OSRS Wiki)
  const BOND = 13190;
  const tax = (p, id) => (+id === BOND ? Math.ceil(p * 0.1) : p < 50 || taxFree(id) ? 0 : Math.min(Math.floor(p * 0.02), 5e6));
  const isRune = (id) => (id >= 554 && id <= 566) || id === 2357 || id === 1759;   // runes, plus gold bar and ball of wool: cheap extras, not parts to track

  // One item's prices. buy/sell are the realistic prices: no cheaper buy than the hour's average
  // instant-sell price, no higher sale than the hour's average instant-buy price, so one lucky trade
  // never makes a flip look better than it is.
  function price(id) {
    const p = st.latest[id];
    if (!p || p.low == null || p.high == null) return null;
    const now = Date.now() / 1000, h = st.v1[id] || {}, s = st.v6[id] || {}, d = st.v24[id] || {}, f = st.v5[id] || {};
    // realistic offer prices: the last 5 minutes when enough traded, else the last hour, kept inside the live spread
    const avgL = f.avgLowPrice && f.lowPriceVolume >= 2 ? f.avgLowPrice : h.avgLowPrice, avgH = f.avgHighPrice && f.highPriceVolume >= 2 ? f.avgHighPrice : h.avgHighPrice;
    let buy = p.low, sell = p.high;
    if (avgL) buy = Math.max(p.low, Math.min(avgL, p.high));
    if (avgH) sell = Math.min(p.high, Math.max(avgH, p.low));
    // never price a sale off a short spike: cap it at the 6-hour (or 1-hour) average instant-buy price
    const capH = s.avgHighPrice || h.avgHighPrice, rawSell = sell;
    // backtested 15 days: pricing the sale a little under the 6-hour average wins far more often than the top
    if (capH) sell = Math.max(p.low, Math.min(sell, Math.round(capH * 0.994)));
    const low6v = s.avgLowPrice || null;
    const fall = !!((avgH && capH && avgH < capH * 0.99) || (low6v && buy < low6v * 0.985));   // price heading down
    const chase = !!(low6v && buy > low6v * 1.004);   // buying above its usual low = buying into a jump
    const perHour = (a, b) => 0.5 * (a || 0) + 0.5 * ((b || 0) / 6);
    const hv = perHour(h.highPriceVolume, s.highPriceVolume), lv = perHour(h.lowPriceVolume, s.lowPriceVolume);
    const ageL = now - (p.lowTime || 0), ageH = now - (p.highTime || 0);
    return { id, low: p.low, high: p.high, buy, sell, hv, lv, vol: hv + lv,
      avgLow: avgL || null, avgHigh: avgH || null, v5m: (f.highPriceVolume || 0) + (f.lowPriceVolume || 0), age: Math.max(ageL, ageH), fresh: Math.min(ageL, ageH),
      v1h: (h.highPriceVolume || 0) + (h.lowPriceVolume || 0), v24h: ((d.highPriceVolume || 0) + (d.lowPriceVolume || 0)) / 24,
      low24: d.avgLowPrice || null, high24: d.avgHighPrice || null,
      v6h: ((s.highPriceVolume || 0) + (s.lowPriceVolume || 0)) / 6, high6: s.avgHighPrice || null, low6: s.avgLowPrice || null,
      rawSell, spike: capH ? Math.max(p.high, f.avgHighPrice || 0) / capH : 1, fall, chase,
      floor: Math.min(p.low, s.avgLowPrice || p.low, d.avgLowPrice || p.low) };
  }

  const sideMin = (ratePerHour) => (ratePerHour > 0 ? Math.max(MIN_SIDE_MIN, 60 / ratePerHour) : Infinity);

  function bestComp(key) {
    let best = null;
    for (const [id, n] of COMP[key].src) {
      const p = price(id); if (!p) continue;
      const per = p.buy / n;
      if (!best || per < best.per) best = { per, id, n, p };
    }
    return best;
  }

  // A recipe: buy the inputs, make or combine, sell the outputs. All numbers are per one recipe.
  function calcRecipe(r, idx) {
    if (r.off) return null;   // not possible in the game (kept so saved keys stay the same)
    const ins = [], outs = [];
    let cost = 0, costHigh = 0, stuck = 0, buyRate = Infinity, lim = Infinity, maxAge = 0, buyMin = 0, runeCost = 0;
    for (const [what, q] of r.in) {
      let p, k, id, label;
      if (typeof what === 'string') {
        const b = bestComp(what); if (!b) return null;
        p = b.p; id = b.id; k = q / b.n; label = COMP[what].label + ' x' + q + ' (buy ' + name(id) + ', it gives ' + b.n + ')';
      } else {
        p = price(what); if (!p) return null;
        id = what; k = q; label = name(id) + (q !== 1 ? ' x' + q : '');
      }
      const c = p.buy * k;
      cost += c; costHigh += p.high * k;
      stuck += c - k * (p.low - tax(p.low, id));
      maxAge = Math.max(maxAge, p.age);
      if (!isRune(id)) {
        const rate = SHARE * p.lv / k;
        buyRate = Math.min(buyRate, rate);
        buyMin = Math.max(buyMin, sideMin(rate));
      }
      const l = limit(id); if (l) lim = Math.min(lim, Math.floor(l / k));
      if (isRune(id)) runeCost += c;
      ins.push({ id, label, qty: k, unit: p.buy, cost: c, p, rune: isRune(id), comp: typeof what === 'string' ? what : null, compQty: typeof what === 'string' ? q : 0 });
    }
    let sell = 0, taxE = 0, instant = 0, sellRate = Infinity, sellMin = 0;
    for (const [id, q] of r.out) {
      const p = price(id); if (!p) return null;
      sell += p.sell * q; taxE += tax(p.sell, id) * q; instant += (p.low - tax(p.low, id)) * q;
      maxAge = Math.max(maxAge, p.age);
      const rate = SHARE * p.hv / q;
      sellRate = Math.min(sellRate, rate); sellMin = Math.max(sellMin, sideMin(rate));
      outs.push({ id, label: name(id) + (q !== 1 ? ' x' + q : ''), qty: q, unit: p.sell, tax: tax(p.sell, id), p });
    }
    if (r.fee) { cost += r.fee; costHigh += r.fee; }   // GP paid to an NPC (e.g. Voidwaker 500k)
    // skilling: minutes of play per item made (game tick = 0.6s; tk ticks per action, pa items per action)
    const tk = r.tk || r.k, pa = r.pa || 10, playEach = r.k > 0 ? tk * 0.6 / pa / 60 : 0;
    const craftMin = r.k > 0 ? playEach : 0.5;
    const rate = Math.min(buyRate, sellRate);
    const profit = sell - taxE - cost;
    return {
      key: 'r' + idx, idx, kind: 'recipe', cat: r.k > 0 ? 'skilling' : 'combine', type: r.t, name: r.n, ammo: r.k > 0, ins, outs, runeCost,
      finishNow: sell - taxE - costHigh, fee: r.fee || 0, playEach, req: r.lv || '', how: r.hw || '', act: r.k,
      cost, costHigh, sell, tax: taxE, profit, instantProfit: instant - cost, stuck: Math.max(0, stuck),
      worst: cost - outs.reduce((a, o) => a + (o.p.floor - tax(o.p.floor, o.id)) * o.qty, 0),
      risky: r.k > 0 ? null : oldWhy(maxAge, riskWhy(ins.some(x => x.p.chase && x.cost > cost * 0.25), outs.some(o => o.p.fall), sell - taxE - cost, cost - outs.reduce((a, o) => a + (o.p.floor - tax(o.p.floor, o.id)) * o.qty, 0), cost > 0 ? (sell - taxE - cost) / cost : 0)),
      safe: instant - cost > 0, rate: isFinite(rate) ? rate : 0, limit: isFinite(lim) ? lim : 0,
      t1: buyMin + craftMin + sellMin, buyMin, sellMin, craftMin, slots: ins.length,
      vol: Math.min(...outs.map(o => o.p.vol)), ageMin: maxAge / 60, hidden: maxAge > 21600,   /* v48: rare items (Torva) trade every few hours: show them up to 6 hours old, flagged as riskier */
      members: ins.concat(outs).some(x => members(x.id))
    };
  }

  // Why a trade could lose (empty = passes every check). Rules picked by a 15-day backtest:
  // old rules won 71% of fast flips, these win 88% and cut big losses by more than half.
  // v48: a price older than 2 hours may have moved: still shown, but as riskier, with the reason
  const oldWhy = (age, w) => (age > 7200 ? (w || []).concat(['the last trade was ' + Math.round(age / 3600) + 'h ago: check the price first']) : w);
  function riskWhy(chase, fall, profit, worst, roi) {
    const w = [];
    if (chase) w.push('price just jumped, you would buy at the top');
    if (fall) w.push('price is falling');
    if (worst > 0 && profit < 0.8 * worst) w.push('if it drops back to its usual low you lose more than you can win');
    if (roi < 0.005) w.push('margin under 0.5%, too thin to be safe');
    return w.length ? w : null;
  }
  // A simple flip: buy one item at the low price, sell it at the high price.
  function calcFlip(id, loose) {   // v59: loose = also unprofitable, slow and rarely traded items, for the full lists
    const p = price(id); if (!p) return null;
    const lim = limit(id);   // 0 = the wiki has no buy limit for it: still shown, amount comes from how fast it trades
    if (p.buy < 1 || (!loose && p.age > 7200)) return null;   // v24: traded in the last 2 hours (was 20 min), any price (was 50 gp+)
    const t = tax(p.sell, id), profit = p.sell - t - p.buy;
    if (!loose && (profit <= 0 || profit / p.buy > 0.3)) return null;   // huge gaps are usually stale or rigged prices
    let br = SHARE * p.lv, sr = SHARE * p.hv;
    if (!loose && (br <= 0 || sr <= 0)) return null;
    if (loose) { br = Math.max(br || 0, 1 / 24); sr = Math.max(sr || 0, 1 / 24); }   // no trades this hour: count at least one a day per side
    return {
      key: 'f' + id, kind: 'flip', cat: 'flips', name: name(id), id, runeCost: 0, finishNow: p.sell - t - p.high, ins: [{ id, label: name(id), qty: 1, unit: p.buy, cost: p.buy, p }],
      outs: [{ id, label: name(id), qty: 1, unit: p.sell, tax: t, p }],
      cost: p.buy, sell: p.sell, tax: t, profit, instantProfit: p.low - tax(p.low, id) - p.buy,
      stuck: Math.max(0, p.buy - (p.low - tax(p.low, id))), safe: p.low - tax(p.low, id) - p.buy > 0, worst: p.buy - (p.floor - tax(p.floor, id)),
      risky: riskWhy(p.chase, p.fall, profit, p.buy - (p.floor - tax(p.floor, id)), profit / p.buy),
      rate: Math.min(br, sr), limit: lim, t1: sideMin(br) + sideMin(sr), buyMin: sideMin(br), sellMin: sideMin(sr), craftMin: 0,
      slots: 1, vol: p.vol, ageMin: p.age / 60, hidden: !!loose && p.age > 21600, members: members(id), roi: profit / p.buy
    };
  }

  // What you can really do in `win` minutes with `budget` gp (buy limits reset every 4 hours).
  function plan(c, win, budget) {
    if (!c || c.cost <= 0 || c.t1 > win) return { amt: 0, total: 0, loss: 0, perHour: 0, fullMin: 0 };
    const w = Math.min(win, 240);
    let amt = 1 + Math.floor(Math.max(0, w - c.t1) / 60 * c.rate);
    if (c.limit) amt = Math.min(amt, c.limit);
    amt = Math.min(amt, Math.floor(budget / c.cost));
    const fullMin = c.limit ? c.t1 + Math.max(0, c.limit - 1) / Math.max(c.rate, 1e-9) * 60 : c.t1;
    const spent = Math.min(w, c.t1 + Math.max(0, amt - 1) / Math.max(c.rate, 1e-9) * 60);
    return { amt: Math.max(0, amt), total: Math.max(0, amt) * c.profit, loss: Math.max(0, amt) * c.stuck,
      perHour: amt > 0 ? amt * c.profit / Math.max(spent, 30) * 60 : 0, fullMin, spent };
  }

  // Cheapest source for a component (Armadylean plates, Bandosian components, crystal shards) right now.
  function compSource(key) { const b = bestComp(key); return b ? { id: b.id, name: name(b.id), gives: b.n, perUnit: b.per, price: b.p.buy } : null; }
  // You hold some parts of a recipe (have = {id: {q, paid}}). What are your choices now?
  function rescue(c, have) {
    let paid = 0, backNow = 0, backSlow = 0, missNow = 0, missOffer = 0, missMin = 0; const missing = [], held = [];
    for (const x of c.ins) {
      const h = have[x.id]; const hq = h ? Math.min(h.q, x.qty) : 0;
      if (hq > 0) { const pu = h.paid || x.p.buy; paid += pu * hq; backNow += (x.p.low - tax(x.p.low, x.id)) * hq; backSlow += (x.p.sell - tax(x.p.sell, x.id)) * hq; held.push({ x, q: hq, pu }); }
      const need = x.qty - hq;
      if (need > 1e-9) { missNow += x.p.high * need; missOffer += x.p.buy * need; missing.push({ x, q: need }); if (!x.rune) missMin = Math.max(missMin, sideMin(SHARE * x.p.lv / need)); }
    }
    const sellNet = c.sell - c.tax, sellMin = c.sellMin;
    return { paid, missing, held,
      finishNow: { total: sellNet - paid - missNow, min: 2 + c.craftMin + sellMin, spend: missNow },
      finishOffer: { total: sellNet - paid - missOffer, min: missMin + c.craftMin + sellMin, spend: missOffer },
      sellBackNow: { total: backNow - paid, min: 2 },
      sellBackSlow: { total: backSlow - paid, min: Math.max(...held.map(h => sideMin(SHARE * h.x.p.hv / h.q)), 2) } };
  }

  // any = also losing ones (the stuck helper needs every combo, not only profitable ones)
  function allRecipes(any) {
    const out = [];
    st.recipes.forEach((r, i) => {
      const c = calcRecipe(r, i);
      if (c && (any || (!c.hidden && c.profit > 0 && (!c.ammo || c.vol >= 20)))) out.push(c);
    });
    return out;
  }
  function allFlips(loose) {
    const out = [];
    for (const id in st.latest) { const c = calcFlip(+id, loose); if (c) out.push(c); }
    return out;
  }
  function byKey(key) {
    if (key[0] === 'r') { const i = +key.slice(1); return st.recipes[i] ? calcRecipe(st.recipes[i], i) : null; }
    if (key[0] === 'f') return calcFlip(+key.slice(1)) || calcFlip(+key.slice(1), true);   // v59: unprofitable items open too
    return null;
  }
  function search(q, n = 12) {
    q = q.trim().toLowerCase(); if (q.length < 2) return [];
    const res = [];
    for (const id in st.map) {
      const nm = st.map[id][0].toLowerCase();
      const at = nm.indexOf(q);
      if (at >= 0) res.push({ id: +id, name: st.map[id][0], score: (at === 0 ? 0 : 1) + nm.length / 100 });
    }
    return res.sort((a, b) => a.score - b.score).slice(0, n);
  }

  // Price history for the Item screen: weighted ranges over the last 5 min / 1 h / 6 h / 24 h.
  async function history(id) {
    const d = (await getJSON('timeseries?id=' + id + '&timestep=5m')).data || [];
    const now = Date.now() / 1000;
    const range = (mins) => {
      const pts = d.filter(x => now - x.timestamp <= mins * 60 + 300);
      const pick = (field, vol) => {
        const v = []; let n = 0;
        for (const x of pts) if (x[field] != null && x[vol] > 0) { v.push([x[field], x[vol]]); n += x[vol]; }
        if (!v.length) return null;
        v.sort((a, b) => a[0] - b[0]);
        const at = (q) => { let c = 0; for (const [p, w] of v) { c += w; if (c >= q * n) return p; } return v[v.length - 1][0]; };
        return { lo: at(0.15), mid: at(0.5), hi: at(0.85), n };
      };
      return { buy: pick('avgLowPrice', 'lowPriceVolume'), sell: pick('avgHighPrice', 'highPriceVolume'), pts };
    };
    return { r5: range(10), r60: range(60), r360: range(360), r1440: range(1440) };
  }

  // Heat tags. Plain rules of thumb from how busy an item is now compared with its normal day,
  // and whether its margin is holding or being squeezed by other flippers.
  //   surge = trades in the last hour / its usual trades per hour (24h average)
  //   trend = profit now / profit at 24h average prices (below 1 = margin being squeezed)
  //   spike = sell price now / 24h average sell price
  //   surge6 = trades per hour over the last 6h / usual (the crowd was here recently)
  //   drop = average sale price last hour / last 6 hours (below 1 = falling)
  function heat(c) {
    const outP = c.outs.map(o => o.p), main = outP.reduce((a, b) => (b.v24h < a.v24h ? b : a));
    const surge = main.v24h > 0 ? main.v1h / main.v24h : 1;
    let p24 = 0, ok = true;
    for (const o of c.outs) { const hp = o.p.high24 || o.p.sell; p24 += (hp - tax(hp, o.id)) * o.qty; }
    for (const x of c.ins) { const lp = x.p.low24 || x.p.buy; p24 -= lp * x.qty; if (!x.p.low24) ok = false; }
    const trend = ok && p24 > 0 ? c.profit / p24 : (p24 <= 0 && c.profit > 0 ? 2 : 1);
    const spike = main.high24 ? main.sell / main.high24 : 1;
    const roi = c.cost > 0 ? c.profit / c.cost : 0;
    const surge6 = main.v24h > 0 ? main.v6h / main.v24h : 1;
    const drop = main.avgHigh && main.high6 ? main.avgHigh / main.high6 : 1;
    let tag = '';
    if (spike <= 0.88 && drop <= 0.95 && main.v1h >= 5) tag = 'crash';
    else if ((surge >= 3 && trend < 1) || (spike >= 1.15 && surge >= 1.2) || (surge >= 1.8 && trend < 0.6)) tag = 'lava';
    else if (surge6 >= 1.6 && surge <= 1.2 && trend >= 0.9) tag = 'cooling';
    else if (surge >= 1.3 && trend >= 0.9) tag = 'hot';
    else if (c.rate < 1 || c.t1 > 240) tag = 'cold';
    else if ((roi >= 0.03 || c.profit >= 5e5) && (c.t1 > 20 || (trend < 0.85 && trend > 0.5))) tag = 'moment';   // shown as OK
    else if (roi >= 0.01 && roi <= 0.06 && c.t1 <= 15 && c.rate >= 5 && trend >= 0.8) tag = 'perfect';
    return { tag, surge, trend, spike, roi, surge6, drop };
  }
  const HEAT_MULT = { crash: 0.3, cooling: 1.15, lava: 0.4, hot: 1.2, perfect: 1.1, moment: 1, cold: 0.6, '': 1 };

  return { st, init, heat, HEAT_MULT, compSource, rescue, sideMin, refreshLatest, refreshVolumes, price, name, limit, tax, calcRecipe, calcFlip, plan, allRecipes, allFlips, byKey, search, history, series, members, COMP };
})();
