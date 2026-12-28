/* =========================================================================
   11. VIEW 5: SOCIAL (SỔ NỢ, CHIA TIỀN NHÓM + VIETQR, ĐIỆN NƯỚC PHÒNG TRỌ)
   ========================================================================= */
function renderSocial(root) {
  root.innerHTML = `
    <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-5">
      <div>
        <h1 class="text-xl sm:text-2xl font-bold tracking-tight">Sổ nợ & Chia tiền kiểu Việt Nam</h1>
        <p class="text-xs text-[var(--text-secondary)] mt-0.5">Theo dõi vay nợ, tối giản chuyển khoản nhóm + VietQR và chia điện nước phòng trọ</p>
      </div>
    </div>

    <div class="inline-flex p-1 rounded-xl surface-subtle mb-6 gap-1">
      <button data-stab="debts" class="stab-btn px-3.5 py-2 rounded-lg text-xs font-semibold transition ${socialTab === 'debts' ? 'bg-[var(--bg-surface)] shadow-sm text-indigo-600 dark:text-indigo-400' : 'text-[var(--text-secondary)]'}">Sổ vay nợ</button>
      <button data-stab="split" class="stab-btn px-3.5 py-2 rounded-lg text-xs font-semibold transition ${socialTab === 'split' ? 'bg-[var(--bg-surface)] shadow-sm text-indigo-600 dark:text-indigo-400' : 'text-[var(--text-secondary)]'}">Chia tiền nhóm & VietQR</button>
      <button data-stab="utility" class="stab-btn px-3.5 py-2 rounded-lg text-xs font-semibold transition ${socialTab === 'utility' ? 'bg-[var(--bg-surface)] shadow-sm text-indigo-600 dark:text-indigo-400' : 'text-[var(--text-secondary)]'}">Điện nước phòng trọ</button>
    </div>

    <div id="social-body"></div>
  `;

  root.querySelectorAll('.stab-btn').forEach(btn => {
    btn.onclick = () => { socialTab = btn.dataset.stab; render(); };
  });

  const body = root.querySelector('#social-body');
  if (socialTab === 'debts') renderDebtsTab(body);
  else if (socialTab === 'split') renderSplitTab(body);
  else renderUtilityTab(body);
}

function renderDebtsTab(body) {
  const lendTotal = state.debts.filter(d => d.direction === 'lend' && !d.settled).reduce((s, d) => s + Math.max(0, d.amount - getDebtPaidAmount(d.id)), 0);
  const borrowTotal = state.debts.filter(d => d.direction === 'borrow' && !d.settled).reduce((s, d) => s + Math.max(0, d.amount - getDebtPaidAmount(d.id)), 0);

  body.innerHTML = `
    <div class="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-5">
      <div class="surface-card p-4 flex items-center justify-between">
        <div>
          <div class="text-xs text-[var(--text-secondary)]">Đang cho vay (chưa thu)</div>
          <div class="text-xl font-bold tnum text-emerald-600 dark:text-emerald-400 mt-1">${formatMoney(lendTotal)}</div>
        </div>
        <i data-lucide="arrow-up-right" class="w-5 h-5 text-emerald-500"></i>
      </div>
      <div class="surface-card p-4 flex items-center justify-between">
        <div>
          <div class="text-xs text-[var(--text-secondary)]">Đang đi vay (chưa trả)</div>
          <div class="text-xl font-bold tnum text-rose-600 dark:text-rose-400 mt-1">${formatMoney(borrowTotal)}</div>
        </div>
        <i data-lucide="arrow-down-left" class="w-5 h-5 text-rose-500"></i>
      </div>
    </div>

    <div class="surface-card p-5">
      <div class="flex items-center justify-between mb-4">
        <h2 class="text-sm font-bold">Danh sách khoản vay / nợ</h2>
        <button id="btn-add-debt" class="px-3.5 py-2 rounded-xl text-xs font-semibold bg-indigo-600 text-white hover:bg-indigo-700">+ Thêm khoản nợ</button>
      </div>
      ${state.debts.length === 0 ? `
        <div class="py-10 text-center text-xs text-[var(--text-muted)]">Chưa có khoản vay nợ nào. Ghi lại để không quên khi cho bạn bè mượn tiền.</div>
      ` : `
        <div class="space-y-3">
          ${state.debts.map(d => {
            const paid = getDebtPaidAmount(d.id);
            const rem = Math.max(0, d.amount - paid);
            const pct = d.amount > 0 ? Math.min(100, Math.round((paid / d.amount) * 100)) : 100;
            return `
              <div class="p-4 rounded-xl border border-[var(--border-hairline)] ${d.settled ? 'opacity-60' : ''}">
                <div class="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <div class="flex items-center gap-2">
                      <span class="px-2 py-0.5 rounded-md text-[10px] font-bold ${d.direction === 'lend' ? 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400' : 'bg-rose-500/10 text-rose-600 dark:text-rose-400'}">
                        ${d.direction === 'lend' ? 'Cho vay' : 'Đi vay'}
                      </span>
                      <span class="text-sm font-bold">${escapeHtml(d.person)}</span>
                      ${d.settled ? '<span class="text-[10px] font-semibold px-2 py-0.5 rounded bg-slate-500/15 text-[var(--text-muted)]">Đã xong</span>' : ''}
                    </div>
                    <div class="text-xs text-[var(--text-muted)] mt-1">${escapeHtml(d.note || 'Không có ghi chú')}${d.due_date ? ` · Hạn: ${d.due_date}` : ''}</div>
                  </div>
                  <div class="text-right">
                    <div class="text-sm font-bold tnum">Còn ${formatMoney(rem)}</div>
                    <div class="text-[11px] text-[var(--text-muted)] tnum">Tổng ${formatMoney(d.amount)} (Đã trả ${pct}%)</div>
                  </div>
                </div>
                <div class="mt-3 flex items-center justify-end gap-2">
                  ${!d.settled ? `<button data-repay-debt="${d.id}" class="px-3 py-1.5 rounded-lg text-xs font-semibold bg-indigo-600 text-white hover:bg-indigo-700">${d.direction === 'lend' ? 'Ghi nhận đã thu' : 'Ghi nhận đã trả'}</button>` : ''}
                  <button data-del-debt="${d.id}" class="px-2.5 py-1.5 rounded-lg text-xs text-rose-600 hover:bg-rose-500/10">Xóa</button>
                </div>
              </div>
            `;
          }).join('')}
        </div>
      `}
    </div>
  `;

  body.querySelector('#btn-add-debt').onclick = () => {
    openModal(`
      <h2 class="text-base font-bold mb-4">Thêm khoản vay / cho vay</h2>
      <form id="debt-form" class="space-y-3.5">
        <div class="grid grid-cols-2 gap-2">
          <label class="flex items-center justify-center gap-2 p-2.5 rounded-xl border border-[var(--border-hairline)] cursor-pointer text-xs font-semibold">
            <input type="radio" name="dir" value="lend" checked /> Cho vay
          </label>
          <label class="flex items-center justify-center gap-2 p-2.5 rounded-xl border border-[var(--border-hairline)] cursor-pointer text-xs font-semibold">
            <input type="radio" name="dir" value="borrow" /> Đi vay
          </label>
        </div>
        <div>
          <label class="block text-xs font-medium text-[var(--text-secondary)] mb-1">Tên người vay / cho vay</label>
          <input id="d-person" type="text" placeholder="VD: Minh Khoa" class="w-full px-3.5 py-2 rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-canvas)] text-sm outline-none" required />
        </div>
        <div class="grid grid-cols-2 gap-3">
          <div>
            <label class="block text-xs font-medium text-[var(--text-secondary)] mb-1">Số tiền (₫)</label>
            <input id="d-amt" type="text" placeholder="200k" class="w-full px-3.5 py-2 rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-canvas)] text-sm tnum outline-none" required />
          </div>
          <div>
            <label class="block text-xs font-medium text-[var(--text-secondary)] mb-1">Ngày hẹn trả</label>
            <input id="d-due" type="date" class="w-full px-3.5 py-2 rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-canvas)] text-sm outline-none" />
          </div>
        </div>
        <div>
          <label class="block text-xs font-medium text-[var(--text-secondary)] mb-1">Cập nhật vào ví</label>
          <select id="d-wallet" class="w-full px-3 py-2 rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-canvas)] text-sm outline-none">
            <option value="">Chỉ ghi sổ (không đổi số dư ví)</option>
            ${state.wallets.map(w => `<option value="${w.id}">${escapeHtml(w.name)}</option>`).join('')}
          </select>
        </div>
        <div>
          <label class="block text-xs font-medium text-[var(--text-secondary)] mb-1">Ghi chú</label>
          <input id="d-note" type="text" placeholder="VD: Ứng tiền ăn trưa" class="w-full px-3.5 py-2 rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-canvas)] text-sm outline-none" />
        </div>
        <div class="flex justify-end gap-2 pt-2">
          <button type="button" id="m-cancel" class="px-4 py-2 rounded-xl text-xs font-semibold surface-subtle">Hủy</button>
          <button type="submit" class="px-4 py-2 rounded-xl text-xs font-semibold bg-indigo-600 text-white">Lưu khoản nợ</button>
        </div>
      </form>
    `, (box) => {
      box.querySelector('#m-cancel').onclick = closeModal;
      box.querySelector('#debt-form').onsubmit = (e) => {
        e.preventDefault();
        const dir = box.querySelector('input[name="dir"]:checked').value;
        const person = box.querySelector('#d-person').value.trim();
        const amount = evalAmountExpr(box.querySelector('#d-amt').value);
        if (!person || amount <= 0) { showToast('Vui lòng nhập tên và số tiền hợp lệ.', 'error'); return; }
        const debtId = uid('debt');
        state.debts.unshift({
          id: debtId, person, direction: dir, amount,
          due_date: box.querySelector('#d-due').value,
          note: box.querySelector('#d-note').value.trim(),
          settled: false, created_at: toDateTimeStr(new Date())
        });
        const wId = box.querySelector('#d-wallet').value;
        if (wId) {
          // Lend = money leaves wallet (-amount), Borrow = money enters wallet (+amount)
          state.transactions.unshift({
            id: uid('tx'), type: 'debt', amount: dir === 'lend' ? -amount : amount,
            wallet_id: wId, to_wallet_id: null, category_id: null, debt_id: debtId,
            is_repayment: false, need_want: null,
            note: `${dir === 'lend' ? 'Cho vay' : 'Đi vay'}: ${person}`,
            date: toDateTimeStr(new Date())
          });
        }
        saveState();
        closeModal();
        showToast('Đã ghi vào sổ nợ.', 'success');
        render();
      };
    });
  };

  body.querySelectorAll('[data-repay-debt]').forEach(btn => {
    btn.onclick = () => {
      const d = state.debts.find(x => x.id === btn.dataset.repayDebt);
      if (!d) return;
      const rem = Math.max(0, d.amount - getDebtPaidAmount(d.id));
      openModal(`
        <h2 class="text-base font-bold mb-1">${d.direction === 'lend' ? 'Thu tiền nợ từ' : 'Trả tiền nợ cho'} ${escapeHtml(d.person)}</h2>
        <p class="text-xs text-[var(--text-secondary)] mb-4">Số tiền còn lại: <strong class="tnum">${formatMoney(rem, true)}</strong> (có thể trả từng phần).</p>
        <form id="rep-form" class="space-y-3">
          <div>
            <label class="block text-xs font-medium text-[var(--text-secondary)] mb-1">Số tiền thanh toán (₫)</label>
            <input id="rep-amt" type="text" value="${formatNumber(rem)}" class="w-full px-3.5 py-2.5 rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-canvas)] text-sm font-bold tnum outline-none" required />
          </div>
          <div>
            <label class="block text-xs font-medium text-[var(--text-secondary)] mb-1">Ví nhận / chi</label>
            <select id="rep-wallet" class="w-full px-3 py-2.5 rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-canvas)] text-sm outline-none">
              ${state.wallets.map(w => `<option value="${w.id}">${escapeHtml(w.name)}</option>`).join('')}
            </select>
          </div>
          <div class="flex justify-end gap-2 pt-2">
            <button type="button" id="m-cancel" class="px-4 py-2 rounded-xl text-xs font-semibold surface-subtle">Hủy</button>
            <button type="submit" class="px-4 py-2 rounded-xl text-xs font-semibold bg-indigo-600 text-white">Xác nhận</button>
          </div>
        </form>
      `, (box) => {
        box.querySelector('#m-cancel').onclick = closeModal;
        box.querySelector('#rep-form').onsubmit = (e) => {
          e.preventDefault();
          const amt = evalAmountExpr(box.querySelector('#rep-amt').value);
          if (amt <= 0) { showToast('Số tiền phải lớn hơn 0.', 'error'); return; }
          const wId = box.querySelector('#rep-wallet').value;
          // Receiving repayment from lend -> +amt; Paying back borrow -> -amt
          state.transactions.unshift({
            id: uid('tx'), type: 'debt', amount: d.direction === 'lend' ? amt : -amt,
            wallet_id: wId, to_wallet_id: null, category_id: null, debt_id: d.id,
            is_repayment: true, need_want: null,
            note: `${d.direction === 'lend' ? 'Thu nợ' : 'Trả nợ'}: ${d.person}`,
            date: toDateTimeStr(new Date())
          });
          syncDebtSettledStatus(d.id);
          saveState();
          closeModal();
          showToast('Đã cập nhật thanh toán nợ!', 'success');
          render();
        };
      });
    };
  });

  body.querySelectorAll('[data-del-debt]').forEach(btn => {
    btn.onclick = () => {
      state.debts = state.debts.filter(d => d.id !== btn.dataset.delDebt);
      saveState();
      showToast('Đã xóa khoản nợ.', 'info');
      render();
    };
  });
}

function renderSplitTab(body) {
  const sg = state.splitGroup;
  const { transfers } = simplifyDebts(sg.members, sg.expenses);
  const totalGroup = sg.expenses.reduce((s, e) => s + e.amount, 0);

  body.innerHTML = `
    <div class="grid grid-cols-1 lg:grid-cols-3 gap-6">
      <!-- Left: Members & Expenses -->
      <div class="lg:col-span-2 space-y-4">
        <div class="surface-card p-5">
          <div class="flex items-center justify-between mb-3">
            <h2 class="text-sm font-bold">Thành viên nhóm (${sg.members.length})</h2>
          </div>
          <div class="flex gap-2 mb-3">
            <input id="sg-new-member" type="text" placeholder="Nhập tên thành viên (VD: Minh, Lan...)" class="flex-1 px-3 py-2 rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-canvas)] text-xs outline-none focus:border-indigo-500" />
            <button id="btn-sg-add-member" class="px-3.5 py-2 rounded-xl text-xs font-semibold bg-indigo-600 text-white hover:bg-indigo-700">Thêm</button>
          </div>
          <div class="flex flex-wrap gap-2">
            ${sg.members.length === 0 ? '<span class="text-xs text-[var(--text-muted)]">Thêm ít nhất 2 thành viên để bắt đầu chia tiền nhóm.</span>' : sg.members.map(m => `
              <span class="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-medium surface-subtle">
                ${escapeHtml(m)}
                <button data-rm-member="${escapeHtml(m)}" class="text-[var(--text-muted)] hover:text-rose-500">&times;</button>
              </span>
            `).join('')}
          </div>
        </div>

        <div class="surface-card p-5">
          <div class="flex items-center justify-between mb-4">
            <div>
              <h2 class="text-sm font-bold">Các khoản chi chung</h2>
              <p class="text-[11px] text-[var(--text-muted)] tnum">Tổng chi nhóm: <strong>${formatMoney(totalGroup, true)}</strong></p>
            </div>
            <button id="btn-sg-add-exp" class="px-3.5 py-2 rounded-xl text-xs font-semibold bg-indigo-600 text-white hover:bg-indigo-700" ${sg.members.length < 2 ? 'disabled style="opacity:.45"' : ''}>+ Thêm khoản chi</button>
          </div>
          ${sg.expenses.length === 0 ? `
            <div class="py-6 text-center text-xs text-[var(--text-muted)]">Chưa có khoản chi chung nào.</div>
          ` : `
            <div class="divide-y divide-[var(--border-hairline)]">
              ${sg.expenses.map(ex => `
                <div class="py-3 flex items-center justify-between gap-3">
                  <div>
                    <div class="text-sm font-semibold">${escapeHtml(ex.title)}</div>
                    <div class="text-[11px] text-[var(--text-muted)]">
                      <strong>${escapeHtml(ex.paidBy)}</strong> trả · Chia cho: ${ex.participants.map(escapeHtml).join(', ')}
                    </div>
                  </div>
                  <div class="flex items-center gap-3">
                    <span class="text-sm font-bold tnum">${formatMoney(ex.amount, true)}</span>
                    <button data-del-sp="${ex.id}" class="text-[var(--text-muted)] hover:text-rose-500"><i data-lucide="trash-2" class="w-3.5 h-3.5"></i></button>
                  </div>
                </div>
              `).join('')}
            </div>
          `}
        </div>
      </div>

      <!-- Right: Simplify Debts + VietQR -->
      <div class="space-y-4">
        <div class="surface-card p-5">
          <h2 class="text-sm font-bold flex items-center gap-1.5 mb-1">
            <i data-lucide="sparkles" class="w-4 h-4 text-indigo-500"></i>
            <span>Tối giản nợ (Simplify Debts)</span>
          </h2>
          <p class="text-[11px] text-[var(--text-muted)] mb-4">Thuật toán tối ưu số lần chuyển khoản ít nhất trong nhóm.</p>
          ${transfers.length === 0 ? `
            <div class="p-4 rounded-xl surface-subtle text-xs text-center text-[var(--text-muted)]">Mọi người đã cân bằng (không ai nợ ai).</div>
          ` : `
            <div class="space-y-2.5">
              ${transfers.map((tr, idx) => `
                <div class="p-3 rounded-xl surface-subtle">
                  <div class="flex items-center justify-between text-xs">
                    <span><strong>${escapeHtml(tr.from)}</strong> → <strong>${escapeHtml(tr.to)}</strong></span>
                    <span class="font-bold tnum text-indigo-600 dark:text-indigo-400">${formatMoney(tr.amount, true)}</span>
                  </div>
                  <button data-qr-idx="${idx}" class="mt-2 w-full py-1.5 rounded-lg text-[11px] font-semibold bg-[var(--bg-surface)] border border-[var(--border-hairline)] hover:border-indigo-500/50">
                    Tạo mã VietQR đòi tiền
                  </button>
                </div>
              `).join('')}
            </div>
          `}
        </div>

        <!-- VietQR Bank Info -->
        <div class="surface-card p-5">
          <h3 class="text-xs font-bold uppercase tracking-wider text-[var(--text-muted)] mb-3">Tài khoản nhận VietQR</h3>
          <div class="space-y-2.5">
            <select id="qr-bank" class="w-full px-3 py-2 rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-canvas)] text-xs outline-none">
              ${BANKS_VIETQR.map(b => `<option value="${b.code}" ${state.settings.bank_code === b.code ? 'selected' : ''}>${b.code} — ${b.name}</option>`).join('')}
            </select>
            <input id="qr-acc" type="text" value="${escapeHtml(state.settings.bank_account)}" placeholder="Số tài khoản ngân hàng" class="w-full px-3 py-2 rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-canvas)] text-xs tnum outline-none" />
            <button id="btn-save-qr" class="w-full py-2 rounded-xl text-xs font-semibold surface-subtle hover:border-indigo-500/50">Lưu thông tin VietQR</button>
          </div>
        </div>
      </div>
    </div>
  `;

  // Bind Split events
  body.querySelector('#btn-sg-add-member').onclick = () => {
    const name = body.querySelector('#sg-new-member').value.trim();
    if (!name) return;
    if (sg.members.includes(name)) { showToast('Tên thành viên đã tồn tại.', 'warning'); return; }
    sg.members.push(name);
    saveState();
    render();
  };
  body.querySelectorAll('[data-rm-member]').forEach(b => {
    b.onclick = () => {
      const m = b.dataset.rmMember;
      sg.members = sg.members.filter(x => x !== m);
      sg.expenses = sg.expenses.filter(ex => ex.paidBy !== m);
      saveState();
      render();
    };
  });
  body.querySelectorAll('[data-del-sp]').forEach(b => {
    b.onclick = () => {
      sg.expenses = sg.expenses.filter(x => x.id !== b.dataset.delSp);
      saveState();
      render();
    };
  });
  body.querySelector('#btn-save-qr').onclick = () => {
    state.settings.bank_code = body.querySelector('#qr-bank').value;
    state.settings.bank_account = body.querySelector('#qr-acc').value.trim();
    saveState();
    showToast('Đã lưu tài khoản nhận VietQR.', 'success');
  };

  const btnAddSp = body.querySelector('#btn-sg-add-exp');
  if (btnAddSp) {
    btnAddSp.onclick = () => {
      openModal(`
        <h2 class="text-base font-bold mb-4">Thêm khoản chi chung</h2>
        <form id="sp-form" class="space-y-3.5">
          <div>
            <label class="block text-xs font-medium text-[var(--text-secondary)] mb-1">Nội dung chi</label>
            <input id="sp-title" type="text" placeholder="VD: Tiền lẩu, Tiền xe..." class="w-full px-3.5 py-2 rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-canvas)] text-sm outline-none" required />
          </div>
          <div class="grid grid-cols-2 gap-3">
            <div>
              <label class="block text-xs font-medium text-[var(--text-secondary)] mb-1">Số tiền (₫)</label>
              <input id="sp-amt" type="text" placeholder="320k" class="w-full px-3.5 py-2 rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-canvas)] text-sm tnum outline-none" required />
            </div>
            <div>
              <label class="block text-xs font-medium text-[var(--text-secondary)] mb-1">Ai trả tiền?</label>
              <select id="sp-paid" class="w-full px-3 py-2 rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-canvas)] text-sm outline-none">
                ${sg.members.map(m => `<option value="${escapeHtml(m)}">${escapeHtml(m)}</option>`).join('')}
              </select>
            </div>
          </div>
          <div>
            <label class="block text-xs font-medium text-[var(--text-secondary)] mb-1.5">Chia đều cho:</label>
            <div class="flex flex-wrap gap-2">
              ${sg.members.map(m => `
                <label class="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl surface-subtle text-xs cursor-pointer">
                  <input type="checkbox" class="sp-part" value="${escapeHtml(m)}" checked /> ${escapeHtml(m)}
                </label>
              `).join('')}
            </div>
          </div>
          <div class="flex justify-end gap-2 pt-2">
            <button type="button" id="m-cancel" class="px-4 py-2 rounded-xl text-xs font-semibold surface-subtle">Hủy</button>
            <button type="submit" class="px-4 py-2 rounded-xl text-xs font-semibold bg-indigo-600 text-white">Thêm khoản</button>
          </div>
        </form>
      `, (box) => {
        box.querySelector('#m-cancel').onclick = closeModal;
        box.querySelector('#sp-form').onsubmit = (e) => {
          e.preventDefault();
          const title = box.querySelector('#sp-title').value.trim();
          const amount = evalAmountExpr(box.querySelector('#sp-amt').value);
          const paidBy = box.querySelector('#sp-paid').value;
          const participants = [...box.querySelectorAll('.sp-part:checked')].map(x => x.value);
          if (!title || amount <= 0 || participants.length === 0) {
            showToast('Vui lòng nhập đủ thông tin và chọn ít nhất 1 người chia.', 'error');
            return;
          }
          sg.expenses.unshift({ id: uid('sp'), title, amount, paidBy, participants, date: toDateKey(new Date()) });
          saveState();
          closeModal();
          render();
        };
      });
    };
  }

  body.querySelectorAll('[data-qr-idx]').forEach(b => {
    b.onclick = () => {
      const tr = transfers[Number(b.dataset.qrIdx)];
      if (!tr) return;
      const bank = state.settings.bank_code || 'MB';
      const acc = state.settings.bank_account.trim();
      const memo = encodeURIComponent(`${tr.from} chuyen tien ${tr.to}`);
      const qrUrl = acc ? `https://img.vietqr.io/image/${bank}-${acc}-compact2.png?amount=${tr.amount}&addInfo=${memo}` : '';
      openModal(`
        <div class="flex items-center justify-between mb-3">
          <h2 class="text-base font-bold">Mã VietQR thanh toán</h2>
          <button id="m-close" class="p-1.5 rounded-lg hover:bg-[var(--bg-subtle)]"><i data-lucide="x" class="w-4 h-4"></i></button>
        </div>
        <div class="text-center">
          <div class="text-xs text-[var(--text-secondary)] mb-1"><strong>${escapeHtml(tr.from)}</strong> chuyển cho <strong>${escapeHtml(tr.to)}</strong></div>
          <div class="text-2xl font-bold tnum text-indigo-600 dark:text-indigo-400 mb-4">${formatMoney(tr.amount, true)}</div>
          ${qrUrl ? `
            <div class="p-3 bg-white rounded-2xl inline-block border border-slate-200 mb-3">
              <img src="${qrUrl}" alt="VietQR" class="w-56 h-auto mx-auto rounded-lg" />
            </div>
            <div class="text-[11px] text-[var(--text-muted)]">Ngân hàng ${escapeHtml(bank)} · STK: ${escapeHtml(acc)}</div>
          ` : `
            <div class="p-4 rounded-xl surface-subtle text-xs text-[var(--text-secondary)] mb-3">
              Nhập <strong>Số tài khoản ngân hàng</strong> ở khung "Tài khoản nhận VietQR" bên phải để tạo ảnh mã QR tự động.
            </div>
          `}
          <button id="btn-copy-tr" class="mt-4 w-full py-2.5 rounded-xl text-xs font-semibold bg-indigo-600 text-white hover:bg-indigo-700">Sao chép tin nhắn nhắc chuyển khoản</button>
        </div>
      `, (box) => {
        box.querySelector('#m-close').onclick = closeModal;
        box.querySelector('#btn-copy-tr').onclick = () => {
          const msg = `${tr.from} chuyển cho ${tr.to} số tiền ${formatNumber(tr.amount)}₫${acc ? ` (${bank} - ${acc})` : ''} nhé!`;
          copyText(msg);
          showToast('Đã sao chép nội dung nhắc chuyển khoản!', 'success');
        };
      });
    };
  });
}

function renderUtilityTab(body) {
  const u = state.utilityCalc;
  const elecUnits = Math.max(0, (Number(u.elecNew) || 0) - (Number(u.elecOld) || 0));
  const waterUnits = Math.max(0, (Number(u.waterNew) || 0) - (Number(u.waterOld) || 0));
  const elecCost = Math.round(elecUnits * (Number(u.elecPrice) || 0));
  const waterCost = Math.round(waterUnits * (Number(u.waterPrice) || 0));
  const totalRoom = Math.round((Number(u.rent) || 0) + elecCost + waterCost + (Number(u.extra) || 0));
  const totalDays = u.roommates.reduce((s, r) => s + Math.max(0, Number(r.days) || 0), 0);

  body.innerHTML = `
    <div class="grid grid-cols-1 lg:grid-cols-2 gap-6">
      <div class="surface-card p-5 space-y-4">
        <h2 class="text-sm font-bold">Chỉ số điện nước & Chi phí phòng trọ</h2>
        <div class="grid grid-cols-2 gap-3">
          <div>
            <label class="block text-xs text-[var(--text-secondary)] mb-1">Tiền phòng (₫)</label>
            <input id="u-rent" type="number" value="${u.rent}" class="u-inp w-full px-3 py-2 rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-canvas)] text-xs tnum outline-none" />
          </div>
          <div>
            <label class="block text-xs text-[var(--text-secondary)] mb-1">Wifi / Rác / Dịch vụ (₫)</label>
            <input id="u-extra" type="number" value="${u.extra}" class="u-inp w-full px-3 py-2 rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-canvas)] text-xs tnum outline-none" />
          </div>
        </div>
        <div class="grid grid-cols-3 gap-2.5">
          <div>
            <label class="block text-[11px] text-[var(--text-secondary)] mb-1">Điện cũ (kWh)</label>
            <input id="u-eo" type="number" value="${u.elecOld}" class="u-inp w-full px-3 py-2 rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-canvas)] text-xs tnum outline-none" />
          </div>
          <div>
            <label class="block text-[11px] text-[var(--text-secondary)] mb-1">Điện mới (kWh)</label>
            <input id="u-en" type="number" value="${u.elecNew}" class="u-inp w-full px-3 py-2 rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-canvas)] text-xs tnum outline-none" />
          </div>
          <div>
            <label class="block text-[11px] text-[var(--text-secondary)] mb-1">Giá điện/kWh</label>
            <input id="u-ep" type="number" value="${u.elecPrice}" class="u-inp w-full px-3 py-2 rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-canvas)] text-xs tnum outline-none" />
          </div>
        </div>
        <div class="grid grid-cols-3 gap-2.5">
          <div>
            <label class="block text-[11px] text-[var(--text-secondary)] mb-1">Nước cũ (m³)</label>
            <input id="u-wo" type="number" value="${u.waterOld}" class="u-inp w-full px-3 py-2 rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-canvas)] text-xs tnum outline-none" />
          </div>
          <div>
            <label class="block text-[11px] text-[var(--text-secondary)] mb-1">Nước mới (m³)</label>
            <input id="u-wn" type="number" value="${u.waterNew}" class="u-inp w-full px-3 py-2 rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-canvas)] text-xs tnum outline-none" />
          </div>
          <div>
            <label class="block text-[11px] text-[var(--text-secondary)] mb-1">Giá nước/m³</label>
            <input id="u-wp" type="number" value="${u.waterPrice}" class="u-inp w-full px-3 py-2 rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-canvas)] text-xs tnum outline-none" />
          </div>
        </div>

        <div class="pt-3 border-t border-[var(--border-hairline)]">
          <div class="flex items-center justify-between mb-2">
            <span class="text-xs font-bold">Thành viên phòng (chia theo số ngày ở)</span>
            <button id="btn-add-rm" class="text-xs font-semibold text-indigo-600 dark:text-indigo-400">+ Thêm người</button>
          </div>
          <div class="space-y-2">
            ${u.roommates.map((r, i) => `
              <div class="flex items-center gap-2">
                <input data-rm-name="${i}" type="text" value="${escapeHtml(r.name)}" class="rm-inp flex-1 px-3 py-1.5 rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-canvas)] text-xs outline-none" />
                <input data-rm-days="${i}" type="number" min="0" max="31" value="${r.days}" class="rm-inp w-20 px-2.5 py-1.5 rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-canvas)] text-xs tnum outline-none" />
                <span class="text-[11px] text-[var(--text-muted)]">ngày</span>
                ${u.roommates.length > 1 ? `<button data-del-rm="${i}" class="text-[var(--text-muted)] hover:text-rose-500">&times;</button>` : ''}
              </div>
            `).join('')}
          </div>
        </div>
      </div>

      <div class="surface-card p-5 flex flex-col justify-between">
        <div>
          <h2 class="text-sm font-bold mb-4">Bảng tổng kết tiền phòng</h2>
          <div class="space-y-2 text-xs tnum pb-4 border-b border-[var(--border-hairline)]">
            <div class="flex justify-between"><span class="text-[var(--text-secondary)]">Tiền phòng</span><span>${formatMoney(u.rent, true)}</span></div>
            <div class="flex justify-between"><span class="text-[var(--text-secondary)]">Tiền điện (${elecUnits} kWh)</span><span>${formatMoney(elecCost, true)}</span></div>
            <div class="flex justify-between"><span class="text-[var(--text-secondary)]">Tiền nước (${waterUnits} m³)</span><span>${formatMoney(waterCost, true)}</span></div>
            <div class="flex justify-between"><span class="text-[var(--text-secondary)]">Dịch vụ khác</span><span>${formatMoney(u.extra, true)}</span></div>
            <div class="flex justify-between text-sm font-bold pt-2 border-t border-[var(--border-hairline)]"><span>Tổng cộng</span><span class="text-indigo-600 dark:text-indigo-400">${formatMoney(totalRoom, true)}</span></div>
          </div>

          <h3 class="text-xs font-bold uppercase tracking-wider text-[var(--text-muted)] mt-4 mb-2.5">Phần mỗi người đóng</h3>
          <div class="space-y-2">
            ${u.roommates.map(r => {
              const share = totalDays > 0 ? Math.round(totalRoom * (Math.max(0, Number(r.days) || 0) / totalDays)) : 0;
              return `
                <div class="p-3 rounded-xl surface-subtle flex items-center justify-between text-xs">
                  <span><strong>${escapeHtml(r.name)}</strong> (${r.days} ngày)</span>
                  <span class="font-bold tnum">${formatMoney(share, true)}</span>
                </div>
              `;
            }).join('')}
          </div>
        </div>
        <button id="btn-copy-util" class="mt-5 w-full py-2.5 rounded-xl text-xs font-semibold bg-indigo-600 text-white hover:bg-indigo-700">Sao chép bảng tính gửi nhóm trọ</button>
      </div>
    </div>
  `;

  const syncUtil = () => {
    u.rent = Number(body.querySelector('#u-rent').value) || 0;
    u.extra = Number(body.querySelector('#u-extra').value) || 0;
    u.elecOld = Number(body.querySelector('#u-eo').value) || 0;
    u.elecNew = Number(body.querySelector('#u-en').value) || 0;
    u.elecPrice = Number(body.querySelector('#u-ep').value) || 0;
    u.waterOld = Number(body.querySelector('#u-wo').value) || 0;
    u.waterNew = Number(body.querySelector('#u-wn').value) || 0;
    u.waterPrice = Number(body.querySelector('#u-wp').value) || 0;
    body.querySelectorAll('[data-rm-name]').forEach(el => { u.roommates[Number(el.dataset.rmName)].name = el.value; });
    body.querySelectorAll('[data-rm-days]').forEach(el => { u.roommates[Number(el.dataset.rmDays)].days = Number(el.value) || 0; });
    saveState();
    render();
  };
  body.querySelectorAll('.u-inp, .rm-inp').forEach(el => { el.onchange = syncUtil; });
  body.querySelector('#btn-add-rm').onclick = () => {
    u.roommates.push({ id: uid('rm'), name: `Người ${u.roommates.length + 1}`, days: 30 });
    saveState();
    render();
  };
  body.querySelectorAll('[data-del-rm]').forEach(b => {
    b.onclick = () => {
      u.roommates.splice(Number(b.dataset.delRm), 1);
      saveState();
      render();
    };
  });
  body.querySelector('#btn-copy-util').onclick = () => {
    const lines = [
      `Tiền phòng tháng này — Tổng: ${formatNumber(totalRoom)}₫`,
      `- Phòng: ${formatNumber(u.rent)}₫ | Điện (${elecUnits} số): ${formatNumber(elecCost)}₫ | Nước (${waterUnits} khối): ${formatNumber(waterCost)}₫ | Khác: ${formatNumber(u.extra)}₫`,
      ...u.roommates.map(r => {
        const share = totalDays > 0 ? Math.round(totalRoom * (Math.max(0, Number(r.days) || 0) / totalDays)) : 0;
        return `• ${r.name} (${r.days} ngày): ${formatNumber(share)}₫`;
      })
    ];
    copyText(lines.join('\n'));
    showToast('Đã sao chép bảng tính tiền phòng!', 'success');
  };
}
