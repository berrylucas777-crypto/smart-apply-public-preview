const savedKey = 'smart-apply-preview-shortlist-v2';
const checklistKey = 'smart-apply-preview-checklist-v2';

function readStored(key) {
  try {
    return JSON.parse(localStorage.getItem(key));
  } catch {
    return null;
  }
}

window.savePreviewShortlist = function savePreviewShortlist(shortlist, button) {
  const items = new Map();
  for (const tier of shortlist?.tiers ?? []) {
    for (const {uni, programme} of tier.items ?? []) {
      if (uni && programme && !items.has(uni)) items.set(uni, {uni, programme});
    }
  }
  const feedback = document.querySelector('[data-save-feedback]');
  const message = text => { if (feedback) feedback.textContent = text; };
  if (!items.size) {
    message('Run the matcher to generate a shortlist first.');
    return;
  }
  try {
    localStorage.setItem(savedKey, JSON.stringify([...items.values()]));
    message('Shortlist saved on this device. Open My study plan to see it.');
    if (button) button.textContent = 'Saved on this device';
  } catch {
    message('Browser storage is unavailable. You can still print your shortlist.');
  }
};

const entries = document.querySelector('[data-saved-plan]');
const clearButton = document.querySelector('[data-clear-plan]');
const status = document.querySelector('[data-plan-status]');
if (entries) {
  function renderSaved() {
    const rows = readStored(savedKey);
    entries.replaceChildren();
    const list = document.createElement(rows?.length ? 'ul' : 'p');
    if (rows?.length) {
      for (const row of rows) {
        const item = document.createElement('li');
        item.textContent = row.uni + ' — ' + row.programme;
        list.append(item);
      }
    } else {
      list.textContent = 'There is no shortlist saved in this browser yet.';
    }
    clearButton.hidden = !rows?.length;
    entries.append(list);
  }
  clearButton.addEventListener('click', () => {
    try {
      localStorage.removeItem(savedKey);
      renderSaved();
      status.textContent = 'Shortlist cleared.';
    } catch {
      status.textContent = 'Browser storage is unavailable.';
    }
  });
  const checklist = [...document.querySelectorAll('[data-step]')];
  const completed = readStored(checklistKey) ?? [];
  for (const box of checklist) {
    box.checked = completed.includes(box.dataset.step);
    box.addEventListener('change', () => {
      try {
        localStorage.setItem(checklistKey, JSON.stringify(checklist.filter(x => x.checked).map(x => x.dataset.step)));
      } catch {
        status.textContent = 'Browser storage is unavailable.';
      }
    });
  }
  renderSaved();
}
