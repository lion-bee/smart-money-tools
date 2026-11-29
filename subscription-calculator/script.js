const nameInput = document.getElementById('subName');
const costInput = document.getElementById('subCost');
const cycleSelect = document.getElementById('subCycle');
const addBtn = document.getElementById('addBtn');
const clearBtn = document.getElementById('clearBtn');
const subList = document.getElementById('subList');

const monthlyDisplay = document.getElementById('monthlyTotal');
const yearlyDisplay = document.getElementById('yearlyTotal');
const tenYearDisplay = document.getElementById('tenYearTotal');

let subscriptions = [];

function render() {
  subList.innerHTML = '';
  let monthlyTotal = 0;

  subscriptions.forEach((sub, index) => {
    const monthlyEquivalent = sub.cycle === 'yearly' ? sub.cost / 12 : sub.cost;
    monthlyTotal += monthlyEquivalent;

    const li = document.createElement('li');
    li.className = 'sub-item';
    li.innerHTML = `
      <span>${sub.name} <small>($${sub.cost.toFixed(2)} ${sub.cycle === 'yearly' ? '/ yr' : '/ mo'})</small></span>
      <button type="button" class="remove-btn" data-index="${index}" aria-label="Remove">×</button>
    `;
    subList.appendChild(li);
  });

  const yearlyTotal = monthlyTotal * 12;

  // Compound growth of monthly contributions over 10 years (120 months) at 8% annual return
  const monthlyRate = 0.08 / 12;
  const months = 120;
  const tenYearTotal = monthlyTotal * ((Math.pow(1 + monthlyRate, months) - 1) / monthlyRate);

  monthlyDisplay.textContent = `$${monthlyTotal.toFixed(2)}`;
  yearlyDisplay.textContent = `$${yearlyTotal.toFixed(2)}`;
  tenYearDisplay.textContent = `$${tenYearTotal.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
}

addBtn.addEventListener('click', () => {
  const name = nameInput.value.trim() || 'Subscription';
  const cost = parseFloat(costInput.value);

  if (!cost || cost <= 0) return;

  subscriptions.push({
    name,
    cost,
    cycle: cycleSelect.value
  });

  nameInput.value = '';
  costInput.value = '';
  render();
});

subList.addEventListener('click', (e) => {
  if (e.target.classList.contains('remove-btn')) {
    const index = parseInt(e.target.dataset.index);
    subscriptions.splice(index, 1);
    render();
  }
});

clearBtn.addEventListener('click', () => {
  subscriptions = [];
  render();
});

// Load starter examples on page open so users immediately see how it works
render();
