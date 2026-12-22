// Coffer <-> your PC watcher, through your private ntfy channel.
//   <channel>        : chat lines (the app sends "!..." lines: the watcher acts without a reply notification)
//   <channel>-state  : the watcher posts your open offers, recent sales, daily totals and holdings here
//   <channel>-hist   : every buy and sale since your stats reset, split into pieces under 4 KB
// The channel name is kept only on this phone (localStorage), never in the app's files.
'use strict';
const Sync = (() => {
  const SERVER = 'https://ntfy.sh';
  let state = null, lastFetch = 0, lastErr = '', hist = null;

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
      hist = rows; try { localStorage.setItem('gpe-hist', JSON.stringify({ at: v, tx: rows })); } catch (e) { /* ignore */ }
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
      try { const s = JSON.parse(body); if (s && s.v === 1) { state = s; break; } } catch (e) { /* not a state message */ }
    }
    lastFetch = Date.now();
    try { if (state) localStorage.setItem('gpe-state', JSON.stringify(state)); } catch (e) { /* ignore */ }
    return state;
  }
  async function refresh(topic) {
    try { await fetchState(topic); lastErr = ''; } catch (e) { lastErr = e.message || String(e); }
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
  return { refresh, cached, chatUrl, history, get state() { return state; }, get lastFetch() { return lastFetch; }, get error() { return lastErr; } };
})();
