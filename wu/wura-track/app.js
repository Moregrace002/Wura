(function () {
  var KEY = 'wura.v1';
  var SYM = { NGN: '₦', USD: '$', GBP: '£', EUR: '€', GHS: 'GH₵', KES: 'KSh', ZAR: 'R' };
  var CATS = {
    income: ['Sales', 'Services', 'Other income'],
    expense: ['Stock and supplies', 'Rent', 'Transport', 'Salaries', 'Marketing', 'Family support', 'Other expense']
  };
  var $ = function (s) { return document.querySelector(s); };
  var $$ = function (s) { return Array.prototype.slice.call(document.querySelectorAll(s)); };

  function fresh() { return { started: false, currency: 'NGN', entries: [] }; }
  function load() {
    try { return JSON.parse(localStorage.getItem(KEY)) || fresh(); } catch (e) { return fresh(); }
  }
  var S = load();
  function save() { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} }

  function ymd(d) {
    return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
  }
  function ago(k) { var d = new Date(); d.setDate(Math.max(1, d.getDate() - k)); return ymd(d); }
  function fmt(n) { return (n < 0 ? '-' : '') + SYM[S.currency] + Math.round(Math.abs(n)).toLocaleString('en-US'); }
  function uid() { return Date.now().toString(36) + Math.random().toString(36).slice(2, 6); }
  function esc(t) { var d = document.createElement('div'); d.textContent = t; return d.innerHTML; }

  function sample() {
    var rows = [
      ['income', 600000, 'Sales', 'Sample sale', 6], ['income', 320000, 'Services', 'Sample job', 2],
      ['expense', 250000, 'Stock and supplies', 'Sample stock', 5], ['expense', 120000, 'Rent', 'Sample rent', 4],
      ['expense', 67500, 'Transport', 'Sample delivery', 1]
    ];
    return rows.map(function (r) {
      return { id: uid(), type: r[0], amount: r[1], cat: r[2], note: r[3], date: ago(r[4]), sample: true };
    });
  }

  function toast(msg) {
    var t = $('#toast'); t.textContent = msg; t.classList.add('show');
    clearTimeout(toast.h); toast.h = setTimeout(function () { t.classList.remove('show'); }, 3200);
  }

  function totals() {
    var m = ymd(new Date()).slice(0, 7), wk = ago(7), inc = 0, exp = 0, week = 0;
    S.entries.forEach(function (e) {
      if (e.date.slice(0, 7) === m) { if (e.type === 'income') inc += e.amount; else exp += e.amount; }
      if (e.type === 'income' && e.date >= wk) week += e.amount;
    });
    return { inc: inc, exp: exp, week: week };
  }

  function insight(t) {
    if (!S.entries.length) return 'Add your first income or expense to see where you stand.';
    if (t.inc === 0 && t.exp === 0) return 'Nothing logged this month yet. Add today\'s sales and costs.';
    if (t.exp > t.inc) return 'You spent more than you earned this month.';
    var pct = t.inc ? Math.round(t.exp / t.inc * 100) : 0;
    if (pct >= 85) return 'Expenses are ' + pct + '% of income this month.';
    if (t.week > 0) return 'Set aside ' + fmt(t.week * 0.1) + ' (10% of this week\'s income) before you spend.';
    return 'Set aside 10% of your next income before you spend.';
  }

  function render() {
    var t = totals();
    $('#left').textContent = fmt(t.inc - t.exp);
    $('#inc').textContent = fmt(t.inc);
    $('#exp').textContent = fmt(t.exp);
    $('#insight').textContent = insight(t);
    $('#sampleNote').hidden = !S.entries.some(function (e) { return e.sample; });
    $('#currency').value = S.currency;

    var list = $('#list');
    if (!S.entries.length) {
      list.innerHTML = '<p class="empty glass">No entries yet. Tap + to add your first one.</p>';
      return;
    }
    var sorted = S.entries.slice().sort(function (a, b) { return a.date < b.date ? 1 : a.date > b.date ? -1 : 0; });
    var html = '', last = '';
    sorted.forEach(function (e) {
      if (e.date !== last) { last = e.date; html += '<p class="day">' + new Date(e.date + 'T12:00:00').toLocaleDateString(undefined, { weekday: 'short', day: 'numeric', month: 'short' }) + '</p>'; }
      html += '<div class="entry glass"><div class="meta"><b>' + esc(e.cat) + '</b><span>' + esc(e.note || (e.type === 'income' ? 'Income' : 'Expense')) + '</span></div>' +
        '<span class="v ' + (e.type === 'income' ? 'in' : 'out') + '">' + (e.type === 'income' ? '+' : '-') + fmt(e.amount) + '</span>' +
        '<button class="del" data-id="' + e.id + '" aria-label="Delete this entry">×</button></div>';
    });
    list.innerHTML = html;
  }

  function showApp() { $('#welcome').hidden = true; $('#app').hidden = false; render(); }
  function showWelcome() { $('#app').hidden = true; $('#welcome').hidden = false; }
  function go(tab) {
    $$('.tab').forEach(function (s) { s.hidden = s.id !== 'tab-' + tab; });
    $$('nav [data-tab]').forEach(function (b) {
      if (b.dataset.tab === tab) b.setAttribute('aria-current', 'page'); else b.removeAttribute('aria-current');
    });
    window.scrollTo(0, 0);
  }
  function fillCats() {
    var type = document.querySelector('input[name=type]:checked').value;
    $('#cat').innerHTML = CATS[type].map(function (c) { return '<option>' + c + '</option>'; }).join('');
  }

  $('#tryBtn').addEventListener('click', function () {
    if (!S.started && !S.entries.length) S.entries = sample();
    S.started = true; save(); showApp();
  });
  $('#loginBtn').addEventListener('click', function () {
    toast('Accounts arrive in the next version. For now, your records stay on this device.');
  });
  $$('nav [data-tab]').forEach(function (b) { b.addEventListener('click', function () { go(b.dataset.tab); }); });
  $('#addBtn').addEventListener('click', function () {
    $('#entryForm').reset(); fillCats(); $('#sheet').showModal(); $('#amount').focus();
  });
  $('#cancel').addEventListener('click', function () { $('#sheet').close(); });
  $$('input[name=type]').forEach(function (r) { r.addEventListener('change', fillCats); });
  $('#entryForm').addEventListener('submit', function (ev) {
    var f = ev.target, amount = parseFloat(f.amount.value);
    if (!(amount > 0)) { ev.preventDefault(); toast('Enter an amount above zero.'); return; }
    S.entries.push({ id: uid(), type: f.type.value, amount: amount, cat: f.cat.value, note: f.note.value.trim(), date: ymd(new Date()) });
    save(); render(); toast('Saved.');
  });
  $('#list').addEventListener('click', function (ev) {
    var b = ev.target.closest('.del'); if (!b) return;
    S.entries = S.entries.filter(function (e) { return e.id !== b.dataset.id; });
    save(); render(); toast('Entry deleted.');
  });
  $('#clearSample').addEventListener('click', function () {
    S.entries = S.entries.filter(function (e) { return !e.sample; }); save(); render(); toast('Sample data cleared.');
  });
  $('#currency').addEventListener('change', function (ev) { S.currency = ev.target.value; save(); render(); });
  $('#wipe').addEventListener('click', function () {
    if (!confirm('Delete all your records on this device? This cannot be undone.')) return;
    S = fresh(); save(); showWelcome();
  });

  function openAbout() { $('#about').showModal(); }
  $('#aboutBtn').addEventListener('click', openAbout);
  $('#aboutMe').addEventListener('click', openAbout);
  $('#aboutClose').addEventListener('click', function () { $('#about').close(); });

  if (S.started) showApp(); else showWelcome();
  if ('serviceWorker' in navigator) navigator.serviceWorker.register('sw.js').catch(function () {});
})();
