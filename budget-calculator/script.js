const incomeInput = document.getElementById('incomeInput');
const freqButtons = document.querySelectorAll('.freq-btn');
const resetBtn = document.getElementById('resetBtn');

const needsDisplay = document.getElementById('needsAmount');
const wantsDisplay = document.getElementById('wantsAmount');
const savingsDisplay = document.getElementById('savingsAmount');
const monthlyEquivDisplay = document.getElementById('monthlyEquiv');

let frequency = 'monthly';

function formatMoney(num) {
  return `$${num.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
}

function calculate() {
  const paycheck = parseFloat(incomeInput.value) || 0;

  const needs = paycheck * 0.50;
  const wants = paycheck * 0.30;
  const savings = paycheck * 0.20;

  let monthlyTotal = paycheck;
  if (frequency === 'weekly') {
    monthlyTotal = (paycheck * 52) / 12;
  } else if (frequency === 'biweekly') {
    monthlyTotal = (paycheck * 26) / 12;
  }

  needsDisplay.textContent = formatMoney(needs);
  wantsDisplay.textContent = formatMoney(wants);
  savingsDisplay.textContent = formatMoney(savings);
  monthlyEquivDisplay.textContent = `${formatMoney(monthlyTotal)} / mo`;
}

freqButtons.forEach((btn) => {
  btn.addEventListener('click', () => {
    freqButtons.forEach((b) => b.classList.remove('active'));
    btn.classList.add('active');
    frequency = btn.dataset.freq;
    calculate();
  });
});

incomeInput.addEventListener('input', calculate);

resetBtn.addEventListener('click', () => {
  incomeInput.value = '';
  frequency = 'monthly';
  freqButtons.forEach((b) => b.classList.remove('active'));
  document.querySelector('[data-freq="monthly"]').classList.add('active');
  calculate();
});
