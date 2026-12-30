/* =========================================================================
   14. NAVIGATION, GLOBAL EVENTS & RENDER LOOP
   ========================================================================= */
function navigate(view) {
  currentView = view;
  document.querySelectorAll('.nav-item').forEach(el => {
    el.classList.toggle('active', el.dataset.view === view);
  });
  render();
  window.scrollTo({ top: 0, behavior: 'smooth' });
}

function render() {
  destroyCharts();
  const root = document.getElementById('view-root');
  if (currentView === 'dashboard') renderDashboard(root);
  else if (currentView === 'transactions') renderTransactions(root);
  else if (currentView === 'reports') renderReports(root);
  else if (currentView === 'wallets') renderWallets(root);
  else if (currentView === 'jars') renderJars(root);
  else if (currentView === 'social') renderSocial(root);
  else if (currentView === 'habits') renderHabits(root);
  else if (currentView === 'settings') renderSettings(root);

  const jarsOn = state.settings.jars_enabled !== false;
  ['nav-jars-desk', 'nav-jars-mob'].forEach(id => {
    const el = document.getElementById(id);
    if (el) el.classList.toggle('hidden', !jarsOn);
  });
  if (!jarsOn && currentView === 'jars') { currentView = 'dashboard'; renderDashboard(root); }
  updateStreakBadge();
  applyPrivacyIcons();
  lucide.createIcons();
  animateKpiCounters();
}

// Bind Navigation & Global Buttons
document.querySelectorAll('.nav-item').forEach(btn => {
  btn.addEventListener('click', () => { if (typeof SoundEngine !== 'undefined') SoundEngine.playClick(); navigate(btn.dataset.view); });
});

document.getElementById('btn-sidebar-add').addEventListener('click', () => openTransactionModal());
document.getElementById('btn-mob-add').addEventListener('click', () => openTransactionModal());

function toggleTheme() {
  state.settings.theme = state.settings.theme === 'dark' ? 'light' : 'dark';
  saveState();
  applyTheme();
  if (typeof SoundEngine !== 'undefined') SoundEngine.playClick();
  if (currentView === 'reports') render();
}
document.getElementById('btn-toggle-theme-desk').addEventListener('click', toggleTheme);
document.getElementById('btn-toggle-theme-mob').addEventListener('click', toggleTheme);

const btnPalDesk = document.getElementById('btn-palette-desk');
const btnPalMob = document.getElementById('btn-palette-mob');
if (btnPalDesk) btnPalDesk.addEventListener('click', () => { if (typeof SoundEngine !== 'undefined') SoundEngine.playClick(); openThemePaletteModal(); });
if (btnPalMob) btnPalMob.addEventListener('click', () => { if (typeof SoundEngine !== 'undefined') SoundEngine.playClick(); openThemePaletteModal(); });

function togglePrivacy() {
  state.settings.hide_balance = !state.settings.hide_balance;
  saveState();
  if (typeof SoundEngine !== 'undefined') SoundEngine.playClick();
  applyPrivacyIcons();
  render();
}
document.getElementById('btn-toggle-privacy-desk').addEventListener('click', togglePrivacy);
document.getElementById('btn-toggle-privacy-mob').addEventListener('click', togglePrivacy);

// Keyboard shortcut 'N' for quick transaction, 'Escape' to close modal
document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape') closeModal();
  const tag = (e.target && e.target.tagName) || '';
  if (e.key.toLowerCase() === 'n' && !['INPUT', 'TEXTAREA', 'SELECT'].includes(tag) && document.getElementById('modal-root').classList.contains('hidden')) {
    e.preventDefault();
    openTransactionModal();
  }
});

// Init
applyTheme();
render();
if (typeof ReminderService !== 'undefined') ReminderService.init();
