/* =========================================================================
   5. SAMPLE DATA LOADER (Opt-in Only — Zero-State by Default)
   ========================================================================= */
function loadSampleStudentData() {
  const now = new Date();
  const dayStr = (offsetDays, time = '12:15') => {
    const d = new Date(now.getFullYear(), now.getMonth(), now.getDate() - offsetDays);
    return `${toDateKey(d)} ${time}`;
  };
  state.settings.onboarding_done = true;
  state.settings.allowance_amount = 4000000;
  state.settings.allowance_day = 5;
  state.settings.hourly_wage = 28000;
  state.settings.reserve = 500000;
  state.settings.total_budget = 3500000;

  state.wallets = [
    { id: 'w_cash', name: 'Tiền mặt', icon: 'banknote', color: '#16A34A', initial_balance: 450000, exclude_from_total: false },
    { id: 'w_bank', name: 'Ngân hàng MB', icon: 'landmark', color: '#4F46E5', initial_balance: 1850000, exclude_from_total: false },
    { id: 'w_ewallet', name: 'Ví MoMo', icon: 'smartphone', color: '#EC4899', initial_balance: 320000, exclude_from_total: false },
  ];
  state.budgets = {
    cat_food: 1500000,
    cat_drink: 350000,
    cat_move: 300000,
    cat_fun: 400000,
  };
  state.transactions = [
    { id: uid('tx'), type: 'income', amount: 4000000, wallet_id: 'w_bank', to_wallet_id: null, category_id: 'cat_allowance', debt_id: null, need_want: null, mood: 'happy', note: 'Chu cấp tháng này từ bố mẹ', date: dayStr(12, '09:00') },
    { id: uid('tx'), type: 'income', amount: 1200000, wallet_id: 'w_bank', to_wallet_id: null, category_id: 'cat_parttime', debt_id: null, need_want: null, mood: 'happy', note: 'Lương gia sư tuần 1-2', date: dayStr(6, '18:30') },
    { id: uid('tx'), type: 'expense', amount: 1650000, wallet_id: 'w_bank', to_wallet_id: null, category_id: 'cat_rent', debt_id: null, need_want: 'need', mood: 'neutral', note: 'Tiền phòng trọ + điện nước', date: dayStr(10, '10:00') },
    { id: uid('tx'), type: 'expense', amount: 120000, wallet_id: 'w_cash', to_wallet_id: null, category_id: 'cat_study', debt_id: null, need_want: 'need', mood: 'neutral', note: 'In giáo trình & tài liệu ôn thi', date: dayStr(8, '14:20') },
    { id: uid('tx'), type: 'expense', amount: 55000, wallet_id: 'w_ewallet', to_wallet_id: null, category_id: 'cat_drink', debt_id: null, need_want: 'want', mood: 'stress', note: 'Trà sữa chạy deadline đồ án', date: dayStr(4, '21:10') },
    { id: uid('tx'), type: 'expense', amount: 65000, wallet_id: 'w_cash', to_wallet_id: null, category_id: 'cat_move', debt_id: null, need_want: 'need', mood: 'neutral', note: 'Đổ xăng đầy bình', date: dayStr(3, '07:45') },
    { id: uid('tx'), type: 'expense', amount: 180000, wallet_id: 'w_ewallet', to_wallet_id: null, category_id: 'cat_fun', debt_id: null, need_want: 'want', mood: 'happy', note: 'Xem phim cuối tuần cùng nhóm', date: dayStr(2, '19:40') },
    { id: uid('tx'), type: 'expense', amount: 40000, wallet_id: 'w_cash', to_wallet_id: null, category_id: 'cat_food', debt_id: null, need_want: 'need', mood: 'neutral', note: 'Cơm tấm sườn bì chả', date: dayStr(1, '12:05') },
    { id: uid('tx'), type: 'expense', amount: 35000, wallet_id: 'w_ewallet', to_wallet_id: null, category_id: 'cat_food', debt_id: null, need_want: 'need', mood: 'neutral', note: 'Bún bò Huế sáng nay', date: dayStr(0, '08:15') },
    { id: uid('tx'), type: 'expense', amount: 32000, wallet_id: 'w_ewallet', to_wallet_id: null, category_id: 'cat_drink', debt_id: null, need_want: 'want', mood: 'happy', note: 'Cà phê sữa đá', date: dayStr(0, '09:30') },
  ];
  state.debts = [
    { id: 'debt_demo_1', person: 'Minh Khoa', direction: 'lend', amount: 200000, due_date: toDateKey(new Date(now.getFullYear(), now.getMonth(), now.getDate() + 5)), note: 'Ứng tiền đi ăn lẩu nhóm', settled: false, created_at: dayStr(2, '20:00') },
  ];
  state.wishlist = [
    { id: 'wl_demo_1', name: 'Bàn phím cơ Keychron K2', amount: 1450000, created_at: Date.now() - 28 * 3600000, remind_at: Date.now() + 44 * 3600000, status: 'waiting' },
    { id: 'wl_demo_2', name: 'Áo khoác bomber local brand', amount: 420000, created_at: Date.now() - 90 * 3600000, remind_at: Date.now() - 18 * 3600000, status: 'skipped' },
  ];
  state.goals = [
    { id: 'g_demo_1', name: 'Quỹ dự phòng Laptop mới', target: 5000000, saved: 1250000, deadline: '2027-06-01' },
  ];
  state.recurring = [
    { id: 'rec_1', name: 'Gói 4G sinh viên', amount: 70000, cycle: 'monthly', day: 1, category_id: 'cat_other_exp', last_logged: '' },
    { id: 'rec_2', name: 'Spotify Student', amount: 29500, cycle: 'monthly', day: 15, category_id: 'cat_fun', last_logged: '' },
  ];
  state.splitGroup = {
    name: 'Đi ăn lẩu cuối tuần',
    members: ['Bạn', 'Minh', 'Lan', 'Huy'],
    expenses: [
      { id: 'sp_1', title: 'Nồi lẩu & đồ nhúng', amount: 520000, paidBy: 'Bạn', participants: ['Bạn', 'Minh', 'Lan', 'Huy'], date: toDateKey(now) },
      { id: 'sp_2', title: 'Trà đào & nước ngọt', amount: 120000, paidBy: 'Lan', participants: ['Bạn', 'Minh', 'Lan', 'Huy'], date: toDateKey(now) },
    ],
  };
  // Seed 6 Jars allocations for sample incomes
  state.sixJars = SixJarsService.createDefaultSixJarsState();
  state.transactions.filter(t => t.type === 'income').forEach(inc => {
    state.sixJars.allocations.push({
      id: uid('jalloc'),
      tx_id: inc.id,
      amount: inc.amount,
      date: inc.date,
      note: inc.note || 'Phân bổ thu nhập',
      splits: SixJarsService.allocateIncome(inc.amount, state.sixJars.jars),
    });
  });
  saveState();
  showToast('Đã nạp dữ liệu mẫu sinh viên để bạn trải nghiệm!', 'success');
  render();
}
