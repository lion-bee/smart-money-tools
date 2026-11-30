const modeButtons = document.querySelectorAll('.mode-btn');
const payLabel = document.getElementById('payLabel');
const payInput = document.getElementById('payInput');
const hoursInput = document.getElementById('hoursPerWeek');
const itemPriceInput = document.getElementById('itemPrice');
const resetBtn = document.getElementById('resetBtn');

const hourlyDisplay = document.getElementById('hourlyDisplay');
const monthlyDisplay = document.getElementById('monthlyDisplay');
const annualDisplay = document.getElementById('annualDisplay');
const workHoursDisplay = document.getElementById('workHoursDisplay');

let payMode = 'salary';

function calculate() {
  const payValue = parseFloat(payInput.value) || 0;
  const weeklyHours = parseFloat(hoursInput.value) || 40;
  const itemPrice = parseFloat(itemPriceInput.value) || 0;

  let hourlyRate = 0;
  let annualSalary = 0;

  if (payMode === 'salary') {
    annualSalary = payValue;
    hourlyRate = weeklyHours > 0 ? annualSalary / (weeklyHours * 52) : 0;
  } else {
    hourlyRate = payValue;
    annualSalary = hourlyRate * weeklyHours * 52;
  }

  const monthlySalary = annualSalary / 12;

  hourlyDisplay.textContent = `$${hourlyRate.toFixed(2)} / hr`;
  monthlyDisplay.textContent = `$${Math.round(monthlySalary).toLocaleString('en-US')} / mo`;
  annualDisplay.textContent = `$${Math.round(annualSalary).toLocaleString('en-US')} / yr`;

  if (hourlyRate > 0 && itemPrice > 0) {
    const hoursNeeded = itemPrice / hourlyRate;
    workHoursDisplay.textContent = `${hoursNeeded.toFixed(1)} hrs`;
  } else {
    workHoursDisplay.textContent = '0 hrs';
  }
}

modeButtons.forEach((btn) => {
  btn.addEventListener('click', () => {
    modeButtons.forEach((b) => b.classList.remove('active'));
    btn.classList.add('active');
    payMode = btn.dataset.mode;

    if (payMode === 'salary') {
      payLabel.textContent = 'Annual Salary ($)';
      payInput.placeholder = 'e.g. 55000';
    } else {
      payLabel.textContent = 'Hourly Wage ($)';
      payInput.placeholder = 'e.g. 26.50';
    }
    calculate();
  });
});

[payInput, hoursInput, itemPriceInput].forEach((el) => {
  el.addEventListener('input', calculate);
});

resetBtn.addEventListener('click', () => {
  payInput.value = '';
  hoursInput.value = '';
  itemPriceInput.value = '';
  payMode = 'salary';
  modeButtons.forEach((b) => b.classList.remove('active'));
  document.querySelector('[data-mode="salary"]').classList.add('active');
  payLabel.textContent = 'Annual Salary ($)';
  payInput.placeholder = 'e.g. 55000';
  calculate();
});
