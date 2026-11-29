export const limits = {
  minPrincipal: 0.01,
  maxPrincipal: 1_000_000_000_000,
  maxAnnualRate: 100,
  minYears: 1,
  maxYears: 40,
};

export function calculateLoan({ principal, annualRate, years }) {
  if (!Number.isFinite(principal) || principal < limits.minPrincipal || principal > limits.maxPrincipal ||
      !Number.isFinite(annualRate) || annualRate < 0 || annualRate > limits.maxAnnualRate ||
      !Number.isInteger(years) || years < limits.minYears || years > limits.maxYears) {
    throw new RangeError('Loan details are outside the supported range.');
  }

  const months = years * 12;
  const rate = annualRate / 1200;
  const logGrowth = Math.log1p(rate);
  // Value of the remaining payments per rupee of EMI. expm1 preserves precision near zero.
  const annuity = (count) => rate === 0 ? count : -Math.expm1(-count * logGrowth) / rate;
  const emi = principal / annuity(months);
  const monthly = [];
  const yearly = [];
  let totalInterest = 0;
  let opening = principal;

  for (let month = 1; month <= months; month++) {
    const remaining = months - month;
    const interest = rate === 0 ? 0 : emi * -Math.expm1(-(remaining + 1) * logGrowth);
    const principalPaid = emi * Math.exp(-(remaining + 1) * logGrowth);
    const closing = remaining === 0 ? 0 : emi * annuity(remaining);

    monthly.push({ period: month, opening, payment: emi, principal: principalPaid, interest, closing });
    totalInterest += interest;
    if ((month - 1) % 12 === 0) {
      yearly.push({ period: yearly.length + 1, opening, payment: 0, principal: 0, interest: 0, closing });
    }
    const year = yearly[yearly.length - 1];
    year.payment += emi;
    year.principal += principalPaid;
    year.interest += interest;
    year.closing = closing;
    opening = closing;
  }

  return { emi, totalInterest, totalPaid: principal + totalInterest, monthly, yearly };
}
