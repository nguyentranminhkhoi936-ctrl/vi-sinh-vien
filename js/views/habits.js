/* =========================================================================
   12. VIEW 6: HABITS (CHỜ 72 GIỜ, MỤC TIÊU TIẾT KIỆM, HÓA ĐƠN ĐỊNH KỲ)
   ========================================================================= */
function renderHabits(root) {
  root.innerHTML = `
    <div class="mb-5">
      <h1 class="text-xl sm:text-2xl font-bold tracking-tight">Tâm lý chi tiêu & Mục tiêu</h1>
      <p class="text-xs text-[var(--text-secondary)] mt-0.5">Chống mua bốc đồng với quy tắc 72 giờ, theo dõi mục tiêu tiết kiệm & gói đăng ký định kỳ</p>
    </div>

    <div class="inline-flex p-1 rounded-xl surface-subtle mb-6 gap-1">
      <button data-htab="wishlist" class="htab-btn px-3.5 py-2 rounded-lg text-xs font-semibold transition ${habitsTab === 'wishlist' ? 'bg-[var(--bg-surface)] shadow-sm text-indigo-600 dark:text-indigo-400' : 'text-[var(--text-secondary)]'}">Chờ 72 giờ</button>
      <button data-htab="goals" class="htab-btn px-3.5 py-2 rounded-lg text-xs font-semibold transition ${habitsTab === 'goals' ? 'bg-[var(--bg-surface)] shadow-sm text-indigo-600 dark:text-indigo-400' : 'text-[var(--text-secondary)]'}">Mục tiêu tiết kiệm</button>
      <button data-htab="recurring" class="htab-btn px-3.5 py-2 rounded-lg text-xs font-semibold transition ${habitsTab === 'recurring' ? 'bg-[var(--bg-surface)] shadow-sm text-indigo-600 dark:text-indigo-400' : 'text-[var(--text-secondary)]'}">Hóa đơn định kỳ</button>
    </div>

    <div id="habits-body"></div>
  `;

  root.querySelectorAll('.htab-btn').forEach(b => {
    b.onclick = () => { habitsTab = b.dataset.htab; render(); };
  });

  const body = root.querySelector('#habits-body');
  if (habitsTab === 'wishlist') renderWishlistTab(body);
  else if (habitsTab === 'goals') renderGoalsTab(body);
  else renderRecurringTab(body);
}

function renderWishlistTab(body) {
  const savedAmount = state.wishlist.filter(w => w.status === 'skipped').reduce((s, w) => s + w.amount, 0);
  const active = state.wishlist.filter(w => w.status === 'waiting');
  const history = state.wishlist.filter(w => w.status !== 'waiting');

  body.innerHTML = `
    <div class="grid grid-cols-1 lg:grid-cols-3 gap-6">
      <div class="lg:col-span-2 surface-card p-5">
        <div class="flex items-center justify-between mb-4">
          <h2 class="text-sm font-bold">Đang trong thời gian "hạ nhiệt" 72h (${active.length})</h2>
          <button id="btn-add-wl" class="px-3.5 py-2 rounded-xl text-xs font-semibold bg-indigo-600 text-white hover:bg-indigo-700">+ Thêm món muốn mua</button>
        </div>
        ${active.length === 0 ? `
          <div class="py-10 text-center text-xs text-[var(--text-muted)]">Mỗi khi thấy món đồ hấp dẫn trên Shopee/TikTok, hãy lưu vào đây 72 giờ trước khi bấm mua.</div>
        ` : `
          <div class="space-y-3">
            ${active.map(w => {
              const hrsLeft = Math.max(0, Math.ceil((w.remind_at - Date.now()) / 3600000));
              return `
                <div class="p-4 rounded-xl border border-[var(--border-hairline)] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div>
                    <div class="text-sm font-bold">${escapeHtml(w.name)}</div>
                    <div class="text-xs text-[var(--text-muted)] mt-0.5 tnum">
                      <strong class="text-[var(--text-primary)]">${formatMoney(w.amount)}</strong> · ≈ ${formatWorkTime(w.amount)} ·
                      <span class="${hrsLeft === 0 ? 'text-emerald-600 font-semibold' : 'text-orange-500 font-semibold'}">${hrsLeft > 0 ? `Còn ${hrsLeft} giờ` : 'Đã đủ 72h — Hãy quyết định!'}</span>
                    </div>
                  </div>
                  <div class="flex items-center gap-2 shrink-0">
                    <button data-wl-skip="${w.id}" class="px-3 py-1.5 rounded-lg text-xs font-semibold bg-emerald-600 text-white hover:bg-emerald-700">Bỏ qua (Tiết kiệm)</button>
                    <button data-wl-buy="${w.id}" class="px-3 py-1.5 rounded-lg text-xs font-semibold surface-subtle hover:border-indigo-500/50">Mua luôn</button>
                  </div>
                </div>
              `;
            }).join('')}
          </div>
        `}
      </div>

      <div class="space-y-4">
        <div class="surface-card p-5">
          <div class="text-xs text-[var(--text-secondary)]">Tiền đã "cứu" nhờ chờ 72h</div>
          <div class="text-2xl font-bold tnum text-emerald-600 dark:text-emerald-400 mt-1">${formatMoney(savedAmount)}</div>
          <p class="text-[11px] text-[var(--text-muted)] mt-1">Tổng giá trị các món bạn đã quyết định không mua sau khi suy nghĩ lại.</p>
        </div>
        ${history.length > 0 ? `
          <div class="surface-card p-5">
            <h3 class="text-xs font-bold uppercase tracking-wider text-[var(--text-muted)] mb-3">Lịch sử quyết định</h3>
            <div class="space-y-2 text-xs">
              ${history.slice(0, 6).map(h => `
                <div class="flex items-center justify-between">
                  <span class="truncate pr-2">${escapeHtml(h.name)}</span>
                  <span class="shrink-0 font-semibold ${h.status === 'skipped' ? 'text-emerald-600' : 'text-[var(--text-muted)]'}">
                    ${h.status === 'skipped' ? 'Đã cứu ' : 'Đã mua '}${formatShort(h.amount)}
                  </span>
                </div>
              `).join('')}
            </div>
          </div>
        ` : ''}
      </div>
    </div>
  `;

  body.querySelector('#btn-add-wl').onclick = () => {
    openModal(`
      <h2 class="text-base font-bold mb-4">Thêm vào danh sách Chờ 72 giờ</h2>
      <form id="wl-form" class="space-y-3.5">
        <div>
          <label class="block text-xs font-medium text-[var(--text-secondary)] mb-1">Tên món đồ</label>
          <input id="wl-name" type="text" placeholder="VD: Tai nghe Bluetooth, Giày sneaker..." class="w-full px-3.5 py-2 rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-canvas)] text-sm outline-none" required />
        </div>
        <div>
          <label class="block text-xs font-medium text-[var(--text-secondary)] mb-1">Giá tiền (₫)</label>
          <input id="wl-amt" type="text" placeholder="550k" class="w-full px-3.5 py-2 rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-canvas)] text-sm tnum outline-none" required />
        </div>
        <div class="flex justify-end gap-2 pt-2">
          <button type="button" id="m-cancel" class="px-4 py-2 rounded-xl text-xs font-semibold surface-subtle">Hủy</button>
          <button type="submit" class="px-4 py-2 rounded-xl text-xs font-semibold bg-indigo-600 text-white">Bắt đầu đếm 72h</button>
        </div>
      </form>
    `, (box) => {
      box.querySelector('#m-cancel').onclick = closeModal;
      box.querySelector('#wl-form').onsubmit = (e) => {
        e.preventDefault();
        const name = box.querySelector('#wl-name').value.trim();
        const amount = evalAmountExpr(box.querySelector('#wl-amt').value);
        if (!name || amount <= 0) return;
        state.wishlist.unshift({
          id: uid('wl'), name, amount,
          created_at: Date.now(), remind_at: Date.now() + 72 * 3600000, status: 'waiting'
        });
        saveState();
        closeModal();
        showToast(`Đã thêm "${name}" vào bộ đếm 72 giờ!`, 'success');
        render();
      };
    });
  };

  body.querySelectorAll('[data-wl-skip]').forEach(b => {
    b.onclick = () => {
      const item = state.wishlist.find(x => x.id === b.dataset.wlSkip);
      if (!item) return;
      item.status = 'skipped';
      saveState();
      showToast(`Tuyệt vời! Bạn vừa tiết kiệm được ${formatMoney(item.amount, true)}.`, 'success');
      render();
    };
  });

  body.querySelectorAll('[data-wl-buy]').forEach(b => {
    b.onclick = () => {
      const item = state.wishlist.find(x => x.id === b.dataset.wlBuy);
      if (!item) return;
      item.status = 'bought';
      saveState();
      openTransactionModal(null, { type: 'expense', amount: item.amount, category_id: 'cat_shop', need_want: 'want', note: item.name });
    };
  });
}

function renderGoalsTab(body) {
  body.innerHTML = `
    <div class="surface-card p-5">
      <div class="flex items-center justify-between mb-4">
        <h2 class="text-sm font-bold">Mục tiêu tiết kiệm (${state.goals.length})</h2>
        <button id="btn-add-goal" class="px-3.5 py-2 rounded-xl text-xs font-semibold bg-indigo-600 text-white hover:bg-indigo-700">+ Tạo mục tiêu</button>
      </div>
      ${state.goals.length === 0 ? `
        <div class="py-10 text-center text-xs text-[var(--text-muted)]">Tạo mục tiêu (Laptop, Học phí, Về quê ăn Tết...) để biết mỗi ngày cần để dành bao nhiêu.</div>
      ` : `
        <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
          ${state.goals.map(g => {
            const pct = g.target > 0 ? Math.min(100, Math.round((g.saved / g.target) * 100)) : 0;
            const rem = Math.max(0, g.target - g.saved);
            let perDayText = '';
            if (g.deadline && rem > 0) {
              const days = Math.max(1, diffDays(new Date(g.deadline), new Date()));
              perDayText = `Cần để dành ~${formatShort(Math.ceil(rem / days))}/ngày (còn ${days} ngày)`;
            }
            return `
              <div class="p-4 rounded-xl border border-[var(--border-hairline)]">
                <div class="flex items-start justify-between gap-2">
                  <div>
                    <div class="text-sm font-bold">${escapeHtml(g.name)}</div>
                    <div class="text-[11px] text-[var(--text-muted)] mt-0.5">${perDayText || (rem === 0 ? 'Đã hoàn thành mục tiêu!' : 'Chưa đặt hạn chót')}</div>
                  </div>
                  <button data-del-goal="${g.id}" class="text-[var(--text-muted)] hover:text-rose-500"><i data-lucide="trash-2" class="w-3.5 h-3.5"></i></button>
                </div>
                <div class="mt-3 flex items-center justify-between text-xs tnum mb-1.5">
                  <span class="font-bold text-indigo-600 dark:text-indigo-400">${formatMoney(g.saved)}</span>
                  <span class="text-[var(--text-muted)]">/ ${formatMoney(g.target)} (${pct}%)</span>
                </div>
                <div class="h-2 w-full rounded-full bg-[var(--bg-subtle)] overflow-hidden mb-3">
                  <div class="progress-fill h-full rounded-full ${pct >= 100 ? 'bg-emerald-500' : 'bg-indigo-500'}" style="width:${pct}%"></div>
                </div>
                <button data-topup-goal="${g.id}" class="w-full py-1.5 rounded-lg text-xs font-semibold surface-subtle hover:border-indigo-500/50">+ Nạp thêm tiền vào mục tiêu</button>
              </div>
            `;
          }).join('')}
        </div>
      `}
    </div>
  `;

  body.querySelector('#btn-add-goal').onclick = () => {
    openModal(`
      <h2 class="text-base font-bold mb-4">Tạo mục tiêu tiết kiệm</h2>
      <form id="g-form" class="space-y-3.5">
        <div>
          <label class="block text-xs text-[var(--text-secondary)] mb-1">Tên mục tiêu</label>
          <input id="g-name" type="text" placeholder="VD: Mua Laptop, Quỹ học tiếng Anh" class="w-full px-3.5 py-2 rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-canvas)] text-sm outline-none" required />
        </div>
        <div class="grid grid-cols-2 gap-3">
          <div>
            <label class="block text-xs text-[var(--text-secondary)] mb-1">Số tiền mục tiêu (₫)</label>
            <input id="g-target" type="text" placeholder="5tr" class="w-full px-3.5 py-2 rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-canvas)] text-sm tnum outline-none" required />
          </div>
          <div>
            <label class="block text-xs text-[var(--text-secondary)] mb-1">Hạn hoàn thành</label>
            <input id="g-dead" type="date" class="w-full px-3.5 py-2 rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-canvas)] text-sm outline-none" />
          </div>
        </div>
        <div class="flex justify-end gap-2 pt-2">
          <button type="button" id="m-cancel" class="px-4 py-2 rounded-xl text-xs font-semibold surface-subtle">Hủy</button>
          <button type="submit" class="px-4 py-2 rounded-xl text-xs font-semibold bg-indigo-600 text-white">Tạo mục tiêu</button>
        </div>
      </form>
    `, (box) => {
      box.querySelector('#m-cancel').onclick = closeModal;
      box.querySelector('#g-form').onsubmit = (e) => {
        e.preventDefault();
        const name = box.querySelector('#g-name').value.trim();
        const target = evalAmountExpr(box.querySelector('#g-target').value);
        if (!name || target <= 0) return;
        state.goals.unshift({ id: uid('g'), name, target, saved: 0, deadline: box.querySelector('#g-dead').value });
        saveState();
        closeModal();
        render();
      };
    });
  };

  body.querySelectorAll('[data-topup-goal]').forEach(b => {
    b.onclick = () => {
      const g = state.goals.find(x => x.id === b.dataset.topupGoal);
      if (!g) return;
      openModal(`
        <h2 class="text-base font-bold mb-3">Nạp tiền vào "${escapeHtml(g.name)}"</h2>
        <form id="gt-form" class="space-y-3">
          <input id="gt-amt" type="text" placeholder="VD: 200k" class="w-full px-3.5 py-2.5 rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-canvas)] text-sm font-bold tnum outline-none" required />
          <div class="flex justify-end gap-2">
            <button type="button" id="m-cancel" class="px-4 py-2 rounded-xl text-xs font-semibold surface-subtle">Hủy</button>
            <button type="submit" class="px-4 py-2 rounded-xl text-xs font-semibold bg-indigo-600 text-white">Cập nhật</button>
          </div>
        </form>
      `, (box) => {
        box.querySelector('#m-cancel').onclick = closeModal;
        box.querySelector('#gt-form').onsubmit = (e) => {
          e.preventDefault();
          const amt = evalAmountExpr(box.querySelector('#gt-amt').value);
          if (amt <= 0) return;
          g.saved += amt;
          saveState();
          closeModal();
          showToast(g.saved >= g.target ? `Chúc mừng! Bạn đã đạt mục tiêu "${g.name}"!` : 'Đã cập nhật tiến độ mục tiêu!', 'success');
          render();
        };
      });
    };
  });

  body.querySelectorAll('[data-del-goal]').forEach(b => {
    b.onclick = () => {
      state.goals = state.goals.filter(x => x.id !== b.dataset.delGoal);
      saveState();
      render();
    };
  });
}

function renderRecurringTab(body) {
  const annualCost = state.recurring.reduce((s, r) => s + (r.cycle === 'yearly' ? r.amount : r.amount * 12), 0);
  body.innerHTML = `
    <div class="surface-card p-5">
      <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 mb-4 border-b border-[var(--border-hairline)]">
        <div>
          <h2 class="text-sm font-bold">Hóa đơn định kỳ & Gói đăng ký</h2>
          <p class="text-xs text-[var(--text-muted)] mt-0.5 tnum">Tổng chi ước tính cả năm: <strong class="text-rose-600 dark:text-rose-400">${formatMoney(annualCost)}/năm</strong></p>
        </div>
        <button id="btn-add-rec" class="px-3.5 py-2 rounded-xl text-xs font-semibold bg-indigo-600 text-white hover:bg-indigo-700 self-start sm:self-auto">+ Thêm hóa đơn</button>
      </div>
      ${state.recurring.length === 0 ? `
        <div class="py-10 text-center text-xs text-[var(--text-muted)]">Thêm tiền trọ, 4G, Spotify, Netflix... để theo dõi chi phí cố định hàng năm.</div>
      ` : `
        <div class="space-y-3">
          ${state.recurring.map(r => `
            <div class="p-3.5 rounded-xl border border-[var(--border-hairline)] flex items-center justify-between gap-3">
              <div>
                <div class="text-sm font-semibold">${escapeHtml(r.name)}</div>
                <div class="text-[11px] text-[var(--text-muted)]">Ngày ${r.day} hàng ${r.cycle === 'yearly' ? 'năm' : 'tháng'}</div>
              </div>
              <div class="flex items-center gap-2.5">
                <span class="text-sm font-bold tnum">${formatMoney(r.amount)}</span>
                <button data-log-rec="${r.id}" class="px-2.5 py-1.5 rounded-lg text-xs font-semibold surface-subtle hover:border-indigo-500/50">Ghi chi kỳ này</button>
                <button data-del-rec="${r.id}" class="text-[var(--text-muted)] hover:text-rose-500"><i data-lucide="trash-2" class="w-3.5 h-3.5"></i></button>
              </div>
            </div>
          `).join('')}
        </div>
      `}
    </div>
  `;

  body.querySelector('#btn-add-rec').onclick = () => {
    openModal(`
      <h2 class="text-base font-bold mb-4">Thêm hóa đơn / gói định kỳ</h2>
      <form id="rec-form" class="space-y-3">
        <input id="r-name" type="text" placeholder="VD: Gói 4G, Spotify, Tiền trọ" class="w-full px-3.5 py-2 rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-canvas)] text-sm outline-none" required />
        <div class="grid grid-cols-3 gap-2.5">
          <input id="r-amt" type="text" placeholder="70k" class="px-3 py-2 rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-canvas)] text-sm tnum outline-none" required />
          <select id="r-cycle" class="px-2.5 py-2 rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-canvas)] text-xs outline-none">
            <option value="monthly">Hàng tháng</option>
            <option value="yearly">Hàng năm</option>
          </select>
          <input id="r-day" type="number" min="1" max="31" value="1" class="px-3 py-2 rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-canvas)] text-sm tnum outline-none" />
        </div>
        <div class="flex justify-end gap-2 pt-2">
          <button type="button" id="m-cancel" class="px-4 py-2 rounded-xl text-xs font-semibold surface-subtle">Hủy</button>
          <button type="submit" class="px-4 py-2 rounded-xl text-xs font-semibold bg-indigo-600 text-white">Lưu</button>
        </div>
      </form>
    `, (box) => {
      box.querySelector('#m-cancel').onclick = closeModal;
      box.querySelector('#rec-form').onsubmit = (e) => {
        e.preventDefault();
        const name = box.querySelector('#r-name').value.trim();
        const amount = evalAmountExpr(box.querySelector('#r-amt').value);
        if (!name || amount <= 0) return;
        state.recurring.unshift({
          id: uid('rec'), name, amount,
          cycle: box.querySelector('#r-cycle').value,
          day: Math.max(1, Math.min(31, parseInt(box.querySelector('#r-day').value, 10) || 1)),
          category_id: 'cat_other_exp', last_logged: ''
        });
        saveState();
        closeModal();
        render();
      };
    });
  };

  body.querySelectorAll('[data-log-rec]').forEach(b => {
    b.onclick = () => {
      const r = state.recurring.find(x => x.id === b.dataset.logRec);
      if (!r || !state.wallets[0]) return;
      state.transactions.unshift({
        id: uid('tx'), type: 'expense', amount: r.amount, wallet_id: state.wallets[0].id,
        to_wallet_id: null, category_id: r.category_id || 'cat_other_exp', debt_id: null,
        need_want: 'need', mood: 'neutral', note: r.name, date: toDateTimeStr(new Date())
      });
      saveState();
      showToast(`Đã ghi nhận khoản chi "${r.name}".`, 'success');
      render();
    };
  });

  body.querySelectorAll('[data-del-rec]').forEach(b => {
    b.onclick = () => {
      state.recurring = state.recurring.filter(x => x.id !== b.dataset.delRec);
      saveState();
      render();
    };
  });
}
