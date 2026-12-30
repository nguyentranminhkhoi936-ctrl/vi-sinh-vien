/* =========================================================================
   13. VIEW 7: SETTINGS & DATA (CÀI ĐẶT, DANH MỤC, BACKUP JSON / CSV)
   ========================================================================= */
function renderSettings(root) {
  const s = state.settings;
  root.innerHTML = `
    <div class="mb-6">
      <h1 class="text-xl sm:text-2xl font-bold tracking-tight">Cài đặt & Quản lý dữ liệu</h1>
      <p class="text-xs text-[var(--text-secondary)] mt-0.5">Toàn bộ dữ liệu lưu trực tiếp trên trình duyệt của bạn (Local-first)</p>
    </div>

    <div class="grid grid-cols-1 lg:grid-cols-2 gap-6">
      <!-- Allowance & Preferences -->
      <div class="surface-card p-5">
        <h2 class="text-sm font-bold mb-4">Chế độ Chu cấp & Quy đổi giờ làm</h2>
        <form id="set-form" class="space-y-3.5">
          <div class="grid grid-cols-2 gap-3">
            <div>
              <label class="block text-xs text-[var(--text-secondary)] mb-1">Chu cấp hàng tháng (₫)</label>
              <input id="s-allow" type="text" value="${formatNumber(s.allowance_amount)}" class="w-full px-3 py-2 rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-canvas)] text-sm tnum outline-none" />
            </div>
            <div>
              <label class="block text-xs text-[var(--text-secondary)] mb-1">Ngày nhận chu cấp (1–31)</label>
              <input id="s-day" type="number" min="1" max="31" value="${s.allowance_day}" class="w-full px-3 py-2 rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-canvas)] text-sm tnum outline-none" />
            </div>
          </div>
          <div class="grid grid-cols-2 gap-3">
            <div>
              <label class="block text-xs text-[var(--text-secondary)] mb-1">Quỹ dự phòng (₫)</label>
              <input id="s-res" type="text" value="${formatNumber(s.reserve)}" class="w-full px-3 py-2 rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-canvas)] text-sm tnum outline-none" />
            </div>
            <div>
              <label class="block text-xs text-[var(--text-secondary)] mb-1">Lương làm thêm / giờ (₫)</label>
              <input id="s-wage" type="text" value="${formatNumber(s.hourly_wage)}" class="w-full px-3 py-2 rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-canvas)] text-sm tnum outline-none" />
            </div>
          </div>
          <label class="flex items-center justify-between gap-3 p-3 rounded-xl surface-subtle cursor-pointer">
            <div>
              <div class="text-xs font-semibold">Bật module 6 chiếc lọ (6 JARS)</div>
              <div class="text-[11px] text-[var(--text-muted)]">Hiển thị tab 6 chiếc lọ & tự động chia thu nhập</div>
            </div>
            <input id="s-jars-enabled" type="checkbox" class="w-4 h-4 accent-violet-600" ${s.jars_enabled !== false ? 'checked' : ''} />
          </label>
          <button type="submit" class="px-4 py-2 rounded-full text-xs font-semibold bg-indigo-600 text-white hover:bg-indigo-700">Lưu cấu hình</button>
        </form>
      </div>

      <!-- Backup / Restore / Export -->
      <div class="surface-card p-5 flex flex-col justify-between">
        <div>
          <h2 class="text-sm font-bold mb-1">Sao lưu, Khôi phục & Xuất file</h2>
          <p class="text-xs text-[var(--text-muted)] mb-4">Tải bản sao lưu JSON để chuyển thiết bị hoặc xuất CSV mở bằng Excel.</p>
          <div class="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            <button id="btn-export-json" class="py-2.5 px-3 rounded-xl text-xs font-semibold surface-subtle hover:border-indigo-500/50 flex items-center justify-center gap-2">
              <i data-lucide="download" class="w-4 h-4"></i><span>Sao lưu JSON</span>
            </button>
            <label class="py-2.5 px-3 rounded-xl text-xs font-semibold surface-subtle hover:border-indigo-500/50 flex items-center justify-center gap-2 cursor-pointer">
              <i data-lucide="upload" class="w-4 h-4"></i><span>Khôi phục JSON</span>
              <input id="inp-import-json" type="file" accept=".json" class="hidden" />
            </label>
            <button id="btn-export-csv" class="py-2.5 px-3 rounded-xl text-xs font-semibold surface-subtle hover:border-indigo-500/50 flex items-center justify-center gap-2">
              <i data-lucide="file-spreadsheet" class="w-4 h-4"></i><span>Xuất giao dịch CSV</span>
            </button>
            <button id="btn-set-sample" class="py-2.5 px-3 rounded-xl text-xs font-semibold surface-subtle hover:border-indigo-500/50 flex items-center justify-center gap-2">
              <i data-lucide="database" class="w-4 h-4"></i><span>Nạp dữ liệu mẫu</span>
            </button>
          </div>
        </div>
        <div class="pt-4 mt-4 border-t border-[var(--border-hairline)]">
          <button id="btn-reset-all" class="w-full py-2.5 rounded-xl text-xs font-semibold text-rose-600 bg-rose-500/10 hover:bg-rose-500/20">Xóa toàn bộ dữ liệu (Về trạng thái trống)</button>
        </div>
      </div>

      <!-- Daily 20:00 Notification Reminder & Sound Settings (Req 5 & Req 8) -->
      <div class="surface-card p-5 lg:col-span-2">
        <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-4">
          <div>
            <h2 class="text-sm font-bold flex items-center gap-2">
              <i data-lucide="bell-ring" class="w-4 h-4 text-[var(--accent)]"></i>
              <span>Nhắc ghi chi tiêu mỗi tối (20:00) & Âm thanh tương tác</span>
            </h2>
            <p class="text-xs text-[var(--text-muted)] mt-0.5">Tự động gửi thông báo ra màn hình điện thoại nếu hôm đó bạn chưa ghi khoản thu/chi nào.</p>
          </div>
          <span class="px-2.5 py-1 rounded-full text-[11px] font-semibold surface-subtle self-start sm:self-auto">
            Quyền thông báo: ${(() => {
              const perm = typeof ReminderService !== 'undefined' ? ReminderService.getPermissionStatus() : 'default';
              return perm === 'granted' ? 'Đã bật ✓' : (perm === 'denied' ? 'Đang bị chặn' : 'Chưa cấp quyền');
            })()}
          </span>
        </div>

        <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div class="space-y-3">
            <label class="flex items-center justify-between gap-3 p-3 rounded-xl surface-subtle cursor-pointer">
              <div>
                <div class="text-xs font-semibold">Bật nhắc ghi chi tiêu hàng ngày</div>
                <div class="text-[11px] text-[var(--text-muted)]">Chỉ nhắc khi trong ngày chưa có giao dịch nào</div>
              </div>
              <input id="s-rem-enabled" type="checkbox" class="w-4 h-4 accent-pink-500 cursor-pointer" ${s.daily_reminder_enabled ? 'checked' : ''} />
            </label>
            <div class="flex items-center justify-between gap-3 p-3 rounded-xl surface-subtle">
              <div class="text-xs font-semibold">Giờ nhắc hàng ngày</div>
              <input id="s-rem-time" type="time" value="${escapeHtml(s.daily_reminder_time || '20:00')}" class="px-3 py-1.5 rounded-xl text-xs font-bold tnum outline-none" />
            </div>
            <label class="flex items-center justify-between gap-3 p-3 rounded-xl surface-subtle cursor-pointer">
              <div>
                <div class="text-xs font-semibold">Âm thanh tương tác sinh động</div>
                <div class="text-[11px] text-[var(--text-muted)]">Phát tiếng ting ting khi ghi thu/chi & nuôi thú cưng</div>
              </div>
              <input id="s-sound-enabled" type="checkbox" class="w-4 h-4 accent-pink-500 cursor-pointer" ${s.sound_enabled !== false ? 'checked' : ''} />
            </label>
          </div>

          <div class="flex flex-col justify-between gap-2.5 p-3.5 rounded-2xl surface-subtle">
            <div class="text-xs text-[var(--text-secondary)] leading-relaxed">
              <strong>Lưu ý trên điện thoại (Android / iOS):</strong> Bấm nút bên dưới để cấp quyền thông báo cho PWA. Để đảm bảo chuông nhắc <strong>không bao giờ bỏ sót</strong> kể cả khi đóng hẳn trình duyệt, bạn có thể tải thêm lịch nhắc 20:00 hằng ngày (<code>.ics</code>) về Lịch điện thoại.
            </div>
            <div class="flex flex-wrap items-center gap-2 pt-1">
              <button type="button" id="btn-req-notif" class="px-3.5 py-2 rounded-full text-xs font-semibold bg-indigo-600 text-white flex items-center gap-1.5">
                <i data-lucide="bell" class="w-3.5 h-3.5"></i><span>Bật quyền thông báo</span>
              </button>
              <button type="button" id="btn-test-notif" class="px-3.5 py-2 rounded-full text-xs font-semibold surface-subtle flex items-center gap-1.5">
                <i data-lucide="send" class="w-3.5 h-3.5"></i><span>Gửi thử ngay</span>
              </button>
              <button type="button" id="btn-dl-ics" class="px-3.5 py-2 rounded-full text-xs font-semibold surface-subtle flex items-center gap-1.5">
                <i data-lucide="calendar-plus" class="w-3.5 h-3.5"></i><span>Tải lịch 20:00 (.ics)</span>
              </button>
            </div>
          </div>
        </div>
      </div>

      <!-- Custom Categories -->
      <div class="surface-card p-5 lg:col-span-2">
        <div class="flex items-center justify-between mb-4">
          <h2 class="text-sm font-bold">Quản lý danh mục (${state.categories.length})</h2>
          <button id="btn-add-cat" class="px-3 py-1.5 rounded-xl text-xs font-semibold bg-indigo-600 text-white hover:bg-indigo-700">+ Thêm danh mục</button>
        </div>
        <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
          ${state.categories.map(c => `
            <div class="p-2.5 rounded-xl border border-[var(--border-hairline)] flex items-center justify-between">
              <div class="flex items-center gap-2 min-w-0">
                <span class="w-7 h-7 rounded-lg flex items-center justify-center text-white shrink-0" style="background:${c.color}">
                  <i data-lucide="${c.icon}" class="w-3.5 h-3.5"></i>
                </span>
                <div class="truncate">
                  <div class="text-xs font-semibold truncate">${escapeHtml(c.name)}</div>
                  <div class="text-[10px] text-[var(--text-muted)]">${c.type === 'expense' ? 'Chi tiêu' : 'Thu nhập'}</div>
                </div>
              </div>
              <button data-del-cat="${c.id}" class="p-1 text-[var(--text-muted)] hover:text-rose-500"><i data-lucide="trash-2" class="w-3.5 h-3.5"></i></button>
            </div>
          `).join('')}
        </div>
      </div>
    </div>
  `;

  root.querySelector('#set-form').onsubmit = (e) => {
    e.preventDefault();
    state.settings.allowance_amount = Math.max(0, evalAmountExpr(root.querySelector('#s-allow').value));
    state.settings.allowance_day = Math.max(1, Math.min(31, parseInt(root.querySelector('#s-day').value, 10) || 5));
    state.settings.reserve = Math.max(0, evalAmountExpr(root.querySelector('#s-res').value));
    state.settings.hourly_wage = Math.max(1000, evalAmountExpr(root.querySelector('#s-wage').value) || 25000);
    const jarsCb = root.querySelector('#s-jars-enabled');
    if (jarsCb) state.settings.jars_enabled = jarsCb.checked;
    saveState();
    showToast('Đã lưu cấu hình cá nhân.', 'success');
    render();
  };

  root.querySelector('#btn-export-json').onclick = () => {
    state.settings.last_backup_at = toDateKey();
    saveState();
    downloadFile(`vi-sinh-vien-backup-${toDateKey()}.json`, JSON.stringify(state, null, 2), 'application/json');
    showToast('Đã tải xuống file sao lưu JSON.', 'success');
  };

  root.querySelector('#inp-import-json').onchange = (e) => {
    const file = e.target.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const parsed = JSON.parse(reader.result);
        if (!Array.isArray(parsed.wallets) || !Array.isArray(parsed.transactions)) throw new Error('Invalid');
        state = sanitizeImportedState({ ...createInitialState(), ...parsed });
        saveState();
        applyTheme();
        showToast('Khôi phục dữ liệu thành công!', 'success');
        render();
      } catch {
        showToast('File JSON không hợp lệ.', 'error');
      }
    };
    reader.readAsText(file);
  };

  root.querySelector('#btn-export-csv').onclick = () => {
    const headers = ['Ngày giờ', 'Loại', 'Số tiền (VND)', 'Danh mục', 'Ví', 'Cần/Muốn', 'Ghi chú'];
    const rows = state.transactions.map(t => {
      const cat = state.categories.find(c => c.id === t.category_id);
      const w = state.wallets.find(x => x.id === t.wallet_id);
      return [t.date, t.type, t.amount, cat ? cat.name : '', w ? w.name : '', t.need_want || '', t.note || '']
        .map(sanitizeCsvCell).join(',');
    });
    downloadFile(`vi-sinh-vien-${toDateKey()}.csv`, '\uFEFF' + headers.join(',') + '\n' + rows.join('\n'), 'text/csv;charset=utf-8');
    showToast('Đã xuất file CSV thành công.', 'success');
  };

  root.querySelector('#btn-set-sample').onclick = () => {
    openModal(`
      <h2 class="text-base font-bold mb-2">Nạp dữ liệu mẫu dùng thử?</h2>
      <p class="text-xs text-[var(--text-secondary)] mb-4">Thao tác này sẽ ghi đè dữ liệu hiện tại bằng bộ giao dịch mẫu để bạn xem thử biểu đồ và các tính năng. Nếu đang có dữ liệu thật, hãy Sao lưu JSON trước.</p>
      <div class="flex justify-end gap-2">
        <button id="m-cancel" class="px-4 py-2 rounded-full text-xs font-semibold surface-subtle">Hủy</button>
        <button id="m-confirm-sample" class="px-4 py-2 rounded-full text-xs font-semibold bg-indigo-600 text-white">Xác nhận nạp mẫu</button>
      </div>
    `, (box) => {
      box.querySelector('#m-cancel').onclick = closeModal;
      box.querySelector('#m-confirm-sample').onclick = () => { closeModal(); loadSampleStudentData(); };
    });
  };

  root.querySelector('#btn-reset-all').onclick = () => {
    openModal(`
      <h2 class="text-base font-bold text-rose-600 mb-2">Xóa toàn bộ dữ liệu?</h2>
      <p class="text-xs text-[var(--text-secondary)] mb-4">Thao tác này sẽ xóa sạch toàn bộ giao dịch, ví, sổ nợ và mục tiêu về trạng thái trống ban đầu. Bạn nên sao lưu JSON trước khi xóa.</p>
      <div class="flex justify-end gap-2">
        <button id="m-cancel" class="px-4 py-2 rounded-xl text-xs font-semibold surface-subtle">Hủy</button>
        <button id="m-confirm-reset" class="px-4 py-2 rounded-xl text-xs font-semibold bg-rose-600 text-white">Xác nhận xóa sạch</button>
      </div>
    `, (box) => {
      box.querySelector('#m-cancel').onclick = closeModal;
      box.querySelector('#m-confirm-reset').onclick = () => {
        const keepTheme = state.settings.theme;
        state = createInitialState();
        state.settings.theme = keepTheme;
        saveState();
        closeModal();
        showToast('Đã đặt lại dữ liệu về trạng thái trống.', 'info');
        render();
      };
    });
  };

  root.querySelector('#btn-add-cat').onclick = () => {
    openModal(`
      <h2 class="text-base font-bold mb-4">Thêm danh mục mới</h2>
      <form id="cat-form" class="space-y-3">
        <input id="c-name" type="text" placeholder="Tên danh mục (VD: Thể thao, Thú cưng)" class="w-full px-3.5 py-2 rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-canvas)] text-sm outline-none" required />
        <div class="grid grid-cols-2 gap-3">
          <select id="c-type" class="px-3 py-2 rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-canvas)] text-xs outline-none">
            <option value="expense">Chi tiêu</option>
            <option value="income">Thu nhập</option>
          </select>
          <input id="c-color" type="color" value="#6366F1" class="w-full h-9 rounded-xl border border-[var(--border-hairline)] bg-transparent cursor-pointer" />
        </div>
        <div class="flex justify-end gap-2 pt-2">
          <button type="button" id="m-cancel" class="px-4 py-2 rounded-xl text-xs font-semibold surface-subtle">Hủy</button>
          <button type="submit" class="px-4 py-2 rounded-xl text-xs font-semibold bg-indigo-600 text-white">Thêm</button>
        </div>
      </form>
    `, (box) => {
      box.querySelector('#m-cancel').onclick = closeModal;
      box.querySelector('#cat-form').onsubmit = (e) => {
        e.preventDefault();
        const name = box.querySelector('#c-name').value.trim();
        if (!name) return;
        state.categories.push({
          id: uid('cat'), name, type: box.querySelector('#c-type').value,
          icon: 'tag', color: box.querySelector('#c-color').value
        });
        saveState();
        closeModal();
        showToast(`Đã thêm danh mục "${name}".`, 'success');
        render();
      };
    });
  };

  const remCb = root.querySelector('#s-rem-enabled');
  if (remCb) remCb.onchange = async () => {
    state.settings.daily_reminder_enabled = remCb.checked;
    saveState();
    if (remCb.checked && typeof ReminderService !== 'undefined' && ReminderService.getPermissionStatus() === 'default') {
      await ReminderService.requestPermission();
      render();
    } else {
      showToast(remCb.checked ? 'Đã bật nhắc ghi chi tiêu lúc ' + (state.settings.daily_reminder_time || '20:00') : 'Đã tắt nhắc ghi chi tiêu.', 'info');
    }
  };
  const remTime = root.querySelector('#s-rem-time');
  if (remTime) remTime.onchange = () => {
    state.settings.daily_reminder_time = remTime.value || '20:00';
    state.settings.last_reminded_date = '';
    saveState();
    showToast('Đã đổi giờ nhắc hằng ngày sang ' + state.settings.daily_reminder_time, 'success');
  };
  const sndCb = root.querySelector('#s-sound-enabled');
  if (sndCb) sndCb.onchange = () => {
    state.settings.sound_enabled = sndCb.checked;
    saveState();
    if (sndCb.checked && typeof SoundEngine !== 'undefined') SoundEngine.playExpense();
    showToast(sndCb.checked ? 'Đã bật âm thanh tương tác.' : 'Đã tắt âm thanh tương tác.', 'info');
  };
  const btnReqNotif = root.querySelector('#btn-req-notif');
  if (btnReqNotif) btnReqNotif.onclick = async () => {
    if (typeof ReminderService !== 'undefined') {
      await ReminderService.requestPermission();
      render();
    }
  };
  const btnTestNotif = root.querySelector('#btn-test-notif');
  if (btnTestNotif) btnTestNotif.onclick = async () => {
    if (typeof ReminderService !== 'undefined') {
      if (ReminderService.getPermissionStatus() !== 'granted') {
        await ReminderService.requestPermission();
      }
      const ok = await ReminderService.fireNotification('Ví Sinh Viên — Thông báo thử 20:00', 'Đừng quên ghi nhanh chi tiêu hôm nay để chia 6 hũ và cho thú cưng ăn +25 XP nhé!');
      if (typeof SoundEngine !== 'undefined') SoundEngine.playPetFeed();
      showToast(ok ? 'Đã gửi thông báo thử ra màn hình thiết bị!' : 'Trình duyệt chưa cấp quyền thông báo hệ thống.', ok ? 'success' : 'warning');
    }
  };
  const btnDlIcs = root.querySelector('#btn-dl-ics');
  if (btnDlIcs) btnDlIcs.onclick = () => {
    if (typeof ReminderService !== 'undefined') ReminderService.downloadDailyIcsReminder();
  };

  root.querySelectorAll('[data-del-cat]').forEach(b => {
    b.onclick = () => {
      const cid = b.dataset.delCat;
      if (state.transactions.some(t => t.category_id === cid)) {
        showToast('Không thể xóa danh mục đã có giao dịch.', 'error');
        return;
      }
      state.categories = state.categories.filter(c => c.id !== cid);
      saveState();
      showToast('Đã xóa danh mục.', 'info');
      render();
    };
  });
}

function downloadFile(filename, content, mime) {
  const blob = new Blob([content], { type: mime });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

function copyText(text) {
  if (navigator.clipboard && navigator.clipboard.writeText) {
    navigator.clipboard.writeText(text).catch(() => fallbackCopy(text));
  } else {
    fallbackCopy(text);
  }
}

function fallbackCopy(text) {
  const ta = document.createElement('textarea');
  ta.value = text;
  ta.style.position = 'fixed';
  ta.style.opacity = '0';
  document.body.appendChild(ta);
  ta.select();
  try { document.execCommand('copy'); } catch {}
  ta.remove();
}
