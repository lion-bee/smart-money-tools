const billInput = document.getElementById('billAmount');
const taxInput = document.getElementById('taxAmount');
const customTipInput = document.getElementById('customTip');
const splitInput = document.getElementById('splitCount');
const tipButtons = document.querySelectorAll('.tip-btn');
const decreaseBtn = document.getElementById('decreaseSplit');
const increaseBtn = document.getElementById('increaseSplit');
const resetBtn = document.getElementById('resetBtn');

const tipTotalDisplay = document.getElementById('tipTotal');
const grandTotalDisplay = document.getElementById('grandTotal');
const perPersonDisplay = document.getElementById('perPerson');

let selectedTipPercent = 18;

function calculate() {
  const bill = parseFloat(billInput.value) || 0;
  const tax = parseFloat(taxInput.value) || 0;
  const people = Math.max(1, parseInt(splitInput.value) || 1);

  const tippableAmount = Math.max(0, bill - tax);
  const tipAmount = tippableAmount * (selectedTipPercent / 100);
  const totalBill = bill + tipAmount;
  const perPerson = totalBill / people;

  tipTotalDisplay.textContent = `$${tipAmount.toFixed(2)}`;
  grandTotalDisplay.textContent = `$${totalBill.toFixed(2)}`;
  perPersonDisplay.textContent = `$${perPerson.toFixed(2)}`;
}

tipButtons.forEach((btn) => {
  btn.addEventListener('click', () => {
    tipButtons.forEach((b) => b.classList.remove('active'));
    btn.classList.add('active');
    selectedTipPercent = parseFloat(btn.dataset.tip);
    customTipInput.value = '';
    calculate();
  });
});

customTipInput.addEventListener('input', () => {
  tipButtons.forEach((b) => b.classList.remove('active'));
  selectedTipPercent = parseFloat(customTipInput.value) || 0;
  calculate();
});

decreaseBtn.addEventListener('click', () => {
  const current = parseInt(splitInput.value) || 1;
  if (current > 1) {
    splitInput.value = current - 1;
    calculate();
  }
});

increaseBtn.addEventListener('click', () => {
  const current = parseInt(splitInput.value) || 1;
  splitInput.value = current + 1;
  calculate();
});

billInput.addEventListener('input', calculate);
taxInput.addEventListener('input', calculate);
splitInput.addEventListener('input', calculate);

resetBtn.addEventListener('click', () => {
  billInput.value = '';
  taxInput.value = '';
  customTipInput.value = '';
  splitInput.value = 1;
  selectedTipPercent = 18;
  tipButtons.forEach((b) => b.classList.remove('active'));
  document.querySelector('[data-tip="18"]').classList.add('active');
  calculate();
});
