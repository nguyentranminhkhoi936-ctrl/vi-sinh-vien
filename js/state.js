/* =========================================================================
   1. CONSTANTS & STORAGE
   ========================================================================= */
const STORAGE_KEY = 'vi_sinh_vien_web_v1';

const DEFAULT_CATEGORIES = [
  { id: 'cat_food', name: 'Ăn uống', type: 'expense', icon: 'utensils', color: '#F97316' },
  { id: 'cat_drink', name: 'Cà phê & Trà sữa', type: 'expense', icon: 'coffee', color: '#EC4899' },
  { id: 'cat_move', name: 'Di chuyển & Xăng', type: 'expense', icon: 'bike', color: '#0EA5E9' },
  { id: 'cat_rent', name: 'Phòng trọ & Điện nước', type: 'expense', icon: 'home', color: '#6366F1' },
  { id: 'cat_study', name: 'Học tập & Sách', type: 'expense', icon: 'book-open', color: '#8B5CF6' },
  { id: 'cat_shop', name: 'Mua sắm', type: 'expense', icon: 'shopping-bag', color: '#F59E0B' },
  { id: 'cat_fun', name: 'Giải trí & Bạn bè', type: 'expense', icon: 'gamepad-2', color: '#14B8A6' },
  { id: 'cat_health', name: 'Sức khỏe', type: 'expense', icon: 'heart-pulse', color: '#EF4444' },
  { id: 'cat_other_exp', name: 'Chi khác', type: 'expense', icon: 'more-horizontal', color: '#64748B' },
  { id: 'cat_allowance', name: 'Chu cấp gia đình', type: 'income', icon: 'banknote', color: '#16A34A' },
  { id: 'cat_parttime', name: 'Làm thêm', type: 'income', icon: 'briefcase', color: '#10B981' },
  { id: 'cat_scholar', name: 'Học bổng / Thưởng', type: 'income', icon: 'award', color: '#059669' },
  { id: 'cat_other_inc', name: 'Thu khác', type: 'income', icon: 'plus-circle', color: '#22C55E' },
];

const DEFAULT_WALLETS = [
  { id: 'w_cash', name: 'Tiền mặt', icon: 'banknote', color: '#16A34A', initial_balance: 0, exclude_from_total: false },
  { id: 'w_bank', name: 'Ngân hàng', icon: 'landmark', color: '#4F46E5', initial_balance: 0, exclude_from_total: false },
  { id: 'w_ewallet', name: 'Ví điện tử (MoMo/ZaloPay)', icon: 'smartphone', color: '#EC4899', initial_balance: 0, exclude_from_total: false },
];

const DEFAULT_TEMPLATES = [
  { id: 'tpl_1', name: 'Cơm trưa', type: 'expense', amount: 35000, category_id: 'cat_food', need_want: 'need' },
  { id: 'tpl_2', name: 'Trà sữa / Cà phê', type: 'expense', amount: 35000, category_id: 'cat_drink', need_want: 'want' },
  { id: 'tpl_3', name: 'Gửi xe', type: 'expense', amount: 5000, category_id: 'cat_move', need_want: 'need' },
  { id: 'tpl_4', name: 'Đổ xăng', type: 'expense', amount: 50000, category_id: 'cat_move', need_want: 'need' },
];

const MOODS = [
  { id: '', label: 'Không ghi' },
  { id: 'happy', label: 'Vui vẻ' },
  { id: 'neutral', label: 'Bình thường' },
  { id: 'stress', label: 'Áp lực / Stress' },
  { id: 'impulse', label: 'Bốc đồng' },
];

const BANKS_VIETQR = [
  { code: 'VCB', name: 'Vietcombank' },
  { code: 'TCB', name: 'Techcombank' },
  { code: 'MB', name: 'MB Bank' },
  { code: 'BIDV', name: 'BIDV' },
  { code: 'ICB', name: 'VietinBank' },
  { code: 'ACB', name: 'ACB' },
  { code: 'TPB', name: 'TPBank' },
  { code: 'VPB', name: 'VPBank' },
  { code: 'STB', name: 'Sacombank' },
];

function createInitialState() {
  return {
    version: 1,
    settings: {
      onboarding_done: false,
      allowance_amount: 0,
      allowance_day: 1,
      hourly_wage: 0,
      reserve: 0,
      total_budget: 0,
      hide_balance: false,
      theme: 'light',
      bank_code: 'MB',
      bank_account: '',
      bank_owner: '',
      jars_enabled: true,
      accent_theme: 'coral',
      custom_accent: '',
      sound_enabled: true,
      daily_reminder_enabled: false,
      daily_reminder_time: '20:00',
      last_reminded_date: '',
      last_wallet_id: 'w_cash',
      last_backup_at: '',
    },
    wallets: JSON.parse(JSON.stringify(DEFAULT_WALLETS)),
    categories: JSON.parse(JSON.stringify(DEFAULT_CATEGORIES)),
    transactions: [],
    budgets: {}, // { category_id: amount }
    templates: [],
    debts: [], // { id, person, direction: 'lend'|'borrow', amount, due_date, note, settled, created_at }
    wishlist: [], // { id, name, amount, created_at, remind_at, status: 'waiting'|'bought'|'skipped' }
    goals: [], // { id, name, target, saved, deadline }
    recurring: [], // { id, name, amount, cycle: 'monthly'|'yearly', day, category_id, last_logged }
    splitGroup: {
      name: 'Nhóm bạn / Phòng trọ',
      members: [], // ['Minh', 'Lan', 'Hùng']
      expenses: [], // { id, title, amount, paidBy, participants: [], date }
    },
    utilityCalc: {
      rent: 0,
      elecOld: 0, elecNew: 0, elecPrice: 0,
      waterOld: 0, waterNew: 0, waterPrice: 0,
      extra: 0,
      roommates: [
        { id: 'rm_1', name: 'Người 1', days: 0 },
        { id: 'rm_2', name: 'Người 2', days: 0 },
      ],
    },
    sixJars: SixJarsService.createDefaultSixJarsState(),
    pet: typeof PetService !== 'undefined' ? PetService.createDefaultPetState() : { petId: 'kitsune', nickname: '', xp: 0, level: 1, totalFeeds: 0, lastFedDate: '' },
  };
}

let state = loadState();
let currentView = 'dashboard';
let reportMonth = getCurrentMonthKey();
let txFilters = { q: '', type: 'all', wallet: 'all', category: 'all', needWant: 'all', month: getCurrentMonthKey() };
let socialTab = 'debts'; // 'debts' | 'split' | 'utility'
let habitsTab = 'wishlist'; // 'wishlist' | 'goals' | 'recurring'
let jarsMonth = getCurrentMonthKey();
let jarsSubTab = 'history'; // 'history' | 'config'
let jarsFilterId = 'all';
let chartInstances = {};

function loadState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return createInitialState();
    const parsed = JSON.parse(raw);
    const base = createInitialState();
    const mergedState = {
      ...base,
      ...parsed,
      settings: { ...base.settings, ...(parsed.settings || {}) },
      splitGroup: { ...base.splitGroup, ...(parsed.splitGroup || {}) },
      utilityCalc: { ...base.utilityCalc, ...(parsed.utilityCalc || {}) },
      sixJars: {
        ...base.sixJars,
        ...(parsed.sixJars || {}),
        jars: Array.isArray(parsed.sixJars?.jars) && parsed.sixJars.jars.length === 6 ? parsed.sixJars.jars : base.sixJars.jars,
        categoryMap: { ...base.sixJars.categoryMap, ...(parsed.sixJars?.categoryMap || {}) },
        allocations: Array.isArray(parsed.sixJars?.allocations) ? parsed.sixJars.allocations : [],
        transfers: Array.isArray(parsed.sixJars?.transfers) ? parsed.sixJars.transfers : [],
      },
      pet: { ...base.pet, ...(parsed.pet || {}) },
    };
    return sanitizeImportedState(mergedState);
  } catch (e) {
    return createInitialState();
  }
}

function saveState() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch (e) {
    // Ignore storage quota errors in restricted sandboxes
  }
}
