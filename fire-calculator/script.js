const investmentsInput = document.getElementById('investmentsInput');
const otherAssetsInput = document.getElementById('otherAssetsInput');
const debtInput = document.getElementById('debtInput');
const monthlySpendInput = document.getElementById('monthlySpendInput');
const yearsRetiredInput = document.getElementById('yearsRetiredInput');
const yearsRetiredLabel = document.getElementById('yearsRetiredLabel');
const resetBtn = document.getElementById('resetBtn');

const netWorthDisplay = document.getElementById('netWorthDisplay');
const rateMultDisplay = document.getElementById('rateMultDisplay');
const fiTargetDisplay = document.getElementById('fiTargetDisplay');
const gapDisplay = document.getElementById('gapDisplay');
const progressDisplay = document.getElementById('progressDisplay');

function formatCurrency(num) {
  const sign = num < 0 ? '-' : '';
  return `${sign}$${Math.abs(Math.round(num)).toLocaleString('en-US')}`;
}

// Scales safe withdrawal rate dynamically based on planned retirement duration
function getSafeWithdrawalRate(years) {
  if (years <= 15) return 0.055;      // 5.5% (~18.2x)
  if (years <= 25) return 0.045;      // 4.5% (~22.2x)
  if (years <= 35) return 0.040;      // 4.0% (25.0x standard)
  if (years <= 45) return 0.035;      // 3.5% (~28.6x)
  return 0.0325;                      // 3.25% (~30.8x for 46-60+ yrs)
}

function calculate() {
  const investments = parseFloat(investmentsInput.value) || 0;
  const otherAssets = parseFloat(otherAssetsInput.value) || 0;
  const debt = parseFloat(debtInput.value) || 0;
  const monthlySpend = parseFloat(monthlySpendInput.value) || 0;
  const yearsRetired = parseInt(yearsRetiredInput.value) || 30;

  yearsRetiredLabel.textContent = `${yearsRetired} years`;

  const swr = getSafeWithdrawalRate(yearsRetired);
  const multiplier = (1 / swr).toFixed(1);

  const netWorth = investments + otherAssets - debt;
  const annualSpend = monthlySpend * 12;
  const fiTarget = swr > 0 ? annualSpend / swr : 0;
  const gap = Math.max(0, fiTarget - investments);
  const progress = fiTarget > 0 ? Math.min(100, (investments / fiTarget) * 100) : 0;

  netWorthDisplay.textContent = formatCurrency(netWorth);
  rateMultDisplay.textContent = `${(swr * 100).toFixed(2)}% (${multiplier}x)`;
  fiTargetDisplay.textContent = formatCurrency(fiTarget);
  gapDisplay.textContent = formatCurrency(gap);
  progressDisplay.textContent = `${progress.toFixed(1)}%`;
}

[investmentsInput, otherAssetsInput, debtInput, monthlySpendInput, yearsRetiredInput].forEach((el) => {
  el.addEventListener('input', calculate);
});

resetBtn.addEventListener('click', () => {
  investmentsInput.value = '';
  otherAssetsInput.value = '';
  debtInput.value = '';
  monthlySpendInput.value = '';
  yearsRetiredInput.value = 30;
  calculate();
});

calculate();
