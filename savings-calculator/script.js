const initialInput = document.getElementById('initialDeposit');
const monthlyInput = document.getElementById('monthlyContrib');
const yearsInput = document.getElementById('yearsInput');
const yearsLabel = document.getElementById('yearsLabel');
const rateInput = document.getElementById('rateInput');
const resetBtn = document.getElementById('resetBtn');

const principalDisplay = document.getElementById('totalPrincipal');
const interestDisplay = document.getElementById('totalInterest');
const futureDisplay = document.getElementById('futureValue');

function formatCurrency(num) {
  return `$${Math.round(num).toLocaleString('en-US')}`;
}

function calculate() {
  const principal = parseFloat(initialInput.value) || 0;
  const monthly = parseFloat(monthlyInput.value) || 0;
  const years = parseInt(yearsInput.value) || 1;
  const annualRate = (parseFloat(rateInput.value) || 0) / 100;

  yearsLabel.textContent = `${years} ${years === 1 ? 'year' : 'years'}`;

  const months = years * 12;
  const monthlyRate = annualRate / 12;

  let futureValue = 0;
  if (monthlyRate === 0) {
    futureValue = principal + monthly * months;
  } else {
    const compoundFactor = Math.pow(1 + monthlyRate, months);
    futureValue = principal * compoundFactor + monthly * ((compoundFactor - 1) / monthlyRate);
  }

  const totalContributions = principal + monthly * months;
  const totalGrowth = Math.max(0, futureValue - totalContributions);

  principalDisplay.textContent = formatCurrency(totalContributions);
  interestDisplay.textContent = `+${formatCurrency(totalGrowth)}`;
  futureDisplay.textContent = formatCurrency(futureValue);
}

initialInput.addEventListener('input', calculate);
monthlyInput.addEventListener('input', calculate);
yearsInput.addEventListener('input', calculate);
rateInput.addEventListener('input', calculate);

resetBtn.addEventListener('click', () => {
  initialInput.value = '';
  monthlyInput.value = '';
  yearsInput.value = 20;
  rateInput.value = '';
  calculate();
});

calculate();