import { calculateLoan, limits } from './loan.js';

const byId = (id) => document.getElementById(id);
const form = byId('loan-form');
const amount = byId('loan-amount');
const rate = byId('interest-rate');
const tenure = byId('tenure');
const message = byId('form-message');
const results = byId('result-data');
const schedule = byId('schedule');
const scheduleView = byId('schedule-view');
const tableScroll = byId('table-scroll');
const body = byId('schedule-body');
const currency = new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR' });
const percent = new Intl.NumberFormat('en-IN', { style: 'percent', maximumFractionDigits: 1 });
const formatMoney = (value) => currency.format(value);
let currentLoan = null;

amount.min = limits.minPrincipal;
amount.max = limits.maxPrincipal;
rate.max = limits.maxAnnualRate;
tenure.min = limits.minYears;
tenure.max = limits.maxYears;

const fields = [
  [amount, `Enter a loan amount from ${formatMoney(limits.minPrincipal)} to ${formatMoney(limits.maxPrincipal)}, with up to two decimal places.`],
  [rate, `Enter an annual interest rate from 0% to ${limits.maxAnnualRate}%.`],
  [tenure, `Enter a whole number of years from ${limits.minYears} to ${limits.maxYears}.`],
];

function clearErrors() {
  message.textContent = '';
  for (const [field] of fields) {
    field.removeAttribute('aria-invalid');
    field.removeAttribute('aria-describedby');
  }
}

function clearResults(hint) {
  currentLoan = null;
  results.hidden = true;
  schedule.hidden = true;
  byId('results-hint').textContent = hint;
  byId('results-hint').hidden = false;
  body.replaceChildren();
}

function renderSchedule() {
  const view = scheduleView.value;
  const rows = view === 'yearly' ? currentLoan.yearly :
    view === 'monthly' ? currentLoan.monthly : currentLoan.monthly.slice(0, 12);
  byId('period-heading').textContent = view === 'yearly' ? 'Year' : 'Month';
  byId('payment-heading').textContent = view === 'yearly' ? 'Payments' : 'EMI';
  byId('schedule-caption').textContent = scheduleView.selectedOptions[0].textContent;
  const fragment = document.createDocumentFragment();
  for (const entry of rows) {
    const row = document.createElement('tr');
    const period = document.createElement('th');
    period.scope = 'row';
    period.textContent = entry.period;
    row.append(period);
    for (const value of [entry.opening, entry.payment, entry.principal, entry.interest, entry.closing]) {
      row.insertCell().textContent = formatMoney(value);
    }
    fragment.append(row);
  }
  body.replaceChildren(fragment);
  tableScroll.scrollLeft = 0;
}

function updateResults(announce) {
  clearErrors();
  for (const [field, error] of fields) {
    if (!field.validity.valid || !Number.isFinite(field.valueAsNumber)) {
      clearResults('Enter valid loan details to see your payment estimate.');
      message.textContent = error;
      field.setAttribute('aria-invalid', 'true');
      field.setAttribute('aria-describedby', message.id);
      field.focus();
      return;
    }
  }

  const principal = amount.valueAsNumber;
  currentLoan = calculateLoan({ principal, annualRate: rate.valueAsNumber, years: tenure.valueAsNumber });
  const { emi, totalPaid, totalInterest } = currentLoan;
  byId('emi').textContent = formatMoney(emi);
  byId('total-paid').textContent = formatMoney(totalPaid);
  byId('principal').textContent = formatMoney(principal);
  byId('total-interest').textContent = formatMoney(totalInterest);
  byId('interest-ratio').textContent = `${percent.format(totalInterest / principal)} of principal`;
  byId('principal-share').style.width = `${principal / totalPaid * 100}%`;
  byId('results-hint').hidden = true;
  results.hidden = false;
  schedule.hidden = false;
  renderSchedule();
  if (announce) byId('announcement').textContent = `Estimated monthly EMI: ${formatMoney(emi)}.`;
}

form.addEventListener('submit', (event) => {
  event.preventDefault();
  updateResults(true);
});

form.addEventListener('input', () => {
  clearErrors();
  byId('announcement').textContent = '';
  clearResults('Select Calculate EMI to update your estimate.');
});

byId('clear-form').addEventListener('click', () => {
  for (const [field] of fields) field.value = '';
  scheduleView.value = 'first-year';
  clearErrors();
  clearResults('Enter loan details to see your payment estimate.');
  byId('announcement').textContent = 'Loan details cleared.';
  amount.focus();
});

scheduleView.addEventListener('change', () => {
  if (currentLoan) renderSchedule();
});

updateResults(false);
