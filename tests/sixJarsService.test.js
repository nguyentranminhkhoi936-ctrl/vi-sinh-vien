const assert = require('assert');
const S = require('../js/sixJarsService.js');

// 1. Default validation
assert.strictEqual(S.validateJars(S.DEFAULT_JARS).valid, true);

// 2. Invalid sum & negative percent validation
const badSum = S.DEFAULT_JARS.map((j, i) => i === 0 ? { ...j, percent: 50 } : j);
assert.strictEqual(S.validateJars(badSum).valid, false);
const badNeg = S.DEFAULT_JARS.map((j, i) => i === 0 ? { ...j, percent: 60 } : (i === 5 ? { ...j, percent: -5 } : j));
assert.strictEqual(S.validateJars(badNeg).valid, false);

// 3. VND rounding remainder precision test
const oddAmount = 1234567;
const splits = S.allocateIncome(oddAmount, S.DEFAULT_JARS);
assert.strictEqual(Object.values(splits).reduce((a, b) => a + b, 0), oddAmount);
assert.strictEqual(splits.NEC, oddAmount - (splits.LTSS + splits.EDU + splits.PLAY + splits.FFA + splits.GIVE));

// 4. Backward compatibility: legacy expense without jarId
const legacyTx = { id: 'tx1', type: 'expense', amount: 45000, category_id: 'cat_food', date: '2026-12-10 12:00' };
assert.strictEqual(S.resolveExpenseJarId(legacyTx, S.DEFAULT_CATEGORY_MAP), 'NEC');
const explicitUnlinked = { id: 'tx2', type: 'expense', amount: 45000, category_id: 'cat_food', jarId: '', date: '2026-12-10 12:00' };
assert.strictEqual(S.resolveExpenseJarId(explicitUnlinked, S.DEFAULT_CATEGORY_MAP), null);

// 5. Rollover test
const allocNov = { id: 'a1', tx_id: 'inc1', amount: 1000000, date: '2026-11-05 09:00', splits: S.allocateIncome(1000000, S.DEFAULT_JARS) };
const summaryDec = S.computeMonthJarSummary({
  monthKey: '2026-12',
  jars: S.DEFAULT_JARS,
  transactions: [
    { id: 'inc1', type: 'income', amount: 1000000, date: '2026-11-05 09:00' },
    { id: 'exp1', type: 'expense', amount: 20000, category_id: 'cat_study', jarId: 'EDU', date: '2026-11-10 10:00' },
    { id: 'inc2', type: 'income', amount: 500000, date: '2026-12-05 09:00' },
  ],
  allocations: [allocNov],
  transfers: [{ id: 'tr1', fromJarId: 'LTSS', toJarId: 'FFA', amount: 30000, date: '2026-11-20 10:00' }],
  categoryMap: S.DEFAULT_CATEGORY_MAP,
});
const byId = Object.fromEntries(summaryDec.jars.map(x => [x.jar.id, x]));
assert.strictEqual(byId.NEC.rolloverIn, 0);
assert.strictEqual(byId.EDU.rolloverIn, 80000);
assert.strictEqual(byId.LTSS.rolloverIn, 70000);
assert.strictEqual(byId.FFA.rolloverIn, 130000);
assert.strictEqual(summaryDec.unallocatedAmount, 500000);

// 6. Status & PLAY nudge
const allocDec = { id: 'a2', tx_id: 'inc2', amount: 1000000, date: '2026-12-05 09:00', splits: S.allocateIncome(1000000, S.DEFAULT_JARS) };
const summaryStatus = S.computeMonthJarSummary({
  monthKey: '2026-12',
  jars: S.DEFAULT_JARS,
  transactions: [
    { id: 'inc2', type: 'income', amount: 1000000, date: '2026-12-05 09:00' },
    { id: 'e_nec', type: 'expense', amount: 500000, jarId: 'NEC', date: '2026-12-10 12:00' },
    { id: 'e_give', type: 'expense', amount: 60000, jarId: 'GIVE', date: '2026-12-10 12:00' },
  ],
  allocations: [allocDec],
  transfers: [],
  categoryMap: S.DEFAULT_CATEGORY_MAP,
});
const stMap = Object.fromEntries(summaryStatus.jars.map(x => [x.jar.id, x]));
assert.strictEqual(stMap.NEC.status, 'warning');
assert.strictEqual(stMap.GIVE.status, 'over');
assert.strictEqual(stMap.PLAY.playNudge, true);

// 7. Smart note-based jar suggestion (diacritic-insensitive + history priority)
assert.strictEqual(S.suggestJarFromNote('Mua sach TOEIC 900', [], 'cat_shop', S.DEFAULT_CATEGORY_MAP).jarId, 'EDU');
assert.strictEqual(S.suggestJarFromNote('Trà sữa trân châu', [], 'cat_food', S.DEFAULT_CATEGORY_MAP).jarId, 'PLAY');
assert.strictEqual(S.suggestJarFromNote('Quyên góp từ thiện', [], 'cat_other_exp', S.DEFAULT_CATEGORY_MAP).jarId, 'GIVE');
assert.strictEqual(S.suggestJarFromNote('Mua chứng chỉ quỹ ETF', [], 'cat_other_exp', S.DEFAULT_CATEGORY_MAP).jarId, 'FFA');
// History priority overrides keyword
const hist = [{ id: 'h1', type: 'expense', note: 'Cà phê học nhóm', jarId: 'EDU' }];
const fromHist = S.suggestJarFromNote('Cà phê học nhóm', hist, 'cat_drink', S.DEFAULT_CATEGORY_MAP);
assert.strictEqual(fromHist.jarId, 'EDU');
assert.strictEqual(fromHist.source, 'history');

console.log('ALL 6 JARS UNIT TESTS PASSED (7/7 suites).');
