const stateSelect = document.getElementById('stateSelect');
const priceInput = document.getElementById('priceInput');
const downPaymentInput = document.getElementById('downPaymentInput');
const rateInput = document.getElementById('rateInput');
const insuranceInput = document.getElementById('insuranceInput');
const termButtons = document.querySelectorAll('.term-btn');
const resetBtn = document.getElementById('resetBtn');

const totalMonthlyDisplay = document.getElementById('totalMonthlyDisplay');
const piDisplay = document.getElementById('piDisplay');
const taxRateLabel = document.getElementById('taxRateLabel');
const taxDisplay = document.getElementById('taxDisplay');
const insDisplay = document.getElementById('insDisplay');
const pmiDisplay = document.getElementById('pmiDisplay');

// Effective average annual property tax rates by US state
const statePropertyTaxRates = {
  AL: 0.0038, AK: 0.0114, AZ: 0.0052, AR: 0.0057, CA: 0.0071,
  CO: 0.0049, CT: 0.0192, DE: 0.0053, DC: 0.0055, FL: 0.0080,
  GA: 0.0081, HI: 0.0027, ID: 0.0053, IL: 0.0207, IN: 0.0077,
  IA: 0.0143, KS: 0.0133, KY: 0.0078, LA: 0.0055, ME: 0.0117,
  MD: 0.0100, MA: 0.0112, MI: 0.0138, MN: 0.0105, MS: 0.0075,
  MO: 0.0088, MT: 0.0074, NE: 0.0154, NV: 0.0049, NH: 0.0177,
  NJ: 0.0223, NM: 0.0072, NY: 0.0160, NC: 0.0070, ND: 0.0098,
  OH: 0.0143, OK: 0.0082, OR: 0.0083, PA: 0.0138, RI: 0.0132,
  SC: 0.0051, SD: 0.0114, TN: 0.0056, TX: 0.0160, UT: 0.0052,
  VT: 0.0178, VA: 0.0074, WA: 0.0084, WV: 0.0054, WI: 0.0151,
  WY: 0.0055
};

let loanTermYears = 30;

function formatCurrency(num) {
  return `$${Math.round(num).toLocaleString('en-US')}`;
}

function calculate() {
  const state = stateSelect.value;
  const price = parseFloat(priceInput.value) || 0;
  const downPayment = parseFloat(downPaymentInput.value) || 0;
  const annualRate = (parseFloat(rateInput.value) || 0) / 100;
  const annualInsurance = parseFloat(insuranceInput.value) || 0;

  const taxRate = statePropertyTaxRates[state] || 0.01;
  taxRateLabel.textContent = `${(taxRate * 100).toFixed(2)}%`;

  const loanAmount = Math.max(0, price - downPayment);
  const downPercent = price > 0 ? (downPayment / price) * 100 : 0;

  // Standard US monthly compounding
  const monthlyRate = annualRate / 12;
  const totalMonths = loanTermYears * 12;

  let monthlyPI = 0;
  if (loanAmount > 0) {
    if (monthlyRate === 0) {
      monthlyPI = loanAmount / totalMonths;
    } else {
      const factor = Math.pow(1 + monthlyRate, totalMonths);
      monthlyPI = loanAmount * ((monthlyRate * factor) / (factor - 1));
    }
  }

  const monthlyTax = (price * taxRate) / 12;
  const monthlyInsurance = annualInsurance / 12;

  // Estimate PMI (~0.65% annually) if down payment is below 20%
  const monthlyPMI = (price > 0 && loanAmount > 0 && downPercent < 20) ? (loanAmount * 0.0065) / 12 : 0;

  const totalMonthly = monthlyPI + monthlyTax + monthlyInsurance + monthlyPMI;

  totalMonthlyDisplay.textContent = formatCurrency(totalMonthly);
  piDisplay.textContent = formatCurrency(monthlyPI);
  taxDisplay.textContent = formatCurrency(monthlyTax);
  insDisplay.textContent = formatCurrency(monthlyInsurance);
  pmiDisplay.textContent = formatCurrency(monthlyPMI);
}

termButtons.forEach((btn) => {
  btn.addEventListener('click', () => {
    termButtons.forEach((b) => b.classList.remove('active'));
    btn.classList.add('active');
    loanTermYears = parseInt(btn.dataset.years);
    calculate();
  });
});

[stateSelect, priceInput, downPaymentInput, rateInput, insuranceInput].forEach((el) => {
  el.addEventListener('input', calculate);
  el.addEventListener('change', calculate);
});

resetBtn.addEventListener('click', () => {
  stateSelect.value = 'CA';
  priceInput.value = '';
  downPaymentInput.value = '';
  rateInput.value = '';
  insuranceInput.value = '';
  loanTermYears = 30;
  termButtons.forEach((b) => b.classList.remove('active'));
  document.querySelector('[data-years="30"]').classList.add('active');
  calculate();
});

calculate();
