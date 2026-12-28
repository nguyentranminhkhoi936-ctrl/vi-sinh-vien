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

function applyTheme() {
  const isDark = state.settings.theme === 'dark';
  document.documentElement.classList.toggle('dark', isDark);
  document.documentElement.setAttribute('data-theme', isDark ? 'dark' : 'light');
  const iconName = isDark ? 'sun' : 'moon';
  ['icon-theme-desk', 'icon-theme-mob'].forEach(id => {
    const el = document.getElementById(id);
    if (el) el.setAttribute('data-lucide', iconName);
  });
  lucide.createIcons();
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
