// GP Edge <-> your PC watcher, through your private ntfy channel.
//   <channel>        : chat lines (the app sends "!..." lines: the watcher acts without a reply notification)
//   <channel>-state  : the watcher posts your open offers, recent sales, daily totals and holdings here
// The channel name is kept only on this phone (localStorage), never in the app's files.
'use strict';
const Sync = (() => {
  const SERVER = 'https://ntfy.sh';
  let state = null, lastFetch = 0, lastErr = '';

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
    return state;
  }
  function cached() {
    if (!state) { try { state = JSON.parse(localStorage.getItem('gpe-state') || 'null'); } catch (e) { state = null; } }
    return state;
  }
  // ntfy.sh does not accept messages sent from other websites (an anti-abuse rule), so commands
  // go through your own GP chat page: the app copies them and opens it, you paste and send.
  const chatUrl = (topic) => SERVER + '/' + encodeURIComponent(topic);
  return { refresh, cached, chatUrl, get state() { return state; }, get lastFetch() { return lastFetch; }, get error() { return lastErr; } };
})();
