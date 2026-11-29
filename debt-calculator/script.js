const balanceInput = document.getElementById('balanceInput');
const aprInput = document.getElementById('aprInput');
const paymentInput = document.getElementById('paymentInput');
const extraInput = document.getElementById('extraInput');
const resetBtn = document.getElementById('resetBtn');
const warningMsg = document.getElementById('warningMsg');

const baseMonthsDisplay = document.getElementById('baseMonths');
const newMonthsDisplay = document.getElementById('newMonths');
const totalInterestDisplay = document.getElementById('totalInterest');
const interestSavedDisplay = document.getElementById('interestSaved');

function simulatePayoff(balance, apr, monthlyPayment) {
  if (balance <= 0 || monthlyPayment <= 0) return { months: 0, interest: 0, valid: true };
  const monthlyRate = (apr / 100) / 12;
  if (monthlyRate > 0 && monthlyPayment <= balance * monthlyRate) {
    return { months: 0, interest: 0, valid: false };
  }

  let remaining = balance;
  let months = 0;
  let totalInterest = 0;

  while (remaining > 0.01 && months < 600) {
    const interestCharge = remaining * monthlyRate;
    totalInterest += interestCharge;
    remaining = remaining + interestCharge - monthlyPayment;
    months++;
  }

  return { months, interest: totalInterest, valid: true };
}

function formatMonths(totalMonths) {
  if (totalMonths <= 0) return '0 mos';
  const years = Math.floor(totalMonths / 12);
  const months = totalMonths % 12;
  if (years === 0) return `${months} mo${months === 1 ? '' : 's'}`;
  if (months === 0) return `${years} yr${years === 1 ? '' : 's'}`;
  return `${years} yr${years === 1 ? '' : 's'} ${months} mo`;
}

function calculate() {
  const balance = parseFloat(balanceInput.value) || 0;
  const apr = parseFloat(aprInput.value) || 0;
  const basePay = parseFloat(paymentInput.value) || 0;
  const extraPay = parseFloat(extraInput.value) || 0;

  const baseResult = simulatePayoff(balance, apr, basePay);
  const newResult = simulatePayoff(balance, apr, basePay + extraPay);

  if (!newResult.valid && balance > 0) {
    warningMsg.style.display = 'block';
    baseMonthsDisplay.textContent = '—';
    newMonthsDisplay.textContent = '—';
    totalInterestDisplay.textContent = '—';
    interestSavedDisplay.textContent = '$0';
    return;
  }

  warningMsg.style.display = 'none';
  baseMonthsDisplay.textContent = baseResult.valid ? formatMonths(baseResult.months) : 'Never';
  newMonthsDisplay.textContent = formatMonths(newResult.months);
  totalInterestDisplay.textContent = `$${Math.round(newResult.interest).toLocaleString('en-US')}`;

  const saved = baseResult.valid ? Math.max(0, baseResult.interest - newResult.interest) : 0;
  interestSavedDisplay.textContent = `$${Math.round(saved).toLocaleString('en-US')}`;
}

[balanceInput, aprInput, paymentInput, extraInput].forEach((el) => {
  el.addEventListener('input', calculate);
});

resetBtn.addEventListener('click', () => {
  balanceInput.value = '';
  aprInput.value = '';
  paymentInput.value = '';
  extraInput.value = '';
  calculate();
});


calculate();
