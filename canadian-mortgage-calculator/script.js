const provinceSelect = document.getElementById('provinceSelect');
const priceInput = document.getElementById('priceInput');
const downPaymentInput = document.getElementById('downPaymentInput');
const rateInput = document.getElementById('rateInput');
const amortButtons = document.querySelectorAll('.amort-btn');
const freqButtons = document.querySelectorAll('.freq-btn');
const resetBtn = document.getElementById('resetBtn');

const paymentLabel = document.getElementById('paymentLabel');
const paymentDisplay = document.getElementById('paymentDisplay');
const downPercentDisplay = document.getElementById('downPercentDisplay');
const cmhcDisplay = document.getElementById('cmhcDisplay');
const totalLoanDisplay = document.getElementById('totalLoanDisplay');
const transferTaxDisplay = document.getElementById('transferTaxDisplay');

let amortYears = 25;
let payFrequency = 'monthly';

function formatCurrency(num) {
  return `$${Math.round(num).toLocaleString('en-CA')}`;
}

// Provincial / Territorial Property Transfer Tax & Registration Fee estimates
function estimateProvincialTransferTax(price, province) {
  if (price <= 0) return 0;

  switch (province) {
    case 'BC': {
      // 1% on first $200k, 2% on $200k-$2M, 3% on $2M-$3M, 5% above $3M
      let tax = Math.min(price, 200000) * 0.01;
      if (price > 200000) tax += (Math.min(price, 2000000) - 200000) * 0.02;
      if (price > 2000000) tax += (Math.min(price, 3000000) - 2000000) * 0.03;
      if (price > 3000000) tax += (price - 3000000) * 0.05;
      return tax;
    }
    case 'ON': {
      // 0.5% first $55k, 1% $55k-$250k, 1.5% $250k-$400k, 2% $400k-$2M, 2.5% above $2M
      let tax = Math.min(price, 55000) * 0.005;
      if (price > 55000) tax += (Math.min(price, 250000) - 55000) * 0.01;
      if (price > 250000) tax += (Math.min(price, 400000) - 250000) * 0.015;
      if (price > 400000) tax += (Math.min(price, 2000000) - 400000) * 0.02;
      if (price > 2000000) tax += (price - 2000000) * 0.025;
      return tax;
    }
    case 'QC': {
      // Welcome Tax (Mutation Duties) standard provincial tiers
      let tax = Math.min(price, 58900) * 0.005;
      if (price > 58900) tax += (Math.min(price, 294600) - 58900) * 0.01;
      if (price > 294600) tax += (price - 294600) * 0.015;
      return tax;
    }
    case 'AB':
      // Alberta has no land transfer tax; title & mortgage registration fees (~$500 + $5 per $5k)
      return 100 + Math.ceil(price / 5000) * 5;
    case 'SK':
      // Saskatchewan title transfer fee (~0.4%)
      return price * 0.004;
    case 'MB': {
      let tax = 0;
      if (price > 30000) tax += (Math.min(price, 90000) - 30000) * 0.005;
      if (price > 90000) tax += (Math.min(price, 150000) - 90000) * 0.01;
      if (price > 150000) tax += (Math.min(price, 200000) - 150000) * 0.015;
      if (price > 200000) tax += (price - 200000) * 0.02;
      return tax;
    }
    case 'NS':
      // Typical municipal deed transfer tax (~1.5% in HRM / most municipalities)
      return price * 0.015;
    case 'NB':
      return price * 0.01;
    case 'PE':
      return price > 30000 ? price * 0.01 : 0;
    case 'NL':
      return 100 + Math.max(0, price - 500) * 0.004;
    case 'YT':
    case 'NT':
    case 'NU':
      return Math.max(150, price * 0.002);
    default:
      return 0;
  }
}

function calculate() {
  const province = provinceSelect.value;
  const price = parseFloat(priceInput.value) || 0;
  const downPayment = parseFloat(downPaymentInput.value) || 0;
  const annualRate = (parseFloat(rateInput.value) || 0) / 100;

  const baseLoan = Math.max(0, price - downPayment);
  const downPercent = price > 0 ? (downPayment / price) * 100 : 0;

  // CMHC Default Insurance rates for < 20% down payment (on homes under $1.5M)
  let cmhcRate = 0;
  if (price > 0 && baseLoan > 0 && downPercent < 20) {
    if (downPercent >= 15) cmhcRate = 0.028;
    else if (downPercent >= 10) cmhcRate = 0.031;
    else cmhcRate = 0.04;
  }

  const cmhcInsurance = baseLoan * cmhcRate;
  const totalLoan = baseLoan + cmhcInsurance;

  // Canadian semi-annual compounding converted to effective monthly rate
  const effectiveMonthlyRate = annualRate > 0 ? Math.pow(1 + annualRate / 2, 2 / 12) - 1 : 0;
  const totalMonths = amortYears * 12;

  let monthlyPayment = 0;
  if (totalLoan > 0) {
    if (effectiveMonthlyRate === 0) {
      monthlyPayment = totalLoan / totalMonths;
    } else {
      const factor = Math.pow(1 + effectiveMonthlyRate, totalMonths);
      monthlyPayment = totalLoan * ((effectiveMonthlyRate * factor) / (factor - 1));
    }
  }

  const displayPayment = payFrequency === 'biweekly' ? (monthlyPayment * 12) / 26 : monthlyPayment;
  const transferTax = estimateProvincialTransferTax(price, province);

  paymentLabel.textContent = payFrequency === 'biweekly' ? 'Estimated Bi-Weekly Payment' : 'Estimated Monthly Payment';
  paymentDisplay.textContent = formatCurrency(displayPayment);
  downPercentDisplay.textContent = `${downPercent.toFixed(1)}%`;
  cmhcDisplay.textContent = formatCurrency(cmhcInsurance);
  totalLoanDisplay.textContent = formatCurrency(totalLoan);
  transferTaxDisplay.textContent = formatCurrency(transferTax);
}

amortButtons.forEach((btn) => {
  btn.addEventListener('click', () => {
    amortButtons.forEach((b) => b.classList.remove('active'));
    btn.classList.add('active');
    amortYears = parseInt(btn.dataset.years);
    calculate();
  });
});

freqButtons.forEach((btn) => {
  btn.addEventListener('click', () => {
    freqButtons.forEach((b) => b.classList.remove('active'));
    btn.classList.add('active');
    payFrequency = btn.dataset.freq;
    calculate();
  });
});

[provinceSelect, priceInput, downPaymentInput, rateInput].forEach((el) => {
  el.addEventListener('input', calculate);
  el.addEventListener('change', calculate);
});

resetBtn.addEventListener('click', () => {
  provinceSelect.value = 'BC';
  priceInput.value = '';
  downPaymentInput.value = '';
  rateInput.value = '';
  amortYears = 25;
  payFrequency = 'monthly';
  amortButtons.forEach((b) => b.classList.remove('active'));
  document.querySelector('[data-years="25"]').classList.add('active');
  freqButtons.forEach((b) => b.classList.remove('active'));
  document.querySelector('[data-freq="monthly"]').classList.add('active');
  calculate();
});
