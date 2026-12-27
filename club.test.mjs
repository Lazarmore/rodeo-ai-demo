import test from 'node:test';
import assert from 'node:assert/strict';
import { plusValue } from './lib/club.mjs';
import { TOOLS, callTool } from './lib/mcp.mjs';

test('a regular saves money with RODEO+', () => {
  // 24 events at 10 EUR: 4 are free, 20 cost 8 EUR, so 240 becomes 160.
  const r = plusValue({ paidEventsPerMonth: 2, averagePriceEur: 10 });
  assert.equal(r.savedPerYearEur, 80);
  assert.equal(r.netWithYearlyPlanEur, 1);
  assert.equal(r.netWithMonthlyPlanEur, -15.88);
  assert.equal(r.worthItOnMoneyAlone, true);
});
test('an occasional visitor is told it does not pay off', () => {
  assert.equal(plusValue({ paidEventsPerMonth: 0.5, averagePriceEur: 10 }).worthItOnMoneyAlone, false);
});
test('missing or impossible numbers go back to the model as errors', () => {
  assert.equal(callTool('check_plus_value', { paidEventsPerMonth: 2 }).isError, true);
  assert.equal(callTool('check_plus_value', { paidEventsPerMonth: -1, averagePriceEur: 10 }).isError, true);
  assert.equal(callTool('check_plus_value', { paidEventsPerMonth: '2', averagePriceEur: '10' }).isError, false);
});
test('unknown activities and tools are errors', () => {
  assert.equal(callTool('get_activity', { activity: 'constructor' }).isError, true);
  assert.equal(callTool('drop_tables').isError, true);
});
test('every tool is read only', () => assert.ok(TOOLS.every(t => t.annotations.readOnlyHint)));
