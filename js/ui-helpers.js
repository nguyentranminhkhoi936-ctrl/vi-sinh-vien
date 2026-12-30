/* =========================================================================
   4. UI HELPERS: TOASTS, MODALS, THEME, PRIVACY
   ========================================================================= */
function triggerSparkleBurst() {
  if (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const palette = ['#E85535', '#FC5140', '#F0785F', '#F59E0B', '#10B981'];
  const originX = Math.min(window.innerWidth - 48, window.innerWidth - 36);
  const originY = 44;
  for (let i = 0; i < 10; i++) {
    const dot = document.createElement('span');
    dot.className = 'sparkle-particle';
    const angle = (Math.PI * 2 * i) / 10 + (Math.random() * 0.35);
    const dist = 26 + Math.random() * 34;
    dot.style.left = originX + 'px';
    dot.style.top = originY + 'px';
    dot.style.background = palette[i % palette.length];
    dot.style.setProperty('--tx', Math.round(Math.cos(angle) * dist) + 'px');
    dot.style.setProperty('--ty', Math.round(Math.sin(angle) * dist) + 'px');
    document.body.appendChild(dot);
    setTimeout(() => dot.remove(), 680);
  }
}

function animateKpiCounters() {
  if (state.settings.hide_balance) return;
  if (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  document.querySelectorAll('.kpi-count[data-kpi-value]').forEach(el => {
    const target = Number(el.dataset.kpiValue);
    if (!isFinite(target) || target === 0) return;
    const start = Math.round(target * 0.72);
    const duration = 320;
    const t0 = performance.now();
    const step = (now) => {
      const p = Math.min(1, (now - t0) / duration);
      const eased = 1 - Math.pow(1 - p, 3);
      const cur = Math.round(start + (target - start) * eased);
      el.textContent = formatMoney(cur);
      if (p < 1) requestAnimationFrame(step);
      else el.textContent = formatMoney(target);
    };
    requestAnimationFrame(step);
  });
}

function showToast(message, variant = 'info') {
  const root = document.getElementById('toast-root');
  const colors = {
    info: 'bg-[#181A1F] text-white dark:bg-[#2E2E3A] dark:text-[#F2F4F7]',
    success: 'bg-emerald-600 text-white shadow-emerald-600/25',
    warning: 'bg-amber-500 text-white',
    error: 'bg-rose-600 text-white',
  };
  const el = document.createElement('div');
  el.className = `pointer-events-auto px-4 py-3 rounded-2xl shadow-lg text-xs sm:text-sm font-medium flex items-center justify-between gap-3 animate-in ${colors[variant] || colors.info}`;
  el.innerHTML = `<span>${escapeHtml(message)}</span>`;
  root.appendChild(el);
  if (variant === 'success') triggerSparkleBurst();
  setTimeout(() => {
    el.style.opacity = '0';
    el.style.transform = 'translateY(-6px)';
    el.style.transition = 'all 0.2s ease';
    setTimeout(() => el.remove(), 220);
  }, 3600);
}

function openModal(html, onMount) {
  const root = document.getElementById('modal-root');
  const box = document.getElementById('modal-box');
  box.innerHTML = html;
  root.classList.remove('hidden');
  lucide.createIcons();
  if (typeof onMount === 'function') onMount(box);
}

function closeModal() {
  document.getElementById('modal-root').classList.add('hidden');
  document.getElementById('modal-box').innerHTML = '';
}

document.getElementById('modal-root').addEventListener('click', (e) => {
  if (e.target.id === 'modal-root') closeModal();
});

const ACCENT_THEMES = [
  { id: 'coral', name: 'Cam San Hô', type: 'Cơ bản', swatch: 'linear-gradient(135deg, #DF502E 0%, #FC5140 100%)', hex: '#E85535' },
  { id: 'pink', name: 'Hồng Sakura', type: 'Hồng dịu', swatch: 'linear-gradient(135deg, #EC4899 0%, #F472B6 100%)', hex: '#EC4899' },
  { id: 'rose-violet', name: 'Hồng Tím Pastel', type: 'Gradient', swatch: 'linear-gradient(135deg, #F43F5E 0%, #EC4899 50%, #A855F7 100%)', hex: '#EC4899' },
  { id: 'aurora', name: 'Cực Quang Aurora', type: 'Gradient', swatch: 'linear-gradient(135deg, #06B6D4 0%, #6366F1 52%, #EC4899 100%)', hex: '#6366F1' },
  { id: 'sunset', name: 'Hoàng Hôn Cam Hồng', type: 'Gradient', swatch: 'linear-gradient(135deg, #F97316 0%, #EC4899 100%)', hex: '#F97316' },
  { id: 'ocean', name: 'Đại Dương Xanh', type: 'Gradient', swatch: 'linear-gradient(135deg, #06B6D4 0%, #2563EB 100%)', hex: '#0EA5E9' },
  { id: 'emerald', name: 'Ngọc Lục Bảo', type: 'Gradient', swatch: 'linear-gradient(135deg, #10B981 0%, #14B8A6 100%)', hex: '#10B981' },
  { id: 'galaxy', name: 'Tím Thiên Hà', type: 'Gradient', swatch: 'linear-gradient(135deg, #7C3AED 0%, #4F46E5 50%, #06B6D4 100%)', hex: '#8B5CF6' },
  { id: 'amber', name: 'Vàng Mật Ong', type: 'Gradient', swatch: 'linear-gradient(135deg, #F59E0B 0%, #EF4444 100%)', hex: '#F59E0B' },
];

function applyTheme() {
  const isDark = state.settings.theme === 'dark';
  const rootEl = document.documentElement;
  rootEl.classList.toggle('dark', isDark);
  rootEl.setAttribute('data-theme', isDark ? 'dark' : 'light');

  const accentId = state.settings.accent_theme || 'coral';
  const customHex = state.settings.custom_accent ? sanitizeHexColor(state.settings.custom_accent, '') : '';
  if (accentId === 'custom' && customHex) {
    rootEl.removeAttribute('data-accent');
    rootEl.style.setProperty('--accent', customHex);
    rootEl.style.setProperty('--accent-start', customHex);
    rootEl.style.setProperty('--accent-end', customHex);
    rootEl.style.setProperty('--grad-accent', `linear-gradient(135deg, ${customHex} 0%, ${customHex}cc 100%)`);
    rootEl.style.setProperty('--accent-glow', `${customHex}55`);
    rootEl.style.setProperty('--shadow-accent', `0 6px 16px ${customHex}55, inset 1px 1px 2px rgba(255,255,255,0.3)`);
  } else {
    ['--accent', '--accent-start', '--accent-end', '--grad-accent', '--accent-glow', '--shadow-accent'].forEach(v => rootEl.style.removeProperty(v));
    if (accentId === 'coral') rootEl.removeAttribute('data-accent');
    else rootEl.setAttribute('data-accent', accentId);
  }

  const metaTheme = document.querySelector('meta[name="theme-color"]');
  if (metaTheme) {
    const tObj = ACCENT_THEMES.find(t => t.id === accentId);
    metaTheme.setAttribute('content', accentId === 'custom' && customHex ? customHex : (tObj ? tObj.hex : '#E85535'));
  }

  const iconName = isDark ? 'sun' : 'moon';
  ['icon-theme-desk', 'icon-theme-mob'].forEach(id => {
    const el = document.getElementById(id);
    if (el) el.setAttribute('data-lucide', iconName);
  });
  lucide.createIcons();
}

function openThemePaletteModal() {
  const curAccent = state.settings.accent_theme || 'coral';
  const curCustom = state.settings.custom_accent || '#EC4899';
  const soundOn = state.settings.sound_enabled !== false;

  const html = `
    <div class="flex items-center justify-between mb-4">
      <div>
        <h2 class="text-base font-bold">Tùy chỉnh Màu sắc & Gradient</h2>
        <p class="text-[11px] text-[var(--text-secondary)]">Chọn phong cách yêu thích — áp dụng mượt cho cả Sáng & Tối</p>
      </div>
      <button id="m-close" class="p-1.5 rounded-lg hover:bg-[var(--bg-subtle)] text-[var(--text-muted)]"><i data-lucide="x" class="w-4 h-4"></i></button>
    </div>

    <div class="grid grid-cols-2 sm:grid-cols-3 gap-2.5 mb-4">
      ${ACCENT_THEMES.map(t => `
        <button type="button" data-pick-accent="${t.id}" class="p-3 rounded-2xl text-left transition flex items-center gap-2.5 ${curAccent === t.id ? 'surface-card ring-2 ring-violet-500' : 'surface-subtle'}">
          <span class="w-8 h-8 rounded-full shrink-0 shadow-sm border border-white/40" style="background:${t.swatch}"></span>
          <div class="min-w-0">
            <div class="text-xs font-bold truncate">${escapeHtml(t.name)}</div>
            <div class="text-[10px] text-[var(--text-muted)]">${escapeHtml(t.type)}</div>
          </div>
        </button>
      `).join('')}
    </div>

    <!-- Custom Color Picker -->
    <div class="p-3 rounded-2xl surface-subtle flex items-center justify-between gap-3 mb-4">
      <div>
        <div class="text-xs font-semibold">Tự chọn màu bất kỳ</div>
        <div class="text-[11px] text-[var(--text-muted)]">Tạo điểm nhấn riêng theo mã màu bạn thích</div>
      </div>
      <div class="flex items-center gap-2">
        <input id="inp-custom-accent" type="color" value="${escapeHtml(curCustom)}" class="w-9 h-9 rounded-xl cursor-pointer bg-transparent border-0" />
        <button type="button" id="btn-apply-custom-accent" class="px-3 py-1.5 rounded-full text-xs font-semibold bg-indigo-600 text-white">Áp dụng</button>
      </div>
    </div>

    <!-- Quick Sound Toggle -->
    <label class="p-3 rounded-2xl surface-subtle flex items-center justify-between gap-3 cursor-pointer">
      <div class="flex items-center gap-2">
        <i data-lucide="volume-2" class="w-4 h-4 text-[var(--accent)]"></i>
        <div>
          <div class="text-xs font-semibold">Âm thanh tương tác sinh động</div>
          <div class="text-[11px] text-[var(--text-muted)]">Phát hiệu ứng âm thanh khi ghi thu/chi & nuôi thú cưng</div>
        </div>
      </div>
      <input id="chk-quick-sound" type="checkbox" class="w-4 h-4 accent-pink-500 cursor-pointer" ${soundOn ? 'checked' : ''} />
    </label>
  `;

  openModal(html, (box) => {
    box.querySelector('#m-close').onclick = closeModal;
    box.querySelectorAll('[data-pick-accent]').forEach(btn => {
      btn.onclick = () => {
        state.settings.accent_theme = btn.dataset.pickAccent;
        saveState();
        applyTheme();
        if (typeof SoundEngine !== 'undefined') SoundEngine.playClick();
        openThemePaletteModal();
      };
    });
    box.querySelector('#btn-apply-custom-accent').onclick = () => {
      state.settings.accent_theme = 'custom';
      state.settings.custom_accent = sanitizeHexColor(box.querySelector('#inp-custom-accent').value, '#EC4899');
      saveState();
      applyTheme();
      if (typeof SoundEngine !== 'undefined') SoundEngine.playClick();
      showToast('Đã áp dụng màu tùy chỉnh!', 'success');
      closeModal();
    };
    box.querySelector('#chk-quick-sound').onchange = (e) => {
      state.settings.sound_enabled = e.target.checked;
      saveState();
      if (e.target.checked && typeof SoundEngine !== 'undefined') SoundEngine.playPetFeed();
    };
  });
}

function rewardPetForTransaction(txType) {
  if (typeof PetService === 'undefined') return null;
  if (!state.pet) state.pet = PetService.createDefaultPetState();
  const baseXp = txType === 'income' ? 30 : 25;
  const res = PetService.feedPet(state.pet, baseXp, toDateKey(new Date()));
  if (res.evolved) {
    showToast(`🎉 Thú cưng tiến hóa lên Bậc ${res.stage.stage}: ${res.stage.title} (Lv.${res.pet.level})!`, 'success');
  } else if (res.leveledUp) {
    showToast(`⭐ Thú cưng đã lên Cấp ${res.pet.level}! (+${res.gained} XP)`, 'success');
  }
  return res;
}

function applyPrivacyIcons() {
  const hidden = state.settings.hide_balance;
  const iconName = hidden ? 'eye-off' : 'eye';
  ['icon-privacy-desk', 'icon-privacy-mob'].forEach(id => {
    const el = document.getElementById(id);
    if (el) el.setAttribute('data-lucide', iconName);
  });
  const lbl = document.getElementById('label-privacy-desk');
  if (lbl) lbl.textContent = hidden ? 'Đang ẩn' : 'Ẩn số dư';
  lucide.createIcons();
}

function updateStreakBadge() {
  const streak = computeStreak();
  const pill = document.getElementById('streak-pill');
  const cnt = document.getElementById('streak-count');
  if (!pill || !cnt) return;
  if (streak > 0) {
    pill.classList.remove('hidden');
    pill.classList.add('inline-flex');
    cnt.textContent = streak + ' ngày';
  } else {
    pill.classList.add('hidden');
    pill.classList.remove('inline-flex');
  }
}

function destroyCharts() {
  Object.values(chartInstances).forEach(ch => { try { ch.destroy(); } catch {} });
  chartInstances = {};
}
