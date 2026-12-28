/* =========================================================================
   9. VIEW 3: REPORTS (BÁO CÁO & HÀNH VI)
   ========================================================================= */
function renderReports(root) {
  const mTx = state.transactions.filter(t => t.date.slice(0, 7) === reportMonth);
  const expenses = mTx.filter(t => t.type === 'expense');
  const incomes = mTx.filter(t => t.type === 'income');

  const totalExp = expenses.reduce((s, t) => s + t.amount, 0);
  const totalInc = incomes.reduce((s, t) => s + t.amount, 0);
  const net = totalInc - totalExp;

  const needAmt = expenses.filter(t => t.need_want === 'need').reduce((s, t) => s + t.amount, 0);
  const wantAmt = expenses.filter(t => t.need_want === 'want').reduce((s, t) => s + t.amount, 0);
  const needPct = totalExp > 0 ? Math.round((needAmt / totalExp) * 100) : 0;
  const wantPct = totalExp > 0 ? 100 - needPct : 0;

  // Category breakdown
  const catTotals = {};
  expenses.forEach(t => {
    catTotals[t.category_id] = (catTotals[t.category_id] || 0) + t.amount;
  });
  const catBreakdown = Object.entries(catTotals)
    .map(([catId, amount]) => {
      const c = state.categories.find(x => x.id === catId) || { name: 'Khác', color: '#64748B', icon: 'tag' };
      return { ...c, amount, pct: totalExp > 0 ? Math.round((amount / totalExp) * 100) : 0 };
    })
    .sort((a, b) => b.amount - a.amount);

  // Mood breakdown
  const moodTotals = {};
  expenses.forEach(t => {
    if (t.mood) moodTotals[t.mood] = (moodTotals[t.mood] || 0) + t.amount;
  });

  root.innerHTML = `
    <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-6">
      <div>
        <h1 class="text-xl sm:text-2xl font-bold tracking-tight">Báo cáo & Phân tích hành vi</h1>
        <p class="text-xs text-[var(--text-secondary)] mt-0.5">Chỉ tính Thu nhập & Chi tiêu thực tế (loại trừ Chuyển ví, Vay nợ, Điều chỉnh)</p>
      </div>
      <div class="flex items-center gap-2">
        <button id="btn-rep-prev" class="p-2 rounded-xl surface-subtle hover:border-indigo-500/50"><i data-lucide="chevron-left" class="w-4 h-4"></i></button>
        <span class="text-xs font-bold px-3 min-w-[110px] text-center">${formatMonthLabel(reportMonth)}</span>
        <button id="btn-rep-next" class="p-2 rounded-xl surface-subtle hover:border-indigo-500/50"><i data-lucide="chevron-right" class="w-4 h-4"></i></button>
      </div>
    </div>

    <!-- 3 KPI Cards -->
    <div class="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-6">
      <div class="surface-card p-4">
        <div class="text-xs text-[var(--text-secondary)]">Tổng Thu</div>
        <div class="text-xl font-bold tnum text-emerald-600 dark:text-emerald-400 mt-1">${formatMoney(totalInc)}</div>
      </div>
      <div class="surface-card p-4">
        <div class="text-xs text-[var(--text-secondary)]">Tổng Chi</div>
        <div class="text-xl font-bold tnum text-rose-600 dark:text-rose-400 mt-1">${formatMoney(totalExp)}</div>
        ${totalExp > 0 ? `<div class="text-[11px] text-[var(--text-muted)] mt-0.5">≈ ${formatWorkTime(totalExp)}</div>` : ''}
      </div>
      <div class="surface-card p-4">
        <div class="text-xs text-[var(--text-secondary)]">Chênh lệch tháng</div>
        <div class="text-xl font-bold tnum mt-1 ${net >= 0 ? 'text-indigo-600 dark:text-indigo-400' : 'text-rose-600 dark:text-rose-400'}">${net >= 0 ? '+' : ''}${formatMoney(net)}</div>
      </div>
    </div>

    ${expenses.length === 0 ? `
      <div class="surface-card p-12 text-center">
        <div class="w-11 h-11 rounded-2xl surface-subtle mx-auto flex items-center justify-center text-[var(--text-muted)] mb-3">
          <i data-lucide="bar-chart-3" class="w-5 h-5"></i>
        </div>
        <div class="text-sm font-semibold">Chưa có dữ liệu chi tiêu trong ${formatMonthLabel(reportMonth)}</div>
        <p class="text-xs text-[var(--text-muted)] mt-1">Ghi ít nhất 1 khoản chi tiêu để xem biểu đồ phân bổ và phân tích Cần / Muốn.</p>
      </div>
    ` : `
      <!-- Need vs Want Bar -->
      <div class="surface-card p-5 mb-6">
        <div class="flex items-center justify-between mb-2">
          <h2 class="text-sm font-bold">Tỷ lệ Cần thiết vs Mong muốn</h2>
          <span class="text-xs text-[var(--text-muted)] tnum">Cần ${needPct}% · Muốn ${wantPct}%</span>
        </div>
        <div class="h-3 w-full rounded-full overflow-hidden flex bg-[var(--bg-subtle)]">
          <div class="bg-sky-500 h-full transition-all" style="width:${needPct}%"></div>
          <div class="bg-orange-500 h-full transition-all" style="width:${wantPct}%"></div>
        </div>
        <div class="flex items-center justify-between text-xs mt-2.5 tnum">
          <span class="flex items-center gap-1.5"><span class="w-2.5 h-2.5 rounded-full bg-sky-500"></span>Cần thiết: <strong>${formatMoney(needAmt)}</strong></span>
          <span class="flex items-center gap-1.5"><span class="w-2.5 h-2.5 rounded-full bg-orange-500"></span>Mong muốn: <strong>${formatMoney(wantAmt)}</strong></span>
        </div>
      </div>

      <!-- Charts Grid -->
      <div class="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
        <div class="surface-card p-5">
          <h2 class="text-sm font-bold mb-4">Cơ cấu chi theo danh mục</h2>
          <div class="relative h-72">
            <canvas id="chart-donut"></canvas>
          </div>
        </div>
        <div class="surface-card p-5">
          <h2 class="text-sm font-bold mb-4">Xu hướng chi tiêu theo ngày</h2>
          <div class="relative h-72">
            <canvas id="chart-daily"></canvas>
          </div>
        </div>
      </div>

      <!-- Category Table + Mood Correlation -->
      <div class="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div class="surface-card p-5 lg:col-span-2">
          <h2 class="text-sm font-bold mb-3">Chi tiết danh mục</h2>
          <div class="space-y-3">
            ${catBreakdown.map(c => `
              <div>
                <div class="flex items-center justify-between text-xs mb-1">
                  <span class="font-medium flex items-center gap-2">
                    <span class="w-2.5 h-2.5 rounded-full" style="background:${c.color}"></span>
                    ${escapeHtml(c.name)}
                  </span>
                  <span class="tnum font-semibold">${formatMoney(c.amount)} <span class="text-[var(--text-muted)] font-normal">(${c.pct}%)</span></span>
                </div>
                <div class="h-1.5 w-full rounded-full bg-[var(--bg-subtle)] overflow-hidden">
                  <div class="h-full rounded-full" style="width:${c.pct}%; background:${c.color}"></div>
                </div>
              </div>
            `).join('')}
          </div>
        </div>

        <div class="surface-card p-5">
          <h2 class="text-sm font-bold mb-3">Tương quan Cảm xúc</h2>
          ${Object.keys(moodTotals).length === 0 ? `
            <p class="text-xs text-[var(--text-muted)]">Ghi thêm cảm xúc khi nhập chi tiêu để nhận diện lúc nào bạn dễ tiêu tiền nhất (ví dụ: lúc Stress hay Bốc đồng).</p>
          ` : `
            <div class="space-y-2.5">
              ${Object.entries(moodTotals).sort((a, b) => b[1] - a[1]).map(([mId, amt]) => {
                const mObj = MOODS.find(m => m.id === mId) || { label: mId };
                return `
                  <div class="p-3 rounded-xl surface-subtle flex items-center justify-between text-xs">
                    <span class="font-medium">${escapeHtml(mObj.label)}</span>
                    <span class="font-bold tnum">${formatMoney(amt)}</span>
                  </div>
                `;
              }).join('')}
            </div>
          `}
        </div>
      </div>
    `}
  `;

  root.querySelector('#btn-rep-prev').onclick = () => { reportMonth = shiftMonth(reportMonth, -1); render(); };
  root.querySelector('#btn-rep-next').onclick = () => { reportMonth = shiftMonth(reportMonth, 1); render(); };

  if (expenses.length > 0 && typeof Chart !== 'undefined') {
    const isDark = state.settings.theme === 'dark';
    const textColor = isDark ? '#A1A1AA' : '#475569';
    const gridColor = isDark ? 'rgba(255,255,255,0.06)' : 'rgba(15,23,42,0.06)';

    const donutCtx = document.getElementById('chart-donut');
    if (donutCtx) {
      chartInstances.donut = new Chart(donutCtx, {
        type: 'doughnut',
        data: {
          labels: catBreakdown.map(c => c.name),
          datasets: [{
            data: catBreakdown.map(c => c.amount),
            backgroundColor: catBreakdown.map(c => c.color),
            borderWidth: 0,
            hoverOffset: 6,
          }]
        },
        options: {
          responsive: true,
          maintainAspectRatio: false,
          cutout: '66%',
          plugins: {
            legend: { position: 'bottom', labels: { color: textColor, boxWidth: 10, padding: 14, font: { size: 11 } } },
            tooltip: {
              callbacks: {
                label: (ctx) => ` ${ctx.label}: ${formatMoney(ctx.raw)}`
              }
            }
          }
        }
      });
    }

    // Daily bar chart
    const [ry, rm] = reportMonth.split('-').map(Number);
    const daysInMonth = new Date(ry, rm, 0).getDate();
    const dailyData = Array(daysInMonth).fill(0);
    expenses.forEach(t => {
      const d = parseInt(t.date.slice(8, 10), 10);
      if (d >= 1 && d <= daysInMonth) dailyData[d - 1] += t.amount;
    });

    const barCtx = document.getElementById('chart-daily');
    if (barCtx) {
      chartInstances.bar = new Chart(barCtx, {
        type: 'bar',
        data: {
          labels: Array.from({ length: daysInMonth }, (_, i) => String(i + 1)),
          datasets: [{
            label: 'Chi tiêu',
            data: dailyData,
            backgroundColor: isDark ? '#EE5B42' : '#E85535',
            borderRadius: 6,
            maxBarThickness: 18,
          }]
        },
        options: {
          responsive: true,
          maintainAspectRatio: false,
          plugins: {
            legend: { display: false },
            tooltip: { callbacks: { label: (ctx) => ` Ngày ${ctx.label}: ${formatMoney(ctx.raw)}` } }
          },
          scales: {
            x: { grid: { display: false }, ticks: { color: textColor, font: { size: 10 } } },
            y: {
              grid: { color: gridColor },
              ticks: { color: textColor, font: { size: 10 }, callback: (v) => formatShort(v) }
            }
          }
        }
      });
    }
  }
}
