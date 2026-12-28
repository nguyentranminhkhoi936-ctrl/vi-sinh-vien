/* =========================================================================
   8. VIEW 2: TRANSACTIONS (GIAO DỊCH)
   ========================================================================= */
function renderTransactions(root) {
  const qNorm = removeDiacritics(txFilters.q);
  const filtered = state.transactions.filter(tx => {
    if (txFilters.month && txFilters.month !== 'all' && tx.date.slice(0, 7) !== txFilters.month) return false;
    if (txFilters.type !== 'all' && tx.type !== txFilters.type) return false;
    if (txFilters.wallet !== 'all' && tx.wallet_id !== txFilters.wallet && tx.to_wallet_id !== txFilters.wallet) return false;
    if (txFilters.category !== 'all' && tx.category_id !== txFilters.category) return false;
    if (txFilters.needWant !== 'all' && tx.need_want !== txFilters.needWant) return false;
    if (qNorm) {
      const cat = state.categories.find(c => c.id === tx.category_id);
      const hay = removeDiacritics(`${tx.note || ''} ${cat ? cat.name : ''}`);
      if (!hay.includes(qNorm)) return false;
    }
    return true;
  }).sort((a, b) => b.date.localeCompare(a.date));

  const totalExp = filtered.filter(t => t.type === 'expense').reduce((s, t) => s + t.amount, 0);
  const totalInc = filtered.filter(t => t.type === 'income').reduce((s, t) => s + t.amount, 0);

  // Group by YYYY-MM-DD
  const groups = {};
  filtered.forEach(tx => {
    const key = tx.date.slice(0, 10);
    if (!groups[key]) groups[key] = [];
    groups[key].push(tx);
  });
  const sortedDates = Object.keys(groups).sort((a, b) => b.localeCompare(a));

  root.innerHTML = `
    <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-5">
      <div>
        <h1 class="text-xl sm:text-2xl font-bold tracking-tight">Sổ giao dịch</h1>
        <p class="text-xs text-[var(--text-secondary)] mt-0.5">Tìm kiếm hỗ trợ tiếng Việt không dấu (ví dụ: gõ "tra sua")</p>
      </div>
      <div class="flex items-center gap-2">
        <button id="btn-tx-prev-m" class="p-2 rounded-xl surface-subtle hover:border-indigo-500/50"><i data-lucide="chevron-left" class="w-4 h-4"></i></button>
        <span class="text-xs font-semibold px-2 min-w-[100px] text-center">${txFilters.month === 'all' ? 'Tất cả thời gian' : formatMonthLabel(txFilters.month)}</span>
        <button id="btn-tx-next-m" class="p-2 rounded-xl surface-subtle hover:border-indigo-500/50"><i data-lucide="chevron-right" class="w-4 h-4"></i></button>
        <button id="btn-tx-all-m" class="px-2.5 py-2 rounded-xl text-xs font-medium surface-subtle hover:border-indigo-500/50">${txFilters.month === 'all' ? 'Tháng này' : 'Tất cả'}</button>
      </div>
    </div>

    <!-- Filter Bar -->
    <div class="surface-card p-4 mb-5 space-y-3">
      <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-2.5">
        <div class="relative lg:col-span-2">
          <i data-lucide="search" class="w-4 h-4 text-[var(--text-muted)] absolute left-3 top-1/2 -translate-y-1/2"></i>
          <input id="f-search" type="text" value="${escapeHtml(txFilters.q)}" placeholder="Tìm ghi chú, danh mục..." class="w-full pl-9 pr-3 py-2 rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-canvas)] text-xs outline-none focus:border-indigo-500" />
        </div>
        <select id="f-type" class="px-3 py-2 rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-canvas)] text-xs outline-none">
          <option value="all" ${txFilters.type === 'all' ? 'selected' : ''}>Tất cả loại</option>
          <option value="expense" ${txFilters.type === 'expense' ? 'selected' : ''}>Chi tiêu</option>
          <option value="income" ${txFilters.type === 'income' ? 'selected' : ''}>Thu nhập</option>
          <option value="transfer" ${txFilters.type === 'transfer' ? 'selected' : ''}>Chuyển ví</option>
          <option value="debt" ${txFilters.type === 'debt' ? 'selected' : ''}>Vay / Trả nợ</option>
          <option value="adjust" ${txFilters.type === 'adjust' ? 'selected' : ''}>Điều chỉnh</option>
        </select>
        <select id="f-wallet" class="px-3 py-2 rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-canvas)] text-xs outline-none">
          <option value="all">Tất cả ví</option>
          ${state.wallets.map(w => `<option value="${w.id}" ${txFilters.wallet === w.id ? 'selected' : ''}>${escapeHtml(w.name)}</option>`).join('')}
        </select>
        <select id="f-nw" class="px-3 py-2 rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-canvas)] text-xs outline-none">
          <option value="all" ${txFilters.needWant === 'all' ? 'selected' : ''}>Cần & Muốn</option>
          <option value="need" ${txFilters.needWant === 'need' ? 'selected' : ''}>Chỉ Cần thiết</option>
          <option value="want" ${txFilters.needWant === 'want' ? 'selected' : ''}>Chỉ Mong muốn</option>
        </select>
      </div>
      <div class="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-[var(--border-hairline)] text-xs tnum">
        <span class="text-[var(--text-muted)]">Hiển thị <strong>${filtered.length}</strong> giao dịch</span>
        <div class="flex items-center gap-4">
          <span>Thu: <strong class="text-emerald-600 dark:text-emerald-400">+${formatMoney(totalInc)}</strong></span>
          <span>Chi: <strong class="text-rose-600 dark:text-rose-400">-${formatMoney(totalExp)}</strong></span>
        </div>
      </div>
    </div>

    <!-- Grouped List -->
    ${sortedDates.length === 0 ? `
      <div class="surface-card p-12 text-center">
        <div class="w-11 h-11 rounded-2xl surface-subtle mx-auto flex items-center justify-center text-[var(--text-muted)] mb-3">
          <i data-lucide="search-x" class="w-5 h-5"></i>
        </div>
        <div class="text-sm font-semibold">Không tìm thấy giao dịch phù hợp</div>
        <p class="text-xs text-[var(--text-muted)] mt-1">Thử đổi bộ lọc hoặc bấm nút Ghi giao dịch để thêm mới.</p>
      </div>
    ` : `
      <div class="space-y-4">
        ${sortedDates.map(dk => {
          const items = groups[dk];
          const dayExp = items.filter(t => t.type === 'expense').reduce((s, t) => s + t.amount, 0);
          const dayInc = items.filter(t => t.type === 'income').reduce((s, t) => s + t.amount, 0);
          return `
            <div class="surface-card p-4">
              <div class="flex items-center justify-between pb-2.5 mb-1 border-b border-[var(--border-hairline)]">
                <span class="text-xs font-bold uppercase tracking-wide text-[var(--text-secondary)]">${formatDayLabel(dk)}</span>
                <div class="text-xs tnum flex items-center gap-3">
                  ${dayInc > 0 ? `<span class="text-emerald-600 dark:text-emerald-400 font-semibold">+${formatMoney(dayInc)}</span>` : ''}
                  ${dayExp > 0 ? `<span class="text-rose-600 dark:text-rose-400 font-semibold">-${formatMoney(dayExp)}</span>` : ''}
                </div>
              </div>
              <div class="divide-y divide-[var(--border-hairline)]">
                ${items.map(renderTransactionRow).join('')}
              </div>
            </div>
          `;
        }).join('')}
      </div>
    `}
  `;

  // Bind filters
  const searchEl = root.querySelector('#f-search');
  searchEl.oninput = (e) => {
    txFilters.q = e.target.value;
    const pos = e.target.selectionStart;
    render();
    const nextEl = document.getElementById('f-search');
    if (nextEl) { nextEl.focus(); nextEl.setSelectionRange(pos, pos); }
  };
  root.querySelector('#f-type').onchange = (e) => { txFilters.type = e.target.value; render(); };
  root.querySelector('#f-wallet').onchange = (e) => { txFilters.wallet = e.target.value; render(); };
  root.querySelector('#f-nw').onchange = (e) => { txFilters.needWant = e.target.value; render(); };
  root.querySelector('#btn-tx-prev-m').onclick = () => {
    txFilters.month = shiftMonth(txFilters.month === 'all' ? getCurrentMonthKey() : txFilters.month, -1);
    render();
  };
  root.querySelector('#btn-tx-next-m').onclick = () => {
    txFilters.month = shiftMonth(txFilters.month === 'all' ? getCurrentMonthKey() : txFilters.month, 1);
    render();
  };
  root.querySelector('#btn-tx-all-m').onclick = () => {
    txFilters.month = txFilters.month === 'all' ? getCurrentMonthKey() : 'all';
    render();
  };

  bindTransactionRowClicks(root);
}
