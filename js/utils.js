/* =========================================================================
   2. UTILS: FORMATTING, DATES, VIETNAMESE SEARCH, CALCULATOR
   ========================================================================= */
function uid(prefix = 'id') {
  return prefix + '_' + Date.now().toString(36) + '_' + Math.random().toString(36).slice(2, 7);
}

function escapeHtml(str) {
  return String(str ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function removeDiacritics(str) {
  return String(str || '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/đ/g, 'd')
    .replace(/Đ/g, 'D')
    .toLowerCase();
}

function formatNumber(n) {
  const num = Math.round(Number(n) || 0);
  return num.toString().replace(/\B(?=(\d{3})+(?!\d))/g, '.');
}

function formatMoney(n, forceShow = false) {
  if (state.settings.hide_balance && !forceShow) return '••••••';
  const num = Math.round(Number(n) || 0);
  return formatNumber(num) + ' ₫';
}

function formatShort(n) {
  if (state.settings.hide_balance) return '•••';
  const abs = Math.abs(Number(n) || 0);
  const sign = n < 0 ? '-' : '';
  if (abs >= 1e9) return sign + (abs / 1e9).toFixed(1).replace('.', ',') + ' tỷ';
  if (abs >= 1e6) return sign + (abs / 1e6).toFixed(1).replace(/\.0$/, '').replace('.', ',') + 'tr';
  if (abs >= 1e3) return sign + Math.round(abs / 1e3) + 'k';
  return sign + Math.round(abs) + '₫';
}

// Inline math evaluator: supports "35+20", "35k+20k", "25000*2", "1.5tr/3"
function evalAmountExpr(input) {
  let s = String(input || '').trim().toLowerCase();
  if (!s) return 0;
  // Convert shorthand k / tr
  s = s.replace(/(\d+(?:[.,]\d+)?)\s*tr\b/g, (_, num) => String(Math.round(parseFloat(num.replace(',', '.')) * 1000000)));
  s = s.replace(/(\d+(?:[.,]\d+)?)\s*k\b/g, (_, num) => String(Math.round(parseFloat(num.replace(',', '.')) * 1000)));
  // Remove thousand dots if purely formatted like 1.250.000
  if (/^[\d.\s]+$/.test(s)) {
    const clean = s.replace(/[.\s]/g, '');
    return Math.round(Number(clean) || 0);
  }
  // Pure recursive-descent arithmetic parser (+, -, *, /, parentheses) — zero eval/Function
  const cleaned = s.replace(/,/g, '.').replace(/\s+/g, '');
  if (!/^[\d.+\-*/()]+$/.test(cleaned)) return 0;
  let pos = 0;
  const peek = () => cleaned[pos];
  const parseExpr = () => {
    let left = parseTerm();
    while (peek() === '+' || peek() === '-') {
      const op = cleaned[pos++];
      const right = parseTerm();
      left = op === '+' ? left + right : left - right;
    }
    return left;
  };
  const parseTerm = () => {
    let left = parseFactor();
    while (peek() === '*' || peek() === '/') {
      const op = cleaned[pos++];
      const right = parseFactor();
      if (op === '/' && right === 0) return NaN;
      left = op === '*' ? left * right : left / right;
    }
    return left;
  };
  const parseFactor = () => {
    if (peek() === '+') { pos++; return parseFactor(); }
    if (peek() === '-') { pos++; return -parseFactor(); }
    if (peek() === '(') {
      pos++;
      const val = parseExpr();
      if (peek() !== ')') return NaN;
      pos++;
      return val;
    }
    const start = pos;
    while (pos < cleaned.length && /[\d.]/.test(cleaned[pos])) pos++;
    if (pos === start) return NaN;
    return parseFloat(cleaned.slice(start, pos));
  };
  try {
    const val = parseExpr();
    if (pos !== cleaned.length || typeof val !== 'number' || !isFinite(val)) return 0;
    return Math.round(val);
  } catch {
    return 0;
  }
}

function sanitizeHexColor(col, fallback = '#E85535') {
  return /^#[0-9a-fA-F]{6}$/.test(String(col || '').trim()) ? String(col).trim() : fallback;
}

function sanitizeCsvCell(v) {
  let str = String(v ?? '');
  if (/^[=+\-@\t\r]/.test(str)) str = "'" + str;
  return '"' + str.replace(/"/g, '""') + '"';
}

function sanitizeImportedState(merged) {
  if (Array.isArray(merged.wallets)) {
    merged.wallets.forEach(w => { w.color = sanitizeHexColor(w.color, '#4F46E5'); });
  }
  if (Array.isArray(merged.categories)) {
    merged.categories.forEach(c => { c.color = sanitizeHexColor(c.color, '#64748B'); });
  }
  if (merged.sixJars && Array.isArray(merged.sixJars.jars)) {
    merged.sixJars.jars.forEach(j => { j.color = sanitizeHexColor(j.color, '#E85535'); });
  }
  return merged;
}

function toDateKey(d = new Date()) {
  const dt = d instanceof Date ? d : new Date(d);
  const y = dt.getFullYear();
  const m = String(dt.getMonth() + 1).padStart(2, '0');
  const day = String(dt.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

function toDateTimeStr(d = new Date()) {
  const dt = d instanceof Date ? d : new Date(d);
  const hh = String(dt.getHours()).padStart(2, '0');
  const mm = String(dt.getMinutes()).padStart(2, '0');
  return `${toDateKey(dt)} ${hh}:${mm}`;
}

function getCurrentMonthKey() {
  const now = new Date();
  return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`;
}

function shiftMonth(monthKey, delta) {
  const [y, m] = monthKey.split('-').map(Number);
  const d = new Date(y, m - 1 + delta, 1);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
}

function formatMonthLabel(monthKey) {
  const [y, m] = monthKey.split('-').map(Number);
  return `Tháng ${m}/${y}`;
}

function formatDayLabel(dateKey) {
  const today = toDateKey(new Date());
  const yest = new Date();
  yest.setDate(yest.getDate() - 1);
  const yestKey = toDateKey(yest);
  if (dateKey === today) return 'Hôm nay';
  if (dateKey === yestKey) return 'Hôm qua';
  const [y, m, d] = dateKey.split('-');
  return `${d}/${m}/${y}`;
}

function diffDays(dateA, dateB) {
  const a = new Date(dateA.getFullYear(), dateA.getMonth(), dateA.getDate());
  const b = new Date(dateB.getFullYear(), dateB.getMonth(), dateB.getDate());
  return Math.round((a - b) / 86400000);
}
