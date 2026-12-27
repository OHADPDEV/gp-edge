// Coffer desktop (v68). Only runs on a wide screen with a mouse; phones and narrow windows keep the normal pages.
// It never builds its own numbers: the pages draw as always, and this file lays them out for a big screen:
// menu and accounts on the left, a bar on top, your GE slots as a board, columns, and items opening beside the list.
'use strict';
const DK = { on: false, from: 'now', arg: '', key: '', sort: {}, sug: [], si: 0 };
const deskOn = () => innerWidth >= 1100 && isDesk();
const DK_ITEM = ['item', 'stuck', 'rescue'], DK_LIST = ['now', 'discover', 'trades', 'favs', 'night', 'best', 'combine', 'flips', 'skilling', 'profile', 'sim'];
const dkEl = (tag, id, html) => { const e = document.createElement(tag); e.id = id; if (html) e.innerHTML = html; return e; };

// ---------- the frame ----------
function deskStart() {
  const app = document.getElementById('app'), nav = document.getElementById('nav'), view = document.getElementById('view');
  const rail = dkEl('aside', 'rail', '<a class="rl-b" href="#/now"><img src="icons/logo-coin.png" alt=""><b>Coffer</b></a>');
  rail.append(nav, dkEl('div', 'rail-x'));
  const bar = dkEl('header', 'bar', '<div class="bq"><label class="search">' + ICON.search + '<input id="dq" type="search" placeholder="Search any item" autocomplete="off" aria-label="Search any item" role="combobox" aria-expanded="false" aria-controls="dsug"><kbd>/</kbd></label><div id="dsug" role="listbox" hidden></div></div><div id="bar-x"></div>');
  const ms = dkEl('section', 'master'); ms.setAttribute('aria-label', 'List');
  app.prepend(rail, bar, ms); view.before(ms);
  document.body.classList.add('desk'); DK.on = true;
  if (!S.dk1) { S.dk1 = 1; S.lview = 'table'; S.listView = 'rows'; save(); }   // first time on the desktop layout: tables. The List button still works
  UI.fold = UI.fold || {}; if (UI.fold['Overnight combines'] == null) UI.fold['Overnight combines'] = true;
}
function deskStop() {
  const app = document.getElementById('app'); document.getElementById('view').after(document.getElementById('nav'));
  ['rail', 'bar', 'master', 'dkeys'].forEach((k) => { const e = document.getElementById(k); if (e) e.remove(); });
  document.body.classList.remove('desk', 'split', 'dx'); DK.on = false;
}
function deskRail() {
  const link = (r, l, ic) => '<a href="#/' + r + '" class="' + (DK.nav === r ? 'on' : '') + '" title="' + l + '">' + ic + '<span>' + l + '</span></a>';
  let h = '<div class="rl-m">' + link('night', 'Overnight', ICON.moon) + link('favs', 'Favourites', ICON.star) + link('settings', 'Settings', ICON.wrench) + '</div>';
  const l = acList(), cur = acCur(), n = S.members ? 8 : 3;
  if (Sync.cachedAll()) {
    h += '<div class="rl-a"><p class="xs mut">Accounts, slots in use</p>' + l.map((a) => {
      const k = acOpen(a).length, td = acToday(a);
      return '<button data-act="acctSet" data-n="' + esc(a) + '" class="' + (a === cur ? 'on' : '') + '" aria-pressed="' + (a === cur) + '" title="' + esc(a) + ': ' + k + ' of ' + n + ' slots in use">' + avSvg(a, 28) + '<span class="rl-t"><b>' + esc(a) + '</b><span class="rl-s">' + Array.from({ length: n }, (_, i) => '<i class="' + (i < k ? 'u' : '') + '"></i>').join('') + '</span></span>' + (td ? '<small class="' + (td < 0 ? 'r' : 'g') + '">' + FS(td) + '</small>' : '') + '</button>';
    }).join('') + (l.length > 1 ? '<button data-act="acctSet" data-n="all" class="' + (cur === 'all' ? 'on' : '') + '" title="All accounts added up"><span class="av av-all" style="width:28px;height:28px">' + l.length + '</span><span class="rl-t"><b>All together</b></span></button>' : '') + (typeof simBtn === 'function' ? simBtn('', 28) : '') + '</div>';
  } else if (typeof simBtn === 'function' && SIM.d) h += '<div class="rl-a">' + simBtn('', 28) + '</div>';
  document.getElementById('rail-x').innerHTML = h;
  document.querySelectorAll('#nav a').forEach((a) => { a.classList.toggle('on', a.dataset.tab === DK.nav); a.title = a.textContent.trim(); });
}
function deskBar() {
  const s = stats(0), m = money(), n = nightOn(), st = (l, v, c) => '<div class="bs"><span>' + l + '</span><b class="' + (c || '') + '">' + v + '</b></div>';
  document.getElementById('bar-x').innerHTML = st('Profit today', s ? FS(s.p) : '–', s && s.p ? (s.p < 0 ? 'r' : 'g') : '') + (m.stack ? st('Free GP', F(m.free), m.free < 0 ? 'r' : '') + st('Stack', F(m.stack)) : '') +
    '<div class="bs bs-c"><span>Your time</span>' + liveLine() + '</div>' +
    '<div class="bb"><button class="back" data-act="refresh" aria-label="Refresh prices" title="Refresh prices (R)">' + ICON.refresh + '</button><button class="back' + (n ? ' night' : '') + '" data-act="night" aria-pressed="' + n + '" aria-label="Night mode" title="Night mode (N)">' + ICON.moon + '</button>' +
    '<button class="vm-btn" data-act="mini" title="A small window that stays on top of the game (M)">' + (MINI.w ? 'Close mini' : 'Mini') + '</button><button class="vm-btn" data-act="vmode" title="' + (S.simple ? 'Show more details' : 'Back to the simple view') + '">' + (S.simple ? 'Detailed' : 'Simple') + '</button><button class="back" data-act="dkeys" aria-label="Keyboard shortcuts" title="Keyboard shortcuts (?)"><b>?</b></button></div>';
}

// ---------- your GE slots, laid out like the Grand Exchange window ----------
function slotBoard() {
  const st = Sync.cached(); if (!st) return '';
  const who = acTrader(), open = acOpen(who), n = Math.max(S.members ? 8 : 3, open.length), info = {}, q = (x) => full(Math.round(x * 100) / 100);
  if (acCur() !== 'all') miniTrades().forEach((x) => { info[x.id] = x; });
  const free = n - open.length, busy = new Set(open.map((o) => 'i' + o.it));
  const ideas = free ? miniPicks(free + busy.size + 4).filter((p) => !/Riskier/.test(p.note) && !busy.has('i' + p.key.slice(1))) : [];
  const tile = open.map((o) => {
    const x = info['o' + o.i], b = o.s === 'b', g = o.g || 0, p = o.q ? Math.min(100, g / o.q * 100) : 0, done = p >= 100;
    return '<a class="gs ' + (b ? 'gs-b' : 'gs-s') + (x && x.nc === 'r' ? ' gs-r' : '') + '" href="' + (o.it > 0 ? '#/item/i' + o.it : '#/trades') + '"><span class="gs-h"><b>' + (b ? 'Buy' : 'Sell') + '</b><span>' + q(g) + ' / ' + q(o.q) + '</span></span><span class="gs-n">' + esc(o.it > 0 ? Engine.name(o.it) : o.n || 'Offer') + '</span>' +
      '<span class="gs-p" role="progressbar" aria-valuenow="' + Math.round(p) + '" aria-valuemin="0" aria-valuemax="100" aria-label="Filled"><i class="' + (done ? 'ok' : '') + '" style="width:' + p.toFixed(1) + '%"></i></span>' +
      '<span class="gs-f"><b>' + full(o.p) + '</b>' + (x && x.pr != null ? '<b class="' + (x.pr < 0 ? 'r' : 'g') + '">' + FS(x.pr) + '</b>' : '') + '</span><small class="' + (done ? 'g' : x ? x.nc : 'mut') + '">' + (done ? 'Done: collect it' : x ? x.note : 'Offer is in') + '</small></a>';
  });
  for (let i = 0; i < free; i++) {
    const p = ideas[i];
    tile.push(p ? '<a class="gs gs-e" href="#/item/' + p.key + '"><span class="gs-h"><b>Free slot</b></span><span class="gs-n">' + esc(p.n) + '</span><span class="gs-f"><b>' + F(p.buy) + '</b><b class="g">' + FS(p.pr) + '</b></span><small class="mut">' + (p.tc === 'c' ? 'Combine' : 'Flip') + ' idea, profit each</small></a>' : '<div class="gs gs-e"><span class="gs-h"><b>Free slot</b></span></div>');
  }
  return '<section class="gboard" aria-label="Grand Exchange slots"><div class="row"><h2>' + esc(who) + '\'s Grand Exchange slots</h2><span class="s mut">' + (free ? '<b class="gold">' + free + '</b> free' : 'all in use') + '</span></div><div class="gs-g">' + tile.join('') + '</div></section>';
}

// ---------- pages: columns, extra table columns, sorting ----------
const DX = [['Margin', (c) => (c.cost > 0 ? (c.profit / c.cost * 100).toFixed(1) + '%' : '–')], ['Limit', (c) => (c.limit ? full(c.limit) : '–')], ['Sold/hr', (c) => (c.vol ? F(Math.round(c.vol)) : '–')]];
const _sRow68 = sRow;
sRow = function (o) {
  const h = _sRow68(o); if (!DK.dx || !/data-tk="pick"/.test(h)) return h;
  const c = Engine.byKey(o.href.slice(7)); if (!c) return h;
  const i = h.lastIndexOf('<span class="pill'); return h.slice(0, i) + DX.map((d) => '<span class="tc tc-x tc-d">' + d[1](c) + '</span>').join('') + h.slice(i);
};
function cellNum(t) {   // "+1.31m", "13,888,782", "~1h 5m", "2.1%"
  const s = String(t).replace(/[,~+%\s]/g, '').replace(/−/g, '-'); let m = /^(-?)(?:(\d+)d)?(?:(\d+)h)?(?:(\d+)m(?:in)?)?$/.exec(s);
  if (/^~/.test(String(t).trim()) && m) return (+m[2] || 0) * 1440 + (+m[3] || 0) * 60 + (+m[4] || 0);
  m = /^(-?[\d.]+)([kmb]?)/i.exec(s); return m ? +m[1] * ({ k: 1e3, m: 1e6, b: 1e9 }[m[2].toLowerCase()] || 1) : -Infinity;
}
function deskTables(v) {
  v.querySelectorAll('.trow.thead').forEach((hd) => {
    const first = hd.nextElementSibling; if (!first) return; const tk = first.dataset.tk, id = UI.route + '|' + tk, s = DK.sort[id];
    if (first.querySelector('.tc-d')) { hd.lastElementChild.insertAdjacentHTML('beforebegin', DX.map((d) => '<span class="tc tc-x tc-d">' + d[0] + '</span>').join('')); }
    [...hd.children].forEach((c, i) => { const on = s && s.i === i; c.innerHTML = '<button data-act="dsort" data-k="' + id + '" data-i="' + i + '" title="Sort the rows shown">' + c.textContent + (on ? (s.d > 0 ? ' ▾' : ' ▴') : '') + '</button>'; if (on) c.setAttribute('aria-sort', s.d > 0 ? 'descending' : 'ascending'); });
    if (!s) return;
    const rows = []; for (let r = hd.nextElementSibling; r && r.matches('a.trow'); r = r.nextElementSibling) rows.push(r);
    const val = (r) => (s.i ? cellNum(r.children[s.i].textContent) : r.querySelector('.sr-t').textContent.trim().replace(/^(Flip|Combine)\s*/, '')), end = rows[rows.length - 1].nextSibling;
    rows.map((r) => [val(r), r]).sort((a, b) => (s.i ? b[0] - a[0] : a[0].localeCompare(b[0])) * s.d).forEach(([, r]) => hd.parentElement.insertBefore(r, end));
  });
}
ACT.dsort = (el) => { const k = el.dataset.k, i = +el.dataset.i, s = DK.sort[k]; if (!s || s.i !== i) DK.sort[k] = { i, d: 1 }; else if (s.d > 0) s.d = -1; else delete DK.sort[k]; render(); };
function deskHome(v) {
  v.querySelectorAll(':scope > .tcols').forEach((w) => { w.querySelectorAll(':scope > div > *').forEach((n) => w.before(n)); w.remove(); });
  const g = document.createElement('div'); g.className = 'dh'; g.innerHTML = '<div class="dh1"></div><div class="dh2"></div><div class="dh3"></div>';
  const [a, b, c] = g.children, ttl = (n) => ((n.querySelector && n.querySelector('h2') || {}).textContent || '');
  [...v.children].forEach((n) => {
    if (n.matches('.top, .liverow, .search, #sug, .acctbar') || (n.matches('.stip') && / idle: | offers? in/.test(n.textContent))) return void n.remove();   // all of it lives in the frame now
    if (n.matches('.vsw')) return void a.prepend(n);
    if (n.matches('.shero') || /^Your (combos|positions)/.test(ttl(n))) return void b.append(n);
    if (/^Picks for you/.test(ttl(n)) || n.matches('.sslow')) return void a.append(n);
    c.append(n);
  });
  v.prepend(g); const gb = slotBoard(); if (gb) g.insertAdjacentHTML('beforebegin', gb);
}
/* two columns, each block going to the shorter side; on Trades what you are in stays left and the history goes right */
function deskTwo(v, width) {
  if (width < 900) return;
  const g = document.createElement('div'), L = document.createElement('div'), R = document.createElement('div'); g.className = 'd2'; g.append(L, R);
  const top = v.querySelector(':scope > .top'), items = [...v.children].filter((n) => n !== top).flatMap((n) => (n.matches('.cols') ? [...n.children] : [n]));
  v.append(g); const tr = UI.route === 'trades';
  items.forEach((n) => { if (n.matches('.vsw')) return void L.append(n); (tr ? (n.matches('.card') && !/^Your record/.test((n.querySelector('h2') || {}).textContent || '') ? R : L) : L.offsetHeight <= R.offsetHeight ? L : R).append(n); });
  v.querySelectorAll(':scope > .cols').forEach((n) => n.remove()); if (!R.children.length) { [...L.children].forEach((n) => v.append(n)); g.remove(); }
}
function deskPage(width) {
  const v = document.getElementById('view');
  if (DK_LIST.includes(UI.route)) { try { deskTables(v); if (UI.route === 'now' && S.simple && !UI.advHome && !nightOn()) deskHome(v); } catch (e) { console.error(e); } }
  try { if (['trades', 'profile', 'settings', 'sim'].includes(UI.route) && !(UI.route === 'trades' && (!S.simple || UI.advTrades))) deskTwo(v, width || v.clientWidth); } catch (e) { console.error(e); }
  v.dataset.r = UI.route;
}
function deskMark(scroll) {
  const pane = document.getElementById(document.body.classList.contains('split') ? 'master' : 'view'), h = document.body.classList.contains('split') ? '#/' + UI.route + '/' + UI.arg : DK.sel;
  let hit = null; pane.querySelectorAll('a[href]').forEach((a) => { const on = a.getAttribute('href') === h && a.offsetHeight < 220; a.classList.toggle('dsel', on); if (on && !hit) hit = a; });
  if (hit && scroll) hit.scrollIntoView({ block: 'nearest' });
}

// ---------- drawing: the list and the item side by side ----------
const _render68 = render;
render = function () {
  if (!deskOn()) { if (DK.on) deskStop(); return _render68(); }
  if (!DK.on) deskStart();
  const r = UI.route, a = UI.arg, item = DK_ITEM.includes(r), key = r + '/' + a, moved = key !== DK.key, view = document.getElementById('view'), ms = document.getElementById('master'), was = document.body.classList.contains('split');
  if (!item) { DK.from = DK_LIST.includes(r) ? r : DK.from; DK.arg = DK_LIST.includes(r) ? a : DK.arg; }
  document.body.classList.toggle('split', item); DK.nav = item ? DK.from : r;
  if (item) {
    const top = ms.scrollTop, vt = was && !moved ? view.scrollTop : 0; DK.dx = false; UI.route = DK.from; UI.arg = DK.arg;
    try { _render68(); deskPage(ms.clientWidth); } finally { UI.route = r; UI.arg = a; }
    ms.replaceChildren(...view.childNodes); ms.dataset.r = view.dataset.r; ms.scrollTop = top;
    _render68(); deskPage(); view.scrollTop = vt;
    const x = view.querySelector('.top .back[data-act="back"]'); if (x) { x.innerHTML = '&times;'; x.title = 'Close (Esc)'; x.setAttribute('aria-label', 'Close'); }
  } else {
    const vt = was ? ms.scrollTop : moved ? 0 : view.scrollTop; ms.replaceChildren(); DK.dx = r === 'discover' && innerWidth >= 1300;
    _render68(); deskPage(); view.scrollTop = vt; if (DK.key && was) DK.sel = '#/' + DK.key;
  }
  document.body.classList.toggle('dx', !!DK.dx && !item);
  DK.key = key; deskBar(); deskRail(); deskMark(moved && (item || was));
};
const _back68 = ACT.back;
ACT.back = () => { if (DK.on && document.body.classList.contains('split')) location.hash = '#/' + DK.from + (DK.arg ? '/' + DK.arg : ''); else _back68(); };
let DKR = 0; addEventListener('resize', () => { clearTimeout(DKR); DKR = setTimeout(() => { if (deskOn() !== DK.on || DK.on) { if (!typing()) render(); } }, 200); });

// ---------- search that is always there ----------
function dkSug() {
  const i = document.getElementById('dq'), box = document.getElementById('dsug'), q = i.value.trim(); DK.sug = q.length >= 2 ? Engine.search(q, 9) : []; DK.si = 0;
  box.hidden = q.length < 2; i.setAttribute('aria-expanded', String(!box.hidden));
  box.innerHTML = DK.sug.length ? DK.sug.map((r, k) => { const p = Engine.price(r.id); return '<button role="option" data-act="dgo" data-id="' + r.id + '" class="' + (k ? '' : 'on') + '"><span>' + esc(r.name) + '</span><small>' + (p ? F(p.buy) + ' / ' + F(p.sell) : 'no recent trades') + '</small></button>'; }).join('') : '<p class="s mut">No item with that name.</p>';
}
function dkClear() { const i = document.getElementById('dq'); if (!i) return; i.value = ''; i.blur(); document.getElementById('dsug').hidden = true; i.setAttribute('aria-expanded', 'false'); }
ACT.dgo = (el) => { dkClear(); location.hash = '#/item/i' + el.dataset.id; };
document.addEventListener('input', (e) => { if (e.target.id === 'dq') dkSug(); });
document.addEventListener('pointerdown', (e) => { if (DK.on && !e.target.closest('.bq')) { const b = document.getElementById('dsug'); if (b && !b.hidden) dkClear(); } const k = document.getElementById('dkeys'); if (k && !e.target.closest('#dkeys, [data-act="dkeys"]')) k.remove(); });

// ---------- keyboard ----------
const DKEYS = [['/', 'Search'], ['1 to 4', 'Home, Discover, Trades, Profile'], ['J / K', 'Next or previous row'], ['Enter', 'Open the row'], ['↑ ↓', 'Browse items while one is open'], ['Esc', 'Close the item'], ['V', 'List or table'], ['M', 'Mini window'], ['N', 'Night mode'], ['R', 'Refresh prices']];
ACT.dkeys = () => { const o = document.getElementById('dkeys'); if (o) return void o.remove(); document.body.append(dkEl('div', 'dkeys', '<h2>Keyboard shortcuts</h2><dl>' + DKEYS.map(([k, t]) => '<div><dt><kbd>' + k + '</kbd></dt><dd>' + t + '</dd></div>').join('') + '</dl>')); };
function dkMove(d) {
  const split = document.body.classList.contains('split'), pane = document.getElementById(split ? 'master' : 'view');
  const rows = [...pane.querySelectorAll('a.srow, a.bc-r, a.gs')].filter((a) => a.offsetParent && /^#\/item\//.test(a.getAttribute('href'))); if (!rows.length) return;
  const i = rows.findIndex((a) => a.classList.contains('dsel')), n = rows[i < 0 ? (d > 0 ? 0 : rows.length - 1) : Math.max(0, Math.min(rows.length - 1, i + d))], h = n.getAttribute('href');
  DK.sel = h; if (split) location.replace(h); else deskMark(true);
}
document.addEventListener('keydown', (e) => {
  if (!DK.on || e.ctrlKey || e.metaKey || e.altKey) return;
  const t = e.target, q = t.id === 'dq', k = e.key;
  if (q) {
    if (k === 'Escape') { dkClear(); e.preventDefault(); }
    else if ((k === 'ArrowDown' || k === 'ArrowUp') && DK.sug.length) { DK.si = (DK.si + (k === 'ArrowDown' ? 1 : -1) + DK.sug.length) % DK.sug.length; document.querySelectorAll('#dsug button').forEach((b, i) => b.classList.toggle('on', i === DK.si)); e.preventDefault(); }
    else if (k === 'Enter' && DK.sug[DK.si]) { const id = DK.sug[DK.si].id; dkClear(); location.hash = '#/item/i' + id; e.preventDefault(); }
    return;
  }
  if (t.closest && t.closest('input, textarea, select, [contenteditable]')) return;
  const split = document.body.classList.contains('split'), go = (f) => { e.preventDefault(); f(); }, l = k.toLowerCase();
  if (k === '/') go(() => document.getElementById('dq').focus());
  else if (k === '?') go(ACT.dkeys);
  else if (k === 'Escape') { const o = document.getElementById('dkeys'); if (o) o.remove(); else if (split) go(ACT.back); }
  else if (l === 'j' || (split && k === 'ArrowDown')) go(() => dkMove(1));
  else if (l === 'k' || (split && k === 'ArrowUp')) go(() => dkMove(-1));
  else if (k === 'Enter' && !split && DK.sel && !(t.closest && t.closest('a, button'))) go(() => { location.hash = DK.sel; });
  else if (/^[1-5]$/.test(k)) { const a = document.querySelectorAll('#nav a')[+k - 1]; if (a) go(() => { location.hash = a.getAttribute('href'); }); }
  else if (l === 'v') go(() => ACT.lview({ dataset: { v: S.lview === 'table' ? 'list' : 'table' } }));
  else if (l === 'm') go(ACT.mini); else if (l === 'n') go(ACT.night); else if (l === 'r') go(ACT.refresh);
});
