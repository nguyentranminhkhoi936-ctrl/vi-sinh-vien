/* =========================================================================
   7. VIEW 1: DASHBOARD (TỔNG QUAN)
   ========================================================================= */
function renderDashboard(root) {
  const db = computeDailyBudget();
  const runOut = computeRunOutDate();
  const mKey = getCurrentMonthKey();
  const monthTx = state.transactions.filter(t => t.date.slice(0, 7) === mKey);
  const monthExp = monthTx.filter(t => t.type === 'expense').reduce((s, t) => s + t.amount, 0);
  const monthInc = monthTx.filter(t => t.type === 'income').reduce((s, t) => s + t.amount, 0);

  const dailyPct = db.dailyLimit > 0 ? Math.min(100, Math.round((db.spentToday / db.dailyLimit) * 100)) : (db.spentToday > 0 ? 100 : 0);
  const dailyBarColor = db.remainingToday < 0 ? 'bg-rose-500' : (dailyPct >= 80 ? 'bg-amber-500' : 'bg-indigo-500');

  const isZeroState = state.transactions.length === 0 && db.totalBalance === 0;
  const jarSummary = SixJarsService.computeMonthJarSummary({
    monthKey: mKey,
    jars: state.sixJars.jars,
    transactions: state.transactions,
    allocations: state.sixJars.allocations,
    transfers: state.sixJars.transfers,
    categoryMap: state.sixJars.categoryMap,
  });
  const totalJarPos = jarSummary.jars.reduce((s, x) => s + Math.max(0, x.remaining), 0);
  const shortJarLabels = {
    NEC: 'THIẾT YẾU',
    PLAY: 'HƯỞNG THỤ',
    FFA: 'ĐẦU TƯ',
    EDU: 'HỌC TẬP',
    LTSS: 'TIẾT KIỆM',
    GIVE: 'CHO ĐI',
  };
  const displayOrder = ['NEC', 'PLAY', 'FFA', 'EDU', 'LTSS', 'GIVE'];
  const orderedJars = displayOrder.map(id => jarSummary.jars.find(x => x.jar.id === id)).filter(Boolean);

  if (!state.pet && typeof PetService !== 'undefined') state.pet = PetService.createDefaultPetState();
  const petDef = typeof PetService !== 'undefined' ? PetService.getPetDef(state.pet.petId) : null;
  const petStage = typeof PetService !== 'undefined' ? PetService.getEvolutionStage(state.pet.petId, state.pet.level) : null;
  const petNextXp = typeof PetService !== 'undefined' ? PetService.xpForNextLevel(state.pet.level) : 100;
  const petXpPct = Math.min(100, Math.round(((state.pet?.xp || 0) / petNextXp) * 100));
  const recentTx = [...state.transactions].sort((a, b) => b.date.localeCompare(a.date)).slice(0, 5);
  const waitingItems = state.wishlist.filter(w => w.status === 'waiting');

  // Active budget alerts (>80%)
  const alerts = [];
  Object.entries(state.budgets).forEach(([catId, limit]) => {
    if (limit <= 0) return;
    const spent = monthTx.filter(t => t.type === 'expense' && t.category_id === catId).reduce((s, t) => s + t.amount, 0);
    const pct = Math.round((spent / limit) * 100);
    if (pct >= 80) {
      const cat = state.categories.find(c => c.id === catId);
      alerts.push({ name: cat ? cat.name : 'Danh mục', spent, limit, pct });
    }
  });

  root.innerHTML = `
    <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-6">
      <div>
        <h1 class="text-xl sm:text-2xl font-bold tracking-tight">Tổng quan tài chính</h1>
        <p class="text-xs sm:text-sm text-[var(--text-secondary)] mt-0.5">
          Chu kỳ chu cấp kế tiếp: <span class="font-semibold text-[var(--text-primary)]">${formatDayLabel(toDateKey(db.nextDate))}</span> (còn ${db.daysLeft} ngày)
        </p>
      </div>
      <div class="flex items-center gap-2">

        <button id="btn-setup-allowance" class="px-3.5 py-2 rounded-xl text-xs font-semibold surface-subtle hover:border-indigo-500/50 text-[var(--text-primary)] flex items-center gap-1.5">
          <i data-lucide="sliders-horizontal" class="w-3.5 h-3.5"></i><span>Cấu hình chu cấp</span>
        </button>
      </div>
    </div>

    ${db.endOfMonthMode ? `
      <div class="mb-5 p-3.5 rounded-2xl border border-amber-500/30 bg-amber-500/10 flex items-center gap-3 text-xs sm:text-sm text-amber-800 dark:text-amber-300">
        <i data-lucide="alert-triangle" class="w-4 h-4 shrink-0"></i>
        <span><strong>Chế độ Cuối tháng đã kích hoạt:</strong> Tổng số dư còn dưới 15% mức chu cấp. Hạn chế chi tiêu "Mong muốn" để về đích an toàn.</span>
      </div>
    ` : ''}

    ${(() => {
      if (state.transactions.length < 5) return '';
      const last = state.settings.last_backup_at;
      const overdue = !last || diffDays(new Date(), new Date(last)) >= 14;
      if (!overdue) return '';
      return `
        <div class="mb-5 p-3.5 rounded-2xl surface-card flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 text-xs">
          <div class="flex items-center gap-2 text-[var(--text-secondary)]">
            <i data-lucide="shield-alert" class="w-4 h-4 text-[var(--accent)] shrink-0"></i>
            <span>Đã hơn 14 ngày bạn chưa sao lưu JSON. Hãy tải bản dự phòng để an toàn dữ liệu trình duyệt.</span>
          </div>
          <button id="btn-dash-backup" class="px-3.5 py-1.5 rounded-full text-xs font-semibold bg-indigo-600 text-white shrink-0">Sao lưu ngay</button>
        </div>`;
    })()}

    <!-- Super-Fast 1-Line Quick-Log Bar (Req 7) -->
    <div class="surface-card p-3.5 sm:p-4 mb-5">
      <form id="quick-log-form" class="flex flex-col sm:flex-row items-stretch sm:items-center gap-2">
        <div class="flex-1 flex items-center gap-2.5 px-3.5 py-2.5 rounded-2xl surface-subtle">
          <i data-lucide="zap" class="w-4 h-4 text-[var(--accent)] shrink-0"></i>
          <input id="quick-log-input" type="text" autocomplete="off"
            placeholder='Ghi siêu nhanh: trà sữa - 30000 - nec (hoặc: lương + 2tr)'
            class="w-full !bg-transparent !shadow-none !border-0 text-xs sm:text-sm outline-none placeholder:text-[var(--text-muted)]" />
        </div>
        <button type="submit" class="px-5 py-2.5 rounded-2xl text-xs sm:text-sm font-bold bg-indigo-600 text-white shrink-0 flex items-center justify-center gap-1.5">
          <i data-lucide="send" class="w-3.5 h-3.5"></i><span>Ghi ngay</span>
        </button>
      </form>
      <div id="quick-log-preview" class="hidden mt-2 px-3 py-1.5 rounded-xl surface-subtle text-[11px] flex flex-wrap items-center justify-between gap-2"></div>
      <div class="flex flex-wrap items-center gap-1.5 mt-2.5">
        <span class="text-[10px] font-medium text-[var(--text-muted)] mr-1">Chèn nhanh hũ:</span>
        ${orderedJars.map(item => `
          <button type="button" data-qjar="${item.jar.id.toLowerCase()}" class="px-2 py-0.5 rounded-full text-[10px] font-bold surface-subtle hover:text-[var(--accent)] transition">${item.jar.id}</button>
        `).join('')}
      </div>
    </div>

    <!-- Hero Safe-to-Spend + Summary Grid -->
    <div class="grid grid-cols-1 lg:grid-cols-3 gap-4 mb-6">
      <!-- Safe to Spend Hero Card -->
      <div class="surface-card hero-glow-card p-5 lg:col-span-2 flex flex-col justify-between relative overflow-hidden">
        <div class="flex items-start justify-between gap-4">
          <div>
            <div class="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-indigo-600 dark:text-indigo-400">
              <i data-lucide="shield-check" class="w-3.5 h-3.5"></i>
              <span>Hôm nay còn được tiêu (Safe to Spend)</span>
            </div>
            <div class="mt-2 text-3xl sm:text-4xl font-extrabold tracking-tight tnum kpi-count ${db.remainingToday < 0 ? 'text-rose-600 dark:text-rose-400' : ''}" data-kpi-value="${Math.round(db.remainingToday)}">
              ${formatMoney(db.remainingToday)}
            </div>
            <div class="mt-1.5 text-xs text-[var(--text-secondary)] tnum">
              Hạn mức hôm nay: <strong class="text-[var(--text-primary)]">${formatMoney(db.dailyLimit)}</strong>
              · Đã chi hôm nay: <strong class="text-rose-600 dark:text-rose-400">${formatMoney(db.spentToday)}</strong>
              ${db.reserve > 0 ? `· Dự phòng: <strong>${formatMoney(db.reserve)}</strong>` : ''}
            </div>
            <div class="mt-1 text-[11px] text-[var(--text-muted)] tnum">
              Tính từ 5 hũ chi tiêu: <strong class="text-[var(--text-primary)]">${formatMoney(db.spendableBalance)}</strong>
              ${db.ltssRemaining > 0 ? ` · Đã tách riêng Tiết kiệm (LTSS): <strong class="text-sky-600 dark:text-sky-400">${formatMoney(db.ltssRemaining)}</strong>` : ''}
            </div>
          </div>
          <div class="text-right shrink-0 hidden sm:block">
            <div class="text-[11px] text-[var(--text-muted)]">Còn lại</div>
            <div class="text-2xl font-bold tnum">${db.daysLeft} <span class="text-xs font-medium text-[var(--text-muted)]">ngày</span></div>
          </div>
        </div>

        <div class="mt-5">
          <div class="flex items-center justify-between text-[11px] text-[var(--text-muted)] mb-1.5 tnum">
            <span>Tiến độ chi hôm nay</span>
            <span>${dailyPct}%</span>
          </div>
          <div class="h-2 w-full rounded-full bg-[var(--bg-subtle)] overflow-hidden">
            <div class="progress-fill h-full rounded-full ${dailyBarColor}" style="width: ${dailyPct}%"></div>
          </div>
        </div>


      </div>

      <!-- Right KPI Stack -->
      <div class="grid grid-cols-2 lg:grid-cols-1 gap-4">
        <div class="surface-card p-4 flex flex-col justify-between">
          <div class="flex items-center justify-between">
            <span class="text-xs font-medium text-[var(--text-secondary)]">Tổng số dư</span>
            <span class="w-8 h-8 rounded-full bg-violet-500/10 text-violet-600 dark:text-violet-300 flex items-center justify-center"><i data-lucide="wallet" class="w-4 h-4"></i></span>
          </div>
          <div class="text-xl sm:text-2xl font-bold tnum mt-2 kpi-count" data-kpi-value="${Math.round(db.totalBalance)}">${formatMoney(db.totalBalance)}</div>
          <div class="text-[11px] text-[var(--text-muted)] mt-1 flex items-center gap-2 tnum">
            <span class="text-emerald-600 dark:text-emerald-400">+${formatShort(monthInc)}</span>
            <span>/</span>
            <span class="text-rose-600 dark:text-rose-400">-${formatShort(monthExp)}</span>
            <span>tháng này</span>
          </div>
        </div>

        <div class="surface-card p-4 flex flex-col justify-between">
          <div class="flex items-center justify-between">
            <span class="text-xs font-medium text-[var(--text-secondary)]">Dự đoán hết tiền</span>
            <span class="w-8 h-8 rounded-full ${runOut.isDanger ? 'bg-rose-500/10 text-rose-500' : 'bg-emerald-500/10 text-emerald-500'} flex items-center justify-center"><i data-lucide="calendar-clock" class="w-4 h-4"></i></span>
          </div>
          ${runOut.hasData ? `
            <div class="text-lg sm:text-xl font-bold tnum mt-2 ${runOut.isDanger ? 'text-rose-600 dark:text-rose-400' : 'text-emerald-600 dark:text-emerald-400'}">
              ${formatDayLabel(toDateKey(runOut.runOutDate))}
            </div>
            <div class="text-[11px] text-[var(--text-muted)] mt-1 tnum">
              TB ${formatShort(runOut.avgDaily)}/ngày · ${runOut.isDanger ? 'Hết trước ngày chu cấp' : 'An toàn đến kỳ sau'}
            </div>
          ` : `
            <div class="text-sm font-semibold text-[var(--text-muted)] mt-2">Chưa đủ dữ liệu</div>
            <div class="text-[11px] text-[var(--text-muted)] mt-1">Ghi chi tiêu để dự báo tốc độ tiêu</div>
          `}
        </div>
      </div>
    </div>

    ${alerts.length > 0 ? `
      <div class="mb-6 space-y-2">
        ${alerts.map(a => `
          <div class="p-3.5 rounded-xl border ${a.pct >= 100 ? 'border-rose-500/30 bg-rose-500/10 text-rose-700 dark:text-rose-300' : 'border-amber-500/30 bg-amber-500/10 text-amber-800 dark:text-amber-300'} flex items-center justify-between text-xs sm:text-sm">
            <div class="flex items-center gap-2">
              <i data-lucide="bell-ring" class="w-4 h-4 shrink-0"></i>
              <span>Ngân sách <strong>${escapeHtml(a.name)}</strong> đã dùng <strong class="tnum">${a.pct}%</strong> (${formatMoney(a.spent)} / ${formatMoney(a.limit)})</span>
            </div>
          </div>
        `).join('')}
      </div>
    ` : ''}

    <!-- 6 Hũ Của Tôi (High-Clarity Grid matching Reference) + Companion Pet -->
    <div class="mb-6">
      <div class="flex items-center justify-between gap-2 mb-3">
        <div class="flex items-center gap-2">
          <span class="w-7 h-7 rounded-xl surface-subtle flex items-center justify-center text-[var(--accent)]"><i data-lucide="layers" class="w-4 h-4"></i></span>
          <h2 class="text-sm sm:text-base font-extrabold tracking-tight uppercase">Hũ của tôi (6 JARS)</h2>
        </div>
        <button id="btn-dash-go-jars" class="text-xs font-semibold text-indigo-600 dark:text-indigo-400 hover:underline flex items-center gap-1">
          <span>Chi tiết & Chia hũ</span><i data-lucide="chevron-right" class="w-3.5 h-3.5"></i>
        </button>
      </div>

      <div class="grid grid-cols-2 lg:grid-cols-3 gap-3 sm:gap-4 mb-5">
        ${orderedJars.map(item => {
          const j = item.jar;
          const sharePct = totalJarPos > 0 ? Math.round((Math.max(0, item.remaining) / totalJarPos) * 100) : j.percent;
          const remainPct = item.available > 0 ? Math.max(0, Math.min(100, Math.round((Math.max(0, item.remaining) / item.available) * 100))) : 0;
          return `
            <div data-dash-jar="${j.id}" class="jar-tile-v2 surface-card p-4 sm:p-5 cursor-pointer flex flex-col justify-between">
              <div class="flex items-center justify-between gap-2 mb-3">
                <span class="w-10 h-10 rounded-2xl flex items-center justify-center shrink-0" style="background:${j.color}20; color:${j.color}; border: 1px solid ${j.color}38;">
                  <i data-lucide="${j.icon || 'layers'}" class="w-5 h-5"></i>
                </span>
                <span class="px-2.5 py-0.5 rounded-full text-[11px] font-bold tnum" style="background:${j.color}1F; color:${j.color};">${sharePct}%</span>
              </div>
              <div>
                <div class="text-[11px] font-bold tracking-wider uppercase text-[var(--text-secondary)]">${shortJarLabels[j.id] || j.name}</div>
                <div class="text-lg sm:text-2xl font-extrabold tracking-tight tnum mt-1 ${item.remaining < 0 ? 'text-rose-600 dark:text-rose-400' : 'text-[var(--text-primary)]'}">
                  ${formatMoney(item.remaining)}
                </div>
              </div>
              <div class="mt-3">
                <div class="h-1.5 w-full rounded-full overflow-hidden">
                  <div class="progress-fill h-full rounded-full" style="width:${remainPct > 0 ? Math.max(6, remainPct) : 0}%; background:${j.color};"></div>
                </div>
              </div>
            </div>
          `;
        }).join('')}
      </div>

      ${petDef && petStage ? `
        <!-- Companion Pet Strip -->
        <div class="surface-card p-4 sm:p-5 flex flex-col sm:flex-row items-center justify-between gap-4">
          <div class="flex items-center gap-3.5 w-full sm:w-auto">
            <button type="button" id="btn-pet-pat" class="w-16 h-16 sm:w-20 sm:h-20 rounded-2xl surface-subtle flex items-center justify-center shrink-0 cursor-pointer" style="box-shadow: 0 0 20px ${petDef.glow};" title="Chạm để vuốt ve thú cưng">
              ${PetService.renderPetSvg(petDef.id, petStage.stage, 68)}
            </button>
            <div class="min-w-0 flex-1">
              <div class="flex flex-wrap items-center gap-1.5">
                <span class="text-sm font-extrabold truncate">${escapeHtml(state.pet.nickname || petStage.title)}</span>
                <span class="px-2 py-0.5 rounded-full text-[10px] font-bold bg-indigo-600 text-white tnum">Lv.${state.pet.level}</span>
                <span class="px-2 py-0.5 rounded-full text-[10px] font-semibold surface-subtle text-[var(--text-secondary)]">Bậc ${petStage.stage}/4</span>
              </div>
              <div class="text-[11px] text-[var(--text-muted)] mt-0.5 truncate">${escapeHtml(petStage.desc)}</div>
              <div class="mt-2 max-w-xs">
                <div class="flex justify-between text-[10px] text-[var(--text-muted)] mb-1 tnum">
                  <span>XP nuôi thú</span>
                  <span>${state.pet.xp}/${petNextXp} XP</span>
                </div>
                <div class="h-1.5 w-full rounded-full overflow-hidden">
                  <div class="progress-fill h-full rounded-full bg-indigo-500" style="width:${petXpPct}%"></div>
                </div>
              </div>
            </div>
          </div>
          <div class="flex items-center gap-2 shrink-0 w-full sm:w-auto justify-end">
            <button type="button" id="btn-open-pet-studio" class="px-4 py-2 rounded-full text-xs font-semibold surface-subtle flex items-center gap-1.5">
              <i data-lucide="sparkles" class="w-3.5 h-3.5 text-[var(--accent)]"></i><span>6 Thú cưng & Tiến hóa</span>
            </button>
          </div>
        </div>
      ` : ''}
    </div>

    <!-- Lower Two-Column Area -->
    <div class="grid grid-cols-1 lg:grid-cols-3 gap-6">
      <!-- Recent Transactions -->
      <div class="surface-card p-5 lg:col-span-2">
        <div class="flex items-center justify-between mb-4">
          <h2 class="text-sm font-bold">Giao dịch gần đây</h2>
          <button id="btn-go-all-tx" class="text-xs font-semibold text-indigo-600 dark:text-indigo-400 hover:underline">Xem tất cả</button>
        </div>
        ${recentTx.length === 0 ? `
          <div class="py-10 text-center">
            <div class="w-11 h-11 rounded-2xl surface-subtle mx-auto flex items-center justify-center text-[var(--text-muted)] mb-3">
              <i data-lucide="receipt" class="w-5 h-5"></i>
            </div>
            <div class="text-sm font-semibold">Chưa có giao dịch nào</div>
            <p class="text-xs text-[var(--text-muted)] mt-1 max-w-xs mx-auto">Bắt đầu bằng cách thiết lập số dư hiện có hoặc ghi khoản chi đầu tiên trong dưới 5 giây.</p>
            <div class="mt-4 flex flex-wrap items-center justify-center gap-2">
              <button id="btn-empty-setup" class="px-3.5 py-2 rounded-xl text-xs font-semibold surface-subtle hover:border-indigo-500/50">Thiết lập số dư</button>
              <button id="btn-empty-add" class="px-3.5 py-2 rounded-xl text-xs font-semibold bg-indigo-600 text-white hover:bg-indigo-700">+ Ghi giao dịch</button>

            </div>
          </div>
        ` : `
          <div class="divide-y divide-[var(--border-hairline)]">
            ${recentTx.map(renderTransactionRow).join('')}
          </div>
        `}
      </div>

      <!-- Side Column: Wallets Summary + 72h Wishlist -->
      <div class="space-y-4">
        <div class="surface-card p-5">
          <div class="flex items-center justify-between mb-3">
            <h2 class="text-sm font-bold">Các ví của bạn</h2>
            <button id="btn-go-wallets" class="text-xs font-semibold text-indigo-600 dark:text-indigo-400 hover:underline">Quản lý</button>
          </div>
          <div class="space-y-2.5">
            ${state.wallets.map(w => `
              <div class="flex items-center justify-between py-1.5">
                <div class="flex items-center gap-2.5 min-w-0">
                  <span class="w-8 h-8 rounded-xl flex items-center justify-center text-white shrink-0" style="background:${w.color}">
                    <i data-lucide="${w.icon || 'wallet'}" class="w-4 h-4"></i>
                  </span>
                  <div class="truncate">
                    <div class="text-xs font-semibold truncate">${escapeHtml(w.name)}</div>
                    ${w.exclude_from_total ? '<div class="text-[10px] text-[var(--text-muted)]">Không tính vào tổng</div>' : ''}
                  </div>
                </div>
                <div class="text-xs font-bold tnum shrink-0">${formatMoney(getWalletBalance(w.id))}</div>
              </div>
            `).join('')}
          </div>
        </div>

        <div class="surface-card p-5">
          <div class="flex items-center justify-between mb-3">
            <h2 class="text-sm font-bold flex items-center gap-1.5">
              <i data-lucide="hourglass" class="w-4 h-4 text-orange-500"></i>
              <span>Đang chờ 72 giờ</span>
            </h2>
            <button id="btn-go-habits" class="text-xs font-semibold text-indigo-600 dark:text-indigo-400 hover:underline">Chi tiết</button>
          </div>
          ${waitingItems.length === 0 ? `
            <p class="text-xs text-[var(--text-muted)]">Muốn mua món gì không gấp? Cho vào danh sách chờ 72h để tránh mua bốc đồng.</p>
          ` : `
            <div class="space-y-2.5">
              ${waitingItems.slice(0, 3).map(w => {
                const hrsLeft = Math.max(0, Math.ceil((w.remind_at - Date.now()) / 3600000));
                return `
                  <div class="p-2.5 rounded-xl surface-subtle flex items-center justify-between gap-2">
                    <div class="min-w-0">
                      <div class="text-xs font-semibold truncate">${escapeHtml(w.name)}</div>
                      <div class="text-[11px] text-[var(--text-muted)] tnum">${formatMoney(w.amount)} · ${hrsLeft > 0 ? `Còn ${hrsLeft}h` : 'Đã đủ 72h'}</div>
                    </div>
                  </div>
                `;
              }).join('')}
            </div>
          `}
        </div>
      </div>
    </div>
  `;

  // Bind Dashboard events
  const bindClick = (id, fn) => { const el = root.querySelector('#' + id); if (el) el.onclick = fn; };
  bindClick('btn-setup-allowance', openOnboardingModal);
  bindClick('btn-empty-setup', openOnboardingModal);
  bindClick('btn-empty-add', () => openTransactionModal());
  bindClick('btn-dash-backup', () => {
    state.settings.last_backup_at = toDateKey();
    saveState();
    downloadFile(`vi-sinh-vien-backup-${toDateKey()}.json`, JSON.stringify(state, null, 2), 'application/json');
    showToast('Đã sao lưu dữ liệu JSON an toàn!', 'success');
    render();
  });
  bindClick('btn-go-all-tx', () => navigate('transactions'));
  bindClick('btn-go-wallets', () => navigate('wallets'));
  bindClick('btn-go-habits', () => navigate('habits'));

  // Bind Quick-Log Bar (Req 7)
  const qInput = root.querySelector('#quick-log-input');
  const qPrev = root.querySelector('#quick-log-preview');
  const qForm = root.querySelector('#quick-log-form');
  if (qInput && qPrev) {
    const updateQPreview = () => {
      const val = qInput.value.trim();
      if (!val) { qPrev.classList.add('hidden'); return; }
      const p = parseQuickTransaction(val);
      if (!p || p.amount <= 0) {
        qPrev.classList.remove('hidden');
        qPrev.innerHTML = `<span class="text-[var(--text-muted)]">Gợi ý cú pháp: <strong>trà sữa - 30000 - nec</strong> hoặc <strong>cơm trưa - 35k - nec</strong></span>`;
        return;
      }
      const wObj = state.wallets.find(w => w.id === p.wallet_id);
      const jObj = p.jarId ? state.sixJars.jars.find(j => j.id === p.jarId) : null;
      qPrev.classList.remove('hidden');
      qPrev.innerHTML = `
        <div class="flex flex-wrap items-center gap-1.5">
          <span class="px-2 py-0.5 rounded-full font-bold ${p.type === 'income' ? 'bg-emerald-500/15 text-emerald-600 dark:text-emerald-400' : 'bg-rose-500/15 text-rose-600 dark:text-rose-400'}">${p.type === 'income' ? 'THU +' : 'CHI '}${formatMoney(p.amount, true)}</span>
          <span class="font-semibold text-[var(--text-primary)]">"${escapeHtml(p.note)}"</span>
          ${p.type === 'expense' && jObj ? `<span class="px-2 py-0.5 rounded-full font-semibold" style="background:${jObj.color}20; color:${jObj.color};">${escapeHtml(jObj.name)}</span>` : '<span class="px-2 py-0.5 rounded-full font-semibold bg-emerald-500/15 text-emerald-600">Tự chia 6 hũ</span>'}
          <span class="text-[var(--text-muted)]">· ${escapeHtml(wObj ? wObj.name : '')}</span>
        </div>
        <span class="text-[10px] text-[var(--text-muted)]">Nhấn Enter để lưu</span>
      `;
    };
    qInput.addEventListener('input', updateQPreview);
    root.querySelectorAll('[data-qjar]').forEach(btn => {
      btn.onclick = () => {
        if (typeof SoundEngine !== 'undefined') SoundEngine.playClick();
        const code = btn.dataset.qjar;
        const cur = qInput.value.trim();
        qInput.value = cur ? `${cur.replace(/\s*-\s*(nec|ltss|edu|play|ffa|give)$/i, '')} - ${code}` : ` - 30000 - ${code}`;
        qInput.focus();
        updateQPreview();
      };
    });
  }
  if (qForm && qInput) {
    qForm.onsubmit = (e) => {
      e.preventDefault();
      if (recordQuickTransaction(qInput.value)) {
        qInput.value = '';
      }
    };
  }

  // Bind 6-Jar Dashboard Tiles
  bindClick('btn-dash-go-jars', () => { if (typeof SoundEngine !== 'undefined') SoundEngine.playClick(); navigate('jars'); });
  root.querySelectorAll('[data-dash-jar]').forEach(tile => {
    tile.onclick = () => {
      if (typeof SoundEngine !== 'undefined') SoundEngine.playClick();
      jarsFilterId = tile.dataset.dashJar;
      navigate('jars');
    };
  });

  // Bind Pet Interactions
  bindClick('btn-open-pet-studio', () => { if (typeof SoundEngine !== 'undefined') SoundEngine.playClick(); openPetStudioModal(); });
  bindClick('btn-pet-pat', () => {
    if (typeof SoundEngine !== 'undefined') SoundEngine.playPetFeed();
    const lines = [
      'Ghi chi tiêu hôm nay để cho mình ăn thêm XP nha!',
      'Nhớ giữ nguyên hũ Tiết kiệm (LTSS) đừng tiêu lẹm nhé!',
      'Bạn đang kiểm soát 6 chiếc lọ rất tốt đó!',
      'Mỗi khoản ghi nhanh +25 XP giúp mình tiến hóa siêu nhanh!',
    ];
    showToast(lines[Math.floor(Math.random() * lines.length)], 'info');
  });

  bindTransactionRowClicks(root);
}

function renderTransactionRow(tx) {
  const cat = state.categories.find(c => c.id === tx.category_id);
  const wallet = state.wallets.find(w => w.id === tx.wallet_id);
  const toWallet = tx.to_wallet_id ? state.wallets.find(w => w.id === tx.to_wallet_id) : null;

  let title = cat ? cat.name : (tx.type === 'transfer' ? 'Chuyển ví' : tx.type === 'adjust' ? 'Điều chỉnh số dư' : 'Vay / Trả nợ');
  let icon = cat ? cat.icon : (tx.type === 'transfer' ? 'repeat' : tx.type === 'adjust' ? 'sliders' : 'handshake');
  let color = cat ? cat.color : '#6366F1';
  let amountClass = 'text-[var(--text-primary)]';
  let prefix = '';

  if (tx.type === 'expense') { amountClass = 'text-rose-600 dark:text-rose-400'; prefix = '-'; }
  else if (tx.type === 'income') { amountClass = 'text-emerald-600 dark:text-emerald-400'; prefix = '+'; }
  else if (tx.type === 'adjust' || tx.type === 'debt') {
    amountClass = tx.amount >= 0 ? 'text-emerald-600 dark:text-emerald-400' : 'text-rose-600 dark:text-rose-400';
    prefix = tx.amount >= 0 ? '+' : '-';
  }

  const nwBadge = tx.type === 'expense' && tx.need_want
    ? (tx.need_want === 'need'
      ? '<span class="px-1.5 py-0.5 rounded text-[10px] font-semibold bg-sky-500/10 text-sky-600 dark:text-sky-400">Cần</span>'
      : '<span class="px-1.5 py-0.5 rounded text-[10px] font-semibold bg-orange-500/10 text-orange-600 dark:text-orange-400">Muốn</span>')
    : '';

  const wt = tx.type === 'expense' ? formatWorkTime(tx.amount) : '';

  return `
    <div data-tx-id="${tx.id}" class="tx-row py-3 flex items-center justify-between gap-3 cursor-pointer hover:bg-[var(--bg-subtle)]/60 -mx-2 px-2 rounded-xl transition">
      <div class="flex items-center gap-3 min-w-0">
        <div class="w-9 h-9 rounded-xl flex items-center justify-center text-white shrink-0" style="background:${color}">
          <i data-lucide="${icon}" class="w-4 h-4"></i>
        </div>
        <div class="min-w-0">
          <div class="flex items-center gap-1.5">
            <span class="text-sm font-semibold truncate">${escapeHtml(tx.note || title)}</span>
            ${nwBadge}
          </div>
          <div class="text-[11px] text-[var(--text-muted)] truncate mt-0.5">
            ${escapeHtml(title)} · ${escapeHtml(wallet ? wallet.name : '')}${toWallet ? ' → ' + escapeHtml(toWallet.name) : ''} · ${tx.date.slice(11, 16)}
          </div>
        </div>
      </div>
      <div class="text-right shrink-0">
        <div class="text-sm font-bold tnum ${amountClass}">${prefix}${formatMoney(Math.abs(tx.amount))}</div>
        ${wt ? `<div class="text-[10px] text-[var(--text-muted)] tnum">${wt}</div>` : ''}
      </div>
    </div>
  `;
}

function bindTransactionRowClicks(root) {
  root.querySelectorAll('.tx-row').forEach(row => {
    row.onclick = () => {
      const tx = state.transactions.find(t => t.id === row.dataset.txId);
      if (tx) openTransactionModal(tx);
    };
  });
}
