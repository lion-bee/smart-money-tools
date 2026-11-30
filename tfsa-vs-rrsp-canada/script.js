const provinceSelect = document.getElementById('provinceSelect');
const currentIncomeInput = document.getElementById('currentIncomeInput');
const retireIncomeInput = document.getElementById('retireIncomeInput');
const contribInput = document.getElementById('contribInput');
const yearsInput = document.getElementById('yearsInput');
const yearsLabel = document.getElementById('yearsLabel');
const returnInput = document.getElementById('returnInput');
const resetBtn = document.getElementById('resetBtn');

const taxBracketDisplay = document.getElementById('taxBracketDisplay');
const refundDisplay = document.getElementById('refundDisplay');
const tfsaDisplay = document.getElementById('tfsaDisplay');
const rrspReinvestDisplay = document.getElementById('rrspReinvestDisplay');
const rrspSpentDisplay = document.getElementById('rrspSpentDisplay');
const winnerDisplay = document.getElementById('winnerDisplay');

// Approximate combined Federal + Provincial marginal tax rate by income tier
function estimateCanadianMarginalRate(income, province) {
  if (income <= 16000) return 0.0;

  let fedRate = 0.15;
  if (income > 253000) fedRate = 0.33;
  else if (income > 177000) fedRate = 0.29;
  else if (income > 114000) fedRate = 0.26;
  else if (income > 57000) fedRate = 0.205;

  const provRates = {
    BC: income > 180000 ? 0.168 : income > 110000 ? 0.1229 : income > 49000 ? 0.077 : 0.0506,
    ON: income > 220000 ? 0.1316 : income > 105000 ? 0.1116 : income > 52000 ? 0.0915 : 0.0505,
    AB: income > 151000 ? 0.12 : 0.10,
    QC: income > 126000 ? 0.24 : income > 103000 ? 0.19 : income > 51000 ? 0.19 : 0.14,
    MB: income > 101000 ? 0.174 : income > 47000 ? 0.1275 : 0.108,
    SK: income > 152000 ? 0.145 : income > 53000 ? 0.125 : 0.105,
    NS: income > 93000 ? 0.175 : income > 59000 ? 0.1667 : 0.1495,
    NB: income > 185000 ? 0.195 : income > 101000 ? 0.16 : income > 51000 ? 0.14 : 0.094,
    NL: income > 154000 ? 0.178 : income > 87000 ? 0.158 : income > 44000 ? 0.145 : 0.087,
    PE: income > 105000 ? 0.167 : income > 64000 ? 0.138 : 0.0965,
    OTHER: income > 110000 ? 0.115 : 0.07
  };

  const provRate = provRates[province] || 0.10;
  // Quebec has a 16.5% federal abatement
  const adjustedFed = province === 'QC' ? fedRate * 0.835 : fedRate;
  return Math.min(0.54, adjustedFed + provRate);
}

function formatCurrency(num) {
  return `$${Math.round(num).toLocaleString('en-CA')}`;
}

function futureValueAnnual(annualContrib, rate, years) {
  if (annualContrib <= 0) return 0;
  if (rate === 0) return annualContrib * years;
  return annualContrib * ((Math.pow(1 + rate, years) - 1) / rate);
}

function calculate() {
  const province = provinceSelect.value;
  const currentIncome = parseFloat(currentIncomeInput.value) || 0;
  const retireIncome = parseFloat(retireIncomeInput.value) || 0;
  const contrib = parseFloat(contribInput.value) || 0;
  const years = parseInt(yearsInput.value) || 20;
  const rate = (parseFloat(returnInput.value) || 0) / 100;

  yearsLabel.textContent = `${years} ${years === 1 ? 'year' : 'years'}`;

  const currentTax = estimateCanadianMarginalRate(currentIncome, province);
  const retireTax = estimateCanadianMarginalRate(retireIncome, province);

  taxBracketDisplay.textContent = `${(currentTax * 100).toFixed(1)}% → ${(retireTax * 100).toFixed(1)}%`;

  const tfsaFinal = futureValueAnnual(contrib, rate, years);
  const rrspPreTax = futureValueAnnual(contrib, rate, years);
  const rrspAfterTaxSpent = rrspPreTax * (1 - retireTax);

  const effectiveGrossContrib = currentTax < 1 ? contrib / (1 - currentTax) : contrib;
  const annualRefund = contrib * currentTax;
  const rrspReinvestPreTax = futureValueAnnual(effectiveGrossContrib, rate, years);
  const rrspAfterTaxReinvested = rrspReinvestPreTax * (1 - retireTax);

  refundDisplay.textContent = `${formatCurrency(annualRefund)} / yr`;
  tfsaDisplay.textContent = formatCurrency(tfsaFinal);
  rrspReinvestDisplay.textContent = formatCurrency(rrspAfterTaxReinvested);
  rrspSpentDisplay.textContent = formatCurrency(rrspAfterTaxSpent);

  if (contrib <= 0 || currentIncome <= 0) {
    winnerDisplay.textContent = '—';
  } else if (Math.abs(rrspAfterTaxReinvested - tfsaFinal) < 100) {
    winnerDisplay.textContent = 'Tie (Equal)';
  } else if (rrspAfterTaxReinvested > tfsaFinal) {
    winnerDisplay.textContent = 'RRSP Wins';
  } else {
    winnerDisplay.textContent = 'TFSA Wins';
  }
}

[provinceSelect, currentIncomeInput, retireIncomeInput, contribInput, yearsInput, returnInput].forEach((el) => {
  el.addEventListener('input', calculate);
  el.addEventListener('change', calculate);
});

resetBtn.addEventListener('click', () => {
  provinceSelect.value = 'BC';
  currentIncomeInput.value = '';
  retireIncomeInput.value = '';
  contribInput.value = '';
  yearsInput.value = 20;
  returnInput.value = '';
  calculate();
});

calculate();
