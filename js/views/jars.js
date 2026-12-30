/* =========================================================================
   12B. VIEW 6B: 6 CHIẾC LỌ (6 JARS — T. HARV EKER ADDITIVE MODULE)
   ========================================================================= */
function renderJars(root) {
  const summary = SixJarsService.computeMonthJarSummary({
    monthKey: jarsMonth,
    jars: state.sixJars.jars,
    transactions: state.transactions,
    allocations: state.sixJars.allocations,
    transfers: state.sixJars.transfers,
    categoryMap: state.sixJars.categoryMap,
  });

  const expCats = state.categories.filter(c => c.type === 'expense');
  const monthExpenses = state.transactions
    .filter(t => t.type === 'expense' && t.date.slice(0, 7) === jarsMonth)
    .filter(t => {
      const resolved = SixJarsService.resolveExpenseJarId(t, state.sixJars.categoryMap);
      if (jarsFilterId === 'all') return true;
      if (jarsFilterId === 'none') return !resolved;
      return resolved === jarsFilterId;
    })
    .sort((a, b) => b.date.localeCompare(a.date));

  const monthAllocations = state.sixJars.allocations
    .filter(a => String(a.date || '').slice(0, 7) === jarsMonth)
    .sort((a, b) => String(b.date).localeCompare(String(a.date)));

  const monthTransfers = state.sixJars.transfers
    .filter(tr => String(tr.date || '').slice(0, 7) === jarsMonth)
    .sort((a, b) => String(b.date).localeCompare(String(a.date)));

  root.innerHTML = `
    <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-5">
      <div>
        <h1 class="text-xl sm:text-2xl font-bold tracking-tight">Quản lý 6 chiếc lọ (6 JARS)</h1>
        <p class="text-xs text-[var(--text-secondary)] mt-0.5">Phân bổ thu nhập theo nguyên tắc T. Harv Eker, cộng dồn tích lũy & bảo vệ quỹ FFA</p>
      </div>
      <div class="flex items-center gap-2">
        <button id="btn-jars-prev" class="p-2 rounded-xl surface-subtle hover:border-indigo-500/50"><i data-lucide="chevron-left" class="w-4 h-4"></i></button>
        <span class="text-xs font-bold px-3 min-w-[110px] text-center">${formatMonthLabel(jarsMonth)}</span>
        <button id="btn-jars-next" class="p-2 rounded-xl surface-subtle hover:border-indigo-500/50"><i data-lucide="chevron-right" class="w-4 h-4"></i></button>
      </div>
    </div>

    <!-- Period Overview Strip -->
    <div class="grid grid-cols-2 lg:grid-cols-4 gap-3.5 mb-5">
      <div class="surface-card p-4">
        <div class="text-[11px] font-medium text-[var(--text-secondary)]">Tổng thu kỳ này</div>
        <div class="text-lg sm:text-xl font-bold tnum text-emerald-600 dark:text-emerald-400 mt-1">${formatMoney(summary.totalIncomeMonth)}</div>
      </div>
      <div class="surface-card p-4">
        <div class="text-[11px] font-medium text-[var(--text-secondary)]">Đã phân bổ 6 lọ</div>
        <div class="text-lg sm:text-xl font-bold tnum text-indigo-600 dark:text-indigo-400 mt-1">${formatMoney(summary.totalAllocatedMonth)}</div>
      </div>
      <div class="surface-card p-4">
        <div class="text-[11px] font-medium text-[var(--text-secondary)]">Thu chưa phân bổ</div>
        <div class="text-lg sm:text-xl font-bold tnum ${summary.unallocatedAmount > 0 ? 'text-amber-600 dark:text-amber-400' : 'text-[var(--text-muted)]'} mt-1">${formatMoney(summary.unallocatedAmount)}</div>
      </div>
      <div class="surface-card p-4">
        <div class="text-[11px] font-medium text-[var(--text-secondary)]">Đã chi từ 6 lọ</div>
        <div class="text-lg sm:text-xl font-bold tnum text-rose-600 dark:text-rose-400 mt-1">${formatMoney(summary.totalSpentMonth)}</div>
      </div>
    </div>

    ${summary.unallocatedIncomes.length > 0 ? `
      <div class="mb-5 p-4 rounded-2xl border border-amber-500/30 bg-amber-500/10 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div class="text-xs sm:text-sm text-amber-900 dark:text-amber-200">
          Có <strong>${summary.unallocatedIncomes.length} khoản thu</strong> trong ${formatMonthLabel(jarsMonth)} tổng <strong class="tnum">${formatMoney(summary.unallocatedAmount)}</strong> chưa được chia vào 6 chiếc lọ.
        </div>
        <button id="btn-split-all-unallocated" class="px-4 py-2 rounded-full text-xs font-semibold bg-indigo-600 text-white shrink-0">
          Chia nhanh vào 6 lọ ngay
        </button>
      </div>
    ` : ''}

    <!-- 6 Jar Cards -->
    <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 mb-6">
      ${summary.jars.map(item => {
        const j = item.jar;
        const barWidth = Math.min(100, Math.max(0, item.usedPct));
        const barColor = item.status === 'over' ? 'bg-rose-500' : (item.status === 'warning' ? 'bg-amber-500' : '');
        const barInline = item.status === 'ok' ? `background:${j.color};` : '';
        return `
          <div data-jar-card="${j.id}" class="jar-card surface-card p-5 cursor-pointer flex flex-col justify-between ${jarsFilterId === j.id ? 'ring-2 ring-violet-500' : ''}">
            <div>
              <div class="flex items-start justify-between gap-2 mb-3">
                <div class="flex items-center gap-2.5 min-w-0">
                  <span class="w-10 h-10 rounded-full flex items-center justify-center text-white shrink-0 shadow-sm" style="background:${j.color}">
                    <i data-lucide="${j.icon || 'layers'}" class="w-4 h-4"></i>
                  </span>
                  <div class="min-w-0">
                    <div class="text-sm font-bold truncate">${escapeHtml(j.name)}</div>
                    <div class="flex flex-wrap items-center gap-1 mt-0.5">
                      <span class="px-2 py-0.5 rounded-full text-[10px] font-bold surface-subtle tnum">${j.percent}%</span>
                      ${j.protected ? '<span class="px-2 py-0.5 rounded-full text-[10px] font-semibold bg-emerald-500/15 text-emerald-700 dark:text-emerald-300">Chỉ đầu tư, không tiêu</span>' : ''}
                      ${j.rollover ? '<span class="px-2 py-0.5 rounded-full text-[10px] font-medium bg-sky-500/10 text-sky-600 dark:text-sky-400">Cộng dồn</span>' : ''}
                    </div>
                  </div>
                </div>
                <span class="text-xs font-bold tnum shrink-0 ${item.status === 'over' ? 'text-rose-600 dark:text-rose-400' : item.status === 'warning' ? 'text-amber-600 dark:text-amber-400' : 'text-[var(--text-muted)]'}">${item.usedPct}%</span>
              </div>

              <div class="mb-2.5">
                <div class="text-[10px] font-semibold uppercase tracking-wider text-[var(--text-muted)]">Số dư còn lại trong hũ</div>
                <div class="text-2xl font-extrabold tracking-tight tnum mt-0.5 ${item.remaining < 0 ? 'text-rose-600 dark:text-rose-400' : 'text-[var(--text-primary)]'}">${formatMoney(item.remaining)}</div>
              </div>

              <div class="grid grid-cols-2 gap-2 text-[11px] tnum mb-3 p-2.5 rounded-xl surface-subtle">
                <div>
                  <div class="text-[10px] text-[var(--text-muted)]">Khả dụng</div>
                  <div class="font-bold">${formatMoney(item.available)}</div>
                </div>
                <div class="text-right">
                  <div class="text-[10px] text-[var(--text-muted)]">Đã chi</div>
                  <div class="font-bold text-rose-600 dark:text-rose-400">${formatMoney(item.spent)}</div>
                </div>
              </div>
            </div>

            <div>
              <div class="h-2 w-full rounded-full bg-[var(--bg-subtle)] overflow-hidden">
                <div class="progress-fill h-full rounded-full ${barColor}" style="width:${barWidth}%;${barInline}"></div>
              </div>
              ${item.rolloverIn > 0 ? `<div class="text-[10px] text-sky-600 dark:text-sky-400 mt-1.5 tnum">Bao gồm +${formatMoney(item.rolloverIn)} cộng dồn từ kỳ trước</div>` : ''}
              ${item.playNudge ? `<div class="text-[11px] text-pink-600 dark:text-pink-400 mt-1.5 font-medium">Gợi ý: Lọ PLAY còn dư nhiều, hãy tự thưởng một chút cuối kỳ nhé!</div>` : ''}
            </div>
          </div>
        `;
      }).join('')}
    </div>

    <!-- Chart + Quick Actions -->
    <div class="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-6">
      <div class="surface-card p-5 lg:col-span-2">
        <h2 class="text-sm font-bold mb-3">Tỷ lệ phân bổ & Số dư khả dụng 6 lọ</h2>
        <div class="relative h-72">
          <canvas id="chart-jars"></canvas>
        </div>
      </div>
      <div class="surface-card p-5 flex flex-col justify-between gap-4">
        <div>
          <h2 class="text-sm font-bold mb-1">Thao tác nhanh 6 JARS</h2>
          <p class="text-xs text-[var(--text-muted)]">Chuyển quỹ giữa các lọ không làm sai lệch tổng Thu/Chi trong báo cáo chính.</p>
        </div>
        <div class="space-y-2.5">
          <button id="btn-jar-transfer" class="w-full py-2.5 px-4 rounded-full text-xs font-semibold bg-indigo-600 text-white flex items-center justify-center gap-2">
            <i data-lucide="arrow-left-right" class="w-4 h-4"></i><span>Chuyển quỹ giữa các lọ</span>
          </button>
          <button id="btn-jar-go-config" class="w-full py-2.5 px-4 rounded-full text-xs font-semibold surface-subtle hover:border-indigo-500/50 flex items-center justify-center gap-2">
            <i data-lucide="sliders-horizontal" class="w-4 h-4"></i><span>Tùy chỉnh tỷ lệ & Ánh xạ danh mục</span>
          </button>
        </div>
      </div>
    </div>

    <!-- Sub-tabs: History & Filtered Transactions vs Configuration -->
    <div class="inline-flex p-1 rounded-full surface-subtle mb-5 gap-1">
      <button data-jtab="history" class="jtab-btn px-4 py-2 rounded-full text-xs font-semibold transition ${jarsSubTab === 'history' ? 'bg-[var(--bg-surface)] shadow-sm text-indigo-600 dark:text-indigo-400' : 'text-[var(--text-secondary)]'}">Lịch sử & Giao dịch theo lọ</button>
      <button data-jtab="config" class="jtab-btn px-4 py-2 rounded-full text-xs font-semibold transition ${jarsSubTab === 'config' ? 'bg-[var(--bg-surface)] shadow-sm text-indigo-600 dark:text-indigo-400' : 'text-[var(--text-secondary)]'}">Cấu hình 6 lọ & Ánh xạ danh mục</button>
    </div>

    ${jarsSubTab === 'history' ? `
      <div class="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <!-- Filtered Expenses by Jar -->
        <div class="surface-card p-5">
          <div class="flex flex-wrap items-center justify-between gap-2 mb-4">
            <h3 class="text-sm font-bold">Giao dịch chi theo lọ (${monthExpenses.length})</h3>
            <select id="sel-jar-filter" class="px-3 py-1.5 rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-canvas)] text-xs outline-none">
              <option value="all" ${jarsFilterId === 'all' ? 'selected' : ''}>Tất cả các lọ</option>
              ${state.sixJars.jars.map(j => `<option value="${j.id}" ${jarsFilterId === j.id ? 'selected' : ''}>${escapeHtml(j.name)}</option>`).join('')}
              <option value="none" ${jarsFilterId === 'none' ? 'selected' : ''}>Chưa gắn lọ</option>
            </select>
          </div>
          ${monthExpenses.length === 0 ? `
            <div class="py-8 text-center text-xs text-[var(--text-muted)]">Chưa có khoản chi nào khớp bộ lọc trong ${formatMonthLabel(jarsMonth)}.</div>
          ` : `
            <div class="divide-y divide-[var(--border-hairline)]">
              ${monthExpenses.map(renderTransactionRow).join('')}
            </div>
          `}
        </div>

        <!-- Allocations & Transfers History -->
        <div class="space-y-4">
          <div class="surface-card p-5">
            <h3 class="text-sm font-bold mb-3">Lịch sử phân bổ thu nhập (${monthAllocations.length})</h3>
            ${monthAllocations.length === 0 ? `
              <div class="py-4 text-xs text-[var(--text-muted)]">Chưa có lượt phân bổ thu nhập nào trong kỳ này.</div>
            ` : `
              <div class="space-y-2.5">
                ${monthAllocations.map(a => `
                  <div class="p-3 rounded-xl surface-subtle flex items-center justify-between gap-2 text-xs">
                    <div class="min-w-0">
                      <div class="font-semibold truncate">${escapeHtml(a.note || 'Phân bổ thu nhập')}</div>
                      <div class="text-[11px] text-[var(--text-muted)]">${String(a.date || '').slice(0, 16)}</div>
                    </div>
                    <div class="flex items-center gap-2 shrink-0">
                      <span class="font-bold tnum text-emerald-600 dark:text-emerald-400">+${formatMoney(a.amount)}</span>
                      <button data-del-alloc="${a.id}" class="text-[var(--text-muted)] hover:text-rose-500" title="Gỡ phân bổ"><i data-lucide="trash-2" class="w-3.5 h-3.5"></i></button>
                    </div>
                  </div>
                `).join('')}
              </div>
            `}
          </div>

          <div class="surface-card p-5">
            <h3 class="text-sm font-bold mb-3">Lịch sử chuyển quỹ giữa các lọ (${monthTransfers.length})</h3>
            ${monthTransfers.length === 0 ? `
              <div class="py-4 text-xs text-[var(--text-muted)]">Chưa có giao dịch chuyển quỹ nội bộ nào trong kỳ này.</div>
            ` : `
              <div class="space-y-2.5">
                ${monthTransfers.map(tr => {
                  const fromJ = state.sixJars.jars.find(x => x.id === tr.fromJarId);
                  const toJ = state.sixJars.jars.find(x => x.id === tr.toJarId);
                  return `
                    <div class="p-3 rounded-xl surface-subtle flex items-center justify-between gap-2 text-xs">
                      <div class="min-w-0">
                        <div class="font-semibold truncate">${escapeHtml(fromJ?.id || tr.fromJarId)} → ${escapeHtml(toJ?.id || tr.toJarId)}</div>
                        <div class="text-[11px] text-[var(--text-muted)] truncate">${escapeHtml(tr.note || 'Chuyển quỹ')} · ${String(tr.date || '').slice(0, 10)}</div>
                      </div>
                      <div class="flex items-center gap-2 shrink-0">
                        <span class="font-bold tnum">${formatMoney(tr.amount)}</span>
                        <button data-del-jtr="${tr.id}" class="text-[var(--text-muted)] hover:text-rose-500" title="Xóa lệnh chuyển"><i data-lucide="trash-2" class="w-3.5 h-3.5"></i></button>
                      </div>
                    </div>
                  `;
                }).join('')}
              </div>
            `}
          </div>
        </div>
      </div>
    ` : `
      <div class="space-y-6">
        <!-- Jar Ratios & Properties Config -->
        <div class="surface-card p-5">
          <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 mb-4 border-b border-[var(--border-hairline)]">
            <div>
              <h3 class="text-sm font-bold">Cấu hình 6 chiếc lọ & Tỷ lệ phân bổ</h3>
              <p class="text-xs text-[var(--text-muted)] mt-0.5">Tổng tỷ lệ 6 lọ bắt buộc bằng đúng 100%, không chấp nhận giá trị âm.</p>
            </div>
            <div class="flex flex-wrap gap-1.5">
              ${SixJarsService.JAR_PRESETS.map(p => `
                <button type="button" data-jar-preset="${p.id}" class="jar-preset-btn px-3 py-1.5 rounded-full text-[11px] font-semibold surface-subtle hover:border-indigo-500/50">${escapeHtml(p.label)}</button>
              `).join('')}
            </div>
          </div>

          <form id="jars-config-form" class="space-y-3">
            <div class="space-y-2.5">
              ${state.sixJars.jars.map((j, idx) => `
                <div class="p-3 rounded-xl border border-[var(--border-hairline)] grid grid-cols-1 md:grid-cols-12 gap-2.5 items-center">
                  <div class="md:col-span-3">
                    <label class="block text-[10px] text-[var(--text-muted)] mb-0.5">Tên lọ (${j.id})</label>
                    <input data-jc-name="${idx}" type="text" value="${escapeHtml(j.name)}" class="w-full px-2.5 py-1.5 rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-canvas)] text-xs font-semibold outline-none" required />
                  </div>
                  <div class="md:col-span-2">
                    <label class="block text-[10px] text-[var(--text-muted)] mb-0.5">Tỷ lệ (%)</label>
                    <input data-jc-pct="${idx}" type="number" min="0" max="100" step="1" value="${j.percent}" class="jc-pct-inp w-full px-2.5 py-1.5 rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-canvas)] text-xs font-bold tnum outline-none" required />
                  </div>
                  <div class="md:col-span-4">
                    <label class="block text-[10px] text-[var(--text-muted)] mb-0.5">Mô tả</label>
                    <input data-jc-desc="${idx}" type="text" value="${escapeHtml(j.description || '')}" class="w-full px-2.5 py-1.5 rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-canvas)] text-xs outline-none" />
                  </div>
                  <div class="md:col-span-1">
                    <label class="block text-[10px] text-[var(--text-muted)] mb-0.5">Màu</label>
                    <input data-jc-col="${idx}" type="color" value="${j.color}" class="w-full h-8 rounded-lg border border-[var(--border-hairline)] bg-transparent cursor-pointer" />
                  </div>
                  <div class="md:col-span-2 flex items-center gap-1.5 pt-3 md:pt-4">
                    <input data-jc-roll="${idx}" type="checkbox" ${j.rollover ? 'checked' : ''} class="accent-violet-600" />
                    <span class="text-[11px] text-[var(--text-secondary)]">Cộng dồn kỳ sau</span>
                  </div>
                </div>
              `).join('')}
            </div>

            <div class="flex flex-wrap items-center justify-between gap-3 pt-3 border-t border-[var(--border-hairline)]">
              <div id="jc-total-status" class="text-xs font-bold tnum text-emerald-600 dark:text-emerald-400">Tổng tỷ lệ: 100% (Hợp lệ)</div>
              <button type="submit" id="btn-save-jars-cfg" class="px-5 py-2 rounded-full text-xs font-semibold bg-indigo-600 text-white">Lưu cấu hình 6 lọ</button>
            </div>
          </form>
        </div>

        <!-- Category -> Jar Mapping Table -->
        <div class="surface-card p-5">
          <h3 class="text-sm font-bold mb-1">Ánh xạ Danh mục chi tiêu → Chiếc lọ</h3>
          <p class="text-xs text-[var(--text-muted)] mb-4">Tự động liên kết giao dịch chi (kể cả dữ liệu cũ chưa có jarId) với chiếc lọ tương ứng.</p>
          <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
            ${expCats.map(c => {
              const mapped = state.sixJars.categoryMap[c.id] || '';
              return `
                <div class="p-3 rounded-xl border border-[var(--border-hairline)] flex items-center justify-between gap-2">
                  <div class="flex items-center gap-2 min-w-0">
                    <span class="w-7 h-7 rounded-full flex items-center justify-center text-white shrink-0" style="background:${c.color}">
                      <i data-lucide="${c.icon}" class="w-3.5 h-3.5"></i>
                    </span>
                    <span class="text-xs font-semibold truncate">${escapeHtml(c.name)}</span>
                  </div>
                  <select data-cat-map="${c.id}" class="cat-map-sel px-2 py-1 rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-canvas)] text-[11px] outline-none shrink-0">
                    <option value="">Không gắn</option>
                    ${state.sixJars.jars.map(j => `<option value="${j.id}" ${mapped === j.id ? 'selected' : ''}>${j.id}</option>`).join('')}
                  </select>
                </div>
              `;
            }).join('')}
          </div>
        </div>
      </div>
    `}
  `;

  // Bind Month navigation
  root.querySelector('#btn-jars-prev').onclick = () => { jarsMonth = shiftMonth(jarsMonth, -1); render(); };
  root.querySelector('#btn-jars-next').onclick = () => { jarsMonth = shiftMonth(jarsMonth, 1); render(); };

  // Bind 1-click split all unallocated incomes in this month
  const btnSplitAll = root.querySelector('#btn-split-all-unallocated');
  if (btnSplitAll) {
    btnSplitAll.onclick = () => {
      try {
        summary.unallocatedIncomes.forEach(inc => {
          state.sixJars.allocations.unshift({
            id: uid('jalloc'),
            tx_id: inc.id,
            amount: inc.amount,
            date: inc.date,
            note: inc.note || 'Phân bổ thu nhập',
            splits: SixJarsService.allocateIncome(inc.amount, state.sixJars.jars),
          });
        });
        saveState();
        showToast(`Đã phân bổ ${summary.unallocatedIncomes.length} khoản thu vào 6 chiếc lọ!`, 'success');
        render();
      } catch (err) {
        showToast(err.message, 'error');
      }
    };
  }

  // Click jar card to filter transactions
  root.querySelectorAll('.jar-card').forEach(card => {
    card.onclick = () => {
      const jid = card.dataset.jarCard;
      jarsFilterId = jarsFilterId === jid ? 'all' : jid;
      jarsSubTab = 'history';
      render();
    };
  });

  // Sub-tab switchers
  root.querySelectorAll('.jtab-btn').forEach(b => {
    b.onclick = () => { jarsSubTab = b.dataset.jtab; render(); };
  });
  const btnGoCfg = root.querySelector('#btn-jar-go-config');
  if (btnGoCfg) btnGoCfg.onclick = () => { jarsSubTab = 'config'; render(); };

  // Transfer modal
  root.querySelector('#btn-jar-transfer').onclick = openJarTransferModal;

  // Filter dropdown
  const selFilter = root.querySelector('#sel-jar-filter');
  if (selFilter) {
    selFilter.onchange = (e) => { jarsFilterId = e.target.value; render(); };
  }

  // Delete allocation / transfer
  root.querySelectorAll('[data-del-alloc]').forEach(b => {
    b.onclick = () => {
      state.sixJars.allocations = state.sixJars.allocations.filter(a => a.id !== b.dataset.delAlloc);
      saveState();
      showToast('Đã gỡ bản ghi phân bổ thu nhập.', 'info');
      render();
    };
  });
  root.querySelectorAll('[data-del-jtr]').forEach(b => {
    b.onclick = () => {
      state.sixJars.transfers = state.sixJars.transfers.filter(t => t.id !== b.dataset.delJtr);
      saveState();
      showToast('Đã xóa lệnh chuyển quỹ giữa các lọ.', 'info');
      render();
    };
  });

  // Config form live validation & presets
  const cfgForm = root.querySelector('#jars-config-form');
  if (cfgForm) {
    const updateLiveTotal = () => {
      let sum = 0;
      let hasNeg = false;
      cfgForm.querySelectorAll('.jc-pct-inp').forEach(inp => {
        const v = Number(inp.value);
        if (!Number.isFinite(v) || v < 0) hasNeg = true;
        sum += isFinite(v) ? v : 0;
      });
      const statusEl = root.querySelector('#jc-total-status');
      const rounded = Math.round(sum * 100) / 100;
      if (!hasNeg && Math.abs(rounded - 100) < 1e-6) {
        statusEl.textContent = 'Tổng tỷ lệ: 100% (Hợp lệ)';
        statusEl.className = 'text-xs font-bold tnum text-emerald-600 dark:text-emerald-400';
      } else {
        statusEl.textContent = hasNeg ? 'Không được nhập tỷ lệ âm!' : `Tổng tỷ lệ: ${rounded}% (Cần bằng đúng 100%)`;
        statusEl.className = 'text-xs font-bold tnum text-rose-600 dark:text-rose-400';
      }
    };
    cfgForm.querySelectorAll('.jc-pct-inp').forEach(inp => inp.addEventListener('input', updateLiveTotal));
    updateLiveTotal();

    root.querySelectorAll('.jar-preset-btn').forEach(b => {
      b.onclick = () => {
        const preset = SixJarsService.JAR_PRESETS.find(p => p.id === b.dataset.jarPreset);
        if (!preset) return;
        state.sixJars.jars.forEach((j, idx) => {
          const inp = cfgForm.querySelector(`[data-jc-pct="${idx}"]`);
          if (inp && preset.percents[j.id] !== undefined) inp.value = preset.percents[j.id];
        });
        updateLiveTotal();
        showToast(`Đã áp dụng mẫu "${preset.label}". Bấm Lưu cấu hình để xác nhận.`, 'info');
      };
    });

    cfgForm.onsubmit = (e) => {
      e.preventDefault();
      const nextJars = state.sixJars.jars.map((j, idx) => ({
        ...j,
        name: cfgForm.querySelector(`[data-jc-name="${idx}"]`).value.trim() || j.name,
        percent: Number(cfgForm.querySelector(`[data-jc-pct="${idx}"]`).value),
        description: cfgForm.querySelector(`[data-jc-desc="${idx}"]`).value.trim(),
        color: cfgForm.querySelector(`[data-jc-col="${idx}"]`).value || j.color,
        rollover: cfgForm.querySelector(`[data-jc-roll="${idx}"]`).checked,
      }));
      const check = SixJarsService.validateJars(nextJars);
      if (!check.valid) {
        showToast(check.error, 'error');
        return;
      }
      state.sixJars.jars = nextJars;
      saveState();
      showToast('Đã lưu cấu hình 6 chiếc lọ!', 'success');
      render();
    };

    root.querySelectorAll('.cat-map-sel').forEach(sel => {
      sel.onchange = () => {
        const catId = sel.dataset.catMap;
        if (sel.value) state.sixJars.categoryMap[catId] = sel.value;
        else delete state.sixJars.categoryMap[catId];
        saveState();
        showToast('Đã cập nhật ánh xạ danh mục → chiếc lọ.', 'success');
      };
    });
  }

  bindTransactionRowClicks(root);

  // Chart.js Doughnut for 6 Jars
  if (typeof Chart !== 'undefined') {
    const ctx = document.getElementById('chart-jars');
    if (ctx) {
      const isDark = state.settings.theme === 'dark';
      const textColor = isDark ? '#b7b0cf' : '#5b5570';
      const hasMoney = summary.jars.some(x => x.available > 0);
      chartInstances.jars = new Chart(ctx, {
        type: 'doughnut',
        data: {
          labels: summary.jars.map(x => `${x.jar.id} (${x.jar.percent}%)`),
          datasets: [{
            data: summary.jars.map(x => hasMoney ? Math.max(0, x.available) : x.jar.percent),
            backgroundColor: summary.jars.map(x => x.jar.color),
            borderWidth: 0,
            hoverOffset: 6,
          }]
        },
        options: {
          responsive: true,
          maintainAspectRatio: false,
          cutout: '64%',
          plugins: {
            legend: { position: 'bottom', labels: { color: textColor, boxWidth: 10, padding: 12, font: { size: 11 } } },
            tooltip: {
              callbacks: {
                label: (c) => hasMoney ? ` ${c.label}: ${formatMoney(c.raw)}` : ` ${c.label}`
              }
            }
          }
        }
      });
    }
  }
}

function openJarTransferModal() {
  openModal(`
    <div class="flex items-center justify-between mb-3">
      <h2 class="text-base font-bold">Chuyển quỹ giữa 6 chiếc lọ</h2>
      <button id="m-close" class="p-1.5 rounded-lg hover:bg-[var(--bg-subtle)]"><i data-lucide="x" class="w-4 h-4"></i></button>
    </div>
    <p class="text-xs text-[var(--text-secondary)] mb-4">Chuyển số dư nội bộ giữa các lọ (không ảnh hưởng số dư ví hay tổng thu/chi thực tế).</p>
    <form id="jtr-form" class="space-y-3.5">
      <div class="grid grid-cols-2 gap-3">
        <div>
          <label class="block text-xs font-medium text-[var(--text-secondary)] mb-1">Từ lọ</label>
          <select id="jtr-from" class="w-full px-3 py-2 rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-canvas)] text-xs outline-none">
            ${state.sixJars.jars.map(j => `<option value="${j.id}">${escapeHtml(j.name)}</option>`).join('')}
          </select>
        </div>
        <div>
          <label class="block text-xs font-medium text-[var(--text-secondary)] mb-1">Sang lọ</label>
          <select id="jtr-to" class="w-full px-3 py-2 rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-canvas)] text-xs outline-none">
            ${state.sixJars.jars.map((j, idx) => `<option value="${j.id}" ${idx === 1 ? 'selected' : ''}>${escapeHtml(j.name)}</option>`).join('')}
          </select>
        </div>
      </div>
      <div id="jtr-ffa-warn" class="hidden p-3 rounded-xl border border-amber-500/40 bg-amber-500/10 text-xs text-amber-800 dark:text-amber-300 space-y-1.5">
        <div class="font-semibold">Cảnh báo bảo vệ FFA: Lọ Tự do tài chính chỉ dành cho đầu tư, không nên rút sang lọ khác.</div>
        <label class="flex items-center gap-1.5 cursor-pointer font-medium">
          <input id="jtr-ffa-confirm" type="checkbox" class="accent-amber-600" /> Tôi hiểu và vẫn muốn rút quỹ từ lọ FFA
        </label>
      </div>
      <div>
        <label class="block text-xs font-medium text-[var(--text-secondary)] mb-1">Số tiền chuyển (₫)</label>
        <input id="jtr-amt" type="text" placeholder="VD: 150k" class="w-full px-3.5 py-2.5 rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-canvas)] text-sm font-bold tnum outline-none" required />
      </div>
      <div>
        <label class="block text-xs font-medium text-[var(--text-secondary)] mb-1">Ghi chú</label>
        <input id="jtr-note" type="text" placeholder="VD: Bù sang quỹ học tập mua sách" class="w-full px-3.5 py-2 rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-canvas)] text-xs outline-none" />
      </div>
      <div class="flex justify-end gap-2 pt-2">
        <button type="button" id="m-cancel" class="px-4 py-2 rounded-xl text-xs font-semibold surface-subtle">Hủy</button>
        <button type="submit" class="px-5 py-2 rounded-full text-xs font-semibold bg-indigo-600 text-white">Xác nhận chuyển</button>
      </div>
    </form>
  `, (box) => {
    const fromSel = box.querySelector('#jtr-from');
    const warnEl = box.querySelector('#jtr-ffa-warn');
    const syncWarn = () => {
      const isFfa = fromSel.value === 'FFA';
      warnEl.classList.toggle('hidden', !isFfa);
      if (!isFfa) box.querySelector('#jtr-ffa-confirm').checked = false;
    };
    fromSel.onchange = syncWarn;
    syncWarn();

    box.querySelector('#m-close').onclick = closeModal;
    box.querySelector('#m-cancel').onclick = closeModal;
    box.querySelector('#jtr-form').onsubmit = (e) => {
      e.preventDefault();
      const fromJarId = fromSel.value;
      const toJarId = box.querySelector('#jtr-to').value;
      const amount = evalAmountExpr(box.querySelector('#jtr-amt').value);
      if (fromJarId === toJarId) { showToast('Vui lòng chọn 2 lọ khác nhau.', 'error'); return; }
      if (amount <= 0) { showToast('Số tiền chuyển phải lớn hơn 0.', 'error'); return; }
      if (fromJarId === 'FFA' && !box.querySelector('#jtr-ffa-confirm').checked) {
        showToast('Vui lòng xác nhận cảnh báo bảo vệ lọ FFA trước khi rút quỹ.', 'warning');
        return;
      }
      state.sixJars.transfers.unshift({
        id: uid('jtr'),
        fromJarId,
        toJarId,
        amount,
        date: `${jarsMonth}-${String(Math.min(28, new Date().getDate())).padStart(2, '0')} 12:00`,
        note: box.querySelector('#jtr-note').value.trim(),
      });
      saveState();
      closeModal();
      showToast(`Đã chuyển ${formatMoney(amount, true)} từ ${fromJarId} sang ${toJarId}.`, 'success');
      render();
    };
  });
}
