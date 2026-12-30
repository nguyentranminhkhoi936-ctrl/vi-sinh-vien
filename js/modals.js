/* =========================================================================
   6. MODALS: TRANSACTION FORM, ONBOARDING, SMS/NLP PARSER, WALLET ADJUST
   ========================================================================= */
function openTransactionModal(editTx = null, prefill = null) {
  const isEdit = Boolean(editTx);
  const data = editTx || {
    type: (prefill && prefill.type) || 'expense',
    amount: (prefill && prefill.amount) || '',
    wallet_id: state.wallets[0] ? state.wallets[0].id : '',
    to_wallet_id: state.wallets[1] ? state.wallets[1].id : '',
    category_id: (prefill && prefill.category_id) || 'cat_food',
    need_want: prefill && prefill.need_want !== undefined ? prefill.need_want : 'need',
    mood: '',
    note: (prefill && prefill.note) || '',
    date: (prefill && prefill.date) || toDateTimeStr(new Date()),
  };
  const [datePart, timePart] = (data.date || toDateTimeStr(new Date())).split(' ');

  const html = `
    <div class="flex items-center justify-between mb-4">
      <h2 class="text-base font-bold">${isEdit ? 'Chỉnh sửa giao dịch' : 'Ghi giao dịch nhanh'}</h2>
      <button id="m-close" class="p-1.5 rounded-lg hover:bg-[var(--bg-subtle)] text-[var(--text-muted)]"><i data-lucide="x" class="w-4 h-4"></i></button>
    </div>

    ${!isEdit ? `
    <div class="mb-4 p-2.5 rounded-xl surface-subtle">
      <div class="flex items-center gap-2">
        <i data-lucide="sparkles" class="w-4 h-4 text-indigo-500 shrink-0"></i>
        <input id="tx-nlp" type="text" placeholder='Gõ nhanh: "trà sữa - 30000 - nec" hoặc dán SMS ngân hàng' class="w-full bg-transparent text-xs outline-none placeholder:text-[var(--text-muted)]" />
        <button type="button" id="btn-apply-nlp" class="px-2.5 py-1 rounded-lg bg-indigo-600 text-white text-[11px] font-semibold shrink-0 hover:bg-indigo-700">Điền</button>
      </div>
    </div>` : ''}

    <form id="tx-form" class="space-y-4">
      <!-- Type Segmented -->
      <div class="grid grid-cols-3 gap-1.5 p-1 rounded-xl surface-subtle" id="tx-type-seg">
        <button type="button" data-type="expense" class="tx-type-btn py-2 rounded-lg text-xs font-semibold transition">Chi tiêu</button>
        <button type="button" data-type="income" class="tx-type-btn py-2 rounded-lg text-xs font-semibold transition">Thu nhập</button>
        <button type="button" data-type="transfer" class="tx-type-btn py-2 rounded-lg text-xs font-semibold transition">Chuyển ví</button>
      </div>

      <!-- Amount + Inline Calculator + Work Time -->
      <div>
        <div class="flex items-center justify-between mb-1">
          <label class="text-xs font-medium text-[var(--text-secondary)]">Số tiền (hỗ trợ tính nhẩm: 35k+20k, 45000*2)</label>
          <span id="tx-worktime" class="text-[11px] font-medium text-indigo-600 dark:text-indigo-400"></span>
        </div>
        <div class="relative">
          <input id="tx-amount" type="text" inputmode="text" value="${data.amount ? formatNumber(data.amount) : ''}" placeholder="0" class="w-full px-3.5 py-3 pr-10 rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-canvas)] text-xl font-bold tnum outline-none focus:border-indigo-500" required />
          <span class="absolute right-3.5 top-1/2 -translate-y-1/2 text-sm font-semibold text-[var(--text-muted)]">₫</span>
        </div>
        <div id="tx-calc-preview" class="text-[11px] text-[var(--text-muted)] mt-1 hidden tnum"></div>
      </div>



      <!-- Wallets -->
      <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <div>
          <label id="tx-wallet-label" class="block text-xs font-medium text-[var(--text-secondary)] mb-1">Ví</label>
          <select id="tx-wallet" class="w-full px-3 py-2.5 rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-canvas)] text-sm outline-none focus:border-indigo-500">
            ${state.wallets.map(w => `<option value="${w.id}" ${w.id === data.wallet_id ? 'selected' : ''}>${escapeHtml(w.name)} (${formatMoney(getWalletBalance(w.id))})</option>`).join('')}
          </select>
        </div>
        <div id="tx-to-wallet-wrap" class="hidden">
          <label class="block text-xs font-medium text-[var(--text-secondary)] mb-1">Đến ví</label>
          <select id="tx-to-wallet" class="w-full px-3 py-2.5 rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-canvas)] text-sm outline-none focus:border-indigo-500">
            ${state.wallets.map(w => `<option value="${w.id}" ${w.id === data.to_wallet_id ? 'selected' : ''}>${escapeHtml(w.name)}</option>`).join('')}
          </select>
        </div>
        <div id="tx-cat-wrap">
          <label class="block text-xs font-medium text-[var(--text-secondary)] mb-1">Danh mục</label>
          <select id="tx-category" class="w-full px-3 py-2.5 rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-canvas)] text-sm outline-none focus:border-indigo-500"></select>
        </div>
      </div>

      <!-- Need / Want & Mood (Expense only) -->
      <div id="tx-behavior-wrap" class="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <div>
          <label class="block text-xs font-medium text-[var(--text-secondary)] mb-1">Phân loại tâm lý</label>
          <div class="grid grid-cols-2 gap-1.5">
            <button type="button" data-nw="need" class="nw-btn py-2 rounded-xl text-xs font-semibold border border-[var(--border-hairline)] transition">Cần thiết</button>
            <button type="button" data-nw="want" class="nw-btn py-2 rounded-xl text-xs font-semibold border border-[var(--border-hairline)] transition">Mong muốn</button>
          </div>
        </div>
        <div>
          <label class="block text-xs font-medium text-[var(--text-secondary)] mb-1">Cảm xúc lúc chi</label>
          <select id="tx-mood" class="w-full px-3 py-2 rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-canvas)] text-xs outline-none focus:border-indigo-500">
            ${MOODS.map(m => `<option value="${m.id}" ${m.id === (data.mood || '') ? 'selected' : ''}>${m.label}</option>`).join('')}
          </select>
        </div>
      </div>

      <!-- 6 JARS Additive Link (Optional & Backward Compatible) -->
      ${state.settings.jars_enabled !== false ? `
      <div id="tx-jar-income-wrap" class="hidden p-3 rounded-xl surface-subtle flex items-center justify-between gap-2">
        <div>
          <div class="text-xs font-semibold">Tự động chia vào 6 chiếc lọ</div>
          <div class="text-[11px] text-[var(--text-muted)]">Phân bổ theo tỷ lệ 6 JARS hiện tại (không tạo trùng giao dịch)</div>
        </div>
        <input id="tx-auto-split-jars" type="checkbox" class="w-4 h-4 accent-violet-600 cursor-pointer" ${isEdit ? (state.sixJars.allocations.some(a => a.tx_id === editTx.id) ? 'checked' : '') : 'checked'} />
      </div>
      <div id="tx-jar-expense-wrap" class="hidden">
        <label class="block text-xs font-medium text-[var(--text-secondary)] mb-1">Gắn vào chiếc lọ (6 JARS — tùy chọn)</label>
        <select id="tx-jar-id" class="w-full px-3 py-2 rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-canvas)] text-xs outline-none">
          <option value="">Không gắn lọ</option>
          ${state.sixJars.jars.map(j => `<option value="${j.id}">${escapeHtml(j.name)} (${j.percent}%)${j.protected ? ' — Chỉ đầu tư' : ''}</option>`).join('')}
        </select>
        <div id="tx-ffa-warn" class="hidden mt-2 p-2.5 rounded-xl border border-amber-500/40 bg-amber-500/10 text-[11px] text-amber-800 dark:text-amber-300 space-y-1.5">
          <div class="font-semibold">Cảnh báo bảo vệ lọ Tự do tài chính (FFA): Lọ này chỉ dành cho đầu tư, không nên tiêu dùng.</div>
          <label class="flex items-center gap-1.5 cursor-pointer font-medium">
            <input id="tx-ffa-confirm" type="checkbox" class="accent-amber-600" /> Tôi xác nhận vẫn muốn ghi khoản chi này từ lọ FFA
          </label>
        </div>
      </div>` : ''}

      <!-- Date & Time -->
      <div class="grid grid-cols-2 gap-3">
        <div>
          <label class="block text-xs font-medium text-[var(--text-secondary)] mb-1">Ngày</label>
          <input id="tx-date" type="date" value="${datePart}" class="w-full px-3 py-2 rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-canvas)] text-sm outline-none focus:border-indigo-500" required />
        </div>
        <div>
          <label class="block text-xs font-medium text-[var(--text-secondary)] mb-1">Giờ</label>
          <input id="tx-time" type="time" value="${timePart || '12:00'}" class="w-full px-3 py-2 rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-canvas)] text-sm outline-none focus:border-indigo-500" required />
        </div>
      </div>

      <!-- Note + Smart 6 JARS Suggestion Chip -->
      <div>
        <label class="block text-xs font-medium text-[var(--text-secondary)] mb-1">Ghi chú</label>
        <input id="tx-note" type="text" value="${escapeHtml(data.note || '')}" placeholder="Ví dụ: Mua sách TOEIC, Cơm trưa, Trà sữa..." class="w-full px-3.5 py-2.5 rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-canvas)] text-sm outline-none focus:border-indigo-500" />
        <div id="tx-jar-suggest" class="hidden mt-2 flex items-center justify-between gap-2 px-3 py-1.5 rounded-xl surface-subtle text-[11px]">
          <span id="tx-jar-suggest-text" class="text-[var(--text-secondary)] truncate"></span>
          <button type="button" id="btn-apply-jar-suggest" class="px-2.5 py-0.5 rounded-full bg-indigo-600 text-white text-[10px] font-semibold shrink-0">Áp dụng</button>
        </div>
      </div>

      <!-- Actions -->
      <div class="flex items-center justify-between pt-2 gap-2">
        ${isEdit ? `<button type="button" id="btn-tx-delete" class="px-3.5 py-2.5 rounded-xl text-xs font-semibold text-rose-600 hover:bg-rose-500/10 transition">Xóa giao dịch</button>` : '<div></div>'}
        <div class="flex items-center gap-2">
          <button type="button" id="m-cancel" class="px-4 py-2.5 rounded-xl text-xs font-semibold surface-subtle text-[var(--text-secondary)] hover:opacity-80">Hủy</button>
          <button type="submit" class="px-5 py-2.5 rounded-xl text-xs font-semibold bg-indigo-600 hover:bg-indigo-700 text-white shadow-sm">
            ${isEdit ? 'Lưu thay đổi' : 'Lưu giao dịch'}
          </button>
        </div>
      </div>
    </form>
  `;

  openModal(html, (box) => {
    let selectedType = data.type === 'adjust' || data.type === 'debt' ? 'expense' : data.type;
    let selectedNW = data.need_want || 'need';

    const catSelect = box.querySelector('#tx-category');
    const amountInput = box.querySelector('#tx-amount');
    const worktimeEl = box.querySelector('#tx-worktime');
    const calcPreview = box.querySelector('#tx-calc-preview');

    function refreshCategoryOptions(preferId) {
      const filtered = state.categories.filter(c => c.type === selectedType);
      catSelect.innerHTML = filtered.map(c => `<option value="${c.id}">${escapeHtml(c.name)}</option>`).join('');
      if (preferId && filtered.some(c => c.id === preferId)) {
        catSelect.value = preferId;
      }
    }

    function refreshTypeUI() {
      box.querySelectorAll('.tx-type-btn').forEach(btn => {
        const active = btn.dataset.type === selectedType;
        btn.className = 'tx-type-btn py-2 rounded-lg text-xs font-semibold transition ' + (
          active
            ? (selectedType === 'expense' ? 'bg-rose-600 text-white shadow-sm'
              : selectedType === 'income' ? 'bg-emerald-600 text-white shadow-sm'
              : 'bg-indigo-600 text-white shadow-sm')
            : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
        );
      });
      const isTransfer = selectedType === 'transfer';
      const isExpense = selectedType === 'expense';
      box.querySelector('#tx-to-wallet-wrap').classList.toggle('hidden', !isTransfer);
      box.querySelector('#tx-cat-wrap').classList.toggle('hidden', isTransfer);
      box.querySelector('#tx-behavior-wrap').classList.toggle('hidden', !isExpense);
      const jarIncWrap = box.querySelector('#tx-jar-income-wrap');
      const jarExpWrap = box.querySelector('#tx-jar-expense-wrap');
      if (jarIncWrap) jarIncWrap.classList.toggle('hidden', selectedType !== 'income');
      if (jarExpWrap) jarExpWrap.classList.toggle('hidden', !isExpense);
      box.querySelector('#tx-wallet-label').textContent = isTransfer ? 'Từ ví' : 'Ví';

      if (!isTransfer) refreshCategoryOptions(data.category_id);
      updateWorkTimePreview();
    }

    function refreshNWUI() {
      box.querySelectorAll('.nw-btn').forEach(btn => {
        const active = btn.dataset.nw === selectedNW;
        if (active && btn.dataset.nw === 'need') {
          btn.className = 'nw-btn py-2 rounded-xl text-xs font-semibold border border-sky-500 bg-sky-500/10 text-sky-600 dark:text-sky-400 transition';
        } else if (active && btn.dataset.nw === 'want') {
          btn.className = 'nw-btn py-2 rounded-xl text-xs font-semibold border border-orange-500 bg-orange-500/10 text-orange-600 dark:text-orange-400 transition';
        } else {
          btn.className = 'nw-btn py-2 rounded-xl text-xs font-semibold border border-[var(--border-hairline)] text-[var(--text-secondary)] transition';
        }
      });
    }

    function updateWorkTimePreview() {
      const val = evalAmountExpr(amountInput.value);
      const hasOp = /[+\-*/k]|tr/i.test(amountInput.value);
      if (hasOp && val > 0) {
        calcPreview.textContent = `= ${formatNumber(val)} ₫`;
        calcPreview.classList.remove('hidden');
      } else {
        calcPreview.classList.add('hidden');
      }
      if (selectedType === 'expense' && val > 0) {
        worktimeEl.textContent = '≈ ' + formatWorkTime(val);
      } else {
        worktimeEl.textContent = '';
      }
    }

    box.querySelector('#m-close').onclick = closeModal;
    box.querySelector('#m-cancel').onclick = closeModal;

    box.querySelectorAll('.tx-type-btn').forEach(btn => {
      btn.onclick = () => { selectedType = btn.dataset.type; refreshTypeUI(); };
    });

    box.querySelectorAll('.nw-btn').forEach(btn => {
      btn.onclick = () => { selectedNW = btn.dataset.nw; refreshNWUI(); };
    });

    amountInput.addEventListener('input', updateWorkTimePreview);

    // 6 Jars Expense Jar Auto-Mapping & FFA Guard
    const jarSel = box.querySelector('#tx-jar-id');
    const ffaWarn = box.querySelector('#tx-ffa-warn');
    const syncFfaWarn = () => {
      if (!jarSel || !ffaWarn) return;
      const isFfa = selectedType === 'expense' && jarSel.value === 'FFA';
      ffaWarn.classList.toggle('hidden', !isFfa);
      if (!isFfa) {
        const cb = box.querySelector('#tx-ffa-confirm');
        if (cb) cb.checked = false;
      }
    };
    if (jarSel) {
      const initialJar = isEdit
        ? (editTx.jarId !== undefined ? (editTx.jarId || '') : (state.sixJars.categoryMap[editTx.category_id] || ''))
        : (state.sixJars.categoryMap[catSelect.value] || '');
      jarSel.value = initialJar;
      jarSel.addEventListener('change', syncFfaWarn);
      catSelect.addEventListener('change', () => {
        if (!isEdit && selectedType === 'expense') {
          jarSel.value = state.sixJars.categoryMap[catSelect.value] || '';
          syncFfaWarn();
        }
      });
      syncFfaWarn();

      // Live smart jar suggestion from note
      const noteInp = box.querySelector('#tx-note');
      const sugWrap = box.querySelector('#tx-jar-suggest');
      const sugText = box.querySelector('#tx-jar-suggest-text');
      const btnApplySug = box.querySelector('#btn-apply-jar-suggest');
      let lastSuggestedJarId = null;

      const updateNoteJarSuggestion = () => {
        if (!noteInp || !sugWrap || selectedType !== 'expense') {
          if (sugWrap) sugWrap.classList.add('hidden');
          return;
        }
        const res = SixJarsService.suggestJarFromNote(noteInp.value, state.transactions, catSelect.value, state.sixJars.categoryMap);
        if (res && (res.source === 'history' || res.source === 'keyword') && res.jarId !== jarSel.value) {
          const jObj = state.sixJars.jars.find(x => x.id === res.jarId);
          if (jObj) {
            lastSuggestedJarId = jObj.id;
            sugText.textContent = `${res.reason}: ${jObj.name}`;
            sugWrap.classList.remove('hidden');
            return;
          }
        }
        sugWrap.classList.add('hidden');
      };

      if (noteInp) noteInp.addEventListener('input', updateNoteJarSuggestion);
      if (btnApplySug) {
        btnApplySug.onclick = () => {
          if (lastSuggestedJarId) {
            jarSel.value = lastSuggestedJarId;
            syncFfaWarn();
            sugWrap.classList.add('hidden');
          }
        };
      }
      jarSel.addEventListener('change', updateNoteJarSuggestion);
    }

    // NLP / Quick-Log Parser ("trà sữa - 30000 - nec")
    const btnNlp = box.querySelector('#btn-apply-nlp');
    if (btnNlp) {
      btnNlp.onclick = () => {
        const raw = box.querySelector('#tx-nlp').value;
        const parsed = typeof parseQuickTransaction === 'function' ? parseQuickTransaction(raw) : parseNaturalOrSms(raw);
        if (!parsed || parsed.amount <= 0) {
          if (typeof SoundEngine !== 'undefined') SoundEngine.playWarning();
          showToast('Chưa nhận diện được số tiền. Thử gõ: "trà sữa - 30000 - nec"', 'warning');
          return;
        }
        selectedType = parsed.type;
        if (parsed.need_want) selectedNW = parsed.need_want;
        amountInput.value = formatNumber(parsed.amount);
        box.querySelector('#tx-note').value = parsed.note;
        if (parsed.wallet_id) box.querySelector('#tx-wallet').value = parsed.wallet_id;
        const [dp, tp] = parsed.date.split(' ');
        box.querySelector('#tx-date').value = dp;
        box.querySelector('#tx-time').value = tp;
        refreshTypeUI();
        if (parsed.category_id) catSelect.value = parsed.category_id;
        if (jarSel && selectedType === 'expense') {
          if (parsed.jarId) {
            jarSel.value = parsed.jarId;
            syncFfaWarn();
          } else {
            const sug = SixJarsService.suggestJarFromNote(parsed.note, state.transactions, catSelect.value, state.sixJars.categoryMap);
            if (sug && sug.jarId) { jarSel.value = sug.jarId; syncFfaWarn(); }
          }
        }
        refreshNWUI();
        updateWorkTimePreview();
        if (typeof SoundEngine !== 'undefined') SoundEngine.playClick();
        showToast('Đã tự động điền số tiền, ghi chú & hũ!', 'success');
      };
    }

    // Delete
    const btnDel = box.querySelector('#btn-tx-delete');
    if (btnDel && isEdit) {
      btnDel.onclick = () => {
        const debtId = editTx.debt_id;
        state.transactions = state.transactions.filter(t => t.id !== editTx.id);
        state.sixJars.allocations = state.sixJars.allocations.filter(a => a.tx_id !== editTx.id);
        if (debtId) syncDebtSettledStatus(debtId);
        saveState();
        closeModal();
        showToast('Đã xóa giao dịch.', 'info');
        render();
      };
    }

    // Submit
    box.querySelector('#tx-form').onsubmit = (e) => {
      e.preventDefault();
      const amt = evalAmountExpr(amountInput.value);
      if (amt <= 0) {
        showToast('Số tiền phải lớn hơn 0 ₫.', 'error');
        return;
      }
      const walletId = box.querySelector('#tx-wallet').value;
      const toWalletId = selectedType === 'transfer' ? box.querySelector('#tx-to-wallet').value : null;
      if (selectedType === 'transfer' && walletId === toWalletId) {
        showToast('Không thể chuyển tiền vào cùng một ví.', 'error');
        return;
      }
      const chosenJarId = (selectedType === 'expense' && jarSel) ? jarSel.value : undefined;
      if (selectedType === 'expense' && chosenJarId === 'FFA') {
        const confirmedFfa = box.querySelector('#tx-ffa-confirm')?.checked;
        if (!confirmedFfa) {
          showToast('Vui lòng tick xác nhận cảnh báo bảo vệ lọ FFA trước khi lưu.', 'warning');
          return;
        }
      }
      const dateVal = `${box.querySelector('#tx-date').value} ${box.querySelector('#tx-time').value}`;
      const payload = {
        id: isEdit ? editTx.id : uid('tx'),
        type: isEdit && (editTx.type === 'adjust' || editTx.type === 'debt') ? editTx.type : selectedType,
        amount: amt,
        wallet_id: walletId,
        to_wallet_id: toWalletId,
        category_id: selectedType === 'transfer' ? null : catSelect.value,
        debt_id: isEdit ? editTx.debt_id : null,
        is_repayment: isEdit ? editTx.is_repayment : false,
        need_want: selectedType === 'expense' ? selectedNW : null,
        mood: selectedType === 'expense' ? box.querySelector('#tx-mood').value : '',
        note: box.querySelector('#tx-note').value.trim(),
        date: dateVal,
        ...(selectedType === 'expense' && jarSel ? { jarId: chosenJarId } : (isEdit && editTx.jarId !== undefined ? { jarId: editTx.jarId } : {})),
      };

      if (isEdit) {
        const idx = state.transactions.findIndex(t => t.id === editTx.id);
        if (idx >= 0) state.transactions[idx] = payload;
      } else {
        state.transactions.unshift(payload);
        state.settings.onboarding_done = true;
      }
      // Sync 6 Jars allocation for income if enabled
      if (payload.type === 'income' && state.settings.jars_enabled !== false) {
        const autoSplitEl = box.querySelector('#tx-auto-split-jars');
        const shouldSplit = autoSplitEl ? autoSplitEl.checked : false;
        state.sixJars.allocations = state.sixJars.allocations.filter(a => a.tx_id !== payload.id);
        if (shouldSplit) {
          try {
            state.sixJars.allocations.unshift({
              id: uid('jalloc'),
              tx_id: payload.id,
              amount: payload.amount,
              date: payload.date,
              note: payload.note || 'Tự động phân bổ thu nhập',
              splits: SixJarsService.allocateIncome(payload.amount, state.sixJars.jars),
            });
          } catch (err) {
            showToast(err.message, 'warning');
          }
        }
      }
      state.settings.last_wallet_id = payload.wallet_id;
      let petRes = null;
      if (!isEdit && (payload.type === 'expense' || payload.type === 'income')) {
        petRes = typeof rewardPetForTransaction === 'function' ? rewardPetForTransaction(payload.type) : null;
      }
      if (typeof SoundEngine !== 'undefined') {
        if (petRes && petRes.leveledUp) SoundEngine.playLevelUp();
        else if (payload.type === 'income') SoundEngine.playIncome();
        else SoundEngine.playExpense();
      }
      saveState();
      closeModal();
      showToast(isEdit ? 'Đã cập nhật giao dịch.' : 'Đã lưu giao dịch!', 'success');
      if (!isEdit && payload.type === 'expense') {
        checkBudgetAlerts(payload.category_id, payload.date);
      }
      render();
    };

    refreshTypeUI();
    refreshNWUI();
    setTimeout(() => amountInput.focus(), 60);
  });
}

function openOnboardingModal() {
  const s = state.settings;
  const html = `
    <div class="flex items-center justify-between mb-3">
      <h2 class="text-base font-bold">Thiết lập Chế độ Chu cấp</h2>
      <button id="m-close" class="p-1.5 rounded-lg hover:bg-[var(--bg-subtle)] text-[var(--text-muted)]"><i data-lucide="x" class="w-4 h-4"></i></button>
    </div>
    <p class="text-xs text-[var(--text-secondary)] mb-4">Nhập 4 con số cơ bản để Ví Sinh Viên tính ngay <strong>Ngân sách an toàn hôm nay</strong> và quy đổi <strong>Giờ làm thêm</strong> cho bạn.</p>
    <form id="ob-form" class="space-y-3.5">
      <div>
        <label class="block text-xs font-medium text-[var(--text-secondary)] mb-1">Số dư hiện có trong ví chính (₫)</label>
        <input id="ob-bal" type="text" value="${formatNumber(getWalletBalance(state.wallets[0]?.id || 'w_cash'))}" placeholder="Ví dụ: 2.500.000" class="w-full px-3.5 py-2.5 rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-canvas)] text-sm font-semibold tnum outline-none focus:border-indigo-500" />
      </div>
      <div class="grid grid-cols-2 gap-3">
        <div>
          <label class="block text-xs font-medium text-[var(--text-secondary)] mb-1">Chu cấp hàng tháng (₫)</label>
          <input id="ob-allow" type="text" value="${formatNumber(s.allowance_amount)}" class="w-full px-3.5 py-2.5 rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-canvas)] text-sm tnum outline-none focus:border-indigo-500" />
        </div>
        <div>
          <label class="block text-xs font-medium text-[var(--text-secondary)] mb-1">Ngày nhận chu cấp (1–31)</label>
          <input id="ob-day" type="number" min="1" max="31" value="${s.allowance_day}" class="w-full px-3.5 py-2.5 rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-canvas)] text-sm tnum outline-none focus:border-indigo-500" />
        </div>
      </div>
      <div class="grid grid-cols-2 gap-3">
        <div>
          <label class="block text-xs font-medium text-[var(--text-secondary)] mb-1">Quỹ dự phòng giữ lại (₫)</label>
          <input id="ob-res" type="text" value="${formatNumber(s.reserve)}" class="w-full px-3.5 py-2.5 rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-canvas)] text-sm tnum outline-none focus:border-indigo-500" />
        </div>
        <div>
          <label class="block text-xs font-medium text-[var(--text-secondary)] mb-1">Lương làm thêm / giờ (₫)</label>
          <input id="ob-wage" type="text" value="${formatNumber(s.hourly_wage)}" class="w-full px-3.5 py-2.5 rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-canvas)] text-sm tnum outline-none focus:border-indigo-500" />
        </div>
      </div>
      <div class="flex items-center justify-end gap-2 pt-2">
        <button type="button" id="m-cancel" class="px-4 py-2 rounded-xl text-xs font-semibold surface-subtle text-[var(--text-secondary)]">Để sau</button>
        <button type="submit" class="px-5 py-2 rounded-xl text-xs font-semibold bg-indigo-600 hover:bg-indigo-700 text-white">Hoàn tất</button>
      </div>
    </form>
  `;
  openModal(html, (box) => {
    box.querySelector('#m-close').onclick = closeModal;
    box.querySelector('#m-cancel').onclick = closeModal;
    box.querySelector('#ob-form').onsubmit = (e) => {
      e.preventDefault();
      const newBal = Math.max(0, evalAmountExpr(box.querySelector('#ob-bal').value));
      if (state.wallets[0]) {
        const currentBal = getWalletBalance(state.wallets[0].id);
        const diff = newBal - currentBal;
        if (state.transactions.length === 0) {
          state.wallets[0].initial_balance = newBal;
        } else if (diff !== 0) {
          state.transactions.unshift({
            id: uid('tx'), type: 'adjust', amount: diff, wallet_id: state.wallets[0].id,
            to_wallet_id: null, category_id: null, debt_id: null, need_want: null,
            note: 'Điều chỉnh số dư ban đầu', date: toDateTimeStr(new Date())
          });
        }
        // Req 6: Automatically split positive added wallet balance into the 6 JARS
        if (diff > 0 && typeof SixJarsService !== 'undefined') {
          try {
            state.sixJars.allocations.unshift({
              id: uid('jalloc'),
              tx_id: null,
              amount: diff,
              date: toDateTimeStr(new Date()),
              note: `Phân bổ từ ví ${state.wallets[0].name}`,
              splits: SixJarsService.allocateIncome(diff, state.sixJars.jars),
            });
          } catch {}
        }
      }
      state.settings.allowance_amount = Math.max(0, evalAmountExpr(box.querySelector('#ob-allow').value));
      state.settings.allowance_day = Math.max(1, Math.min(31, parseInt(box.querySelector('#ob-day').value, 10) || 5));
      state.settings.reserve = Math.max(0, evalAmountExpr(box.querySelector('#ob-res').value));
      state.settings.hourly_wage = Math.max(1000, evalAmountExpr(box.querySelector('#ob-wage').value) || 25000);
      state.settings.onboarding_done = true;
      saveState();
      closeModal();
      showToast('Đã cập nhật thiết lập Chế độ Chu cấp!', 'success');
      render();
    };
  });
}
