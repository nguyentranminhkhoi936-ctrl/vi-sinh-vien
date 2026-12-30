/* =========================================================================
   10. VIEW 4: WALLETS & BUDGETS (VÍ & NGÂN SÁCH)
   ========================================================================= */
function renderWallets(root) {
  const mKey = getCurrentMonthKey();
  const monthExp = state.transactions.filter(t => t.type === 'expense' && t.date.slice(0, 7) === mKey);
  const totalSpent = monthExp.reduce((s, t) => s + t.amount, 0);
  const totalBudget = Math.round(Number(state.settings.total_budget) || 0);
  const totalPct = totalBudget > 0 ? Math.min(100, Math.round((totalSpent / totalBudget) * 100)) : 0;
  const expCats = state.categories.filter(c => c.type === 'expense');

  root.innerHTML = `
    <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-6">
      <div>
        <h1 class="text-xl sm:text-2xl font-bold tracking-tight">Ví & Ngân sách tháng</h1>
        <p class="text-xs text-[var(--text-secondary)] mt-0.5">Quản lý nguồn tiền và đặt ngưỡng cảnh báo chi tiêu (80% / 100%)</p>
      </div>
      <button id="btn-add-wallet" class="px-4 py-2 rounded-xl text-xs font-semibold bg-indigo-600 hover:bg-indigo-700 text-white flex items-center gap-1.5 self-start sm:self-auto">
        <i data-lucide="plus" class="w-3.5 h-3.5"></i><span>Thêm ví mới</span>
      </button>
    </div>

    <!-- Wallets Grid -->
    <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 mb-8">
      ${state.wallets.map(w => {
        const bal = getWalletBalance(w.id);
        return `
          <div class="surface-card p-5 flex flex-col justify-between">
            <div class="flex items-start justify-between gap-2">
              <div class="flex items-center gap-2.5">
                <span class="w-9 h-9 rounded-xl flex items-center justify-center text-white" style="background:${w.color}">
                  <i data-lucide="${w.icon || 'wallet'}" class="w-4 h-4"></i>
                </span>
                <div>
                  <div class="text-sm font-bold">${escapeHtml(w.name)}</div>
                  <div class="text-[11px] text-[var(--text-muted)]">${w.exclude_from_total ? 'Ngoài tổng số dư' : 'Tính vào tổng'}</div>
                </div>
              </div>
              <button data-del-wallet="${w.id}" class="p-1.5 rounded-lg text-[var(--text-muted)] hover:text-rose-600 hover:bg-rose-500/10" title="Xóa ví">
                <i data-lucide="trash-2" class="w-3.5 h-3.5"></i>
              </button>
            </div>
            <div class="text-2xl font-bold tnum my-4">${formatMoney(bal)}</div>
            <div class="flex items-center gap-2 pt-3 border-t border-[var(--border-hairline)]">
              <button data-adj-wallet="${w.id}" class="flex-1 py-1.5 px-2.5 rounded-lg text-xs font-semibold surface-subtle hover:border-indigo-500/50 text-[var(--text-secondary)]">Điều chỉnh số dư</button>
              <button data-toggle-excl="${w.id}" class="py-1.5 px-2.5 rounded-lg text-xs font-medium surface-subtle hover:border-indigo-500/50 text-[var(--text-muted)]" title="Bật/tắt tính vào tổng">
                ${w.exclude_from_total ? 'Bật tổng' : 'Ẩn tổng'}
              </button>
            </div>
          </div>
        `;
      }).join('')}
    </div>

    <!-- Monthly Budgets Section -->
    <div class="surface-card p-5">
      <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 mb-5 border-b border-[var(--border-hairline)]">
        <div>
          <h2 class="text-sm font-bold">Ngân sách tổng (${formatMonthLabel(mKey)})</h2>
          <p class="text-xs text-[var(--text-muted)] mt-0.5">Hệ thống tự động cảnh báo khi đạt 80% và 100% hạn mức.</p>
        </div>
        <div class="flex items-center gap-2">
          <input id="inp-total-budget" type="text" value="${totalBudget ? formatNumber(totalBudget) : ''}" placeholder="VD: 3.500.000" class="w-36 px-3 py-1.5 rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-canvas)] text-xs font-semibold tnum outline-none focus:border-indigo-500" />
          <button id="btn-save-total-budget" class="px-3 py-1.5 rounded-xl text-xs font-semibold bg-indigo-600 text-white hover:bg-indigo-700">Lưu</button>
        </div>
      </div>

      ${totalBudget > 0 ? `
        <div class="mb-6 p-4 rounded-xl surface-subtle">
          <div class="flex items-center justify-between text-xs mb-1.5 tnum">
            <span class="font-semibold">Tổng chi tháng này</span>
            <span class="font-bold ${totalSpent >= totalBudget ? 'text-rose-600 dark:text-rose-400' : ''}">${formatMoney(totalSpent)} / ${formatMoney(totalBudget)} (${totalPct}%)</span>
          </div>
          <div class="h-2.5 w-full rounded-full bg-[var(--bg-surface)] overflow-hidden">
            <div class="progress-fill h-full rounded-full ${totalPct >= 100 ? 'bg-rose-500' : totalPct >= 80 ? 'bg-amber-500' : 'bg-emerald-500'}" style="width:${totalPct}%"></div>
          </div>
        </div>
      ` : ''}

      <h3 class="text-xs font-bold uppercase tracking-wider text-[var(--text-muted)] mb-3">Ngân sách theo danh mục</h3>
      <div class="grid grid-cols-1 md:grid-cols-2 gap-3">
        ${expCats.map(c => {
          const limit = Math.round(Number(state.budgets[c.id]) || 0);
          const spent = monthExp.filter(t => t.category_id === c.id).reduce((s, t) => s + t.amount, 0);
          const pct = limit > 0 ? Math.min(100, Math.round((spent / limit) * 100)) : 0;
          const barCls = pct >= 100 ? 'bg-rose-500' : pct >= 80 ? 'bg-amber-500' : 'bg-indigo-500';
          return `
            <div class="p-3.5 rounded-xl border border-[var(--border-hairline)]">
              <div class="flex items-center justify-between gap-2 mb-2">
                <div class="flex items-center gap-2 min-w-0">
                  <span class="w-7 h-7 rounded-lg flex items-center justify-center text-white shrink-0" style="background:${c.color}">
                    <i data-lucide="${c.icon}" class="w-3.5 h-3.5"></i>
                  </span>
                  <span class="text-xs font-semibold truncate">${escapeHtml(c.name)}</span>
                </div>
                <button data-set-cat-budget="${c.id}" class="text-[11px] font-semibold text-indigo-600 dark:text-indigo-400 hover:underline shrink-0">
                  ${limit > 0 ? 'Sửa mức' : '+ Đặt mức'}
                </button>
              </div>
              <div class="flex items-center justify-between text-[11px] text-[var(--text-muted)] tnum mb-1.5">
                <span>Đã chi: <strong class="text-[var(--text-primary)]">${formatMoney(spent)}</strong></span>
                <span>${limit > 0 ? `Mức: ${formatMoney(limit)} (${pct}%)` : 'Chưa đặt hạn mức'}</span>
              </div>
              ${limit > 0 ? `
                <div class="h-1.5 w-full rounded-full bg-[var(--bg-subtle)] overflow-hidden">
                  <div class="progress-fill h-full rounded-full ${barCls}" style="width:${pct}%"></div>
                </div>
              ` : ''}
            </div>
          `;
        }).join('')}
      </div>
    </div>
  `;

  // Bind Wallet actions
  root.querySelector('#btn-add-wallet').onclick = openAddWalletModal;
  root.querySelector('#btn-save-total-budget').onclick = () => {
    const val = Math.max(0, evalAmountExpr(root.querySelector('#inp-total-budget').value));
    state.settings.total_budget = val;
    saveState();
    showToast('Đã lưu ngân sách tổng tháng.', 'success');
    render();
  };

  root.querySelectorAll('[data-del-wallet]').forEach(btn => {
    btn.onclick = () => {
      const wId = btn.dataset.delWallet;
      if (state.wallets.length <= 1) {
        showToast('Phải giữ lại ít nhất 1 ví.', 'warning');
        return;
      }
      const hasTx = state.transactions.some(t => t.wallet_id === wId || t.to_wallet_id === wId);
      if (hasTx) {
        showToast('Không thể xóa ví đã có giao dịch. Hãy xóa hoặc chuyển giao dịch trước.', 'error');
        return;
      }
      state.wallets = state.wallets.filter(w => w.id !== wId);
      saveState();
      showToast('Đã xóa ví.', 'info');
      render();
    };
  });

  root.querySelectorAll('[data-toggle-excl]').forEach(btn => {
    btn.onclick = () => {
      const w = state.wallets.find(x => x.id === btn.dataset.toggleExcl);
      if (!w) return;
      w.exclude_from_total = !w.exclude_from_total;
      saveState();
      render();
    };
  });

  root.querySelectorAll('[data-adj-wallet]').forEach(btn => {
    btn.onclick = () => {
      const w = state.wallets.find(x => x.id === btn.dataset.adjWallet);
      if (!w) return;
      const cur = getWalletBalance(w.id);
      openModal(`
        <h2 class="text-base font-bold mb-1">Điều chỉnh số dư thực tế</h2>
        <p class="text-xs text-[var(--text-secondary)] mb-4">Ví <strong>${escapeHtml(w.name)}</strong> hiện ghi nhận <strong class="tnum">${formatMoney(cur, true)}</strong>. Nhập số tiền thực tế bạn đang có:</p>
        <form id="adj-form" class="space-y-3">
          <input id="adj-val" type="text" value="${formatNumber(cur)}" class="w-full px-3.5 py-2.5 rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-canvas)] text-base font-bold tnum outline-none focus:border-indigo-500" required />
          <div class="flex justify-end gap-2 pt-2">
            <button type="button" id="m-cancel" class="px-4 py-2 rounded-xl text-xs font-semibold surface-subtle">Hủy</button>
            <button type="submit" class="px-4 py-2 rounded-xl text-xs font-semibold bg-indigo-600 text-white">Cập nhật</button>
          </div>
        </form>
      `, (box) => {
        box.querySelector('#m-cancel').onclick = closeModal;
        box.querySelector('#adj-form').onsubmit = (e) => {
          e.preventDefault();
          const target = Math.max(0, evalAmountExpr(box.querySelector('#adj-val').value));
          const diff = target - cur;
          if (diff !== 0) {
            const adjTxId = uid('tx');
            const nowStr = toDateTimeStr(new Date());
            state.transactions.unshift({
              id: adjTxId, type: 'adjust', amount: diff, wallet_id: w.id,
              to_wallet_id: null, category_id: null, debt_id: null, need_want: null,
              note: `Điều chỉnh số dư ví ${w.name}`, date: nowStr
            });
            if (diff > 0 && !w.exclude_from_total && typeof SixJarsService !== 'undefined') {
              try {
                state.sixJars.allocations.unshift({
                  id: uid('jalloc'),
                  tx_id: adjTxId,
                  amount: diff,
                  date: nowStr,
                  note: `Tự chia từ điều chỉnh ví ${w.name}`,
                  splits: SixJarsService.allocateIncome(diff, state.sixJars.jars),
                });
              } catch {}
            }
            if (typeof SoundEngine !== 'undefined') SoundEngine.playIncome();
            saveState();
            showToast(`Đã điều chỉnh số dư (${diff > 0 ? '+' : ''}${formatMoney(diff, true)})${diff > 0 && !w.exclude_from_total ? ' & chia vào 6 hũ!' : '.'}`, 'success');
          }
          closeModal();
          render();
        };
      });
    };
  });

  root.querySelectorAll('[data-set-cat-budget]').forEach(btn => {
    btn.onclick = () => {
      const cat = state.categories.find(c => c.id === btn.dataset.setCatBudget);
      if (!cat) return;
      const cur = state.budgets[cat.id] || 0;
      openModal(`
        <h2 class="text-base font-bold mb-1">Ngân sách cho "${escapeHtml(cat.name)}"</h2>
        <p class="text-xs text-[var(--text-secondary)] mb-4">Nhập 0 để gỡ bỏ giới hạn cho danh mục này.</p>
        <form id="cb-form" class="space-y-3">
          <input id="cb-val" type="text" value="${cur ? formatNumber(cur) : ''}" placeholder="VD: 1.000.000" class="w-full px-3.5 py-2.5 rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-canvas)] text-base font-bold tnum outline-none focus:border-indigo-500" />
          <div class="flex justify-end gap-2 pt-2">
            <button type="button" id="m-cancel" class="px-4 py-2 rounded-xl text-xs font-semibold surface-subtle">Hủy</button>
            <button type="submit" class="px-4 py-2 rounded-xl text-xs font-semibold bg-indigo-600 text-white">Lưu hạn mức</button>
          </div>
        </form>
      `, (box) => {
        box.querySelector('#m-cancel').onclick = closeModal;
        box.querySelector('#cb-form').onsubmit = (e) => {
          e.preventDefault();
          const val = Math.max(0, evalAmountExpr(box.querySelector('#cb-val').value));
          if (val > 0) state.budgets[cat.id] = val;
          else delete state.budgets[cat.id];
          saveState();
          closeModal();
          showToast('Đã cập nhật ngân sách danh mục.', 'success');
          render();
        };
      });
    };
  });
}

function openAddWalletModal() {
  const colors = ['#4F46E5', '#16A34A', '#EC4899', '#0EA5E9', '#F59E0B', '#8B5CF6'];
  openModal(`
    <h2 class="text-base font-bold mb-4">Thêm ví mới</h2>
    <form id="w-form" class="space-y-3.5">
      <div>
        <label class="block text-xs font-medium text-[var(--text-secondary)] mb-1">Tên ví</label>
        <input id="w-name" type="text" placeholder="VD: Vietcombank, Quỹ tiết kiệm..." class="w-full px-3.5 py-2.5 rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-canvas)] text-sm outline-none focus:border-indigo-500" required />
      </div>
      <div>
        <label class="block text-xs font-medium text-[var(--text-secondary)] mb-1">Số dư ban đầu (₫)</label>
        <input id="w-bal" type="text" value="0" class="w-full px-3.5 py-2.5 rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-canvas)] text-sm tnum outline-none focus:border-indigo-500" />
      </div>
      <div>
        <label class="block text-xs font-medium text-[var(--text-secondary)] mb-1">Màu nhận diện</label>
        <div class="flex gap-2">
          ${colors.map((c, idx) => `<button type="button" data-col="${c}" class="w-col w-7 h-7 rounded-full border-2 ${idx === 0 ? 'border-slate-900 dark:border-white scale-110' : 'border-transparent'}" style="background:${c}"></button>`).join('')}
        </div>
      </div>
      <label class="flex items-center gap-2 text-xs text-[var(--text-secondary)] pt-1">
        <input id="w-excl" type="checkbox" class="rounded" /> Không tính ví này vào Tổng số dư & Ngân sách hôm nay
      </label>
      <div class="flex justify-end gap-2 pt-2">
        <button type="button" id="m-cancel" class="px-4 py-2 rounded-xl text-xs font-semibold surface-subtle">Hủy</button>
        <button type="submit" class="px-4 py-2 rounded-xl text-xs font-semibold bg-indigo-600 text-white">Tạo ví</button>
      </div>
    </form>
  `, (box) => {
    let selColor = colors[0];
    box.querySelector('#m-cancel').onclick = closeModal;
    box.querySelectorAll('.w-col').forEach(b => {
      b.onclick = () => {
        selColor = b.dataset.col;
        box.querySelectorAll('.w-col').forEach(x => x.className = 'w-col w-7 h-7 rounded-full border-2 border-transparent');
        b.className = 'w-col w-7 h-7 rounded-full border-2 border-slate-900 dark:border-white scale-110';
      };
    });
    box.querySelector('#w-form').onsubmit = (e) => {
      e.preventDefault();
      const name = box.querySelector('#w-name').value.trim();
      if (!name) return;
      const initBal = Math.max(0, evalAmountExpr(box.querySelector('#w-bal').value));
      const excl = box.querySelector('#w-excl').checked;
      state.wallets.push({
        id: uid('w'),
        name,
        icon: 'wallet',
        color: selColor,
        initial_balance: initBal,
        exclude_from_total: excl,
      });
      if (initBal > 0 && !excl && typeof SixJarsService !== 'undefined') {
        try {
          state.sixJars.allocations.unshift({
            id: uid('jalloc'),
            tx_id: null,
            amount: initBal,
            date: toDateTimeStr(new Date()),
            note: `Số dư ban đầu ví ${name}`,
            splits: SixJarsService.allocateIncome(initBal, state.sixJars.jars),
          });
        } catch {}
      }
      if (typeof SoundEngine !== 'undefined') SoundEngine.playIncome();
      saveState();
      closeModal();
      showToast(`Đã tạo ví "${name}"${initBal > 0 && !excl ? ' & tự chia vào 6 hũ!' : '.'}`, 'success');
      render();
    };
  });
}
