const expensesInput = document.getElementById('expensesInput');
const currentSavingsInput = document.getElementById('currentSavingsInput');
const apyInput = document.getElementById('apyInput');
const monthButtons = document.querySelectorAll('.month-btn');
const resetBtn = document.getElementById('resetBtn');

const goalDisplay = document.getElementById('goalAmount');
const remainingDisplay = document.getElementById('remainingAmount');
const highYieldDisplay = document.getElementById('highYieldEarned');
const extraEarnedDisplay = document.getElementById('extraEarned');

let targetMonths = 6;

function formatCurrency(num) {
  return `$${Math.round(num).toLocaleString('en-US')}`;
}

function calculate() {
  const monthlyExpenses = parseFloat(expensesInput.value) || 0;
  const currentSaved = parseFloat(currentSavingsInput.value) || 0;
  const apy = (parseFloat(apyInput.value) || 0) / 100;

  const goal = monthlyExpenses * targetMonths;
  const remaining = Math.max(0, goal - currentSaved);

  const highYieldInterest = goal * apy;
  const standardBankInterest = goal * 0.0001; // 0.01% standard big bank rate
  const extraDifference = Math.max(0, highYieldInterest - standardBankInterest);

  goalDisplay.textContent = formatCurrency(goal);
  remainingDisplay.textContent = formatCurrency(remaining);
  highYieldDisplay.textContent = formatCurrency(highYieldInterest);
  extraEarnedDisplay.textContent = `+${formatCurrency(extraDifference)}`;
}

monthButtons.forEach((btn) => {
  btn.addEventListener('click', () => {
    monthButtons.forEach((b) => b.classList.remove('active'));
    btn.classList.add('active');
    targetMonths = parseInt(btn.dataset.months);
    calculate();
  });
});

[expensesInput, currentSavingsInput, apyInput].forEach((el) => {
  el.addEventListener('input', calculate);
});

resetBtn.addEventListener('click', () => {
  expensesInput.value = '';
  currentSavingsInput.value = '';
  apyInput.value = '';
  targetMonths = 6;
  monthButtons.forEach((b) => b.classList.remove('active'));
  document.querySelector('[data-months="6"]').classList.add('active');
  calculate();
});
