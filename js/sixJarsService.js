/**
 * SixJarsService — Pure calculation, validation, allocation, rollover, FFA protection & smart note-based jar suggestion engine
 * Additive module for Ví Sinh Viên (T. Harv Eker 6 JARS method)
 */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) {
    module.exports = factory();
  } else {
    root.SixJarsService = factory();
  }
}(typeof self !== 'undefined' ? self : this, function () {
  'use strict';

  const DEFAULT_JARS = [
    { id: 'NEC', name: 'Thiết yếu (NEC)', percent: 55, color: '#6d28d9', icon: 'home', description: 'Ăn uống, phòng trọ, đi lại, điện nước, hóa đơn sinh hoạt', rollover: false, protected: false },
    { id: 'LTSS', name: 'Tiết kiệm dài hạn (LTSS)', percent: 10, color: '#0ea5e9', icon: 'piggy-bank', description: 'Mua laptop, dự phòng khẩn cấp, kế hoạch lớn', rollover: true, protected: false },
    { id: 'EDU', name: 'Giáo dục (EDU)', percent: 10, color: '#8b5cf6', icon: 'graduation-cap', description: 'Sách, khóa học, chứng chỉ ngoại ngữ, công cụ học tập', rollover: true, protected: false },
    { id: 'PLAY', name: 'Hưởng thụ (PLAY)', percent: 10, color: '#ec4899', icon: 'sparkles', description: 'Cà phê, xem phim, du lịch, tự thưởng cho bản thân', rollover: false, protected: false },
    { id: 'FFA', name: 'Tự do tài chính (FFA)', percent: 10, color: '#10b981', icon: 'trending-up', description: 'Chỉ đầu tư, tích sản tạo thu nhập thụ động — không tiêu', rollover: true, protected: true },
    { id: 'GIVE', name: 'Cho đi (GIVE)', percent: 5, color: '#f59e0b', icon: 'heart-handshake', description: 'Từ thiện, quà tặng gia đình, giúp đỡ cộng đồng', rollover: false, protected: false },
  ];

  const JAR_PRESETS = [
    { id: 'standard', label: 'Chuẩn T. Harv Eker (55/10/10/10/10/5)', percents: { NEC: 55, LTSS: 10, EDU: 10, PLAY: 10, FFA: 10, GIVE: 5 } },
    { id: 'student_essential', label: 'Ưu tiên thiết yếu (65/10/8/7/5/5)', percents: { NEC: 65, LTSS: 10, EDU: 8, PLAY: 7, FFA: 5, GIVE: 5 } },
    { id: 'study_boost', label: 'Tăng tốc học tập (50/10/20/5/10/5)', percents: { NEC: 50, LTSS: 10, EDU: 20, PLAY: 5, FFA: 10, GIVE: 5 } },
  ];

  const DEFAULT_CATEGORY_MAP = {
    cat_food: 'NEC',
    cat_move: 'NEC',
    cat_rent: 'NEC',
    cat_health: 'NEC',
    cat_other_exp: 'NEC',
    cat_study: 'EDU',
    cat_drink: 'PLAY',
    cat_shop: 'PLAY',
    cat_fun: 'PLAY',
  };

  const NOTE_JAR_KEYWORDS = [
    { jarId: 'EDU', keywords: ['sach', 'giao trinh', 'khoa hoc', 'toeic', 'ielts', 'hoc phi', 'in an', 'photo', 'tai lieu', 'udemy', 'coursera', 'chung chi', 'on thi', 'hoc tieng anh', 'tap vo'] },
    { jarId: 'FFA', keywords: ['dau tu', 'co phieu', 'chung chi quy', 'etf', 'tich san', 'chung khoan', 'mua vang', 'crypto', 'trai phieu'] },
    { jarId: 'GIVE', keywords: ['tu thien', 'quyen gop', 'qua tang', 'mung cuoi', 'sinh nhat', 'bieu bo me', 'ung ho', 'li xi', 'tang qua'] },
    { jarId: 'LTSS', keywords: ['tiet kiem', 'du phong', 'khan cap', 'mua laptop', 'mua xe', 'sua xe lon', 'quy mua', 'gui tiet kiem'] },
    { jarId: 'PLAY', keywords: ['tra sua', 'ca phe', 'coffee', 'highlands', 'phuc long', 'mixue', 'xem phim', 'cgv', 'game', 'du lich', 'di choi', 'nhau', 'bida', 'karaoke', 'quan ao', 'hoodie', 'giay', 'my pham', 'shopee', 'tiktok', 'an vat', 'lau', 'nuong', 'spotify', 'netflix'] },
    { jarId: 'NEC', keywords: ['com', 'pho', 'bun', 'banh mi', 'an sang', 'an trua', 'an toi', 'sieu thi', 'di cho', 'xang', 'gui xe', 'tien phong', 'tien tro', 'tien dien', 'tien nuoc', 'wifi', 'thuoc', 'kham benh', '4g', 'xe buyt', 'bus'] },
  ];

  function normalizeText(str) {
    return String(str || '')
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .replace(/đ/g, 'd')
      .replace(/Đ/g, 'D')
      .toLowerCase()
      .trim();
  }

  function createDefaultSixJarsState() {
    return {
      jars: JSON.parse(JSON.stringify(DEFAULT_JARS)),
      categoryMap: { ...DEFAULT_CATEGORY_MAP },
      allocations: [],
      transfers: [],
    };
  }

  function validateJars(jars) {
    if (!Array.isArray(jars) || jars.length !== 6) {
      return { valid: false, total: 0, error: 'Phải có đúng 6 chiếc lọ.' };
    }
    let total = 0;
    for (const j of jars) {
      const p = Number(j.percent);
      if (!Number.isFinite(p) || p < 0) {
        return { valid: false, total: 0, error: `Tỷ lệ của lọ "${j.name || j.id}" không được âm.` };
      }
      total += p;
    }
    const roundedTotal = Math.round(total * 100) / 100;
    if (Math.abs(roundedTotal - 100) > 1e-6) {
      return { valid: false, total: roundedTotal, error: `Tổng tỷ lệ phải bằng đúng 100% (hiện tại: ${roundedTotal}%).` };
    }
    return { valid: true, total: 100, error: null };
  }

  function allocateIncome(amount, jars) {
    const intAmount = Math.round(Number(amount) || 0);
    if (intAmount <= 0) {
      throw new Error('Số tiền phân bổ phải lớn hơn 0.');
    }
    const check = validateJars(jars);
    if (!check.valid) {
      throw new Error(check.error);
    }

    const splits = {};
    let floorSum = 0;
    for (const j of jars) {
      const part = Math.floor((intAmount * Number(j.percent)) / 100);
      splits[j.id] = part;
      floorSum += part;
    }

    const remainder = intAmount - floorSum;
    if (remainder !== 0) {
      let targetJar = jars[0];
      for (const j of jars) {
        if (Number(j.percent) > Number(targetJar.percent)) {
          targetJar = j;
        } else if (Number(j.percent) === Number(targetJar.percent) && j.id === 'NEC') {
          targetJar = j;
        }
      }
      splits[targetJar.id] += remainder;
    }

    return splits;
  }

  function resolveExpenseJarId(tx, categoryMap) {
    if (!tx || tx.type !== 'expense') return null;
    if (tx.jarId !== undefined) {
      return tx.jarId || null;
    }
    if (categoryMap && tx.category_id && categoryMap[tx.category_id]) {
      return categoryMap[tx.category_id];
    }
    return null;
  }

  /**
   * Suggests the best-fitting 6 JARS jar based on:
   * 1. User's past expense history (matching note -> explicit jarId)
   * 2. Vietnamese diacritic-insensitive semantic keywords
   * 3. Category mapping fallback
   */
  function suggestJarFromNote(note, transactions, categoryId, categoryMap) {
    const norm = normalizeText(note);
    if (norm.length >= 2) {
      // Priority 1: Learn from user's own past expense notes with explicit jarId
      if (Array.isArray(transactions)) {
        for (const tx of transactions) {
          if (tx.type !== 'expense' || !tx.jarId || !tx.note) continue;
          const prevNorm = normalizeText(tx.note);
          if (prevNorm.length >= 2 && (prevNorm === norm || prevNorm.includes(norm) || norm.includes(prevNorm))) {
            return { jarId: tx.jarId, source: 'history', reason: 'Theo lịch sử ghi chú cũ' };
          }
        }
      }

      // Priority 2: Vietnamese semantic keywords (longest-match wins so "chung chi quy" beats "chung chi")
      let bestMatch = null;
      for (const rule of NOTE_JAR_KEYWORDS) {
        for (const kw of rule.keywords) {
          if (norm.includes(kw)) {
            if (!bestMatch || kw.length > bestMatch.len) {
              bestMatch = { jarId: rule.jarId, len: kw.length };
            }
          }
        }
      }
      if (bestMatch) {
        return { jarId: bestMatch.jarId, source: 'keyword', reason: 'Gợi ý theo nội dung ghi chú' };
      }
    }

    // Priority 3: Category mapping fallback
    if (categoryMap && categoryId && categoryMap[categoryId]) {
      return { jarId: categoryMap[categoryId], source: 'category', reason: 'Theo ánh xạ danh mục' };
    }
    return null;
  }

  function computeMonthJarSummary({ monthKey, jars, transactions, allocations, transfers, categoryMap }) {
    const safeJars = Array.isArray(jars) && jars.length === 6 ? jars : DEFAULT_JARS;
    const safeTx = Array.isArray(transactions) ? transactions : [];
    const safeAlloc = Array.isArray(allocations) ? allocations : [];
    const safeTransfers = Array.isArray(transfers) ? transfers : [];
    const safeCatMap = categoryMap || {};

    const allocatedTxIds = new Set(safeAlloc.filter(a => a.tx_id).map(a => a.tx_id));
    const monthIncomes = safeTx.filter(t => t.type === 'income' && String(t.date || '').slice(0, 7) === monthKey);
    const totalIncomeMonth = monthIncomes.reduce((s, t) => s + Math.round(Number(t.amount) || 0), 0);
    const unallocatedIncomes = monthIncomes.filter(t => !allocatedTxIds.has(t.id));
    const unallocatedAmount = unallocatedIncomes.reduce((s, t) => s + Math.round(Number(t.amount) || 0), 0);

    const jarStats = {};
    for (const j of safeJars) {
      jarStats[j.id] = {
        jar: j,
        rolloverIn: 0,
        allocated: 0,
        transferIn: 0,
        transferOut: 0,
        spent: 0,
        available: 0,
        remaining: 0,
        usedPct: 0,
        status: 'ok',
        playNudge: false,
      };
    }

    const prevNet = {};
    for (const j of safeJars) prevNet[j.id] = 0;

    for (const a of safeAlloc) {
      const m = String(a.date || '').slice(0, 7);
      const splits = a.splits || {};
      if (m === monthKey) {
        for (const j of safeJars) jarStats[j.id].allocated += Math.round(Number(splits[j.id]) || 0);
      } else if (m < monthKey) {
        for (const j of safeJars) prevNet[j.id] += Math.round(Number(splits[j.id]) || 0);
      }
    }

    for (const tr of safeTransfers) {
      const m = String(tr.date || '').slice(0, 7);
      const amt = Math.round(Number(tr.amount) || 0);
      if (amt <= 0) continue;
      if (m === monthKey) {
        if (jarStats[tr.fromJarId]) jarStats[tr.fromJarId].transferOut += amt;
        if (jarStats[tr.toJarId]) jarStats[tr.toJarId].transferIn += amt;
      } else if (m < monthKey) {
        if (prevNet[tr.fromJarId] !== undefined) prevNet[tr.fromJarId] -= amt;
        if (prevNet[tr.toJarId] !== undefined) prevNet[tr.toJarId] += amt;
      }
    }

    for (const tx of safeTx) {
      if (tx.type !== 'expense') continue;
      const m = String(tx.date || '').slice(0, 7);
      const jId = resolveExpenseJarId(tx, safeCatMap);
      if (!jId || !jarStats[jId]) continue;
      const amt = Math.round(Number(tx.amount) || 0);
      if (m === monthKey) {
        jarStats[jId].spent += amt;
      } else if (m < monthKey) {
        prevNet[jId] -= amt;
      }
    }

    let totalAllocatedMonth = 0;
    let totalSpentMonth = 0;

    for (const j of safeJars) {
      const st = jarStats[j.id];
      st.rolloverIn = j.rollover ? Math.max(0, Math.round(prevNet[j.id])) : 0;
      st.available = st.rolloverIn + st.allocated + st.transferIn - st.transferOut;
      st.remaining = st.available - st.spent;
      st.usedPct = st.available > 0
        ? Math.round((st.spent / st.available) * 100)
        : (st.spent > 0 ? 101 : 0);
      st.status = st.usedPct > 100 ? 'over' : (st.usedPct >= 85 ? 'warning' : 'ok');
      st.playNudge = j.id === 'PLAY' && st.available > 0 && st.remaining >= st.available * 0.6;
      totalAllocatedMonth += st.allocated;
      totalSpentMonth += st.spent;
    }

    return {
      monthKey,
      totalIncomeMonth,
      totalAllocatedMonth,
      unallocatedIncomes,
      unallocatedAmount,
      totalSpentMonth,
      jars: safeJars.map(j => jarStats[j.id]),
    };
  }

  return {
    DEFAULT_JARS,
    JAR_PRESETS,
    DEFAULT_CATEGORY_MAP,
    createDefaultSixJarsState,
    validateJars,
    allocateIncome,
    resolveExpenseJarId,
    suggestJarFromNote,
    computeMonthJarSummary,
  };
}));
