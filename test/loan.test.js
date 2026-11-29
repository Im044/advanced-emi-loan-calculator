import { test } from 'node:test';
import assert from 'node:assert/strict';
import { calculateLoan } from '../loan.js';

const example = { principal: 500_000, annualRate: 8.5, years: 5 };
const closeTo = (actual, expected, tolerance = 0.005) =>
  assert.ok(Math.abs(actual - expected) <= tolerance, `Expected ${actual} to be within ${tolerance} of ${expected}`);

test('calculates the payment and first row for a ₹5 lakh fixed-rate loan', () => {
  const loan = calculateLoan(example);
  closeTo(loan.emi, 10_258.27);
  closeTo(loan.totalPaid, 615_495.94);
  closeTo(loan.totalInterest, 115_495.94);
  const [first] = loan.monthly;
  assert.equal(first.opening, 500_000);
  closeTo(first.interest, 3_541.67);
  closeTo(first.principal, 6_716.60);
  closeTo(first.closing, 493_283.40);
  assert.equal(loan.monthly.length, 60);
  assert.equal(loan.yearly.length, 5);
});

test('zero interest repays the original principal with no interest', () => {
  const loan = calculateLoan({ principal: 120_000, annualRate: 0, years: 1 });
  assert.equal(loan.emi, 10_000);
  assert.equal(loan.totalInterest, 0);
  assert.equal(loan.totalPaid, 120_000);
  assert.equal(loan.monthly.at(-1).closing, 0);
  assert.equal(loan.yearly[0].principal, 120_000);
});

test('a tiny positive rate does not lose the payment or give negative interest', () => {
  const loan = calculateLoan({ ...example, annualRate: 1e-18 });
  closeTo(loan.emi, example.principal / 60);
  assert.ok(loan.totalInterest > 0 && loan.totalInterest < 0.005);
  assert.equal(loan.monthly.at(-1).closing, 0);
});

test('monthly and yearly schedules reconcile at the maximum supported loan', () => {
  const principal = 1_000_000_000_000;
  const loan = calculateLoan({ principal, annualRate: 100, years: 40 });
  assert.equal(loan.monthly.length, 480);
  assert.equal(loan.yearly.length, 40);
  for (const rows of [loan.monthly, loan.yearly]) {
    assert.equal(rows[0].opening, principal);
    assert.equal(rows.at(-1).closing, 0);
    closeTo(rows.reduce((sum, row) => sum + row.principal, 0), principal, 0.02);
    closeTo(rows.reduce((sum, row) => sum + row.interest, 0), loan.totalInterest, 0.02);
    rows.forEach((row, index) => {
      assert.ok(row.opening >= row.closing && row.closing >= 0);
      closeTo(row.principal + row.interest, row.payment);
      closeTo(row.opening - row.principal, row.closing);
      if (index > 0) assert.equal(row.opening, rows[index - 1].closing);
    });
  }
});

test('rejects invalid amounts, rates, and terms', () => {
  for (const input of [
    { annualRate: undefined }, { annualRate: -1 }, { annualRate: 101 }, { annualRate: Infinity },
    { years: 0 }, { years: 5.5 }, { years: 41 },
    { principal: 0 }, { principal: 0.001 }, { principal: 1_000_000_000_001 }, { principal: NaN },
  ]) {
    assert.throws(() => calculateLoan({ ...example, ...input }), RangeError);
  }
});
