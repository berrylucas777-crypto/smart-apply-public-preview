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
  const message = (english, chinese) => { if (feedback) feedback.textContent = lang === 'zh' ? chinese : english; };
  if (!items.size) {
    message('Run the matcher to generate a shortlist first.', '请先生成院校名单。');
    return;
  }
  try {
    localStorage.setItem(savedKey, JSON.stringify([...items.values()]));
    message('Shortlist saved on this device. Open My study plan to see it.', '院校名单已保存至此设备，可在「我的留学计划」查看。');
    if (button) button.textContent = lang === 'zh' ? '已保存至此设备' : 'Saved on this device';
  } catch {
    message('Browser storage is unavailable. You can still print your shortlist.', '此浏览器无法保存，你仍可打印院校名单。');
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
      list.textContent = lang === 'zh' ? '当前浏览器还没有保存院校名单。' : 'There is no shortlist saved in this browser yet.';
    }
    clearButton.hidden = !rows?.length;
    entries.append(list);
  }
  clearButton.addEventListener('click', () => {
    try {
      localStorage.removeItem(savedKey);
      renderSaved();
      status.textContent = lang === 'zh' ? '已清除院校名单。' : 'Shortlist cleared.';
    } catch {
      status.textContent = lang === 'zh' ? '此浏览器无法保存。' : 'Browser storage is unavailable.';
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
        status.textContent = lang === 'zh' ? '此浏览器无法保存。' : 'Browser storage is unavailable.';
      }
    });
  }
  renderSaved();
  document.addEventListener('previewlanguagechange',renderSaved);
}
