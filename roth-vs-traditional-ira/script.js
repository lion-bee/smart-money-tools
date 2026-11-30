const filingSelect = document.getElementById('filingSelect');
const currentIncomeInput = document.getElementById('currentIncomeInput');
const retireIncomeInput = document.getElementById('retireIncomeInput');
const contribInput = document.getElementById('contribInput');
const yearsInput = document.getElementById('yearsInput');
const yearsLabel = document.getElementById('yearsLabel');
const returnInput = document.getElementById('returnInput');
const resetBtn = document.getElementById('resetBtn');

const taxBracketDisplay = document.getElementById('taxBracketDisplay');
const taxSaveDisplay = document.getElementById('taxSaveDisplay');
const rothDisplay = document.getElementById('rothDisplay');
const tradReinvestDisplay = document.getElementById('tradReinvestDisplay');
const tradSpentDisplay = document.getElementById('tradSpentDisplay');
const winnerDisplay = document.getElementById('winnerDisplay');

// Approximate US Federal Marginal Tax Bracket (after standard deduction)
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

function futureValueAnnual(annualContrib, rate, years) {
  if (annualContrib <= 0) return 0;
  if (rate === 0) return annualContrib * years;
  return annualContrib * ((Math.pow(1 + rate, years) - 1) / rate);
}

function calculate() {
  const status = filingSelect.value;
  const currentIncome = parseFloat(currentIncomeInput.value) || 0;
  const retireIncome = parseFloat(retireIncomeInput.value) || 0;
  const contrib = parseFloat(contribInput.value) || 0;
  const years = parseInt(yearsInput.value) || 20;
  const rate = (parseFloat(returnInput.value) || 0) / 100;

  yearsLabel.textContent = `${years} ${years === 1 ? 'year' : 'years'}`;

  const currentTax = estimateUSFederalMarginalRate(currentIncome, status);
  const retireTax = estimateUSFederalMarginalRate(retireIncome, status);

  taxBracketDisplay.textContent = `${Math.round(currentTax * 100)}% → ${Math.round(retireTax * 100)}%`;

  // Roth: After-tax dollars contributed, 100% tax-free in retirement
  const rothFinal = futureValueAnnual(contrib, rate, years);

  // Traditional (Tax savings spent): Pre-tax contribution grows, taxed on withdrawal
  const tradPreTax = futureValueAnnual(contrib, rate, years);
  const tradAfterTaxSpent = tradPreTax * (1 - retireTax);

  // Traditional (Tax savings reinvested): Grossed-up contribution = contrib / (1 - currentTax)
  const effectiveGrossContrib = currentTax < 1 ? contrib / (1 - currentTax) : contrib;
  const annualTaxSave = contrib * currentTax;
  const tradReinvestPreTax = futureValueAnnual(effectiveGrossContrib, rate, years);
  const tradAfterTaxReinvested = tradReinvestPreTax * (1 - retireTax);

  taxSaveDisplay.textContent = `${formatCurrency(annualTaxSave)} / yr`;
  rothDisplay.textContent = formatCurrency(rothFinal);
  tradReinvestDisplay.textContent = formatCurrency(tradAfterTaxReinvested);
  tradSpentDisplay.textContent = formatCurrency(tradAfterTaxSpent);

  if (contrib <= 0 || currentIncome <= 0) {
    winnerDisplay.textContent = '—';
  } else if (Math.abs(tradAfterTaxReinvested - rothFinal) < 100) {
    winnerDisplay.textContent = 'Tie (Equal)';
  } else if (tradAfterTaxReinvested > rothFinal) {
    winnerDisplay.textContent = 'Traditional Wins';
  } else {
    winnerDisplay.textContent = 'Roth Wins';
  }
}

[filingSelect, currentIncomeInput, retireIncomeInput, contribInput, yearsInput, returnInput].forEach((el) => {
  el.addEventListener('input', calculate);
  el.addEventListener('change', calculate);
});

resetBtn.addEventListener('click', () => {
  filingSelect.value = 'single';
  currentIncomeInput.value = '';
  retireIncomeInput.value = '';
  contribInput.value = '';
  yearsInput.value = 20;
  returnInput.value = '';
  calculate();
});

calculate();
