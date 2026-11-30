const initialInput = document.getElementById('initialInput');
const recurringInput = document.getElementById('recurringInput');
const freqButtons = document.querySelectorAll('.freq-btn');
const yearsInput = document.getElementById('yearsInput');
const yearsLabel = document.getElementById('yearsLabel');
const returnInput = document.getElementById('returnInput');
const resetBtn = document.getElementById('resetBtn');

const contribCountDisplay = document.getElementById('contribCountDisplay');
const totalInvestedDisplay = document.getElementById('totalInvestedDisplay');
const totalGainsDisplay = document.getElementById('totalGainsDisplay');
const finalValueDisplay = document.getElementById('finalValueDisplay');

let periodsPerYear = 52; // Default: Weekly

function formatCurrency(num) {
  return `$${Math.round(num).toLocaleString('en-US')}`;
}

function calculate() {
  const initial = parseFloat(initialInput.value) || 0;
  const recurring = parseFloat(recurringInput.value) || 0;
  const years = parseInt(yearsInput.value) || 10;
  const annualRate = (parseFloat(returnInput.value) || 0) / 100;

  yearsLabel.textContent = `${years} ${years === 1 ? 'year' : 'years'}`;

  const totalPeriods = years * periodsPerYear;
  const periodicRate = annualRate / periodsPerYear;

  let futureValue = 0;
  if (periodicRate === 0) {
    futureValue = initial + recurring * totalPeriods;
  } else {
    const compoundFactor = Math.pow(1 + periodicRate, totalPeriods);
    futureValue = initial * compoundFactor + recurring * ((compoundFactor - 1) / periodicRate);
  }

  const totalCashInvested = initial + recurring * totalPeriods;
  const totalGains = Math.max(0, futureValue - totalCashInvested);

  contribCountDisplay.textContent = recurring > 0 ? `${totalPeriods.toLocaleString('en-US')} buys` : '0 buys';
  totalInvestedDisplay.textContent = formatCurrency(totalCashInvested);
  totalGainsDisplay.textContent = `+${formatCurrency(totalGains)}`;
  finalValueDisplay.textContent = formatCurrency(futureValue);
}

freqButtons.forEach((btn) => {
  btn.addEventListener('click', () => {
    freqButtons.forEach((b) => b.classList.remove('active'));
    btn.classList.add('active');
    periodsPerYear = parseInt(btn.dataset.periods);
    calculate();
  });
});

[initialInput, recurringInput, yearsInput, returnInput].forEach((el) => {
  el.addEventListener('input', calculate);
});

resetBtn.addEventListener('click', () => {
  initialInput.value = '';
  recurringInput.value = '';
  yearsInput.value = 10;
  returnInput.value = '';
  periodsPerYear = 52;
  freqButtons.forEach((b) => b.classList.remove('active'));
  document.querySelector('[data-periods="52"]').classList.add('active');
  calculate();
});

calculate();
