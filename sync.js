// Coffer <-> your PC watcher. Main link (v37): Firebase Realtime Database, live. Backup: your private ntfy channel.
//   <channel>        : chat lines (the app sends "!..." lines: the watcher acts without a reply notification)
//   <channel>-state  : the watcher posts your open offers, recent sales, daily totals and holdings here
//   <channel>-hist   : every buy and sale since your stats reset, split into pieces under 4 KB
// The channel name is kept only on this phone (localStorage), never in the app's files.
'use strict';
const Sync = (() => {
  const SERVER = 'https://ntfy.sh';
  let state = null, lastFetch = 0, lastErr = '', hist = null;
  // ---------- v37: Firebase Realtime Database (free) is the main link; ntfy stays as the backup ----------
  // The watcher writes /c/<channel>/state and /c/<channel>/hist (one JSON string each). Only your PC can write;
  // reading needs your private channel name, which stays on this phone. A live stream pushes every change here.
  const FB = 'https://coffer-osrs-default-rtdb.europe-west1.firebasedatabase.app';
  let es = null, esTopic = '', esAlive = 0, histAt = 0, histFetched = 0, sup = null, hot = null, hotFetched = 0, hotlog = null, hotlogFetched = 0, simAt = 0, simFetched = 0, pk = null, pkFetched = 0;
  const node = (topic, n) => FB + '/c/' + encodeURIComponent(topic) + (n ? '/' + n : '') + '.json';
  function takeState(str) {
    try { const s = typeof str === 'string' ? JSON.parse(str) : null; if (s && s.v === 1 && (!state || !state.at || s.at >= state.at)) { state = s; lastFetch = Date.now(); localStorage.setItem('gpe-state', JSON.stringify(s)); return true; } } catch (e) { /* ignore a bad message */ }
    return false;
  }
  function takeHist(str) {
    try { const x = typeof str === 'string' ? JSON.parse(str) : null; if (x && Array.isArray(x.tx) && x.h >= histAt) { hist = x.tx; histAt = x.h; localStorage.setItem('gpe-hist', JSON.stringify({ at: x.h, tx: x.tx })); return true; } } catch (e) { /* ignore */ }
    return false;
  }
  function takeHot(str) { try { const h = typeof str === 'string' ? JSON.parse(str) : null; if (h && h.at && (!hot || h.at >= hot.at)) { hot = h; if (api.onHot) api.onHot(); } } catch (e) { /* ignore */ } }   // v52: DO NOT MISS from your PC
  function takeHotlog(str) { try { const x = typeof str === 'string' ? JSON.parse(str) : str; if (Array.isArray(x)) { hotlog = x; if (api.onHotlog) api.onHotlog(); } } catch (e) { /* ignore */ } }   // v57: every big chance your PC saw, last 14 days
  function takeSim(str) { try { const x = typeof str === 'string' ? JSON.parse(str) : null; if (x && x.v === 1 && x.fast && x.month && x.at > simAt) { simAt = x.at; if (api.onSim) api.onSim(x); } } catch (e) { /* ignore */ } }   // v71: the simulation account, pretend GP
  function takePk(str) { try { const x = typeof str === 'string' ? JSON.parse(str) : null; if (x && x.v === 1 && x.st && (!pk || x.at >= pk.at)) { pk = x; if (api.onPk) api.onPk(); } } catch (e) { /* ignore */ } }   // v74: which trades paid all through the last hour (from your PC)
  function takeSup(str) { try { sup = typeof str === 'string' ? JSON.parse(str) : null; } catch (e) { /* ignore */ } }
  // v42: support box. The message goes to a write-only mailbox; only your PC can read it.
  async function sendSupport(topic, text, route, ver) {
    const r = await fetch(FB + '/in/' + encodeURIComponent(topic) + '.json', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ t: text, at: Math.floor(Date.now() / 1000), v: ver, r: route }) });
    if (!r.ok) throw new Error('not sent (' + r.status + ')');
    return (await r.json()).name;
  }
  function live(topic) {
    if (!window.EventSource || (es && esTopic === topic && es.readyState !== 2)) return;   // a closed stream (readyState 2) is reopened
    if (es) es.close();
    esTopic = topic; es = new EventSource(node(topic));
    const onData = (e) => {
      esAlive = Date.now(); let d; try { d = JSON.parse(e.data); } catch (x) { return; }
      let changed = false;
      if (!d || d.path == null) return;
      if (d.path === '/') { if (d.data) { if (d.data.state) changed = takeState(d.data.state) || changed; if (d.data.hist) changed = takeHist(d.data.hist) || changed; if (d.data.sup) takeSup(d.data.sup); if (d.data.hot) takeHot(d.data.hot); if (d.data.hotlog) takeHotlog(d.data.hotlog); if (d.data.sim) takeSim(d.data.sim); if (d.data.pk) takePk(d.data.pk); } }
      else if (d.path === '/hot') takeHot(d.data);
      else if (d.path === '/hotlog') takeHotlog(d.data);
      else if (d.path === '/sim') takeSim(d.data);
      else if (d.path === '/pk') takePk(d.data);
      else if (d.path === '/sup') { takeSup(d.data); if (api.onSup) api.onSup(); }
      else if (d.path === '/state') changed = takeState(d.data);
      else if (d.path === '/hist') changed = takeHist(d.data);
      if (changed && api.onLive) { lastErr = ''; api.onLive(); }
    };
    es.addEventListener('put', onData); es.addEventListener('patch', onData);
    es.addEventListener('keep-alive', () => { esAlive = Date.now(); });
    es.addEventListener('cancel', () => { es.close(); es = null; esAlive = 0; });
    es.onerror = () => { esAlive = 0; };   // the browser reconnects by itself; polling covers the gap
  }
  async function fbRefresh(topic) {
    const r = await fetch(node(topic, 'state'), { cache: 'no-store' }); if (!r.ok) throw new Error('firebase ' + r.status);
    const v = await r.json(); if (!v) throw new Error('no data yet');
    takeState(v); lastFetch = Date.now();
    if (Date.now() - hotFetched > 60000) { hotFetched = Date.now(); try { const h = await fetch(node(topic, 'hot'), { cache: 'no-store' }); if (h.ok) takeHot(await h.json()); } catch (e) { /* ignore */ } }
    if (Date.now() - hotlogFetched > 300000) { hotlogFetched = Date.now(); try { const h = await fetch(node(topic, 'hotlog'), { cache: 'no-store' }); if (h.ok) takeHotlog(await h.json()); } catch (e) { /* ignore */ } }
    if (Date.now() - simFetched > 240000) { simFetched = Date.now(); try { const h = await fetch(node(topic, 'sim'), { cache: 'no-store' }); if (h.ok) takeSim(await h.json()); } catch (e) { /* ignore */ } }
    if (Date.now() - pkFetched > 240000) { pkFetched = Date.now(); try { const h = await fetch(node(topic, 'pk'), { cache: 'no-store' }); if (h.ok) takePk(await h.json()); } catch (e) { /* ignore */ } }
    if (Date.now() - histFetched > 300000) { histFetched = Date.now(); const h = await fetch(node(topic, 'hist'), { cache: 'no-store' }); if (h.ok) takeHist(await h.json()); }
  }

  // the newest complete set of history pieces wins; the last good one stays on this phone
  async function fetchHist(topic) {
    const r = await fetch(SERVER + '/' + encodeURIComponent(topic) + '-hist/json?poll=1&since=12h', { cache: 'no-store' });
    if (!r.ok) return;
    const sets = {};
    for (const line of (await r.text()).trim().split('\n')) {
      try { const m = JSON.parse(line); if (m.event !== 'message') continue; const x = JSON.parse(m.message); if (x && x.v === 'h') { (sets[x.h] = sets[x.h] || { n: x.n, p: {} }).p[x.i] = x.tx; } } catch (e) { /* not a history piece */ }
    }
    for (const v of Object.keys(sets).map(Number).sort((a, b) => b - a)) {
      const s = sets[v]; if (Object.keys(s.p).length !== s.n) continue;
      let rows = []; for (let i = 0; i < s.n; i++) rows = rows.concat(s.p[i] || []);
      if (v <= histAt) return;   // the Firebase copy is newer
      hist = rows; histAt = v; try { localStorage.setItem('gpe-hist', JSON.stringify({ at: v, tx: rows })); } catch (e) { /* ignore */ }
      return;
    }
  }
  function history() {
    if (!hist) { try { hist = (JSON.parse(localStorage.getItem('gpe-hist') || 'null') || {}).tx || null; } catch (e) { hist = null; } }
    return hist || [];
  }

  async function fetchState(topic) {
    if (!topic) return null;
    const r = await fetch(SERVER + '/' + encodeURIComponent(topic) + '-state/json?poll=1&since=12h', { cache: 'no-store' });
    if (!r.ok) throw new Error('ntfy ' + r.status);
    const lines = (await r.text()).trim().split('\n').filter(Boolean);
    for (let i = lines.length - 1; i >= 0; i--) {
      const m = JSON.parse(lines[i]);
      if (m.event !== 'message') continue;
      let body = m.message;
      if (m.attachment && m.attachment.url) body = await (await fetch(m.attachment.url)).text();
      try { const s = JSON.parse(body); if (s && s.v === 1) { if (!state || !state.at || s.at > state.at) state = s; break; } } catch (e) { /* not a state message */ }
    }
    lastFetch = Date.now();
    try { if (state) localStorage.setItem('gpe-state', JSON.stringify(state)); } catch (e) { /* ignore */ }
    return state;
  }
  async function refresh(topic) {
    if (!topic) return state;
    live(topic);
    if (Date.now() - esAlive < 75000 && state) return state;   // the live stream is up: nothing to fetch
    try { await fbRefresh(topic); lastErr = ''; return state; } catch (e) { lastErr = e.message || String(e); }
    try { await fetchState(topic); lastErr = ''; } catch (e) { lastErr = e.message || String(e); }   // backup: ntfy
    try { await fetchHist(topic); } catch (e) { /* keep the last history */ }
    return state;
  }
  function cached() {
    if (!state) { try { state = JSON.parse(localStorage.getItem('gpe-state') || 'null'); } catch (e) { state = null; } }
    return state;
  }
  // ntfy.sh does not accept messages sent from other websites (an anti-abuse rule), so commands
  // go through your own GP chat page: the app copies them and opens it, you paste and send.
  const chatUrl = (topic) => SERVER + '/' + encodeURIComponent(topic);
  const api = { refresh, cached, chatUrl, history, sendSupport, onLive: null, onSup: null, get sup() { return sup; }, get hot() { return hot; }, onHot: null, get hotlog() { return hotlog; }, onHotlog: null, onSim: null, get pk() { return pk; }, onPk: null, get live() { return Date.now() - esAlive < 75000; }, get state() { return state; }, get lastFetch() { return lastFetch; }, get error() { return lastErr; } };
  return api;
})();
