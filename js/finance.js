/* =========================================================================
   3. CORE FINANCIAL ENGINE (Exact Formulas from Master Prompt)
   ========================================================================= */

// 1. Wallet balance: initial + income - expense - transfer_out + transfer_in + adjust(signed) + debt(signed)
function getWalletBalance(walletId) {
  const w = state.wallets.find(x => x.id === walletId);
  if (!w) return 0;
  let bal = Math.round(Number(w.initial_balance) || 0);
  for (const tx of state.transactions) {
    const amt = Math.round(Number(tx.amount) || 0);
    if (tx.type === 'income' && tx.wallet_id === walletId) bal += amt;
    else if (tx.type === 'expense' && tx.wallet_id === walletId) bal -= amt;
    else if (tx.type === 'transfer') {
      if (tx.wallet_id === walletId) bal -= amt;
      if (tx.to_wallet_id === walletId) bal += amt;
    }
    else if (tx.type === 'adjust' && tx.wallet_id === walletId) bal += amt;
    else if (tx.type === 'debt' && tx.wallet_id === walletId) bal += amt;
  }
  return bal;
}

function getTotalBalance() {
  return state.wallets
    .filter(w => !w.exclude_from_total)
    .reduce((sum, w) => sum + getWalletBalance(w.id), 0);
}

// 2. Next Allowance Date (clamping day 31 to 28/29/30 for shorter months)
function getNextAllowanceDate(allowanceDay, refDate = new Date()) {
  const day = Math.max(1, Math.min(31, parseInt(allowanceDay, 10) || 1));
  const today = new Date(refDate.getFullYear(), refDate.getMonth(), refDate.getDate());
  const clampDate = (year, monthIndex, targetDay) => {
    const lastDay = new Date(year, monthIndex + 1, 0).getDate();
    return new Date(year, monthIndex, Math.min(targetDay, lastDay));
  };
  let candidate = clampDate(today.getFullYear(), today.getMonth(), day);
  if (candidate <= today) {
    candidate = clampDate(today.getFullYear(), today.getMonth() + 1, day);
  }
  return candidate;
}

// 3. Safe-to-Spend Daily Budget (Chế độ Chu cấp)
function computeDailyBudget() {
  const today = new Date();
  const todayKey = toDateKey(today);
  const nextDate = getNextAllowanceDate(state.settings.allowance_day, today);
  const daysLeft = Math.max(1, diffDays(nextDate, today));
  const totalBalance = getTotalBalance();
  const spentToday = state.transactions
    .filter(tx => tx.type === 'expense' && tx.date.slice(0, 10) === todayKey)
    .reduce((s, tx) => s + Math.round(Number(tx.amount) || 0), 0);
  const reserve = Math.max(0, Math.round(Number(state.settings.reserve) || 0));
  const available = totalBalance + spentToday - reserve;
  const dailyLimit = Math.max(0, Math.floor(available / daysLeft));
  const remainingToday = dailyLimit - spentToday;
  const endOfMonthMode = state.settings.allowance_amount > 0 && totalBalance > 0 && (totalBalance / state.settings.allowance_amount) < 0.15;

  return {
    nextDate,
    daysLeft,
    totalBalance,
    spentToday,
    reserve,
    dailyLimit,
    remainingToday,
    endOfMonthMode,
  };
}

// 4. Predict Run-Out Date (avgDaily across up to 14 most recent days with expense data)
function computeRunOutDate() {
  const today = new Date();
  const totalBalance = getTotalBalance();
  if (totalBalance <= 0) return { hasData: false, status: 'empty', avgDaily: 0 };

  const cutoff = new Date(today.getFullYear(), today.getMonth(), today.getDate() - 13);
  const cutoffKey = toDateKey(cutoff);
  const recentExpenses = state.transactions.filter(
    tx => tx.type === 'expense' && tx.date.slice(0, 10) >= cutoffKey
  );
  if (recentExpenses.length === 0) return { hasData: false, status: 'nodata', avgDaily: 0 };

  const distinctDays = new Set(recentExpenses.map(tx => tx.date.slice(0, 10)));
  const totalRecent = recentExpenses.reduce((s, tx) => s + Math.round(Number(tx.amount) || 0), 0);
  const avgDaily = Math.round(totalRecent / Math.max(1, distinctDays.size));
  if (avgDaily <= 0) return { hasData: false, status: 'nodata', avgDaily: 0 };

  const daysUntilEmpty = Math.floor(totalBalance / avgDaily);
  const runOut = new Date(today.getFullYear(), today.getMonth(), today.getDate() + daysUntilEmpty);
  const nextAllowance = getNextAllowanceDate(state.settings.allowance_day, today);
  const isDanger = runOut < nextAllowance;

  return {
    hasData: true,
    avgDaily,
    daysUntilEmpty,
    runOutDate: runOut,
    isDanger,
  };
}

// 5. Work Time Conversion
function formatWorkTime(amount) {
  const wage = Math.round(Number(state.settings.hourly_wage) || 0);
  const amt = Math.abs(Math.round(Number(amount) || 0));
  if (wage <= 0 || amt <= 0) return '';
  const hours = amt / wage;
  if (hours < 1) {
    const mins = Math.max(1, Math.round(hours * 60));
    return `${mins} phút làm thêm`;
  }
  return `${hours.toFixed(1).replace(/\.0$/, '').replace('.', ',')} giờ làm thêm`;
}

// 6. Recording Streak
function computeStreak() {
  if (state.transactions.length === 0) return 0;
  const days = new Set(state.transactions.map(t => t.date.slice(0, 10)));
  let streak = 0;
  const cur = new Date();
  // If today not logged yet, check from yesterday
  if (!days.has(toDateKey(cur))) {
    cur.setDate(cur.getDate() - 1);
  }
  while (days.has(toDateKey(cur))) {
    streak++;
    cur.setDate(cur.getDate() - 1);
  }
  return streak;
}

// 7. Debt Remaining Calculator & Settled Sync
function getDebtPaidAmount(debtId) {
  const debt = state.debts.find(d => d.id === debtId);
  if (!debt) return 0;
  // Repayments are stored as debt transactions with debt_id === debtId and is_repayment === true
  return state.transactions
    .filter(tx => tx.type === 'debt' && tx.debt_id === debtId && tx.is_repayment)
    .reduce((s, tx) => s + Math.abs(Math.round(Number(tx.amount) || 0)), 0);
}

function syncDebtSettledStatus(debtId) {
  const debt = state.debts.find(d => d.id === debtId);
  if (!debt) return;
  const paid = getDebtPaidAmount(debtId);
  debt.settled = paid >= debt.amount;
}

// 8. Simplify Debts (Greedy Algorithm — V2)
function simplifyDebts(members, expenses) {
  const balances = {};
  members.forEach(m => { balances[m] = 0; });
  for (const exp of expenses) {
    const amt = Math.round(Number(exp.amount) || 0);
    const parts = (exp.participants || []).filter(p => members.includes(p));
    if (amt <= 0 || parts.length === 0 || !members.includes(exp.paidBy)) continue;
    balances[exp.paidBy] += amt;
    const share = amt / parts.length;
    parts.forEach(p => { balances[p] -= share; });
  }

  const creditors = [];
  const debtors = [];
  Object.entries(balances).forEach(([person, bal]) => {
    const rounded = Math.round(bal);
    if (rounded > 500) creditors.push({ person, amount: rounded });
    else if (rounded < -500) debtors.push({ person, amount: -rounded });
  });

  creditors.sort((a, b) => b.amount - a.amount);
  debtors.sort((a, b) => b.amount - a.amount);

  const transfers = [];
  let i = 0, j = 0;
  while (i < debtors.length && j < creditors.length) {
    const d = debtors[i];
    const c = creditors[j];
    const transferAmt = Math.min(d.amount, c.amount);
    if (transferAmt > 0) {
      transfers.push({ from: d.person, to: c.person, amount: Math.round(transferAmt) });
    }
    d.amount -= transferAmt;
    c.amount -= transferAmt;
    if (d.amount <= 500) i++;
    if (c.amount <= 500) j++;
  }
  return { balances, transfers };
}

// 9. Budget Alert Checker after saving an expense
function checkBudgetAlerts(categoryId, dateStr) {
  const mKey = dateStr.slice(0, 7);
  const monthExp = state.transactions.filter(
    tx => tx.type === 'expense' && tx.date.slice(0, 7) === mKey
  );
  // Category budget check
  const catLimit = Math.round(Number(state.budgets[categoryId]) || 0);
  if (catLimit > 0) {
    const catSpent = monthExp.filter(tx => tx.category_id === categoryId).reduce((s, t) => s + t.amount, 0);
    const pct = Math.round((catSpent / catLimit) * 100);
    const cat = state.categories.find(c => c.id === categoryId);
    if (pct >= 100) {
      showToast(`Vượt ngân sách "${cat ? cat.name : 'Danh mục'}" (${pct}% — ${formatMoney(catSpent, true)} / ${formatMoney(catLimit, true)})`, 'error');
    } else if (pct >= 80) {
      showToast(`Sắp chạm ngưỡng "${cat ? cat.name : 'Danh mục'}" (${pct}%)`, 'warning');
    }
  }
  // Total budget check
  const totalLimit = Math.round(Number(state.settings.total_budget) || 0);
  if (totalLimit > 0) {
    const totalSpent = monthExp.reduce((s, t) => s + t.amount, 0);
    const pct = Math.round((totalSpent / totalLimit) * 100);
    if (pct >= 100) {
      showToast(`Cảnh báo: Đã vượt ngân sách tổng tháng (${pct}%)!`, 'error');
    } else if (pct >= 80) {
      showToast(`Ngân sách tổng tháng đã dùng ${pct}%.`, 'warning');
    }
  }
}

// 10. Natural Language & Bank SMS Parser (V1/V3)
function parseNaturalOrSms(rawText) {
  const text = String(rawText || '').trim();
  if (!text) return null;
  const norm = removeDiacritics(text);

  // Detect type
  let type = 'expense';
  if (/(\+\s*[\d.,]+|nhan tien|chuyen den|luong|chu cap|hoc bong|thuong|hoan tien)/.test(norm) && !/-\s*[\d.,]+/.test(norm)) {
    type = 'income';
  }

  // Extract amount: supports "35k", "1.5tr", "-45,000 VND", "120.000đ"
  let amount = 0;
  const mTr = norm.match(/(\d+(?:[.,]\d+)?)\s*(tr|trieu)\b/);
  const mK = norm.match(/(\d+(?:[.,]\d+)?)\s*k\b/);
  const mVnd = text.match(/[+-]?\s*(\d{1,3}(?:[.,]\d{3})+)\s*(?:vnd|đ|d)?/i);
  if (mTr) {
    amount = Math.round(parseFloat(mTr[1].replace(',', '.')) * 1000000);
  } else if (mK) {
    amount = Math.round(parseFloat(mK[1].replace(',', '.')) * 1000);
  } else if (mVnd) {
    amount = Math.round(Number(mVnd[1].replace(/[.,]/g, '')) || 0);
  } else {
    const plainNum = text.match(/\b(\d{4,9})\b/);
    if (plainNum) amount = Math.round(Number(plainNum[1]) || 0);
  }

  // Guess category
  const rules = [
    { kw: ['tra sua', 'ca phe', 'coffee', 'highlands', 'phuc long', 'katinat', 'mixue'], cat: 'cat_drink', nw: 'want' },
    { kw: ['com', 'pho', 'bun', 'banh mi', 'an trua', 'an toi', 'an sang', 'do an', 'grabfood', 'shopeefood'], cat: 'cat_food', nw: 'need' },
    { kw: ['xang', 'gui xe', 'grab', 'be ', 'xanh sm', 'xe buyt', 'bus'], cat: 'cat_move', nw: 'need' },
    { kw: ['tro', 'tien nha', 'dien', 'nuoc', 'wifi', 'mang'], cat: 'cat_rent', nw: 'need' },
    { kw: ['sach', 'in an', 'photo', 'hoc phi', 'tai lieu', 'khoa hoc'], cat: 'cat_study', nw: 'need' },
    { kw: ['shopee', 'lazada', 'tiktok', 'ao', 'quan', 'giay', 'mua'], cat: 'cat_shop', nw: 'want' },
    { kw: ['phim', 'cgv', 'game', 'karaoke', 'nhau', 'bida'], cat: 'cat_fun', nw: 'want' },
    { kw: ['thuoc', 'kham', 'benh vien', 'nha khoa'], cat: 'cat_health', nw: 'need' },
    { kw: ['chu cap', 'bo me', 'me gui', 'ba gui'], cat: 'cat_allowance', nw: null, forceType: 'income' },
    { kw: ['luong', 'lam them', 'gia su', 'part time', 'freelance'], cat: 'cat_parttime', nw: null, forceType: 'income' },
  ];

  let category_id = type === 'income' ? 'cat_other_inc' : 'cat_other_exp';
  let need_want = type === 'expense' ? 'need' : null;
  for (const r of rules) {
    if (r.kw.some(k => norm.includes(k))) {
      category_id = r.cat;
      need_want = r.nw;
      if (r.forceType) type = r.forceType;
      break;
    }
  }

  // Detect date ("hom qua")
  const dt = new Date();
  if (norm.includes('hom qua')) dt.setDate(dt.getDate() - 1);

  return {
    type,
    amount,
    category_id,
    need_want,
    note: text.slice(0, 100),
    date: toDateTimeStr(dt),
  };
}
