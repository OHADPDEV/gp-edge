// v73: "Did it sell?" Trades made away from the PC (phone, RuneLite closed) never reach the watcher. It notices that an offer's
// GE slot was used again, that an offer has been silent for 2 days, or that something was held for 36+ hours, and asks here.
// One tap answers. The answer goes through the same private mailbox as Message Claude; the PC books it and the question goes away.
'use strict';
const askKey = (a) => a.k + a.i + '|' + a.t;
function askList() {
  const st = Sync.cached(); if (!st || !Array.isArray(st.ask)) return [];
  const cur = acCur(), many = acMany(), m = acMain(), now = Date.now(), done = S.askDone || {};
  return st.ask.filter((a) => (cur === 'all' || !many || (a.a || m) === cur) && !(now - (done[askKey(a)] || 0) < 24e4));   // answered: hidden while the PC books it, back after 4 minutes if it did not arrive
}
const askNum = (n) => (n >= 1e6 ? +(n / 1e6).toFixed(6) + 'm' : String(Math.round(n)));   // exact: 14112300 shows as 14.1123m
const askWhen = (t) => new Date(t * 1000).toLocaleString('en-GB', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' });
function askProfit(a) {
  const p = parseGp(UI.askP), q = +UI.askQ || a.q; if (!p || !a.c) return '';
  const each = p - Engine.tax(p, a.it) - a.c;
  return (each >= 0 ? 'Profit' : 'Loss') + ' about <b class="' + (each >= 0 ? 'g' : 'r') + '">' + FS(each * q) + '</b> after tax';
}
function askForm(a) {
  const buy = a.s === 'b', held = a.k === 'h', id = askKey(a);
  return '<div class="missf"><div class="' + (held && a.q > 1 ? 'grid2' : '') + '">' +
    (held && a.q > 1 ? '<label class="lbl">How many<input class="inp" data-askq inputmode="numeric" value="' + esc(String(UI.askQ || a.q)) + '"></label>' : '') +
    '<label class="lbl">' + (buy ? 'Paid each' : 'Sold at, each') + '<input class="inp" data-askp inputmode="decimal" value="' + esc(String(UI.askP || '')) + '"></label></div>' +
    (held ? '<div class="chips" role="group" aria-label="When did it sell">' + ['Today', 'Yesterday', 'Before that'].map((l, i) => '<button type="button" class="chip ' + ((UI.askD || 0) === i ? 'on' : '') + '" data-act="askDay" data-v="' + i + '" aria-pressed="' + ((UI.askD || 0) === i) + '">' + l + '</button>').join('') + '</div><div class="s" data-askr>' + askProfit(a) + '</div>' : '') +
    '<div class="btns"><button class="btn small" data-act="askSave" data-k="' + esc(id) + '">Save</button><button class="btn ghost small" data-act="askOpen" data-k="' + esc(id) + '">Back</button></div></div>';
}
function askCard(a) {
  const k = esc(askKey(a)), buy = a.s === 'b', q = full(a.q), btn = (c, act, v, l) => '<button class="btn ' + c + 'small" data-act="' + act + '" data-k="' + k + '"' + (v ? ' data-v="' + v + '"' : '') + '>' + l + '</button>';
  const txt = a.k === 'o'
    ? 'Your ' + (buy ? 'buy' : 'sell') + ' offer O' + a.i + ' still had ' + q + ' to go at ' + F(a.p) + '. ' + (a.w === 'slot' ? 'Its GE slot is used by something else now.' : 'No news about it for 2 days.') + ' Last seen ' + askWhen(a.t) + '.'
    : 'You bought ' + (a.q > 1 ? q : 'it') + (a.w === 'set' ? ' (all the parts)' : '') + ' for ' + F(a.c) + (a.q > 1 ? ' each' : '') + ', ' + askWhen(a.t) + ', and no sale was seen.';
  return '<div class="misscard askcard"><div><div class="nm">' + esc(a.n) + (a.q > 1 ? ' x' + q : '') + '</div><div class="s mut">' + txt + '</div></div>' +
    (UI.askK === askKey(a) ? askForm(a) : '<div class="btns">' + (a.k === 'o'
      ? btn('', 'askOpen', '', buy ? 'Bought' : 'It sold') + btn('ghost ', 'askSay', 'no', buy ? 'Cancelled' : 'Not sold') + (a.w === 'old' ? btn('ghost ', 'askSay', 'open', 'Still open') : '')
      : btn('', 'askOpen', '', 'It sold') + btn('ghost ', 'askSay', 'keep', 'Still have it')) + '</div>') + '</div>';
}
function askSection() {
  const l = askList(); if (!l.length) return '';
  return '<section class="needs asks" aria-label="Did these sell?"><h2>Did ' + (l.length > 1 ? 'these' : 'this') + ' sell? (' + l.length + ')</h2>' + l.map(askCard).join('') + '</section>';
}
async function askSend(a, cmd, msg) {
  if (UI.askBusy) return; UI.askBusy = true;
  const k = askKey(a), d = S.askDone || {}, now = Date.now(); for (const x in d) if (now - d[x] > 864e5) delete d[x];
  try { await sendBox('COFFER-DO ' + cmd); d[k] = now; S.askDone = d; UI.askK = null; save(); toast(msg); setTimeout(() => { if (!typing()) render(); }, 245e3); }
  catch (e) { toast('Could not send it. Check your internet and try again.'); }
  UI.askBusy = false; render();
}
const askGet = (el) => askList().find((x) => askKey(x) === el.dataset.k);
Object.assign(ACT, {
  askOpen: (el) => {
    const a = askGet(el); if (!a) return render();
    if (UI.askK === askKey(a)) UI.askK = null;
    else { const p = Engine.price(a.it); UI.askK = askKey(a); UI.askP = askNum(a.p || (p && (p.sell || p.high)) || a.c); UI.askQ = ''; UI.askD = 0; }
    render(); const i = $('[data-askp]'); if (i) { i.focus(); i.select(); }
  },
  askDay: (el) => { UI.askD = +el.dataset.v; render(); },
  askSay: (el) => {
    const a = askGet(el), v = el.dataset.v; if (!a) return render();
    askSend(a, (a.k === 'o' ? 'gone ' : 'held ') + a.i + ' ' + v, v === 'keep' ? 'OK. Coffer will not ask about it for 2 weeks.' : v === 'open' ? 'OK, still open.' : 'OK, it stays out of your profit.');
  },
  askSave: (el) => {
    const a = askGet(el); if (!a) return render();
    const p = parseGp(UI.askP), q = a.k === 'h' && UI.askQ ? parseGp(UI.askQ) : a.q, ref = a.p || a.c;
    if (!p) return toast('Type the price of one, like 14.1m or 9500.');
    if (!q || q > a.q) return toast('It can be up to ' + full(a.q) + '.');
    if (p < ref / 3 || p > ref * 3) return toast(F(p) + ' is far from ' + F(ref) + '. Check the price of one.');
    askSend(a, a.k === 'o' ? 'gone ' + a.i + ' sold ' + p : 'held ' + a.i + ' ' + q + ' sold ' + p + ' ' + (UI.askD || 0), 'Saved. Your PC adds it within a minute.');
  }
});
document.addEventListener('input', (e) => {
  const t = e.target; if (!t.matches || !t.matches('[data-askp],[data-askq]')) return;
  if (t.matches('[data-askp]')) UI.askP = t.value; else UI.askQ = t.value;
  const a = askList().find((x) => askKey(x) === UI.askK), r = $('[data-askr]'); if (a && r) r.innerHTML = askProfit(a);
});
// Trades: above everything that waits for you. Home: one line that leads there.
const _vTrades73 = vTrades;
vTrades = function () {
  const h = _vTrades73(); let c = ''; try { c = askSection(); } catch (e) { console.error(e); return h; } if (!c) return h;
  const i = [h.indexOf('<section class="needs"'), h.indexOf('<section class="shero"'), h.indexOf('<div class="grid3 tsum"')].filter((x) => x > 0).sort((a, b) => a - b)[0];
  return i ? h.slice(0, i) + c + h.slice(i) : h + c;
};
const _vNow73 = vNow;
vNow = function () {
  const h = _vNow73(); let n = 0; try { n = nightOn() ? 0 : askList().length; } catch (e) { console.error(e); } if (!n) return h;
  const c = '<a class="askline" href="#/trades"><span>Did ' + (n > 1 ? 'these ' + n + ' trades' : askList()[0] ? esc(askList()[0].n) : 'it') + ' sell?</span><b>Answer</b></a>', i = h.indexOf('</section>');
  return i > 0 ? h.slice(0, i + 10) + c + h.slice(i + 10) : h + c;
};
