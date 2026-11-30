const provinceSelect = document.getElementById('provinceSelect');
const dayJobInput = document.getElementById('dayJobInput');
const sideIncomeInput = document.getElementById('sideIncomeInput');
const expensesInput = document.getElementById('expensesInput');
const resetBtn = document.getElementById('resetBtn');

const netProfitDisplay = document.getElementById('netProfitDisplay');
const incomeTaxDisplay = document.getElementById('incomeTaxDisplay');
const cppDisplay = document.getElementById('cppDisplay');
const setAsidePct = document.getElementById('setAsidePct');
const totalTaxDisplay = document.getElementById('totalTaxDisplay');
const takeHomeDisplay = document.getElementById('takeHomeDisplay');

function formatCurrency(num) {
  return `$${Math.round(num).toLocaleString('en-CA')}`;
}

function estimateCombinedMarginalRate(totalIncome, province) {
  if (totalIncome <= 16000) return 0.0;

  let fedRate = 0.15;
  if (totalIncome > 253000) fedRate = 0.33;
  else if (totalIncome > 177000) fedRate = 0.29;
  else if (totalIncome > 114000) fedRate = 0.26;
  else if (totalIncome > 57000) fedRate = 0.205;

  const provRates = {
    BC: totalIncome > 180000 ? 0.168 : totalIncome > 110000 ? 0.1229 : totalIncome > 49000 ? 0.077 : 0.0506,
    ON: totalIncome > 220000 ? 0.1316 : totalIncome > 105000 ? 0.1116 : totalIncome > 52000 ? 0.0915 : 0.0505,
    AB: totalIncome > 151000 ? 0.12 : 0.10,
    QC: totalIncome > 126000 ? 0.24 : totalIncome > 103000 ? 0.19 : totalIncome > 51000 ? 0.19 : 0.14,
    MB: totalIncome > 101000 ? 0.174 : totalIncome > 47000 ? 0.1275 : 0.108,
    SK: totalIncome > 152000 ? 0.145 : totalIncome > 53000 ? 0.125 : 0.105,
    NS: totalIncome > 93000 ? 0.175 : totalIncome > 59000 ? 0.1667 : 0.1495,
    NB: totalIncome > 185000 ? 0.195 : totalIncome > 101000 ? 0.16 : totalIncome > 51000 ? 0.14 : 0.094,
    NL: totalIncome > 154000 ? 0.178 : totalIncome > 87000 ? 0.158 : totalIncome > 44000 ? 0.145 : 0.087,
    PE: totalIncome > 105000 ? 0.167 : totalIncome > 64000 ? 0.138 : 0.0965,
    YT: totalIncome > 110000 ? 0.109 : 0.064,
    NT: totalIncome > 105000 ? 0.122 : 0.059,
    NU: totalIncome > 110000 ? 0.09 : 0.04
  };

  const provRate = provRates[province] || 0.10;
  const adjustedFed = province === 'QC' ? fedRate * 0.835 : fedRate;
  return Math.min(0.54, adjustedFed + provRate);
}

function calculate() {
  const province = provinceSelect.value;
  const dayJob = parseFloat(dayJobInput.value) || 0;
  const grossSide = parseFloat(sideIncomeInput.value) || 0;
  const expenses = parseFloat(expensesInput.value) || 0;

  const netProfit = Math.max(0, grossSide - expenses);
  const totalCombinedIncome = dayJob + netProfit;

  // CPP / QPP self-employed contribution (~11.9% on net earnings above $3,500 exemption if not maxed by day job)
  const cppRate = province === 'QC' ? 0.128 : 0.119;
  const maxPensionableRoom = Math.max(0, 71300 - dayJob);
  const exemptionRemaining = dayJob >= 3500 ? 0 : 3500 - dayJob;
  const pensionableSideEarnings = Math.max(0, Math.min(netProfit - exemptionRemaining, maxPensionableRoom));
  const cppOwed = pensionableSideEarnings * cppRate;

  // Employer half of CPP is deductible from taxable income
  const taxableSideIncome = Math.max(0, netProfit - cppOwed * 0.5);
  const marginalRate = estimateCombinedMarginalRate(totalCombinedIncome, province);
  const incomeTaxOwed = taxableSideIncome * marginalRate;

  const totalSetAside = incomeTaxOwed + cppOwed;
  const takeHome = Math.max(0, netProfit - totalSetAside);
  const pct = netProfit > 0 ? Math.round((totalSetAside / netProfit) * 100) : 0;

  netProfitDisplay.textContent = formatCurrency(netProfit);
  incomeTaxDisplay.textContent = formatCurrency(incomeTaxOwed);
  cppDisplay.textContent = formatCurrency(cppOwed);
  setAsidePct.textContent = `${pct}%`;
  totalTaxDisplay.textContent = formatCurrency(totalSetAside);
  takeHomeDisplay.textContent = formatCurrency(takeHome);
}

[provinceSelect, dayJobInput, sideIncomeInput, expensesInput].forEach((el) => {
  el.addEventListener('input', calculate);
  el.addEventListener('change', calculate);
});

resetBtn.addEventListener('click', () => {
  provinceSelect.value = 'BC';
  dayJobInput.value = '';
  sideIncomeInput.value = '';
  expensesInput.value = '';
  calculate();
});
