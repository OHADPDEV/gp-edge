// GP Edge overnight finder.
// Learns from the OSRS Wiki's hourly price history (about 15 days) which busy items dip while most
// players sleep (bots dumping, quiet market) and come back up by morning. For each item it finds a
// buy price that would have filled on most recent nights and the morning price that sold above it.
'use strict';
const Night = (() => {
  const KEY = 'gpe-night', TTL = 6 * 36e5, N_CAND = 100, GAP = 200;
  const st = { status: 'idle', done: 0, total: 0, t0: 0, res: [], at: 0, cfg: '', err: null };
  try { const c = JSON.parse(localStorage.getItem(KEY) || 'null'); if (c && c.v === 1) { st.res = c.res; st.at = c.at; st.cfg = c.cfg; st.status = 'ready'; } } catch (e) { /* start fresh */ }

  const pct = (arr, q) => { const a = arr.slice().sort((x, y) => x - y); if (!a.length) return null; const i = (a.length - 1) * q, lo = Math.floor(i); return a[lo] + (a[Math.min(lo + 1, a.length - 1)] - a[lo]) * (i - lo); };
  const med = (arr) => pct(arr, 0.5);

  // busy tradeable items, biggest daily GP volume first
  function candidates(members) {
    const v24 = Engine.st.v24, out = [];
    for (const id in v24) {
      const d = v24[id], lim = Engine.limit(+id); if (!lim) continue;
      if (!members && Engine.members(+id)) continue;
      const pr = d.avgLowPrice || d.avgHighPrice, vol = (d.highPriceVolume || 0) + (d.lowPriceVolume || 0);
      if (!pr || pr < 10 || vol < 480) continue;    // at least ~20 trades an hour
      const spread = d.avgHighPrice && d.avgLowPrice ? (d.avgHighPrice - d.avgLowPrice) / d.avgLowPrice : 0;
      out.push({ id: +id, gp: pr * vol, units: vol, spread, lim });
    }
    // two pools: the biggest GP markets, and busy bot-farmed items (runes, ores, logs, herbs) whose
    // spread is wide enough to beat the 2% GE tax; that is where the night dumps happen
    const pick = new Map();
    out.slice().sort((a, b) => b.gp - a.gp).slice(0, 35).forEach((x) => pick.set(x.id, x));
    out.filter((x) => x.spread >= 0.02 && x.spread <= 0.25).sort((a, b) => b.units * Math.min(b.spread, 0.08) - a.units * Math.min(a.spread, 0.08)).slice(0, N_CAND - 35).forEach((x) => pick.set(x.id, x));
    return [...pick.values()];
  }

  // one item: every recent night from bedtime to wake-up, compared with the evening before it
  function analyse(id, lim, data, bed, wake) {
    const pts = data.filter((p) => p.avgLowPrice || p.avgHighPrice).map((p) => ({ t: p.timestamp * 1000, lo: p.avgLowPrice, hi: p.avgHighPrice, lv: p.lowPriceVolume || 0, hv: p.highPriceVolume || 0 }));
    if (pts.length < 150) return null;
    const len = ((wake - bed + 24) % 24 || 24) * 36e5, nights = [];
    const first = new Date(pts[0].t), last = pts[pts.length - 1].t;
    for (let d = new Date(first.getFullYear(), first.getMonth(), first.getDate(), bed); d.getTime() + len + 3 * 36e5 <= last + 36e5; d.setDate(d.getDate() + 1)) {
      const s = d.getTime(), e = s + len;
      const ev = med(pts.filter((p) => p.lo && p.t >= s - 3 * 36e5 && p.t < s).map((p) => p.lo));
      const nightPts = pts.filter((p) => p.lo && p.t >= s && p.t < e);
      const morn = pts.filter((p) => p.hi && p.t >= e && p.t < e + 3 * 36e5);
      if (!ev || nightPts.length < 3 || !morn.length) continue;
      nights.push({ rl: Math.min(...nightPts.map((p) => p.lo)) / ev, rh: med(morn.map((p) => p.hi)) / ev, nv: nightPts.reduce((a, p) => a + p.lv, 0), mv: morn.reduce((a, p) => a + p.hv, 0) });
    }
    if (nights.length < 7) return null;
    const b = pct(nights.map((n) => n.rl), 0.7);                  // fills on about 7 of 10 nights
    const s50 = med(nights.map((n) => n.rh)), s30 = pct(nights.map((n) => n.rh), 0.3);
    const wins = nights.filter((n) => n.rl <= b && n.rh * 0.98 > b * 1.004).length, fills = nights.filter((n) => n.rl <= b).length;
    const p = Engine.price(id); if (!p) return null;
    const ref = Math.min(p.low, p.buy || p.low);
    const bid = Math.floor(ref * b), sell = Math.round(ref * s50), low = Math.round(ref * s30);
    const each = sell - Engine.tax(sell) - bid, worst = low - Engine.tax(low) - bid;
    const qty = Math.max(0, Math.min(lim, Math.floor(med(nights.map((n) => n.nv)) * 0.15)));
    // typical day: price by hour of day, as a share of that day's middle price
    const byH = Array.from({ length: 24 }, () => []), days = {};
    for (const q of pts) if (q.lo) { const dt = new Date(q.t), k = dt.toDateString(); (days[k] = days[k] || []).push(q.lo); }
    const dm = {}; for (const k in days) dm[k] = med(days[k]);
    for (const q of pts) if (q.lo) { const dt = new Date(q.t); byH[dt.getHours()].push(q.lo / dm[dt.toDateString()]); }
    const shape = byH.map((a) => (a.length ? +med(a).toFixed(4) : null));
    return { id, n: Engine.name(id), bid, sell, low, each, worst, qty, lim, total: each * qty, win: wins / nights.length, fill: fills / nights.length, nights: nights.length, nv: Math.round(med(nights.map((n) => n.nv))), dip: 1 - b, shape };
  }

  const good = (r) => r && r.win >= 0.55 && r.dip >= 0.005 && r.each > 0 && r.qty >= 1 && r.each / r.bid >= 0.012 && r.total >= 1e4;

  async function run(cfg, onProgress) {
    if (st.status === 'loading') return;
    const [bed, wake, mem] = cfg.split(':').map(Number);
    st.status = 'loading'; st.cfg = cfg; st.done = 0; st.err = null; st.t0 = Date.now(); st.res = [];
    const list = candidates(!!mem); st.total = list.length;
    for (const c of list) {
      try { const d = await Engine.series(c.id, '1h'); const r = analyse(c.id, c.lim, d, bed, wake); if (good(r)) st.res.push(r); }
      catch (e) { st.err = e.message; }
      st.done++;
      st.res.sort((a, b) => b.total * b.win - a.total * a.win);
      if (onProgress) onProgress();
      await new Promise((r) => setTimeout(r, GAP));
    }
    st.status = 'ready'; st.at = Date.now();
    try { localStorage.setItem(KEY, JSON.stringify({ v: 1, res: st.res, at: st.at, cfg })); } catch (e) { /* storage full: keep in memory */ }
    if (onProgress) onProgress();
  }
  // start (again) when there is nothing for these settings or it is over 6 hours old
  function ensure(cfg, onProgress) {
    if (st.status === 'loading') return;
    if (st.cfg !== cfg || !st.at || Date.now() - st.at > TTL) run(cfg, onProgress);
  }
  const left = () => (st.done ? (Date.now() - st.t0) / st.done * (st.total - st.done) / 1000 : st.total * 0.45);
  return { st, run, ensure, left, analyse, candidates, good };
})();
