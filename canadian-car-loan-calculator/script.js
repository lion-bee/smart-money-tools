const provinceSelect = document.getElementById('provinceSelect');
const priceInput = document.getElementById('priceInput');
const tradeInInput = document.getElementById('tradeInInput');
const downPaymentInput = document.getElementById('downPaymentInput');
const rateInput = document.getElementById('rateInput');
const termButtons = document.querySelectorAll('.term-btn');
const freqButtons = document.querySelectorAll('.freq-btn');
const resetBtn = document.getElementById('resetBtn');

const paymentLabel = document.getElementById('paymentLabel');
const paymentDisplay = document.getElementById('paymentDisplay');
const taxRateLabel = document.getElementById('taxRateLabel');
const taxAmountDisplay = document.getElementById('taxAmountDisplay');
const loanAmountDisplay = document.getElementById('loanAmountDisplay');
const totalInterestDisplay = document.getElementById('totalInterestDisplay');

const provincialTaxRates = {
  BC: 0.12,
  ON: 0.13,
  AB: 0.05,
  QC: 0.14975,
  MB: 0.12,
  SK: 0.11,
  NS: 0.14,
  NB: 0.15,
  NL: 0.15,
  PE: 0.15,
  YT: 0.05,
  NT: 0.05,
  NU: 0.05
};

let loanMonths = 60;
let payFrequency = 'monthly';

function formatCurrency(num) {
  return `$${Math.round(num).toLocaleString('en-CA')}`;
}

function calculate() {
  const province = provinceSelect.value;
  const price = parseFloat(priceInput.value) || 0;
  const tradeIn = parseFloat(tradeInInput.value) || 0;
  const downPayment = parseFloat(downPaymentInput.value) || 0;
  const annualRate = (parseFloat(rateInput.value) || 0) / 100;

  const taxRate = provincialTaxRates[province] || 0.12;
  const pctLabel = province === 'QC' ? '14.975%' : `${Math.round(taxRate * 100)}%`;
  taxRateLabel.textContent = pctLabel;

  // In Canada, sales tax applies to the vehicle price minus trade-in allowance
  const taxableAmount = Math.max(0, price - tradeIn);
  const salesTax = taxableAmount * taxRate;

  const totalFinanced = Math.max(0, taxableAmount + salesTax - downPayment);
  const monthlyRate = annualRate / 12;

  let monthlyPayment = 0;
  if (totalFinanced > 0) {
    if (monthlyRate === 0) {
      monthlyPayment = totalFinanced / loanMonths;
    } else {
      const factor = Math.pow(1 + monthlyRate, loanMonths);
      monthlyPayment = totalFinanced * ((monthlyRate * factor) / (factor - 1));
    }
  }

  const totalPaid = monthlyPayment * loanMonths;
  const totalInterest = Math.max(0, totalPaid - totalFinanced);
  const displayPayment = payFrequency === 'biweekly' ? (monthlyPayment * 12) / 26 : monthlyPayment;

  paymentLabel.textContent = payFrequency === 'biweekly' ? 'Estimated Bi-Weekly Payment' : 'Estimated Monthly Payment';
  paymentDisplay.textContent = formatCurrency(displayPayment);
  taxAmountDisplay.textContent = formatCurrency(salesTax);
  loanAmountDisplay.textContent = formatCurrency(totalFinanced);
  totalInterestDisplay.textContent = formatCurrency(totalInterest);
}

termButtons.forEach((btn) => {
  btn.addEventListener('click', () => {
    termButtons.forEach((b) => b.classList.remove('active'));
    btn.classList.add('active');
    loanMonths = parseInt(btn.dataset.months);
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

[provinceSelect, priceInput, tradeInInput, downPaymentInput, rateInput].forEach((el) => {
  el.addEventListener('input', calculate);
  el.addEventListener('change', calculate);
});

resetBtn.addEventListener('click', () => {
  provinceSelect.value = 'BC';
  priceInput.value = '';
  tradeInInput.value = '';
  downPaymentInput.value = '';
  rateInput.value = '';
  loanMonths = 60;
  payFrequency = 'monthly';
  termButtons.forEach((b) => b.classList.remove('active'));
  document.querySelector('[data-months="60"]').classList.add('active');
  freqButtons.forEach((b) => b.classList.remove('active'));
  document.querySelector('[data-freq="monthly"]').classList.add('active');
  calculate();
});

calculate();
