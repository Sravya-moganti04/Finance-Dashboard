
'use strict';



const CAT_EMOJI = {
  Food: '🍔', Transport: '🚗', Shopping: '🛍️',
  Bills: '💡', Entertainment: '🎬', Salary: '💼', Freelance: '💻'
};

const CAT_COLORS = {
  Food: '#F97316', Transport: '#3B82F6', Shopping: '#8B5CF6',
  Bills: '#EF4444', Entertainment: '#EC4899', Salary: '#10B981', Freelance: '#06B6D4'
};


const DEFAULT_TRANSACTIONS = [
  { id: 1, date: '2025-06-15', desc: 'Monthly Salary', category: 'Salary', type: 'income', amount: 3200 },
  { id: 2, date: '2025-06-14', desc: 'Netflix Subscription', category: 'Entertainment', type: 'expense', amount: 15 },
  { id: 3, date: '2025-06-13', desc: 'Grocery Shopping', category: 'Food', type: 'expense', amount: 120 },
  { id: 4, date: '2025-06-12', desc: 'Uber Ride', category: 'Transport', type: 'expense', amount: 22 },
  { id: 5, date: '2025-06-11', desc: 'Amazon Purchase', category: 'Shopping', type: 'expense', amount: 340 },
  { id: 6, date: '2025-06-10', desc: 'Electricity Bill', category: 'Bills', type: 'expense', amount: 85 },
  { id: 7, date: '2025-06-09', desc: 'Freelance Project', category: 'Freelance', type: 'income', amount: 750 },
  { id: 8, date: '2025-06-08', desc: 'Restaurant Dinner', category: 'Food', type: 'expense', amount: 68 },
  { id: 9, date: '2025-06-07', desc: 'Spotify Premium', category: 'Entertainment', type: 'expense', amount: 10 },
  { id: 10, date: '2025-06-06', desc: 'Bus Pass', category: 'Transport', type: 'expense', amount: 45 },
  { id: 11, date: '2025-06-05', desc: 'H&M Clothing', category: 'Shopping', type: 'expense', amount: 195 },
  { id: 12, date: '2025-06-04', desc: 'Internet Bill', category: 'Bills', type: 'expense', amount: 55 },
  { id: 13, date: '2025-06-03', desc: 'Coffee Shop', category: 'Food', type: 'expense', amount: 28 },
  { id: 14, date: '2025-06-02', desc: 'Movie Tickets', category: 'Entertainment', type: 'expense', amount: 35 },
  { id: 15, date: '2025-05-30', desc: 'May Salary', category: 'Salary', type: 'income', amount: 3200 },
  { id: 16, date: '2025-05-28', desc: 'Supermarket', category: 'Food', type: 'expense', amount: 145 },
  { id: 17, date: '2025-05-25', desc: 'Taxi Fare', category: 'Transport', type: 'expense', amount: 30 },
  { id: 18, date: '2025-05-22', desc: 'Online Shopping', category: 'Shopping', type: 'expense', amount: 410 },
  { id: 19, date: '2025-05-20', desc: 'Water Bill', category: 'Bills', type: 'expense', amount: 40 },
  { id: 20, date: '2025-05-18', desc: 'Freelance Design', category: 'Freelance', type: 'income', amount: 500 },
];


let state = {
  transactions: [],
  role: 'admin',        // 'admin' | 'viewer'
  darkMode: false,
  currentPage: 'dashboard',
  filters: { search: '', category: '', type: '', sort: 'date-desc' },
  nextId: 100,
};


function saveState() {
  try {
    localStorage.setItem('cashora_transactions', JSON.stringify(state.transactions));
    localStorage.setItem('cashora_role', state.role);
    localStorage.setItem('cashora_dark', state.darkMode ? '1' : '0');
    localStorage.setItem('cashora_nextId', String(state.nextId));
  } catch (e) {}
}

function loadState() {
  try {
    const tx = localStorage.getItem('cashora_transactions');
    state.transactions = tx ? JSON.parse(tx) : [...DEFAULT_TRANSACTIONS];
    state.role = localStorage.getItem('cashora_role') || 'admin';
    state.darkMode = localStorage.getItem('cashora_dark') === '1';
    state.nextId = parseInt(localStorage.getItem('cashora_nextId') || '100');
  } catch (e) {
    state.transactions = [...DEFAULT_TRANSACTIONS];
  }
}


const $ = id => document.getElementById(id);
const $$ = sel => document.querySelectorAll(sel);

function fmt(n) {
  return '$' + Math.abs(n).toLocaleString('en-US', { minimumFractionDigits: 0, maximumFractionDigits: 0 });
}

function fmtDate(dateStr) {
  const d = new Date(dateStr + 'T00:00:00');
  return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
}

const PAGE_TITLES = {
  dashboard: 'Overview', transactions: 'Transactions', insights: 'Insights',
  updates: 'Updates', chat: 'Chat', settings: 'Settings', help: 'Help Desk',
  integration: 'Integration', feedback: 'Feedback'
};

function navigateTo(page) {
  
  $$('.page').forEach(p => p.classList.remove('active'));
  $$('.nav-item').forEach(n => n.classList.remove('active'));

  
  const pageEl = $(`page-${page}`);
  if (pageEl) pageEl.classList.add('active');

  
  const navEl = document.querySelector(`.nav-item[data-page="${page}"]`);
  if (navEl) navEl.classList.add('active');

  
  $('pageTitle').textContent = PAGE_TITLES[page] || page;
  state.currentPage = page;

  
  if (page === 'transactions') renderTransactionsTable();
  if (page === 'insights') renderInsights();

 
  if (window.innerWidth <= 720) closeSidebar();
}

function openSidebar() {
  $('sidebar').classList.add('open');
  $('overlay').classList.add('show');
}

function closeSidebar() {
  $('sidebar').classList.remove('open');
  $('overlay').classList.remove('show');
}

function applyTheme() {
  document.body.classList.toggle('dark-mode', state.darkMode);
  document.body.classList.toggle('light-mode', !state.darkMode);
}

function applyRole() {
  const isAdmin = state.role === 'admin';
  $$('.admin-only').forEach(el => {
    el.style.display = isAdmin ? '' : 'none';
  });
  $('roleLabel').textContent = isAdmin ? 'Admin' : 'Viewer';
  $('sidebarRole').textContent = isAdmin ? 'Admin' : 'Viewer';
  $('roleSelect').value = state.role;
}


function computeSummary() {
  const now = new Date();
  const thisMonth = now.getMonth();
  const thisYear = now.getFullYear();

  let income = 0, expenses = 0;
  state.transactions.forEach(tx => {
    const d = new Date(tx.date + 'T00:00:00');
    if (d.getMonth() === thisMonth && d.getFullYear() === thisYear) {
      if (tx.type === 'income') income += tx.amount;
      else expenses += tx.amount;
    }
  });

  const balance = state.transactions.reduce((acc, tx) => {
    return acc + (tx.type === 'income' ? tx.amount : -tx.amount);
  }, 0);

  return { balance, income, expenses };
}

function renderSummaryCards() {
  const { balance, income, expenses } = computeSummary();
  $('totalBalance').textContent = fmt(balance);
  $('totalIncome').textContent = fmt(income);
  $('totalExpenses').textContent = fmt(expenses);
}

let lineChartInstance = null;

function buildLineData(mode) {
  // Monthly labels
  const monthLabels = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];

  if (mode === 'yearly') {
  
    const year = new Date().getFullYear();
    const earning = Array(12).fill(0);
    const spending = Array(12).fill(0);

    state.transactions.forEach(tx => {
      const d = new Date(tx.date + 'T00:00:00');
      if (d.getFullYear() === year || d.getFullYear() === year - 1) {
        const m = d.getMonth();
        if (tx.type === 'income') earning[m] += tx.amount;
        else spending[m] += tx.amount;
      }
    });

    const savings = earning.map((e, i) => Math.max(0, e - spending[i]));

  
    const baseE = [5000,8000,12000,20000,22430,19000,14000,10000,8000,6000,4000,2000];
    const baseS = [1000,2000,3000,4000,5500,7000,9000,11000,13000,15000,17000,20000];
    const finalE = earning.map((v,i) => v || baseE[i]);
    const finalS = spending.map((v,i) => v || baseS[i]*0.4);
    const finalSav = finalE.map((e,i) => Math.max(0, e - finalS[i]));

    return { labels: monthLabels, earning: finalE, spending: finalS, savings: finalSav };
  } else {
    
    const days = [];
    const earning = [];
    const spending = [];
    const today = new Date();

    for (let i = 29; i >= 0; i--) {
      const d = new Date(today);
      d.setDate(d.getDate() - i);
      days.push(d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' }));

      const dateStr = d.toISOString().split('T')[0];
      let e = 0, s = 0;
      state.transactions.forEach(tx => {
        if (tx.date === dateStr) {
          if (tx.type === 'income') e += tx.amount;
          else s += tx.amount;
        }
      });
      earning.push(e || Math.random() * 200);
      spending.push(s || Math.random() * 100);
    }

    const savings = earning.map((e, i) => Math.max(0, e - spending[i]));
    return { labels: days, earning, spending, savings };
  }
}

function renderLineChart(mode = 'yearly') {
  const { labels, earning, spending, savings } = buildLineData(mode);
  const isDark = state.darkMode;

  const gridColor = isDark ? 'rgba(255,255,255,0.06)' : 'rgba(0,0,0,0.06)';
  const tickColor = isDark ? '#64748B' : '#9CA3AF';

  const chartData = {
    labels,
    datasets: [
      {
        label: 'Earning',
        data: earning,
        borderColor: '#4F46E5',
        backgroundColor: 'rgba(79,70,229,0.08)',
        fill: true,
        tension: 0.4,
        pointRadius: 0,
        pointHoverRadius: 5,
        borderWidth: 2.5,
      },
      {
        label: 'Spending',
        data: spending,
        borderColor: '#6EE7B7',
        backgroundColor: 'rgba(110,231,183,0.08)',
        fill: true,
        tension: 0.4,
        pointRadius: 0,
        pointHoverRadius: 5,
        borderWidth: 2,
      },
      {
        label: 'Savings',
        data: savings,
        borderColor: '#A7F3D0',
        backgroundColor: 'rgba(167,243,208,0.05)',
        fill: true,
        tension: 0.4,
        pointRadius: 0,
        pointHoverRadius: 5,
        borderWidth: 1.5,
        borderDash: [4, 4],
      }
    ]
  };

  if (lineChartInstance) {
    lineChartInstance.data = chartData;
    lineChartInstance.options.scales.x.ticks.color = tickColor;
    lineChartInstance.options.scales.y.ticks.color = tickColor;
    lineChartInstance.options.scales.x.grid.color = gridColor;
    lineChartInstance.options.scales.y.grid.color = gridColor;
    lineChartInstance.update();
    return;
  }

  const ctx = $('lineChart').getContext('2d');
  lineChartInstance = new Chart(ctx, {
    type: 'line',
    data: chartData,
    options: {
      responsive: true,
      maintainAspectRatio: false,
      interaction: { mode: 'index', intersect: false },
      plugins: {
        legend: { display: false },
        tooltip: {
          backgroundColor: isDark ? '#1A1D27' : '#fff',
          borderColor: isDark ? '#2A2F45' : '#E5E7EB',
          borderWidth: 1,
          titleColor: isDark ? '#F1F5F9' : '#111827',
          bodyColor: isDark ? '#94A3B8' : '#6B7280',
          padding: 12,
          cornerRadius: 10,
          callbacks: {
            label: ctx => ` ${ctx.dataset.label}: $${ctx.parsed.y.toLocaleString()}`
          }
        }
      },
      scales: {
        x: {
          grid: { color: gridColor, drawTicks: false },
          ticks: { color: tickColor, font: { family: "'Plus Jakarta Sans', sans-serif", size: 11 }, maxRotation: 0 },
          border: { display: false }
        },
        y: {
          grid: { color: gridColor, drawTicks: false },
          ticks: {
            color: tickColor,
            font: { family: "'Plus Jakarta Sans', sans-serif", size: 11 },
            callback: v => v === 0 ? '0k' : (v >= 1000 ? (v/1000)+'k' : v)
          },
          border: { display: false }
        }
      }
    }
  });
}

let donutChartInstance = null;

function renderDonutChart() {
  // Aggregate expenses by category
  const catTotals = {};
  state.transactions.forEach(tx => {
    if (tx.type === 'expense') {
      catTotals[tx.category] = (catTotals[tx.category] || 0) + tx.amount;
    }
  });

  const cats = Object.keys(catTotals).sort((a, b) => catTotals[b] - catTotals[a]);
  const values = cats.map(c => catTotals[c]);
  const colors = cats.map(c => CAT_COLORS[c] || '#6B7280');
  const total = values.reduce((a, b) => a + b, 0);

  const legendEl = $('donutLegend');
  legendEl.innerHTML = '';
  cats.forEach((cat, i) => {
    const pct = total > 0 ? Math.round((values[i] / total) * 100) : 0;
    legendEl.innerHTML += `
      <li class="donut-legend-item">
        <span class="donut-legend-dot" style="background:${colors[i]}"></span>
        <span class="donut-legend-label">${cat}</span>
        <span class="donut-legend-val">${fmt(values[i])}</span>
        <span class="donut-legend-pct">${pct}%</span>
      </li>`;
  });

  if (donutChartInstance) {
    donutChartInstance.data.labels = cats;
    donutChartInstance.data.datasets[0].data = values;
    donutChartInstance.data.datasets[0].backgroundColor = colors;
    donutChartInstance.update();
    return;
  }

  const ctx = $('donutChart').getContext('2d');
  donutChartInstance = new Chart(ctx, {
    type: 'doughnut',
    data: {
      labels: cats,
      datasets: [{
        data: values,
        backgroundColor: colors,
        borderWidth: 0,
        hoverOffset: 8,
      }]
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      cutout: '72%',
      plugins: {
        legend: { display: false },
        tooltip: {
          backgroundColor: state.darkMode ? '#1A1D27' : '#fff',
          borderColor: state.darkMode ? '#2A2F45' : '#E5E7EB',
          borderWidth: 1,
          titleColor: state.darkMode ? '#F1F5F9' : '#111827',
          bodyColor: state.darkMode ? '#94A3B8' : '#6B7280',
          padding: 12,
          cornerRadius: 10,
          callbacks: {
            label: ctx => ` ${ctx.label}: $${ctx.parsed.toLocaleString()}`
          }
        }
      }
    }
  });
}

function renderRecentTransactions() {
  const el = $('recentTxList');
  const recent = [...state.transactions]
    .sort((a, b) => new Date(b.date) - new Date(a.date))
    .slice(0, 5);

  if (recent.length === 0) {
    el.innerHTML = '<div class="empty-state"><p>No transactions yet</p></div>';
    return;
  }

  el.innerHTML = recent.map(tx => `
    <div class="recent-tx-item">
      <div class="recent-tx-icon">${CAT_EMOJI[tx.category] || '💰'}</div>
      <div class="recent-tx-info">
        <div class="recent-tx-name">${escHtml(tx.desc)}</div>
        <div class="recent-tx-date">${fmtDate(tx.date)} · ${tx.category}</div>
      </div>
      <span class="recent-tx-amount ${tx.type}">
        ${tx.type === 'income' ? '+' : '-'}${fmt(tx.amount)}
      </span>
    </div>
  `).join('');
}

function getFilteredTransactions() {
  let txs = [...state.transactions];
  const { search, category, type, sort } = state.filters;

  if (search) {
    const q = search.toLowerCase();
    txs = txs.filter(t =>
      t.desc.toLowerCase().includes(q) ||
      t.category.toLowerCase().includes(q)
    );
  }
  if (category) txs = txs.filter(t => t.category === category);
  if (type) txs = txs.filter(t => t.type === type);

  txs.sort((a, b) => {
    if (sort === 'date-desc') return new Date(b.date) - new Date(a.date);
    if (sort === 'date-asc') return new Date(a.date) - new Date(b.date);
    if (sort === 'amount-desc') return b.amount - a.amount;
    if (sort === 'amount-asc') return a.amount - b.amount;
    return 0;
  });

  return txs;
}

function renderTransactionsTable() {
  const tbody = $('txTableBody');
  const empty = $('txEmpty');
  const isAdmin = state.role === 'admin';
  const txs = getFilteredTransactions();

  if (txs.length === 0) {
    tbody.innerHTML = '';
    empty.style.display = 'block';
    return;
  }

  empty.style.display = 'none';

  tbody.innerHTML = txs.map(tx => `
    <tr>
      <td>${fmtDate(tx.date)}</td>
      <td>
        <span class="tx-desc">${escHtml(tx.desc)}</span>
      </td>
      <td>
        <span class="tx-category-badge">
          ${CAT_EMOJI[tx.category] || ''} ${tx.category}
        </span>
      </td>
      <td>
        <span class="tx-type-badge ${tx.type}">
          ${tx.type === 'income' ? 'Income' : 'Expense'}
        </span>
      </td>
      <td>
        <span class="tx-amount ${tx.type}">
          ${tx.type === 'income' ? '+' : '-'}${fmt(tx.amount)}
        </span>
      </td>
      <td class="admin-only" style="display:${isAdmin ? '' : 'none'}">
        <button class="action-btn" onclick="openEditModal(${tx.id})" title="Edit">
          <svg viewBox="0 0 24 24" fill="none"><path d="M11 4H4a2 2 0 00-2 2v14a2 2 0 002 2h14a2 2 0 002-2v-7" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"/><path d="M18.5 2.5a2.121 2.121 0 013 3L12 15l-4 1 1-4 9.5-9.5z" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"/></svg>
        </button>
        <button class="action-btn del" onclick="deleteTx(${tx.id})" title="Delete">
          <svg viewBox="0 0 24 24" fill="none"><polyline points="3 6 5 6 21 6" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"/><path d="M19 6l-1 14a2 2 0 01-2 2H8a2 2 0 01-2-2L5 6" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"/><path d="M10 11v6M14 11v6" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"/><path d="M9 6V4a1 1 0 011-1h4a1 1 0 011 1v2" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"/></svg>
        </button>
      </td>
    </tr>
  `).join('');
}

function renderInsights() {
  const now = new Date();
  const thisMonth = now.getMonth();
  const thisYear = now.getFullYear();
  const lastMonth = thisMonth === 0 ? 11 : thisMonth - 1;
  const lastMonthYear = thisMonth === 0 ? thisYear - 1 : thisYear;

  let thisMonthExp = 0, lastMonthExp = 0;
  const catTotals = {};

  state.transactions.forEach(tx => {
    if (tx.type !== 'expense') return;
    const d = new Date(tx.date + 'T00:00:00');

    if (d.getMonth() === thisMonth && d.getFullYear() === thisYear) {
      thisMonthExp += tx.amount;
      catTotals[tx.category] = (catTotals[tx.category] || 0) + tx.amount;
    }
    if (d.getMonth() === lastMonth && d.getFullYear() === lastMonthYear) {
      lastMonthExp += tx.amount;
    }
  });

  const topCat = Object.keys(catTotals).sort((a, b) => catTotals[b] - catTotals[a])[0] || 'N/A';
  $('topCategory').textContent = `${CAT_EMOJI[topCat] || ''} ${topCat}`;

  $('thisMonthTotal').textContent = fmt(thisMonthExp);

  const diff = thisMonthExp - lastMonthExp;
  const pct = lastMonthExp > 0 ? ((Math.abs(diff) / lastMonthExp) * 100).toFixed(1) : 0;
  $('vsLastMonth').textContent = (diff >= 0 ? '+' : '-') + fmt(Math.abs(diff));
  const trendEl = $('vsLastMonthTrend');
  trendEl.textContent = diff >= 0 ? `↑ ${pct}%` : `↓ ${pct}%`;
  trendEl.className = 'card-trend ' + (diff <= 0 ? 'up' : 'down');

  const daysInMonth = new Date(thisYear, thisMonth + 1, 0).getDate();
  $('avgDailySpend').textContent = fmt(thisMonthExp / daysInMonth);

  const maxVal = Math.max(...Object.values(catTotals), 1);
  const barsEl = $('categoryBars');
  barsEl.innerHTML = '';

  const catColors = [
    '#4F46E5','#F97316','#10B981','#EC4899','#3B82F6','#8B5CF6','#EF4444'
  ];

  Object.keys(catTotals).sort((a, b) => catTotals[b] - catTotals[a]).forEach((cat, i) => {
    const pct = (catTotals[cat] / maxVal) * 100;
    barsEl.innerHTML += `
      <div class="category-bar-item">
        <div class="cat-bar-label">${CAT_EMOJI[cat] || ''} ${cat}</div>
        <div class="cat-bar-track">
          <div class="cat-bar-fill" style="width:${pct}%;background:${catColors[i % catColors.length]}"></div>
        </div>
        <div class="cat-bar-value">${fmt(catTotals[cat])}</div>
      </div>`;
  });

  if (!barsEl.innerHTML) {
    barsEl.innerHTML = '<p style="color:var(--text-muted);font-size:.9rem">No expense data this month.</p>';
  }
}

function openAddModal() {
  $('modalTitle').textContent = 'Add Transaction';
  $('editTxId').value = '';
  $('txDesc').value = '';
  $('txAmount').value = '';
  $('txType').value = 'expense';
  $('txCategory').value = 'Food';
  $('txDate').value = new Date().toISOString().split('T')[0];
  $('modalOverlay').classList.add('open');
  $('txDesc').focus();
}

function openEditModal(id) {
  const tx = state.transactions.find(t => t.id === id);
  if (!tx) return;

  $('modalTitle').textContent = 'Edit Transaction';
  $('editTxId').value = id;
  $('txDesc').value = tx.desc;
  $('txAmount').value = tx.amount;
  $('txType').value = tx.type;
  $('txCategory').value = tx.category;
  $('txDate').value = tx.date;
  $('modalOverlay').classList.add('open');
  $('txDesc').focus();
}

function closeModal() {
  $('modalOverlay').classList.remove('open');
}

function saveTransaction() {
  const desc = $('txDesc').value.trim();
  const amount = parseFloat($('txAmount').value);
  const type = $('txType').value;
  const category = $('txCategory').value;
  const date = $('txDate').value;

  if (!desc || isNaN(amount) || amount <= 0 || !date) {
    alert('Please fill in all fields correctly.');
    return;
  }

  const editId = $('editTxId').value;

  if (editId) {
    // Edit
    const idx = state.transactions.findIndex(t => t.id === parseInt(editId));
    if (idx !== -1) {
      state.transactions[idx] = { id: parseInt(editId), date, desc, category, type, amount };
    }
  } else {
    // Add
    state.transactions.unshift({ id: state.nextId++, date, desc, category, type, amount });
  }

  saveState();
  closeModal();
  refreshAll();
}

function deleteTx(id) {
  if (!confirm('Delete this transaction?')) return;
  state.transactions = state.transactions.filter(t => t.id !== id);
  saveState();
  refreshAll();
}

function handleGlobalSearch(q) {
  if (q.length > 0) {
    state.filters.search = q;
    navigateTo('transactions');
    $('txSearch').value = q;
    renderTransactionsTable();
  }
}

function escHtml(str) {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function refreshAll() {
  renderSummaryCards();
  renderRecentTransactions();
  renderLineChart($('tabYearly').classList.contains('active') ? 'yearly' : 'monthly');
  renderDonutChart();
  if (state.currentPage === 'transactions') renderTransactionsTable();
  if (state.currentPage === 'insights') renderInsights();
}

function init() {
  loadState();
  applyTheme();
  applyRole();

  renderSummaryCards();
  renderRecentTransactions();

  setTimeout(() => {
    renderLineChart('yearly');
    renderDonutChart();
  }, 50);

  $$('.nav-item').forEach(item => {
    item.addEventListener('click', () => {
      const page = item.dataset.page;
      if (page) navigateTo(page);
    });
  });

  $('hamburger').addEventListener('click', openSidebar);
  $('sidebarClose').addEventListener('click', closeSidebar);
  $('overlay').addEventListener('click', closeSidebar);

  $('themeToggle').addEventListener('click', () => {
    state.darkMode = !state.darkMode;
    applyTheme();
    saveState();
    if (lineChartInstance) {
      lineChartInstance.destroy();
      lineChartInstance = null;
    }
    if (donutChartInstance) {
      donutChartInstance.destroy();
      donutChartInstance = null;
    }
    setTimeout(() => {
      renderLineChart($('tabYearly').classList.contains('active') ? 'yearly' : 'monthly');
      renderDonutChart();
    }, 50);
  });

  $('roleSelect').addEventListener('change', e => {
    state.role = e.target.value;
    saveState();
    applyRole();
    if (state.currentPage === 'transactions') renderTransactionsTable();
  });

  $('tabMonthly').addEventListener('click', () => {
    $('tabMonthly').classList.add('active');
    $('tabYearly').classList.remove('active');
    renderLineChart('monthly');
  });

  $('tabYearly').addEventListener('click', () => {
    $('tabYearly').classList.add('active');
    $('tabMonthly').classList.remove('active');
    renderLineChart('yearly');
  });

  $$('.link-btn[data-goto]').forEach(btn => {
    btn.addEventListener('click', () => navigateTo(btn.dataset.goto));
  });
  $('addTxBtn').addEventListener('click', openAddModal);
  $('modalClose').addEventListener('click', closeModal);
  $('modalCancel').addEventListener('click', closeModal);
  $('modalSave').addEventListener('click', saveTransaction);
  $('modalOverlay').addEventListener('click', e => {
    if (e.target === $('modalOverlay')) closeModal();
  });

  $('txSearch').addEventListener('input', e => {
    state.filters.search = e.target.value;
    renderTransactionsTable();
  });

  $('txCategoryFilter').addEventListener('change', e => {
    state.filters.category = e.target.value;
    renderTransactionsTable();
  });

  $('txTypeFilter').addEventListener('change', e => {
    state.filters.type = e.target.value;
    renderTransactionsTable();
  });

  $('txSort').addEventListener('change', e => {
    state.filters.sort = e.target.value;
    renderTransactionsTable();
  });

  $('globalSearch').addEventListener('keydown', e => {
    if (e.key === 'Enter') handleGlobalSearch(e.target.value.trim());
  });

  document.addEventListener('keydown', e => {
    if ((e.metaKey || e.ctrlKey) && e.key === 'k') {
      e.preventDefault();
      $('globalSearch').focus();
    }
  });

  let resizeTimer;
  window.addEventListener('resize', () => {
    clearTimeout(resizeTimer);
    resizeTimer = setTimeout(() => {
      if (lineChartInstance) lineChartInstance.resize();
      if (donutChartInstance) donutChartInstance.resize();
    }, 100);
  });
}

window.openEditModal = openEditModal;
window.deleteTx = deleteTx;

document.addEventListener('DOMContentLoaded', init);
