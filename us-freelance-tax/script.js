const stateSelect = document.getElementById('stateSelect');
const filingSelect = document.getElementById('filingSelect');
const w2Input = document.getElementById('w2Input');
const grossSideInput = document.getElementById('grossSideInput');
const expensesInput = document.getElementById('expensesInput');
const resetBtn = document.getElementById('resetBtn');

const netProfitDisplay = document.getElementById('netProfitDisplay');
const seTaxDisplay = document.getElementById('seTaxDisplay');
const incomeTaxDisplay = document.getElementById('incomeTaxDisplay');
const setAsidePct = document.getElementById('setAsidePct');
const totalTaxDisplay = document.getElementById('totalTaxDisplay');
const takeHomeDisplay = document.getElementById('takeHomeDisplay');

// Approximate effective/marginal state income tax rates for side income
const stateMarginalRates = {
  AL: 0.05, AK: 0.00, AZ: 0.025, AR: 0.039, CA: 0.08,
  CO: 0.044, CT: 0.055, DE: 0.055, DC: 0.065, FL: 0.00,
  GA: 0.0539, HI: 0.072, ID: 0.0569, IL: 0.0495, IN: 0.0305,
  IA: 0.038, KS: 0.052, KY: 0.04, LA: 0.03, ME: 0.0675,
  MD: 0.05, MA: 0.05, MI: 0.0425, MN: 0.068, MS: 0.044,
  MO: 0.047, MT: 0.059, NE: 0.052, NV: 0.00, NH: 0.00,
  NJ: 0.0637, NM: 0.049, NY: 0.06, NC: 0.045, ND: 0.0195,
  OH: 0.035, OK: 0.0475, OR: 0.0875, PA: 0.0307, RI: 0.0475,
  SC: 0.062, SD: 0.00, TN: 0.00, TX: 0.00, UT: 0.0455,
  VT: 0.066, VA: 0.0575, WA: 0.00, WV: 0.0482, WI: 0.053,
  WY: 0.00
};

function estimateUSFederalMarginalRate(grossIncome, status) {
  const stdDeduction = status === 'married' ? 30000 : 15000;
  const taxable = Math.max(0, grossIncome - stdDeduction);
  if (taxable <= 0) return 0.0;

  if (status === 'married') {
    if (taxable > 751600) return 0.37;
    if (taxable > 501050) return 0.35;
    if (taxable > 394600) return 0.32;
    if (taxable > 206700) return 0.24;
    if (taxable > 96950) return 0.22;
    if (taxable > 23850) return 0.12;
    return 0.10;
  } else {
    if (taxable > 626350) return 0.37;
    if (taxable > 250525) return 0.35;
    if (taxable > 197300) return 0.32;
    if (taxable > 103350) return 0.24;
    if (taxable > 48475) return 0.22;
    if (taxable > 11925) return 0.12;
    return 0.10;
  }
}

function formatCurrency(num) {
  return `$${Math.round(num).toLocaleString('en-US')}`;
}

function calculate() {
  const state = stateSelect.value;
  const status = filingSelect.value;
  const w2Income = parseFloat(w2Input.value) || 0;
  const grossSide = parseFloat(grossSideInput.value) || 0;
  const expenses = parseFloat(expensesInput.value) || 0;

  const netProfit = Math.max(0, grossSide - expenses);

  // IRS Self-Employment tax applies to 92.35% of net earnings (12.4% SS up to $176,100 cap + 2.9% Medicare)
  const seTaxable = netProfit * 0.9235;
  const ssCapRemaining = Math.max(0, 176100 - w2Income);
  const ssTax = Math.min(seTaxable, ssCapRemaining) * 0.124;
  const medicareTax = seTaxable * 0.029;
  const seTax = ssTax + medicareTax;

  // Deduct 50% of SE tax + 20% QBI deduction for federal taxable side income
  const afterHalfSE = Math.max(0, netProfit - seTax * 0.5);
  const fedTaxableSide = afterHalfSE * 0.80;

  const totalCombinedIncome = w2Income + afterHalfSE;
  const fedRate = estimateUSFederalMarginalRate(totalCombinedIncome, status);
  const stateRate = stateMarginalRates[state] || 0.04;

  const fedIncomeTax = fedTaxableSide * fedRate;
  const stateIncomeTax = afterHalfSE * stateRate;
  const totalIncomeTax = fedIncomeTax + stateIncomeTax;

  const totalTax = seTax + totalIncomeTax;
  const takeHome = Math.max(0, netProfit - totalTax);
  const pct = netProfit > 0 ? Math.round((totalTax / netProfit) * 100) : 0;

  netProfitDisplay.textContent = formatCurrency(netProfit);
  seTaxDisplay.textContent = formatCurrency(seTax);
  incomeTaxDisplay.textContent = formatCurrency(totalIncomeTax);
  setAsidePct.textContent = `${pct}%`;
  totalTaxDisplay.textContent = formatCurrency(totalTax);
  takeHomeDisplay.textContent = formatCurrency(takeHome);
}

[stateSelect, filingSelect, w2Input, grossSideInput, expensesInput].forEach((el) => {
  el.addEventListener('input', calculate);
  el.addEventListener('change', calculate);
});

resetBtn.addEventListener('click', () => {
  stateSelect.value = 'CA';
  filingSelect.value = 'single';
  w2Input.value = '';
  grossSideInput.value = '';
  expensesInput.value = '';
  calculate();
});
