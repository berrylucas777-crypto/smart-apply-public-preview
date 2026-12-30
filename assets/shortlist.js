
/* Shortlist plan renderer · builds the printable “Student University Shortlist” sheet */
(function(){
  var form = document.getElementById('profile');
  var box = document.getElementById('results');
  var list = document.getElementById('resultList');
  if (!form || !list) return;

  var UPPER_MONTHS = ['JAN','FEB','MAR','APR','MAY','JUN','JUL','AUG','SEP','OCT','NOV','DEC'];
  var MONTHS = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];

  function esc(v){
    return String(v == null ? '' : v).replace(/[&<>"']/g, function(c){
      return { '&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;', "'":'&#39;' }[c];
    });
  }
  function money(n){
    var v = Math.round(Number(n) || 0);
    return 'RMB ' + String(v).replace(/\B(?=(\d{3})+(?!\d))/g, ',');
  }
  function stamp(iso){
    var d = iso ? new Date(iso) : new Date();
    if (isNaN(d.getTime())) d = new Date();
    return d.getDate() + ' ' + UPPER_MONTHS[d.getMonth()] + ' ' + d.getFullYear();
  }
  function shortDate(iso){
    var m = String(iso || '').match(/^(\d{4})-(\d{2})-(\d{2})$/);
    if (!m) return iso || '';
    return Number(m[3]) + ' ' + MONTHS[Number(m[2]) - 1] + ' ' + m[1];
  }

  /* Entry requirements: short labelled lines, at most three per row. */
  function entryLines(item){
    var out = [];
    if (item.gpa != null && isFinite(Number(item.gpa))) {
      out.push({ k: 'GPA', v: Number(item.gpa).toFixed(1) + ' / 4.0 minimum' });
    }
    var lang = String(item.english || '').split(/\s+or\s+/)[0];
    if (lang) out.push({ k: /HSK|Chinese/i.test(lang) ? 'Chinese' : 'English', v: lang });
    if (item.deadline) out.push({ k: 'Deadline', v: shortDate(item.deadline) });
    if (item.tuitionRMB) out.push({ k: 'Tuition', v: money(item.tuitionRMB) + ' / year' });
    return out.slice(0, 3);
  }

  function rowHtml(item){
    var reqs = entryLines(item).map(function(line){
      return '<span class="plan-req"><span class="plan-req-k">' + esc(line.k) + '</span>'
        + '<span class="plan-req-v">' + esc(line.v) + '</span></span>';
    }).join('');
    return '<tr class="plan-row">'
      + '<td><span class="plan-uni">' + esc(item.uni) + '</span>'
      +   '<span class="plan-prog">' + esc(item.programme) + '</span></td>'
      + '<td><span class="plan-city">' + esc(item.city) + '</span></td>'
      + '<td>' + reqs + '</td>'
      + '<td><p class="plan-about">' + esc(item.about || '') + '</p>'
      +   '<a class="plan-link" href="' + esc(item.url) + '" target="_blank" rel="noopener">Official page ↗</a></td>'
      + '</tr>';
  }

  function bandHtml(tier){
    return '<tr class="plan-band"><td colspan="4">' + esc(String(tier.label || '').toUpperCase()) + '</td></tr>';
  }

  function render(shortlist){
    window.__smartApplyShortlist = shortlist;
    var s = shortlist.summary || {};
    var stats = shortlist.stats || { count: 0, tuitionMin: 0, tuitionMax: 0 };
    var rows = '';
    var seenUni = {};
    (shortlist.tiers || []).forEach(function(tier){
      /* 每所院校只保留一行（取匹配度最高的那个项目），避免同一学校重复出现 */
      var items = (tier.items || []).filter(function(item){
        var key = String(item.uni || '').toLowerCase();
        if (seenUni[key]) return false;
        seenUni[key] = true;
        return true;
      });
      if (!items.length) return;
      rows += bandHtml(tier);
      items.forEach(function(item){ rows += rowHtml(item); });
    });
    var subtitle = [
      (s.cities || []).join(' · ') || 'Multiple cities',
      s.intake || '2027',
      'English / Chinese-taught'
    ].join(' | ');

    list.innerHTML = '<div class="plan-doc" id="planDoc">'
      + '<div class="plan-head"><span class="plan-brand">SMART <b>APPLY</b></span>'
      +   '<span class="plan-meta">STUDENT SHORTLIST · ' + stamp(shortlist.generatedAt) + '</span></div>'
      + '<h2 class="plan-title">Your Study in China Shortlist</h2>'
      + '<p class="plan-sub">' + esc(subtitle) + '</p>'
      + '<p class="plan-line">' + esc(s.line || '') + '</p>'
      + '<div class="plan-scroll"><table class="plan-table">'
      +   '<colgroup><col class="plan-col-uni"><col class="plan-col-city">'
      +     '<col class="plan-col-req"><col class="plan-col-about"></colgroup>'
      +   '<thead><tr><th>University</th><th>City</th><th>Entry requirements</th><th>About</th></tr></thead><tbody>'
      +   (rows || '<tr class="plan-row"><td colspan="4">No programmes matched this profile yet.</td></tr>')
      + '</tbody></table></div>'
      + '<div class="plan-foot">'
      +   '<p class="plan-stats">' + stats.count + ' programmes · tuition ' + money(stats.tuitionMin) + '–' + money(stats.tuitionMax) + ' per year</p>'
      +   '<p class="plan-disclaimer">Preliminary options, not offers of admission. Requirements and deadlines are indicative and depend on the official programme pages.</p>'
      +   '<p class="plan-next"><strong>Next step</strong> — book a short review with an advisor to confirm your documents, scholarship route and deadlines.</p>'
      +   '<div class="plan-actions">'
      +     '<button class="btn" type="button" id="planPrintBtn">Print / Save as PDF</button>'
      +     '<button class="btn outline" type="button" id="planSaveBtn">Save on this device</button>'
      +     '<a class="btn outline" href="https://wa.me/8615692000056" target="_blank" rel="noopener">WhatsApp consult</a>'
      +   '</div>'
      + '</div></div>';

    var printBtn = document.getElementById('planPrintBtn');
    if (printBtn) printBtn.addEventListener('click', function(){ window.print(); });
    var accountBtn = document.getElementById('planSaveBtn');
    if (accountBtn) accountBtn.addEventListener('click', function(){ window.savePreviewShortlist(shortlist, accountBtn); });
    if (box) box.style.display = 'block';
  }

  form.addEventListener('submit', function(e){
    e.preventDefault();
    var profile = {};
    new FormData(form).forEach(function(v, k){ profile[k] = v; });
    var target = profile.target, education = profile.education;
    if ((target === 'Master' && education === 'High school') || (target === 'PhD' && education !== 'Master')) {
      alert(lang === 'en'
        ? 'The selected degree normally requires a higher prior qualification. Please review your education level.'
        : '当前申请学位通常要求更高的前置学历，请检查学历选项。');
      return;
    }
    if (typeof window.buildShortlist !== 'function') {
      alert(lang === 'en'
        ? 'The matching engine could not be loaded. Please refresh the page.'
        : '匹配引擎未能加载，请刷新页面。');
      return;
    }
    render(window.buildShortlist(profile));
    if (box) box.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
  });
})();
