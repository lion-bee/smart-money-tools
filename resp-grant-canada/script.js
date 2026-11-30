const childAgeInput = document.getElementById('childAgeInput');
const currentRespInput = document.getElementById('currentRespInput');
const monthlyContribInput = document.getElementById('monthlyContribInput');
const returnInput = document.getElementById('returnInput');
const resetBtn = document.getElementById('resetBtn');

const userTotalDisplay = document.getElementById('userTotalDisplay');
const grantTotalDisplay = document.getElementById('grantTotalDisplay');
const growthDisplay = document.getElementById('growthDisplay');
const finalTotalDisplay = document.getElementById('finalTotalDisplay');

function formatCurrency(num) {
  return `$${Math.round(num).toLocaleString('en-CA')}`;
}

function calculate() {
  const ageVal = childAgeInput.value;
  const age = ageVal === '' ? 0 : Math.min(17, Math.max(0, parseInt(ageVal) || 0));
  const startingBalance = parseFloat(currentRespInput.value) || 0;
  const monthlyContrib = parseFloat(monthlyContribInput.value) || 0;
  const annualRate = (parseFloat(returnInput.value) || 0) / 100;

  // Simulate year by year until age 18 (CESG grants apply through the year the child turns 17)
  const yearsUntil18 = Math.max(0, 18 - age);
  const monthlyRate = annualRate / 12;

  let balance = startingBalance;
  let totalUserContribs = startingBalance;
  let totalGrants = 0;
  const lifetimeGrantCap = 7200;

  for (let y = 0; y < yearsUntil18; y++) {
    const currentYearAge = age + y;
    const annualUserContrib = monthlyContrib * 12;

    // 20% CESG match up to $500/year (or $1,000 catch-up if prior years unused), capped at $7,200 lifetime
    let yearlyGrant = 0;
    if (currentYearAge <= 17 && totalGrants < lifetimeGrantCap) {
      const potentialMatch = annualUserContrib * 0.20;
      const annualCap = currentYearAge > 0 ? 1000 : 500;
      yearlyGrant = Math.min(potentialMatch, annualCap, lifetimeGrantCap - totalGrants);
    }

    const monthlyGrant = yearlyGrant / 12;

    for (let m = 0; m < 12; m++) {
      balance = (balance + monthlyContrib + monthlyGrant) * (1 + monthlyRate);
    }

    totalUserContribs += annualUserContrib;
    totalGrants += yearlyGrant;
  }

  const totalGrowth = Math.max(0, balance - totalUserContribs - totalGrants);

  userTotalDisplay.textContent = formatCurrency(totalUserContribs);
  grantTotalDisplay.textContent = `+${formatCurrency(totalGrants)}`;
  growthDisplay.textContent = formatCurrency(totalGrowth);
  finalTotalDisplay.textContent = formatCurrency(balance);
}

[childAgeInput, currentRespInput, monthlyContribInput, returnInput].forEach((el) => {
  el.addEventListener('input', calculate);
});

resetBtn.addEventListener('click', () => {
  childAgeInput.value = '';
  currentRespInput.value = '';
  monthlyContribInput.value = '';
  returnInput.value = '';
  calculate();
});
