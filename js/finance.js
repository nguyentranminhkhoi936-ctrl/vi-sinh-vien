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

// 2B. Compute spendable balance strictly from the 5 non-LTSS jars (excluding Long-Term Savings LTSS)
function getSpendableBalanceExcludingLTSS(monthKey = getCurrentMonthKey()) {
  const totalBalance = getTotalBalance();
  if (typeof SixJarsService === 'undefined' || !state.sixJars) {
    return { totalBalance, ltssRemaining: 0, spendableBalance: totalBalance, jarSummary: null };
  }
  const jarSummary = SixJarsService.computeMonthJarSummary({
    monthKey,
    jars: state.sixJars.jars,
    transactions: state.transactions,
    allocations: state.sixJars.allocations,
    transfers: state.sixJars.transfers,
    categoryMap: state.sixJars.categoryMap,
  });
  const ltssItem = jarSummary.jars.find(x => x.jar.id === 'LTSS');
  const ltssRemaining = ltssItem ? Math.max(0, Math.round(ltssItem.remaining)) : 0;
  const nonLtssJarSum = jarSummary.jars
    .filter(x => x.jar.id !== 'LTSS')
    .reduce((s, x) => s + Math.max(0, Math.round(x.remaining)), 0);
  // If user has 6-jar allocations, base spendable strictly on 5 non-LTSS jars (totalBalance minus LTSS)
  const hasJarFunds = jarSummary.jars.some(x => x.available > 0);
  const spendableBalance = hasJarFunds
    ? Math.max(0, Math.min(totalBalance, totalBalance - ltssRemaining))
    : totalBalance;
  return { totalBalance, ltssRemaining, nonLtssJarSum, spendableBalance, jarSummary };
}

// 3. Safe-to-Spend Daily Budget (Chế độ Chu cấp — tính từ 5 hũ còn lại ngoài hũ Tiết kiệm LTSS)
function computeDailyBudget() {
  const today = new Date();
  const todayKey = toDateKey(today);
  const nextDate = getNextAllowanceDate(state.settings.allowance_day, today);
  const daysLeft = Math.max(1, diffDays(nextDate, today));
  const { totalBalance, ltssRemaining, spendableBalance } = getSpendableBalanceExcludingLTSS();
  const spentToday = state.transactions
    .filter(tx => {
      if (tx.type !== 'expense' || tx.date.slice(0, 10) !== todayKey) return false;
      const jId = typeof SixJarsService !== 'undefined' ? SixJarsService.resolveExpenseJarId(tx, state.sixJars?.categoryMap) : null;
      return jId !== 'LTSS';
    })
    .reduce((s, tx) => s + Math.round(Number(tx.amount) || 0), 0);
  const reserve = Math.max(0, Math.round(Number(state.settings.reserve) || 0));
  const available = spendableBalance + spentToday - reserve;
  const dailyLimit = Math.max(0, Math.floor(available / daysLeft));
  const remainingToday = dailyLimit - spentToday;
  const endOfMonthMode = state.settings.allowance_amount > 0 && spendableBalance > 0 && (spendableBalance / state.settings.allowance_amount) < 0.15;

  return {
    nextDate,
    daysLeft,
    totalBalance,
    ltssRemaining,
    spendableBalance,
    spentToday,
    reserve,
    dailyLimit,
    remainingToday,
    endOfMonthMode,
  };
}

// 4. Predict Run-Out Date (tính từ 5 hũ còn lại ngoài hũ LTSS)
function computeRunOutDate() {
  const today = new Date();
  const { spendableBalance } = getSpendableBalanceExcludingLTSS();
  if (spendableBalance <= 0) return { hasData: false, status: 'empty', avgDaily: 0 };

  const cutoff = new Date(today.getFullYear(), today.getMonth(), today.getDate() - 13);
  const cutoffKey = toDateKey(cutoff);
  const recentExpenses = state.transactions.filter(tx => {
    if (tx.type !== 'expense' || tx.date.slice(0, 10) < cutoffKey) return false;
    const jId = typeof SixJarsService !== 'undefined' ? SixJarsService.resolveExpenseJarId(tx, state.sixJars?.categoryMap) : null;
    return jId !== 'LTSS';
  });
  if (recentExpenses.length === 0) return { hasData: false, status: 'nodata', avgDaily: 0 };

  const distinctDays = new Set(recentExpenses.map(tx => tx.date.slice(0, 10)));
  const totalRecent = recentExpenses.reduce((s, tx) => s + Math.round(Number(tx.amount) || 0), 0);
  const avgDaily = Math.round(totalRecent / Math.max(1, distinctDays.size));
  if (avgDaily <= 0) return { hasData: false, status: 'nodata', avgDaily: 0 };

  const daysUntilEmpty = Math.floor(spendableBalance / avgDaily);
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


// 11. Super-Fast Quick-Log Parser ("trà sữa - 30000 - nec", "lương + 2tr - ngân hàng")
const JAR_TOKEN_ALIASES = {
  nec: 'NEC', 'thiet yeu': 'NEC', 'thietyeu': 'NEC',
  ltss: 'LTSS', 'tiet kiem': 'LTSS', 'tietkiem': 'LTSS', 'tk': 'LTSS',
  edu: 'EDU', 'hoc tap': 'EDU', 'hoctap': 'EDU', 'giao duc': 'EDU', 'giaoduc': 'EDU',
  play: 'PLAY', 'huong thu': 'PLAY', 'huongthu': 'PLAY', 'choi': 'PLAY',
  ffa: 'FFA', 'dau tu': 'FFA', 'dautu': 'FFA', 'tu do': 'FFA',
  give: 'GIVE', 'cho di': 'GIVE', 'chodi': 'GIVE', 'tu thien': 'GIVE',
};

function parseQuickTransaction(rawText) {
  const text = String(rawText || '').trim();
  if (!text) return null;

  // Check explicit income markers: leading "+" or " + " separator or income keywords without "-" separator
  const hasPlusSep = /(?:^\+|\s\+\s)/.test(text);
  // Split by "-" or "/" or "|" when used as structured delimiters
  const parts = text.split(/\s*[-|/;]\s*/).map(s => s.trim()).filter(Boolean);

  let explicitJarId = null;
  let explicitWalletId = null;
  let amount = 0;
  const noteParts = [];

  for (const part of parts) {
    const normPart = removeDiacritics(part).replace(/^\+/, '').trim();
    // 1. Check if token is a Jar ID / alias
    if (!explicitJarId && JAR_TOKEN_ALIASES[normPart]) {
      explicitJarId = JAR_TOKEN_ALIASES[normPart];
      continue;
    }
    // 2. Check if token is a Wallet name / shortcut
    if (!explicitWalletId && typeof state !== 'undefined' && Array.isArray(state.wallets)) {
      const matchedWallet = state.wallets.find(w => {
        const wn = removeDiacritics(w.name);
        return wn === normPart || wn.includes(normPart) && normPart.length >= 2 ||
          (normPart === 'tm' && w.id === 'w_cash') ||
          (normPart === 'nh' && w.id === 'w_bank') ||
          ((normPart === 'momo' || normPart === 'zalopay' || normPart === 'ewallet') && w.id === 'w_ewallet');
      });
      if (matchedWallet) {
        explicitWalletId = matchedWallet.id;
        continue;
      }
    }
    // 3. Check if token is a pure amount/expression (e.g. "30000", "30k", "1.5tr", "30.000đ", "25k+10k")
    if (amount === 0 && /^[+]?[\d.,\s]+(?:k|tr|trieu|d|đ|vnd)?(?:\s*[+\-*/]\s*[\d.,\s]+(?:k|tr|trieu)?)*$/i.test(part)) {
      const normAmt = normPart.replace(/\s*(vnd|d)/g, '').replace(/trieu/g, 'tr').trim();
      const mTr = normAmt.match(/^(\d+(?:[.,]\d+)?)\s*tr$/);
      if (mTr) {
        amount = Math.round(parseFloat(mTr[1].replace(',', '.')) * 1000000);
      } else {
        amount = evalAmountExpr(normAmt);
      }
      if (amount > 0) continue;
    }
    noteParts.push(part.replace(/^\+\s*/, ''));
  }

  // Fallback to natural language parser when user didn't use "-" separators (e.g. "trà sữa 30k nec")
  const baseParsed = parseNaturalOrSms(text);
  if (amount <= 0 && baseParsed) {
    amount = baseParsed.amount;
  }

  let cleanNote = noteParts.join(' - ').trim();
  if (!cleanNote && baseParsed) {
    cleanNote = text
      .replace(/(nec|ltss|edu|play|ffa|give)/gi, '')
      .replace(/\d+(?:[.,]\d+)?\s*(k|tr|trieu|vnd|đ|d)/gi, '')
      .replace(/\d{4,9}/g, '')
      .replace(/\s+/g, ' ')
      .trim();
  }
  if (!explicitJarId) {
    // Check trailing jar word in free-form input ("trà sữa 30k nec")
    const words = removeDiacritics(text).split(/\s+/);
    const lastW = words[words.length - 1];
    if (JAR_TOKEN_ALIASES[lastW]) {
      explicitJarId = JAR_TOKEN_ALIASES[lastW];
      cleanNote = cleanNote.replace(new RegExp('\b' + lastW + '\b', 'i'), '').trim();
    }
  }

  const type = hasPlusSep ? 'income' : (baseParsed ? baseParsed.type : 'expense');
  const category_id = baseParsed ? baseParsed.category_id : (type === 'income' ? 'cat_other_inc' : 'cat_other_exp');
  let jarId = explicitJarId;
  if (type === 'expense' && !jarId && typeof SixJarsService !== 'undefined') {
    const sug = SixJarsService.suggestJarFromNote(cleanNote || text, state.transactions, category_id, state.sixJars?.categoryMap);
    jarId = sug ? sug.jarId : 'NEC';
  }

  const need_want = type === 'expense'
    ? (jarId === 'PLAY' ? 'want' : (jarId === 'NEC' || jarId === 'EDU' ? 'need' : (baseParsed?.need_want || 'need')))
    : null;

  const defaultWalletId = (state.settings && state.settings.last_wallet_id && state.wallets.some(w => w.id === state.settings.last_wallet_id))
    ? state.settings.last_wallet_id
    : (state.wallets[0] ? state.wallets[0].id : 'w_cash');

  return {
    type,
    amount,
    note: cleanNote || (type === 'income' ? 'Thu nhập' : 'Chi tiêu nhanh'),
    jarId: type === 'expense' ? (jarId || 'NEC') : undefined,
    wallet_id: explicitWalletId || defaultWalletId,
    category_id,
    need_want,
    date: baseParsed ? baseParsed.date : toDateTimeStr(new Date()),
  };
}

function recordQuickTransaction(rawText) {
  const parsed = parseQuickTransaction(rawText);
  if (!parsed || parsed.amount <= 0) {
    if (typeof SoundEngine !== 'undefined') SoundEngine.playWarning();
    showToast('Chưa nhận diện được số tiền. Thử nhập: trà sữa - 30000 - nec', 'warning');
    return false;
  }

  const payload = {
    id: uid('tx'),
    type: parsed.type,
    amount: parsed.amount,
    wallet_id: parsed.wallet_id,
    to_wallet_id: null,
    category_id: parsed.category_id,
    debt_id: null,
    is_repayment: false,
    need_want: parsed.need_want,
    mood: '',
    note: parsed.note,
    date: parsed.date,
    ...(parsed.type === 'expense' ? { jarId: parsed.jarId } : {}),
  };

  state.transactions.unshift(payload);
  state.settings.onboarding_done = true;
  state.settings.last_wallet_id = payload.wallet_id;

  // Always split income into 6 JARS automatically
  if (payload.type === 'income' && typeof SixJarsService !== 'undefined') {
    try {
      state.sixJars.allocations.unshift({
        id: uid('jalloc'),
        tx_id: payload.id,
        amount: payload.amount,
        date: payload.date,
        note: payload.note || 'Tự động chia 6 chiếc lọ',
        splits: SixJarsService.allocateIncome(payload.amount, state.sixJars.jars),
      });
    } catch {}
  }

  // Feed Pet + Play SFX
  const petRes = typeof rewardPetForTransaction === 'function' ? rewardPetForTransaction(payload.type) : null;
  if (typeof SoundEngine !== 'undefined') {
    if (petRes && petRes.leveledUp) SoundEngine.playLevelUp();
    else if (payload.type === 'income') SoundEngine.playIncome();
    else SoundEngine.playQuickLog();
  }

  saveState();
  const jarObj = payload.jarId ? state.sixJars.jars.find(j => j.id === payload.jarId) : null;
  const msg = payload.type === 'income'
    ? `Đã ghi thu +${formatMoney(payload.amount, true)} & tự chia vào 6 hũ!`
    : `Đã ghi ${formatMoney(payload.amount, true)} "${payload.note}" → ${jarObj ? jarObj.name : '6 lọ'}!`;
  showToast(msg, 'success');

  if (payload.type === 'expense') {
    checkBudgetAlerts(payload.category_id, payload.date);
  }
  render();
  return true;
}
