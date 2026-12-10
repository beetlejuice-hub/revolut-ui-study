/* Data, persistence and formatting helpers */
(function () {
  const KEY = 'revolut-ui-study-v2';

  /* The reference screenshots now cover 15–20 November 2026, so the three
     editable home payments are the latest rows from the newest screenshot.
     Their labels are computed against the real current date, so "Today" and
     "Yesterday" stay correct. */
  const RECENT_DATE = '2026-11-20';
  const SEED = 3;
  const MONTH_LONG = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
  const MONTH_SHORT = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

  const DEFAULTS = {
    name: 'Arnold',
    initials: 'AL',
    balance: 371.63,
    currency: 'lei',
    iban: 'RO09 REVO 0000 1112 7043 6279',
    seed: SEED,
    /* The three most recent payments — shown on the home card and at the
       top of the history. Editable in the demo sheet. */
    transactions: [
      { id: 'n20-1', name: 'Tbf Sweet Build', amount: -20, date: '2026-11-20', at: '15:18', icon: 'tbf', cat: 'Groceries' },
      { id: 'n20-2', name: 'Anthropic', amount: -117.28, date: '2026-11-20', at: '08:28', alt: '-21,78 €', icon: 'anthropic', cat: 'AI subscription' },
      { id: 'n20-3', name: 'Petrom', amount: -25, date: '2026-11-20', at: '01:00', icon: 'petrom', cat: 'Fuel' }
    ],
    /* Extra rows that belong only to the older spending-history days.
       They never appear on the home card. */
    historyExtra: [],
    /* Overrides and removals for the reference rows baked into HISTORY.
       Editing a history row never mutates the shared template. */
    historyEdits: {},
    historyDeleted: []
  };

  /* Full spending history from the reference screenshots. The most recent
     group is merged in from state.transactions at render time. Every group
     carries an ISO date so the "Today" / "Yesterday" labels stay correct. */
  const HISTORY = [
    {
      key: 'dec9', label: 'December 9.', date: '2026-12-09', month: '2026-12',
      rows: [
        { id: 'h-fal-1', name: 'fal.ai', amount: -49.44, time: '20:06', alt: '-10 $', icon: 'fal', cat: 'AI subscription' },
        { id: 'h-kie-2', name: 'kie.ai', amount: -24.74, time: '11:20', alt: '-5 $', icon: 'kie', cat: 'AI subscription' }
      ]
    },
    {
      /* The card verification is listed next to the settled charge, but the
         day total in the reference screenshot only counts the settlement. */
      key: 'dec8', label: 'December 8.', date: '2026-12-08', month: '2026-12', total: -5.36,
      rows: [
        { id: 'h-orange-2', name: 'Orange', amount: -5.36, time: '20:50', icon: 'orange', cat: 'Mobile' },
        { id: 'h-orange-1', name: 'Orange', amount: -5.36, time: '20:49', meta: 'Card verification', icon: 'orange', cat: 'Mobile' }
      ]
    },
    {
      key: 'dec4', label: 'December 4.', date: '2026-12-04', month: '2026-12',
      rows: [
        { id: 'h-kie-3', name: 'kie.ai', amount: -24.80, time: '17:56', alt: '-5 $', icon: 'kie', cat: 'AI subscription' }
      ]
    },
    {
      key: 'nov25', label: 'November 25.', date: '2026-11-25', month: '2026-11',
      rows: [
        { id: 'h-kie-1', name: 'kie.ai', amount: -49.08, time: '15:42', alt: '-10 $', icon: 'kie', cat: 'AI subscription' },
        { id: 'h-apple-3', name: 'Apple', amount: -35.99, time: '14:32', icon: 'apple', cat: 'Subscription' }
      ]
    },
    {
      key: 'nov19', label: 'November 19.', date: '2026-11-19', month: '2026-11',
      rows: [
        { id: 'h-kaufland-3', name: 'Kaufland', amount: -11.39, time: '15:39', icon: 'kaufland', cat: 'Groceries' },
        { id: 'h-lidl-4', name: 'Lidl', amount: -3.55, time: '15:32', icon: 'lidl', cat: 'Groceries' }
      ]
    },
    {
      key: 'nov18', label: 'November 18.', date: '2026-11-18', month: '2026-11',
      rows: [
        { id: 'h-lidl-5', name: 'Lidl', amount: -36.13, time: '19:57', icon: 'lidl', cat: 'Groceries' },
        { id: 'h-kfc', name: 'Kfc', amount: -48.80, time: '18:42', icon: 'kfc', cat: 'Dining' },
        { id: 'h-malna-2', name: 'Málna by Lengyel László Levente', amount: -38, time: '16:42', icon: 'malna', cat: 'Dining' }
      ]
    },
    {
      key: 'nov17', label: 'November 17.', date: '2026-11-17', month: '2026-11',
      rows: [
        { id: 'h-lidl-6', name: 'Lidl', amount: -31.80, time: '13:20', icon: 'lidl', cat: 'Groceries' },
        { id: 'h-lukacs', name: 'Lukacs Arnold', amount: -1500, time: '12:54', sub2: 'Sent from Revolut', icon: 'initials', badge: 'out', cat: 'Transfer' }
      ]
    },
    {
      key: 'nov16', label: 'November 16.', date: '2026-11-16', month: '2026-11',
      rows: [
        { id: 'h-anyu-4', name: 'Anyu', amount: 2500, time: '21:20', icon: 'initials', badge: 'in', cat: 'Transfer' },
        { id: 'h-csenge-6', name: 'Kedves Csenge 💕', amount: -27, time: '17:09', icon: 'initials', badge: 'out', cat: 'Transfer' },
        { id: 'h-topup', name: 'Money added via ··6426', amount: 120, time: '17:03', icon: 'bank', badge: 'plus', cat: 'Top-up' }
      ]
    },
    {
      key: 'nov15', label: 'November 15.', date: '2026-11-15', month: '2026-11',
      rows: [
        { id: 'h-csenge-7', name: 'Kedves Csenge 💕', amount: -10, time: '07:55', icon: 'initials', badge: 'out', cat: 'Transfer' }
      ]
    },
    {
      key: 'nov14', label: 'November 14.', date: '2026-11-14', month: '2026-11',
      rows: [
        { id: 'h-csenge-5', name: 'Kedves Csenge 💕', amount: -10, time: '16:16', icon: 'initials', badge: 'out', cat: 'Transfer' }
      ]
    },
    {
      key: 'nov13', label: 'November 13.', date: '2026-11-13', month: '2026-11',
      rows: [
        { id: 'h-csenge-3', name: 'Kedves Csenge 💕', amount: -20, time: '11:24', icon: 'initials', badge: 'out', cat: 'Transfer' }
      ]
    },
    {
      key: 'nov12', label: 'November 12.', date: '2026-11-12', month: '2026-11',
      rows: [
        { id: 'h-ler-2', name: 'Ler Potato Bar', amount: -29, time: '20:34', icon: 'ler', cat: 'Dining' },
        { id: 'h-petrom-2', name: 'Petrom', amount: -201.27, time: '17:22', icon: 'petrom', cat: 'Fuel' },
        { id: 'h-lidl-3', name: 'Lidl', amount: -68.64, time: '15:32', icon: 'lidl', cat: 'Groceries' },
        { id: 'h-sazy', name: 'Sazy', amount: -40, time: '15:14', icon: 'sazy', cat: 'Dining' },
        { id: 'h-anyu-2', name: 'Anyu', amount: 500, time: '14:52', note: 'Tankolás+ vasarlas', icon: 'initials', badge: 'in', cat: 'Transfer' }
      ]
    },
    {
      key: 'nov11', label: 'November 11.', date: '2026-11-11', month: '2026-11',
      rows: [
        { id: 'h-claude-2', name: 'Claude', amount: -117.22, time: '15:26', alt: '-21,78 €', icon: 'claude', cat: 'AI subscription' },
        { id: 'h-csenge-4', name: 'Kedves Csenge 💕', amount: -10, time: '07:54', icon: 'initials', badge: 'out', cat: 'Transfer' },
        { id: 'h-apple-2', name: 'Apple', amount: -4.99, time: '00:34', icon: 'apple', cat: 'Subscription' }
      ]
    },
    {
      key: 'nov10', label: 'November 10.', date: '2026-11-10', month: '2026-11',
      rows: [
        { id: 'h-profi-2', name: 'Profi', amount: -8.73, time: '20:08', icon: 'profi', cat: 'Groceries' },
        { id: 'h-woodland', name: 'Woodland', amount: -107, time: '19:31', icon: 'woodland', cat: 'Dining' },
        { id: 'h-tabac', name: 'M. Tabac', amount: -25, time: '18:03', icon: 'tabac', cat: 'Shopping' },
        { id: 'h-anyu-3', name: 'Anyu', amount: 200, time: '15:35', note: 'Kaja', icon: 'initials', badge: 'in', cat: 'Transfer' }
      ]
    },
    {
      key: 'nov6', label: 'November 6.', date: '2026-11-06', month: '2026-11',
      rows: [
        { id: 'h-claude', name: 'Claude', amount: -58.26, time: '20:42', alt: '-12,10 $', icon: 'claude', cat: 'AI subscription' },
        { id: 'h-anthropic', name: 'Anthropic', amount: 0, time: '20:42', note: 'Card verification', icon: 'anthropic', cat: 'Card verification', hideAmount: true },
        { id: 'h-lidl-1', name: 'Lidl', amount: -5.07, time: '18:47', icon: 'lidl', cat: 'Groceries' },
        { id: 'h-anyu', name: 'Anyu', amount: 300, time: '18:31', note: 'Al vásárlásra', icon: 'initials', badge: 'in', cat: 'Transfer' }
      ]
    },
    {
      key: 'nov5', label: 'November 5.', date: '2026-11-05', month: '2026-11',
      rows: [
        { id: 'h-csenge-1', name: 'Kedves Csenge 💕', amount: -12, time: '12:52', icon: 'initials', badge: 'out', cat: 'Transfer' }
      ]
    },
    {
      key: 'nov4', label: 'November 4.', date: '2026-11-04', month: '2026-11',
      rows: [
        { id: 'h-kaufland-1', name: 'Kaufland', amount: -7.69, time: '22:02', icon: 'kaufland', cat: 'Groceries' },
        { id: 'h-hamm-1', name: 'Hamm', amount: -75.49, time: '21:16', icon: 'hamm', cat: 'Shopping' }
      ]
    },
    {
      key: 'oct31', label: 'October 31.', date: '2026-10-31', month: '2026-10',
      rows: [
        { id: 'h-petrom', name: 'Petrom', amount: -63.88, time: '23:20', icon: 'petrom', cat: 'Fuel' },
        { id: 'h-ler', name: 'Ler Potato Bar', amount: -41, time: '20:52', icon: 'ler', cat: 'Dining' },
        { id: 'h-csenge-2', name: 'Kedves Csenge 💕', amount: -12, time: '19:47', icon: 'initials', badge: 'out', cat: 'Transfer' },
        { id: 'h-lidl-2', name: 'Lidl', amount: -12.94, time: '15:56', icon: 'lidl', cat: 'Groceries' }
      ]
    },
    {
      key: 'oct30', label: 'October 30.', date: '2026-10-30', month: '2026-10',
      rows: [
        { id: 'h-eventum-1', name: 'Eventum Box', amount: -30, time: '23:09', icon: 'eventum', cat: 'Entertainment' },
        { id: 'h-eventum-2', name: 'Eventum Box', amount: -59, time: '21:12', icon: 'eventum', cat: 'Entertainment' },
        { id: 'h-mag', name: 'Mag 3983', amount: -15.98, time: '12:26', icon: 'mag', cat: 'Groceries' },
        { id: 'h-profi-1', name: 'Profi', amount: -7.94, time: '12:22', icon: 'profi', cat: 'Groceries' }
      ]
    },
    {
      key: 'oct29', label: 'October 29.', date: '2026-10-29', month: '2026-10',
      rows: [
        { id: 'h-kaufland-2', name: 'Kaufland', amount: -24, time: '18:10', icon: 'kaufland', cat: 'Groceries' },
        { id: 'h-hamm-2', name: 'Hamm', amount: -100, time: '12:05', icon: 'hamm', cat: 'Shopping' }
      ]
    }
  ];

  const MONTHS = [
    { key: '2026-08', label: 'August' },
    { key: '2026-09', label: 'September' },
    { key: '2026-10', label: 'October' },
    { key: '2026-11', label: 'November' },
    { key: '2026-12', label: 'December' }
  ];

  const CARDS = [
    { key: 'original', name: 'Original', sub: '··8109', kind: 'original' },
    { key: 'disposable', name: 'Disposable', sub: 'Generate', kind: 'disposable' },
    { key: 'get', name: 'Get card', sub: '', kind: 'get' }
  ];

  const WEALTH = {
    total: 73,
    rows: [
      { key: 'cash', name: 'Cash', value: '73 lei', icon: 'cash' },
      { key: 'savings', name: 'Savings & Funds', sub: 'Earn up to 4,25% p.a. with savings or invest in low-risk funds', icon: 'savings', chevron: true },
      { key: 'loan', name: 'Loan', sub: 'Get a low-rate loan up to 200 000 lei', icon: 'loan', chevron: true },
      { key: 'invest', name: 'Invest', sub: 'Manage and track investments', icon: 'invest', chevron: true },
      { key: 'crypto', name: 'Crypto', value: '0 lei', icon: 'crypto' },
      { key: 'linked', name: 'Linked', sub: 'Link external accounts', icon: 'linked', chevron: true }
    ]
  };

  const SPENT = { total: 336, delta: 395, limit: '2,17k lei' };

  const CUR = { lei: 'RON', '€': 'EUR', $: 'USD', '£': 'GBP' };

  const PROMOS = [
    {
      id: 'referral',
      title: 'Earn your boosted reward',
      body: 'Get 250 RON for each friend you refer by 17 November. T&Cs apply',
      art: `<div class="art-envelope">
        <div class="env-card"><span>REVOLUT</span></div>
        <div class="env-back"></div>
        <div class="env-front"></div>
        <div class="env-flap"></div>
      </div>`
    },
    {
      id: 'savings',
      title: 'Grow your savings',
      body: 'Earn 4.25% AER with a Flexible Account. Interest paid daily.',
      art: `<div class="art-coin"><b>4.25%</b><span>AER</span></div>`
    },
    {
      id: 'fees',
      title: 'Spend without fees',
      body: 'Pay in 150+ currencies at the real exchange rate, every day.',
      art: `<div class="art-phone"></div>`
    },
    {
      id: 'invite',
      title: 'Give 250, get 250',
      body: 'Invite a friend and you both earn a reward after their first payment.',
      art: `<div class="art-gift"><span class="gbox"></span><span class="glid"></span><span class="gribbon"></span></div>`
    },
    {
      id: 'safe',
      title: 'Your money is protected',
      body: 'Deposits up to €100,000 are safeguarded by Lithuanian deposit insurance.',
      art: `<svg class="art-shield" viewBox="0 0 94 106" aria-hidden="true">
        <defs><linearGradient id="shg" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stop-color="#9aabff"/><stop offset="1" stop-color="#3b4bd8"/>
        </linearGradient></defs>
        <path d="M47 2 90 18v30c0 27-18 47-43 56C22 95 4 75 4 48V18z" fill="url(#shg)"/>
        <path d="M47 8 84 22v26c0 23-15 41-37 49-22-8-37-26-37-49V22z" fill="none" stroke="rgba(255,255,255,.35)" stroke-width="1.5"/>
        <path d="m31 53 11 11 22-24" fill="none" stroke="#fff" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"/>
      </svg>`
    }
  ];

  const clone = (o) => JSON.parse(JSON.stringify(o));
  const esc = (s) => String(s == null ? '' : s).replace(/[&<>"']/g, (c) => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
  }[c]));

  const HISTORY_BY_KEY = {};
  HISTORY.forEach((g) => { HISTORY_BY_KEY[g.key] = g; });
  /* Groups whose reference day total differs from the plain sum of their
     visible rows (for example, a card verification listed next to a charge). */
  const GROUP_TOTALS = {};
  HISTORY.forEach((g) => { if (typeof g.total === 'number') GROUP_TOTALS[g.date] = g.total; });
  /* Group keys that existed in earlier builds but no longer have a static
     group, so custom rows saved against them are not lost. */
  const LEGACY_GROUP_DATES = { nov13: '2026-11-13' };

  /* Icons available in the "add history transaction" picker. */
  const ICON_CHOICES = [
    { key: 'initials', label: 'Initials' },
    { key: 'bank', label: 'Bank card' },
    { key: 'ler', label: 'Ler Potato Bar' },
    { key: 'petrom', label: 'Petrom' },
    { key: 'lidl', label: 'Lidl' },
    { key: 'sazy', label: 'Sazy' },
    { key: 'profi', label: 'Profi' },
    { key: 'tabac', label: 'M. Tabac' },
    { key: 'woodland', label: 'Woodland' },
    { key: 'claude', label: 'Claude' },
    { key: 'apple', label: 'Apple' },
    { key: 'kaufland', label: 'Kaufland' },
    { key: 'hamm', label: 'Hamm' },
    { key: 'eventum', label: 'Eventum Box' },
    { key: 'mag', label: 'Mag' },
    { key: 'anthropic', label: 'Anthropic' },
    { key: 'kie', label: 'kie.ai' },
    { key: 'fal', label: 'fal.ai' },
    { key: 'orange', label: 'Orange' },
    { key: 'tbf', label: 'Tbf Sweet Build' },
    { key: 'kfc', label: 'KFC' },
    { key: 'dining', label: 'Dining' },
    { key: 'malna', label: 'Málna' },
    { key: 'aircash', label: 'Aircash' },
    { key: 'netflix', label: 'Netflix' },
    { key: 'bolt', label: 'Bolt' }
  ];

  function normalizeHistoryExtra(t) {
    if (!t || typeof t !== 'object') return null;
    const date = /^\d{4}-\d{2}-\d{2}$/.test(String(t.date || ''))
      ? String(t.date)
      : ((HISTORY_BY_KEY[String(t.group || '')] || {}).date || LEGACY_GROUP_DATES[String(t.group || '')]);
    if (!date) return null;
    const amount = Number(t.amount);
    return {
      id: String(t.id || ('hx' + Math.random().toString(36).slice(2, 9))),
      date,
      name: String(t.name || 'Payment').slice(0, 80),
      amount: isFinite(amount) ? Math.round(amount * 100) / 100 : 0,
      time: /^\d{2}:\d{2}$/.test(String(t.time || '')) ? String(t.time) : '12:00',
      icon: t.icon || 'initials',
      badge: t.badge || (amount < 0 ? 'out' : 'in'),
      cat: t.cat || 'Payment',
      note: t.note ? String(t.note).slice(0, 80) : ''
    };
  }

  /* Earlier builds seeded the home card with demo rows. Replace those with
     the latest reference payments once, while leaving any user-edited data
     untouched. */
  function isLegacyHome(list) {
    const ids = ['t1', 't2', 't3'];
    const names = ['Incze Hunor', 'Hungaro Residence', 'Málna by Lengyel László Levente'];
    if (!Array.isArray(list) || list.length !== 3) return false;
    return list.every((t, i) => t && t.id === ids[i] && String(t.name || '') === names[i]);
  }

  /* The three rows shipped just before the 16 November screenshot. */
  const PREV_HOME = [
    { id: 't1', name: 'Kedves Csenge 💕', amount: -20, date: '2026-11-13', at: '11:24' },
    { id: 't2', name: 'Ler Potato Bar', amount: -29, date: '2026-11-12', at: '20:34' },
    { id: 't3', name: 'Petrom', amount: -201.27, date: '2026-11-12', at: '17:22' }
  ];

  /* The three rows shipped just before the 20 November screenshot. They now
     live in the static November 16 history group. */
  const PREV_HOME_2 = [
    { id: 't1', name: 'Kedves Csenge 💕', amount: -27, date: '2026-11-16', at: '17:09' },
    { id: 't2', name: 'Money added via ··6426', amount: 120, date: '2026-11-16', at: '17:03' },
    { id: 't3', name: 'Kedves Csenge 💕', amount: -10, date: '2026-11-15', at: '07:55' }
  ];

  function matchesHomeSet(list, set) {
    if (!Array.isArray(list) || list.length !== set.length) return false;
    return list.every((t, i) => {
      const p = set[i];
      return t && t.id === p.id && String(t.name || '') === p.name &&
        Number(t.amount) === p.amount && String(t.date || '') === p.date && String(t.at || '') === p.at;
    });
  }

  function isPrevHome(list) {
    return matchesHomeSet(list, PREV_HOME) || matchesHomeSet(list, PREV_HOME_2);
  }

  /* Rows that used to be demo defaults but now live in the static history. */
  function isOldDemoRow(t) {
    if (!t) return false;
    return PREV_HOME.concat(PREV_HOME_2).some((p) =>
      t.id === p.id && String(t.name || '') === p.name &&
      Number(t.amount) === p.amount && String(t.date || '') === p.date &&
      String(t.at || '') === p.at);
  }

  function load() {
    try {
      const raw = localStorage.getItem(KEY);
      if (!raw) return clone(DEFAULTS);
      const parsed = JSON.parse(raw);
      const base = clone(DEFAULTS);
      if (!parsed || typeof parsed !== 'object') return base;
      const merged = Object.assign({}, base, parsed);
      if (typeof merged.balance !== 'number' || !isFinite(merged.balance)) merged.balance = base.balance;
      const staleHome = isLegacyHome(merged.transactions) || isPrevHome(merged.transactions);
      if (!Array.isArray(merged.transactions)) merged.transactions = base.transactions;
      else if (staleHome) merged.transactions = clone(base.transactions);

      /* One-time seed for browsers that saved the older demo data. Exact old
         demo rows move into the static history, and the new latest payments
         are added without touching any custom rows the user created. */
      if (parsed.seed !== SEED) {
        if (!staleHome && Array.isArray(merged.transactions)) {
          merged.transactions = merged.transactions.filter((t) => !isOldDemoRow(t));
          base.transactions.forEach((t) => {
            const exists = merged.transactions.some((x) => x && (x.id === t.id ||
              (String(x.name) === t.name && String(x.date) === t.date &&
               String(x.at || '') === t.at && Number(x.amount) === t.amount)));
            if (!exists) merged.transactions.push(clone(t));
          });
        }
        if (Number(merged.balance) === 72.83 || Number(merged.balance) === 103.58) {
          merged.balance = base.balance;
        }
        merged.seed = SEED;
      }
      if (staleHome && Number(merged.balance) === 72.83) merged.balance = base.balance;
      delete merged.upcoming;
      merged.name = String(merged.name || base.name);
      merged.transactions = merged.transactions.filter((t) => t && typeof t === 'object').map((t) => {
        const date = /^\d{4}-\d{2}-\d{2}$/.test(String(t.date || '')) ? String(t.date) : RECENT_DATE;
        const at = String(t.at || shortTime(t.time) || '12:00');
        return {
          id: t.id || ('t' + Math.random().toString(36).slice(2, 8)),
          name: String(t.name || 'Payment'),
          amount: Number(t.amount) || 0,
          date,
          at,
          icon: t.icon || 'initials',
          badge: t.badge || '',
          cat: t.cat || 'Payment'
        };
      });
      merged.historyExtra = Array.isArray(merged.historyExtra)
        ? merged.historyExtra.map(normalizeHistoryExtra).filter(Boolean)
        : [];
      merged.historyEdits = merged.historyEdits && typeof merged.historyEdits === 'object' && !Array.isArray(merged.historyEdits)
        ? merged.historyEdits
        : {};
      merged.historyDeleted = Array.isArray(merged.historyDeleted)
        ? merged.historyDeleted.map(String)
        : [];
      if (parsed.seed !== SEED) {
        try { localStorage.setItem(KEY, JSON.stringify(merged)); } catch (e) {}
      }
      return merged;
    } catch (e) {
      return clone(DEFAULTS);
    }
  }

  const state = load();

  function save() {
    try { localStorage.setItem(KEY, JSON.stringify(state)); } catch (e) {}
  }

  function reset() {
    const fresh = clone(DEFAULTS);
    Object.keys(state).forEach((k) => { delete state[k]; });
    Object.assign(state, fresh);
    save();
  }

  function moneyParts(n) {
    const num = Number(n) || 0;
    const neg = num < 0;
    const [i, d] = Math.abs(num).toFixed(2).split('.');
    return {
      neg,
      int: i.replace(/\B(?=(\d{3})+(?!\d))/g, '\u00A0'),
      dec: d
    };
  }

  function fmt(n) {
    const p = moneyParts(n);
    return (p.neg ? '-' : '') + p.int + (p.dec === '00' ? '' : ',' + p.dec) + ' ' + state.currency;
  }

  function fmtSigned(n) {
    const p = moneyParts(n);
    const sign = p.neg ? '-' : (Number(n) > 0 ? '+' : '');
    return sign + p.int + (p.dec === '00' ? '' : ',' + p.dec) + ' ' + state.currency;
  }

  function initialsOf(name) {
    return String(name || '')
      .trim()
      .split(/\s+/)
      .filter(Boolean)
      .slice(0, 2)
      .map((w) => w[0])
      .join('')
      .toUpperCase() || '··';
  }

  function uid() {
    return 't' + Date.now().toString(36) + Math.random().toString(36).slice(2, 5);
  }

  function shortTime(time) {
    const parts = String(time || '').split(', ');
    return parts.length > 1 ? parts.slice(1).join(', ') : time;
  }

  /* ---------- relative day labels ---------- */
  function isoDate(d) {
    const x = d instanceof Date ? d : new Date(d);
    return x.getFullYear() + '-' + String(x.getMonth() + 1).padStart(2, '0') + '-' + String(x.getDate()).padStart(2, '0');
  }

  function dayDiff(aISO, bISO) {
    const a = new Date(aISO + 'T00:00:00');
    const b = new Date(bISO + 'T00:00:00');
    if (isNaN(a) || isNaN(b)) return null;
    return Math.round((a - b) / 86400000);
  }

  /* "Today, 20:53" / "Yesterday, 20:51" / "Nov 7, 20:51" */
  function whenLabel(dateISO, at) {
    const today = isoDate(new Date());
    const diff = dayDiff(today, dateISO);
    let day;
    if (diff === 0) day = 'Today';
    else if (diff === 1) day = 'Yesterday';
    else {
      const d = new Date(dateISO + 'T00:00:00');
      day = isNaN(d) ? String(dateISO) : MONTH_SHORT[d.getMonth()] + ' ' + d.getDate();
    }
    return at ? day + ', ' + at : day;
  }

  /* History group header: "Today" / "Yesterday" / "November 7." */
  function groupLabel(dateISO) {
    const today = isoDate(new Date());
    const diff = dayDiff(today, dateISO);
    if (diff === 0) return 'Today';
    if (diff === 1) return 'Yesterday';
    const d = new Date(dateISO + 'T00:00:00');
    if (isNaN(d)) return String(dateISO);
    return MONTH_LONG[d.getMonth()] + ' ' + d.getDate() + '.';
  }

  function txWhen(t) {
    if (t && t.date) return whenLabel(t.date, t.at || shortTime(t.time));
    return (t && t.time) || '';
  }

  function nowTime() {
    const d = new Date();
    return String(d.getHours()).padStart(2, '0') + ':' + String(d.getMinutes()).padStart(2, '0');
  }

  function sum(items) {
    return (items || []).reduce((a, t) => a + (Number(t.amount) || 0), 0);
  }

  /* All groups in display order, merged by ISO date. The editable home rows
     join the same day groups as the reference history, and custom history
     entries create a group automatically when their date is new. */
  function historyGroups() {
    const byDate = new Map();

    function groupFor(dateISO) {
      const date = /^\d{4}-\d{2}-\d{2}$/.test(String(dateISO || '')) ? String(dateISO) : RECENT_DATE;
      if (!byDate.has(date)) {
        byDate.set(date, {
          key: 'd-' + date,
          date,
          label: groupLabel(date),
          month: date.slice(0, 7),
          total: GROUP_TOTALS[date],
          rows: []
        });
      }
      return byDate.get(date);
    }

    HISTORY.forEach((g) => {
      g.rows.forEach((r) => {
        if (state.historyDeleted.indexOf(r.id) !== -1) return;
        const edit = state.historyEdits[r.id] || {};
        const date = /^\d{4}-\d{2}-\d{2}$/.test(String(edit.date || '')) ? edit.date : g.date;
        const group = groupFor(date);
        group.rows.push(Object.assign({}, r, edit, { date }));
      });
    });

    state.transactions.forEach((t) => {
      const group = groupFor(t.date);
      group.rows.push(Object.assign({}, t, { time: t.at || shortTime(t.time) }));
    });

    (state.historyExtra || []).forEach((t) => {
      if (!t || !t.date) return;
      const group = groupFor(t.date);
      group.rows.push(Object.assign({}, t));
    });

    const groups = Array.from(byDate.values());
    groups.forEach((g) => {
      g.rows.sort((a, b) => String(b.time || '').localeCompare(String(a.time || '')));
    });
    return groups.sort((a, b) => String(b.date || '').localeCompare(String(a.date || '')));
  }

  /* Where a transaction lives: the editable home rows, a custom history row,
     or one of the reference rows baked into HISTORY. */
  function txRef(id) {
    const own = state.transactions.find((x) => x.id === id);
    if (own) return { store: 'home', tx: own };
    const extra = (state.historyExtra || []).find((x) => x.id === id);
    if (extra) return { store: 'extra', tx: extra };
    for (const g of HISTORY) {
      const hit = g.rows.find((x) => x.id === id);
      if (hit) return { store: 'static', tx: hit, date: g.date };
    }
    return null;
  }

  /* The effective, display-ready transaction. Reference rows are merged with
     their saved override so editing never mutates the shared template. */
  function findTx(id) {
    const ref = txRef(id);
    if (!ref) return null;
    if (ref.store === 'static') {
      const edit = state.historyEdits[id] || {};
      return Object.assign({}, ref.tx, { date: edit.date || ref.date, time: edit.time || ref.tx.time }, edit);
    }
    return Object.assign({}, ref.tx);
  }

  /* Update any transaction, whichever store it came from. */
  function updateTx(id, patch) {
    const ref = txRef(id);
    if (!ref) return null;
    const p = patch || {};
    const clean = {};
    if (p.name !== undefined) clean.name = String(p.name || 'Payment').slice(0, 80);
    if (p.amount !== undefined) {
      const n = Number(p.amount);
      clean.amount = isFinite(n) ? Math.round(n * 100) / 100 : 0;
      if (clean.amount !== Number(ref.tx.amount)) {
        clean.alt = '';
        if (ref.tx.hideAmount) clean.hideAmount = false;
      }
    }
    if (p.icon !== undefined) clean.icon = String(p.icon || 'initials');
    if (p.cat !== undefined) clean.cat = String(p.cat || 'Payment').slice(0, 40);
    if (p.note !== undefined) clean.note = String(p.note || '').slice(0, 80);
    if (p.date !== undefined) {
      clean.date = /^\d{4}-\d{2}-\d{2}$/.test(String(p.date)) ? String(p.date) : (ref.tx.date || ref.date || RECENT_DATE);
    }
    if (p.time !== undefined) {
      clean.time = /^\d{2}:\d{2}$/.test(String(p.time)) ? String(p.time) : '12:00';
    }
    if (p.amount !== undefined || p.icon !== undefined) {
      const amount = clean.amount !== undefined ? clean.amount : Number(ref.tx.amount) || 0;
      const icon = clean.icon !== undefined ? clean.icon : ref.tx.icon;
      clean.badge = amount < 0 ? 'out' : (icon === 'bank' ? 'plus' : 'in');
    }

    if (ref.store === 'home') {
      Object.assign(ref.tx, clean);
      if (clean.date) ref.tx.date = clean.date;
      if (clean.time) ref.tx.at = clean.time;
      delete ref.tx.time;
    } else if (ref.store === 'extra') {
      Object.assign(ref.tx, clean);
    } else {
      const cur = state.historyEdits[id] || {};
      state.historyEdits[id] = Object.assign({}, cur, clean, {
        date: clean.date || cur.date || ref.date,
        time: clean.time || cur.time || ref.tx.time
      });
    }
    save();
    return findTx(id);
  }

  /* Remove any transaction, whichever store it came from. */
  function deleteTx(id) {
    const ref = txRef(id);
    if (!ref) return false;
    if (ref.store === 'home') {
      state.transactions = state.transactions.filter((x) => x.id !== id);
    } else if (ref.store === 'extra') {
      state.historyExtra = (state.historyExtra || []).filter((x) => x.id !== id);
    } else {
      if (state.historyDeleted.indexOf(id) === -1) state.historyDeleted.push(id);
      delete state.historyEdits[id];
    }
    save();
    return true;
  }

  /* Add a new payment. It joins the home recent list and the spending history. */
  function addTransaction(t) {
    const src = t || {};
    const amount = Math.round((Number(src.amount) || 0) * 100) / 100;
    const row = {
      id: src.id || uid(),
      name: String(src.name || 'Payment').slice(0, 80),
      amount,
      date: /^\d{4}-\d{2}-\d{2}$/.test(String(src.date || '')) ? String(src.date) : isoDate(new Date()),
      at: /^\d{2}:\d{2}$/.test(String(src.time || '')) ? String(src.time) : nowTime(),
      icon: src.icon || 'initials',
      badge: amount < 0 ? 'out' : (src.icon === 'bank' ? 'plus' : 'in'),
      cat: src.cat || 'Payment'
    };
    if (src.note) row.note = String(src.note).slice(0, 80);
    state.transactions.unshift(row);
    save();
    return row;
  }

  window.DEMO = {
    KEY, DEFAULTS, HISTORY, MONTHS, CARDS, WEALTH, SPENT, PROMOS, CUR, ICON_CHOICES, state, save, reset,
    RECENT_DATE, moneyParts, fmt, fmtSigned, initialsOf, uid, shortTime, sum, esc, clone,
    isoDate, whenLabel, groupLabel, txWhen, nowTime,
    historyGroups, findTx, txRef, updateTx, deleteTx, addTransaction
  };
})();
