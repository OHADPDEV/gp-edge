// v76: three answers next to your own offers and parts. Prices only: nothing here places, changes or cancels an offer in the game.
// 1. The most you can pay on a buy offer.  2. Before you combine: the set, the parts, or wait.  3. A small offer that keeps a slot from a much better trade.

// ---------- 1. the most you can pay ----------
/* the price where the profit is zero, as a flip or inside the best set or combo, at today's stay ahead prices */
function maxPay(id) {
  const s = stillPays({ it: id, p: 0 }); if (!s) return null;
  return { max: Math.floor(s.v + 1e-6), as: s.as, shaky: !!s.c && holdOf(s.c).k === 'n' };
}
/* feathers, dart tips, logs: bought to train a skill, so profit advice does not fit them unless they pay */
let TRAIN76 = { at: -1, s: null };
function trainItem(id) { const t = Engine.st.at.latest; if (TRAIN76.at !== t) { TRAIN76 = { at: t, s: new Set() }; holdRecs().forEach((c) => { if (c.cat === 'skilling') c.ins.concat(c.outs).forEach((x) => TRAIN76.s.add(x.id)); }); } return TRAIN76.s.has(id); }
function buyAdvice(o) {
  if (!o || o.s !== 'b' || !(o.it > 0)) return null;
  const left = Math.max(0, o.q - (o.g || 0)), s = liveSides(o.it), m = maxPay(o.it); if (!left || !s || !m) return null;
  const need = Math.round(saBuy(o.it)), k = offerCheck(o) || { cls: '', stall: 0 }, r = { max: m.max, need, now: m.max - o.p, as: m.as };
  if (o.p > m.max && trainItem(o.it)) return null;
  if (m.max < 1) return Object.assign(r, { k: 'drop', cls: 'r', t: 'Cancel it: no price pays right now.' });
  const top = 'Max to pay ' + full(m.max);
  if (o.p > m.max) return Object.assign(r, { k: 'over', cls: 'r', t: m.max > (s.low || 0) ? 'Too high: lower it to ' + full(m.max) + ' or less.' : 'Cancel it: your max is ' + full(m.max) + ' and others already pay more.' });
  if (o.p >= need || (k.cls !== 'out' && !k.stall)) return Object.assign(r, { k: 'keep', cls: '', t: top + '.' });
  if (need >= m.max) return Object.assign(r, { k: 'drop', cls: 'r', t: 'Let it go: being first costs ' + full(need) + ', your max is ' + full(m.max) + '.' });
  if (m.shaky) return Object.assign(r, { k: 'hold', cls: 'sa-odd', t: 'Do not raise: this profit may not last. ' + top + '.' });
  return Object.assign(r, { k: 'raise', cls: 'gold', t: 'Raise to ' + full(need) + ': still ' + FS(m.max - need) + ' each. ' + top + '.' });
}
const buyAdviceSafe = (o) => { try { return buyAdvice(o); } catch (e) { console.error(e); return null; } };
stillLine = function (o) { const t = stillText(o), a = buyAdviceSafe(o), w = SWAP.ids().has(o.i); return (t ? '<br>' + t : '') + (a ? '<br><b class="' + (a.cls || 'soft') + '">' + a.t + '</b>' : '') + (w ? '<br><span class="gold">A better trade could use this slot: see Home.</span>' : ''); };
/* the short line in lists: the instruction first, on its own line, so a narrow phone never cuts it off */
const ADV76 = { raise: (a) => 'Raise to ' + full(a.need) + ', max ' + full(a.max), keep: (a) => 'Max to pay ' + full(a.max), hold: (a) => 'Do not raise, max ' + full(a.max), over: (a) => (/^Too/.test(a.t) ? 'Lower to ' : 'Cancel it, max ') + full(a.max), drop: (a) => (a.max > 0 ? 'Let it go, max ' + full(a.max) : 'Cancel it, no price pays') };
stillTag = function (pz) {
  const o = pz && pz.offers.find((x) => x.s === 'b'), t = o ? stillText(o) : '', a = o ? buyAdviceSafe(o) : null;
  return a ? '<b class="adv ' + (a.cls || 'soft') + '">' + ADV76[a.k](a) + '</b>' + (a.now > 0 && t ? t : '') : t ? ' &middot; ' + t : '';
};
/* the offer card on the item page: one instruction for a buy, not two different ones */
offerCard = function (id) {
  const st = Sync.cached(), os = ((st && st.open) || []).filter((o) => o.it === id); if (!os.length) return '';
  return '<section class="card soffc"><h2>Your offers right now</h2>' + os.map((o) => {
    const k = offerCheck(o); if (!k) return ''; const a = buyAdviceSafe(o);
    return '<div class="soff-r"><div><b class="tid">O' + o.i + '</b> ' + (o.s === 'b' ? 'Buy' : 'Sell') + ' ' + F(o.q) + ' at <b class="num">' + full(o.p) + '</b>' + (o.g ? ' · ' + F(o.g) + ' done' : '') + '</div>' +
      '<div class="s"><span class="soff ' + k.cls + '">' + k.txt + '</span> ' + (a ? '<b class="' + a.cls + '">' + a.t + '</b>' : esc(k.fix)) + (k.stall ? (a ? ' ' : '. ') + '<span class="r">No fill for ' + T(k.stall) + '.</span>' : '') + '</div></div>';
  }).join('') + '<p class="xs mut" style="margin:0">Green = beats the market, blue = in the normal range, red = other offers go first.</p></section>';
};
const _miniTrades76 = miniTrades;
miniTrades = function () {
  const st = Sync.cached(), by = {}; ((st && st.open) || []).forEach((o) => { by['o' + o.i] = o; });
  return _miniTrades76().map((x) => {
    const o = by[x.id], a = o ? buyAdviceSafe(o) : null; if (!a) return x;
    const st0 = (offerCheck(o) || {}).stall, part = (/^Part of .*? · /.exec(x.note) || [''])[0], sw = SWAP.ids().has(o.i);
    return Object.assign(x, { note: part + (a.k === 'keep' && o.p >= a.need ? 'In front · ' : '') + a.t.replace(/\.$/, '') + (st0 ? ' · no fill ' + T(st0) : '') + (sw ? ' · better trade for this slot' : ''), nc: a.cls === 'r' ? 'r' : a.k === 'keep' && o.p >= a.need ? 'g' : 'mid' });
  });
};

// ---------- 2. before you combine ----------
/* every part is in your hands: what the set pays, what the parts pay on their own, and what waiting could pay */
function combineCheck(x) {
  const c = AH(x.c); if (c.outs.length !== 1) return null;
  const hold = holdMap(), o = c.outs[0], real = c.ins.filter((z) => !z.rune), st = Sync.cached();
  const listed = ((st && st.open) || []).filter((y) => y.s === 's' && y.it === o.id).reduce((a, y) => a + Math.max(0, y.q - (y.g || 0)), 0);
  const n = Math.floor(Math.min(...real.map((z) => haveQty(z, hold) / z.qty)) + 1e-6) - Math.floor(listed / o.qty); if (n < 1) return null;
  let paid = 0, apart = 0;
  for (const z of real) {
    const h = hold[z.id], u = saSell(z.id);
    paid += (h ? h.paid : z.unit) * z.qty; apart += (u - Engine.tax(u, z.id)) * z.qty;
  }
  const extra = (c.runeCost || 0) + (c.fee || 0), all = paid + extra;
  const r = { c, n, paid, set: c.sell - c.tax - all, apart: apart - paid, be: beSell(all / o.qty, o.id), sellAt: o.unit, wait: null, share: null };
  const H = hist7(o.id);
  if (!H) r.loading = true;
  else if (H.hi.length >= 6) { r.share = shareOf(H.hi, (p) => p.p >= r.be); const w = holdSellPlan([{ id: o.id, q: o.qty, paid: all / o.qty }]); if (w && w.total > 0 && w.ch >= 0.2) r.wait = { v: w.total, ch: w.ch, at: +w.cmds[0].split(' ').pop() }; }
  const gap = Math.max(10000, paid * 0.001);
  if (r.set > 0 || r.apart > 0) r.best = r.apart > r.set + gap ? 'apart' : 'set';
  else r.best = r.loading ? '' : 'wait';
  return r;
}
function combineCard(x, link) {
  let r = null; try { r = combineCheck(x); } catch (e) { console.error(e); } if (!r) return '';
  const nm = esc(shortName(r.c)), row = (k, t, sub, v) => '<div class="suse-r' + (r.best === k ? ' on' : '') + '"><div><div class="sr-t">' + t + '</div><div class="xs mut">' + sub + '</div></div>' + (v == null ? '' : '<span class="pill ' + pillCls(v) + '">' + FS(v * r.n) + '</span>') + '</div>';
  const pc = (v) => Math.round(v * 100) + '% of the last 24 hours';
  const say = r.best === 'set' ? 'Combine and sell it now.' : r.best === 'apart' ? 'Do not combine: the parts pay ' + FS((r.apart - r.set) * r.n) + ' more on their own.' :
    r.best === 'wait' ? (r.wait ? 'Do not sell yet: now is a loss both ways, and a price that pays came up in ' + pc(r.wait.ch) + '.' : 'Now is a loss both ways' + (r.share ? '. Your break-even came up in ' + pc(r.share) + '.' : r.share == null ? '. Too few sales in the last 24 hours to say if waiting helps.' : ', and your break-even has not come up in the last 24 hours.') + ' The smaller loss is ' + (r.apart > r.set ? 'selling the parts.' : 'the set.')) : 'Checking the last 24 hours of prices…';
  return '<section class="card scomb suse" aria-label="Before you combine"><div class="row"><h2>Before you combine</h2><span class="xs mut">you paid ' + F(r.paid * r.n) + '</span></div>' +
    (link ? '<a class="s" href="#/item/' + r.c.key + '"><b>' + nm + (r.n > 1 ? ' x' + r.n : '') + '</b> · all parts are in</a>' : r.n > 1 ? '<div class="s"><b>' + r.n + ' sets</b> ready, all parts are in</div>' : '') +
    row('set', 'Combine and sell', 'sell at ' + full(Math.round(r.sellAt)), r.set) + row('apart', 'Sell the parts', 'each part at its stay ahead price', r.apart) +
    (r.wait && r.wait.v > r.set ? row('wait', 'Wait for ' + full(r.wait.at), 'it traded there in ' + pc(r.wait.ch), r.wait.v) : row('wait', 'Break-even', 'sell at ' + full(Math.ceil(r.be)) + ' or more', null)) +
    '<p class="s" style="margin:0"><b class="' + (r.best === 'wait' ? 'sa-odd' : 'gold') + '">' + say + '</b></p></section>';
}
const readyCombos = () => combosNow().filter((x) => !x.missing.length && !x.real.every((y) => isHiddenPos(y.id)));
function combineCards(max) { return readyCombos().slice(0, max).map((x) => combineCard(x, true)).join(''); }
const _vRescue76 = vRescue;
vRescue = function (arg) {
  const h = _vRescue76(arg), key = String(arg).split('/')[0], x = readyCombos().find((y) => y.c.key === key), i = h.indexOf('<section class="card info"><h2>You have everything</h2>');
  if (!x || i < 0) return h; const c = combineCard(x); return c ? h.slice(0, i) + c + h.slice(i) : h;
};

// ---------- 3. a better use of your slots ----------
/* Only when every slot is in use. Only buy offers with nothing bought yet, and never a part of something you are building.
   The better trade must hold up (not risky, not a spike) and make at least 3 times as much, and 300k more, than what it replaces. */
const SWAP = { at: 0, k: '', v: null, ids() { const v = swapIdea(); return new Set(v ? v.out.map((x) => x.o.i) : []); } };
function swapIdea() {
  const st = Sync.cached(), k = ((st && st.at) || 0) + '|' + Engine.st.at.latest + '|' + Engine.st.at.vol + '|' + acTrader() + '|' + ((Sync.pk || {}).at || 0) + '|' + ((st && st.open) || []).length + '|' + S.members + S.useGp;
  if (SWAP.k === k && Date.now() - SWAP.at < 20000) return SWAP.v;
  SWAP.k = k; SWAP.at = Date.now(); SWAP.v = null;
  try { SWAP.v = swapFind(); } catch (e) { console.error(e); }
  return SWAP.v;
}
function swapFind() {
  if (!Sync.cached()) return null;
  const open = acOpen(acTrader()), n = S.members ? 8 : 3; if (open.length < n) return null;
  const inUse = new Set(open.map((o) => o.it)), m = money();
  const weak = open.filter((o) => o.s === 'b' && !(o.g > 0) && o.it > 0 && !isHiddenPos(o.it) && !comboOf(o.it)).map((o) => {
    const s = stillPays(o), c = s && s.c; if (!s || s.v <= 0 && trainItem(o.it)) return null;
    if (s.as && c && c.ins.some((x) => !x.rune && x.id !== o.it && inUse.has(x.id))) return null;   // the other parts are on order too: one plan, leave it
    return { o, v: Math.max(0, s.v) * o.q };
  }).filter(Boolean).sort((a, b) => a.v - b.v);
  if (!weak.length) return null;
  let best = null;
  for (const x of homePool(24).pool.slice(0, 24)) {
    const c = AH(x.c), parts = c.ins.filter((z) => !z.rune), need = Math.max(1, parts.length);
    if (need > weak.length || isRisky(x) || c.odd || c.profit <= 0 || c.t1 > 240 || holdOf(c).k === 'n' || parts.concat(c.outs).some((z) => inUse.has(z.id))) continue;
    const lim = limFor(c, 0); if (lim && lim.q >= lim.lim) continue;
    const out = weak.slice(0, need), lost = out.reduce((a, y) => a + y.v, 0), cash = m.free == null ? Infinity : m.free + out.reduce((a, y) => a + y.o.p * y.o.q, 0);
    const amt = Math.min(x.p.amt || 1, Math.floor(cash / c.cost)); if (amt < 1) continue;
    const gain = amt * c.profit; if (gain < lost * 3 || gain - lost < 3e5) continue;
    if (!best || (gain - lost) / need > (best.gain - best.lost) / best.need) best = { c, amt, gain, lost, need, out };
  }
  return best;
}
function swapCard() {
  const b = swapIdea(); if (!b) return '';
  return '<section class="card sswap" aria-label="A better use of your slots"><div class="row"><h2>A better use of your slots</h2><span class="xs mut">all ' + (S.members ? 8 : 3) + ' in use</span></div>' +
    '<div class="xs mut">Cancel ' + (b.out.length > 1 ? 'these ' + b.out.length + ' offers' : 'this offer') + ', nothing bought on ' + (b.out.length > 1 ? 'them' : 'it') + ' yet</div>' +
    b.out.map((x) => '<a class="line s" href="#/item/i' + x.o.it + '"><span>' + esc(Engine.name(x.o.it)) + ' x' + full(x.o.q) + '</span><b class="num ' + (x.v > 0 ? '' : 'r') + '">' + (x.v > 0 ? FS(x.v) : 'no profit') + '</b></a>').join('') +
    '<div class="xs mut">Buy instead</div><a class="line s" href="#/item/' + b.c.key + '"><span><b>' + esc(shortName(b.c)) + (b.amt > 1 ? ' x' + full(b.amt) : '') + '</b> · ' + F(b.c.cost * b.amt) + ' · ' + speedTag(b.c.t1) + '</span><b class="num g">' + FS(b.gain) + '</b></a></section>';
}

// ---------- where they show ----------
const _vNow76 = vNow;
vNow = function () {
  const h = _vNow76(); let c = ''; try { c = nightOn() ? '' : combineCards(3) + swapCard(); } catch (e) { console.error(e); } if (!c) return h;
  let i = h.indexOf('<h2>Your combos</h2>'); i = i < 0 ? h.indexOf('<h2>Your positions</h2>') : i; if (i >= 0) i = h.lastIndexOf('<section', i);
  if (i < 0) { const j = h.indexOf('</section>'); i = j < 0 ? 0 : j + 10; }
  return h.slice(0, i) + c + h.slice(i);
};
const _saTop76 = saTop;
saTop = function (key) {
  let h = _saTop76(key); if (!h) return h;
  try {
    if (key[0] === 'i') {
      const m = maxPay(+key.slice(1)), i = h.indexOf('<div class="sa-f">');
      if (m && m.max > 0 && i > 0) h = h.slice(0, i) + '<div class="line s"><span>Most you can pay' + (m.as ? ' for ' + esc(m.as) : '') + '</span><b class="num">' + full(m.max) + '</b></div>' + (m.as ? '<p class="xs mut" style="margin:0">For one part, with the others at their Stay ahead price.</p>' : '') + h.slice(i);
    } else { const x = readyCombos().find((y) => y.c.key === key); if (x) h = combineCard(x) + h; }
  } catch (e) { console.error(e); }
  return h;
};
