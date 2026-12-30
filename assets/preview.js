const $ = id => document.getElementById(id);
let lang = sessionStorage.getItem('preview-language') === 'zh' ? 'zh' : 'en';
const nav = $('site-nav');
const menu = document.querySelector('.menu-toggle');
const header = document.querySelector('.site-header');
const closeMenu = nav.querySelector('.drawer-close');
const drawerMode = matchMedia('(max-width: 800px), (max-height: 500px) and (orientation: landscape) and (pointer: coarse)');
const desktopItems = [...nav.querySelectorAll('.nav-item')];
let activeMenu;

function setDesktopMenu(item) {
  if (activeMenu === item) return;
  activeMenu?.classList.remove('nav-active');
  activeMenu = item;
  activeMenu?.classList.add('nav-active');
  header.classList.toggle('mega-open', Boolean(activeMenu));
}

function setMenu(open) {
  menu.setAttribute('aria-expanded', open);
  document.body.classList.toggle('menu-open', open);
  $('main').inert = open;
  document.querySelector('.footer').inert = open;
  if (open) closeMenu.focus({preventScroll:true});
}
menu.addEventListener('click', () => setMenu(menu.getAttribute('aria-expanded') !== 'true'));
closeMenu.addEventListener('click', () => { setMenu(false); menu.focus({preventScroll:true}); });
const navShade = header.querySelector('.nav-shade');
navShade.addEventListener('click', () => {
  setDesktopMenu(null);
  if (drawerMode.matches && menu.getAttribute('aria-expanded') === 'true') {
    setMenu(false);
    menu.focus({preventScroll:true});
  }
});
navShade.addEventListener('pointerenter', () => setDesktopMenu(null));
function updateHeader() {
  header.classList.toggle('scrolled', window.scrollY > 64);
}
window.addEventListener('scroll', updateHeader, {passive:true});
window.addEventListener('pageshow', updateHeader);
updateHeader();
drawerMode.addEventListener('change', () => { setMenu(false); setDesktopMenu(null); });
for (const item of desktopItems) {
  const panel = item.querySelector('.nav-panel');
  const open = () => { if (!drawerMode.matches) setDesktopMenu(panel ? item : null); };
  item.addEventListener('pointerenter', open);
  item.querySelector(':scope > a').addEventListener('pointermove', open);
  item.querySelector(':scope > a').addEventListener('focus', open);
}
header.addEventListener('pointerleave', () => {
  if (!header.contains(document.activeElement) || document.activeElement === document.body) setDesktopMenu(null);
});
header.addEventListener('focusout', event => { if (!header.contains(event.relatedTarget)) setDesktopMenu(null); });
nav.addEventListener('click', event => { if (event.target.closest('a')) setMenu(false); });
nav.querySelectorAll('.sub-toggle').forEach(button => button.addEventListener('click', () => {
  const open = button.getAttribute('aria-expanded') !== 'true';
  button.setAttribute('aria-expanded', open);
  button.textContent = open ? '−' : '+';
}));
document.addEventListener('keydown', event => {
  if (event.key === 'Escape' && menu.getAttribute('aria-expanded') === 'true' && !$('account-note').open) {
    event.preventDefault();
    setMenu(false);
    menu.focus();
  }
  if (event.key === 'Escape' && activeMenu) {
    const link = activeMenu.querySelector(':scope > a');
    link.focus({preventScroll:true});
    setDesktopMenu(null);
  }
  if (event.key === 'Tab' && menu.getAttribute('aria-expanded') === 'true' && !$('account-note').open) {
    const links = [...nav.querySelectorAll('a,button')].filter(link=>link.getClientRects().length);
    const next = event.shiftKey ? links.at(-1) : links[0];
    if (document.activeElement === (event.shiftKey ? links[0] : links.at(-1))) {
      event.preventDefault();
      next?.focus();
    }
  }
});
const language = $('language');
const initial = new Map([...document.querySelectorAll('[data-i]')].map(node => [node, node.innerHTML]));
const numberLabels = new Map([...document.querySelectorAll('[data-label-zh]')].map(node => [node, node.textContent]));

function applyLanguage() {
  document.documentElement.lang = lang;
  language.textContent = lang === 'en' ? '中文' : 'English';
  for (const [node, content] of initial) {
    node.innerHTML = lang === 'zh' ? i18n[node.dataset.i]?.[1] || content : content;
  }
  for (const [node, english] of numberLabels) node.textContent = lang === 'zh' ? node.dataset.labelZh : english;
  renderSchools();
  document.dispatchEvent(new Event('previewlanguagechange'));
}
language.addEventListener('click', () => {
  lang = lang === 'en' ? 'zh' : 'en';
  sessionStorage.setItem('preview-language', lang);
  applyLanguage();
});
document.querySelector('[data-mobile-language]').addEventListener('click', () => language.click());
document.querySelectorAll('[data-account],#hookRegisterBtn').forEach(button => {
  button.addEventListener('click', () => $('account-note').showModal());
});
$('savePlanBtn')?.addEventListener('click', event => {
  window.savePreviewShortlist(window.__smartApplyShortlist, event.currentTarget);
});
const params = new URLSearchParams(location.search);
const city = $('city');
const schools = $('schools');
const search = $('search');
const degree = $('degree');
const scholar = $('scholar');
const cities = [...new Set(universities.map(school => school.city))];
for (const select of [city, document.querySelector('#profile select[name="city"]')].filter(Boolean)) {
  select.replaceChildren(select.options[0], ...cities.map(name => new Option(name, name)));
}
if (city) city.value = cities.includes(params.get('city')) ? params.get('city') : '';
if (search) search.value = params.get('q') || '';
const escapeHtml = text => String(text).replace(/[&<>"']/g, char => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'})[char]);

function renderSchools() {
  if (!schools) return;
  const query = search.value.trim().toLowerCase();
  const matching = universities.filter(u =>
    [u.name,u.zh,u.city,u.area].some(value => value.toLowerCase().includes(query)) &&
    (!city.value || u.city === city.value) &&
    (!degree.value || u.degrees.includes(degree.value)) &&
    (!scholar.value || u.fund.includes(scholar.value))
  );
  $('count').textContent = matching.length + (lang === 'zh' ? ' 所示例院校' : ' sample institutions');
  schools.innerHTML = matching.map(u => '<article class="school" data-name="' + escapeHtml(u.name) +
   '"><div class="school-media"><img loading="lazy" src="' + u.img + '" alt="' + escapeHtml(u.city) +
   '"></div><div class="school-body"><span class="pill">' + escapeHtml(u.degrees.join(' / ')) +
   '</span><h3>' + escapeHtml(lang === 'zh' ? u.zh : u.name) + '</h3><p>' + escapeHtml(u.city + ' · ' + u.area) +
   '</p><p><strong>' + (lang === 'zh' ? '奖学金类别' : 'Scholarship categories') + ':</strong> ' + escapeHtml(u.fund.join(' · ')) +
   '</p><div class="school-actions"><button type="button">' + (lang === 'zh' ? '查看院校档案 ↗' : 'View profile ↗') +
   '</button><a href="matcher.html?city=' + encodeURIComponent(u.city) + '#matcher">' +
   (lang === 'zh' ? '评估匹配 →' : 'Check fit →') + '</a></div></div></article>').join('') || '<p>No matching institutions in the sample dataset.</p>';
}
for (const control of [search, city, degree, scholar].filter(Boolean)) control.addEventListener('input', renderSchools);
$('searchGo')?.addEventListener('click', renderSchools);
document.querySelectorAll('#cityChips [data-city]').forEach(button => button.addEventListener('click', () => {
  city.value = button.dataset.city;
  renderSchools();
}));
document.querySelectorAll('#heroChips [data-city]').forEach(button => button.addEventListener('click', () => {
  location.href = 'universities.html' + (button.dataset.city ? '?city=' + encodeURIComponent(button.dataset.city) : '');
}));
applyLanguage();

const welcome = $('welcome');
const motion = matchMedia('(prefers-reduced-motion: reduce)');
const featured = document.querySelector('.home-grid');
for (const [direction,name] of [[-1,'prev'],[1,'next']]) {
  document.querySelector('[data-featured-'+name+']')?.addEventListener('click', () => {
    const width = featured.firstElementChild.getBoundingClientRect().width;
    featured.scrollBy({left:direction*(width+20),behavior:motion.matches?'instant':'smooth'});
  });
}
if (welcome && !motion.matches && !sessionStorage.getItem('smart-apply-intro-seen')) {
  welcome.showModal();
  const timer = setTimeout(() => welcome.close(), 3400);
  $('skipIntro').addEventListener('click', () => welcome.close());
  welcome.addEventListener('close', () => {
    clearTimeout(timer);
    sessionStorage.setItem('smart-apply-intro-seen', 'yes');
  }, {once:true});
}
const matcherCity = document.querySelector('#profile select[name="city"]');
if (matcherCity && cities.includes(params.get('city'))) matcherCity.value = params.get('city');

const numberBanner = document.querySelector('.number-banner');
if (numberBanner && 'IntersectionObserver' in window) {
  const counters = [...numberBanner.querySelectorAll('[data-number]')];
  const track = numberBanner.querySelector('ul');
  const cards = [...track.children];
  const dots = [...numberBanner.querySelectorAll('[data-stat-page]')];
  const mobile = matchMedia('(max-width: 767px)');
  function scrollToCard(index) {
    track.scrollTo({left:cards[index].offsetLeft - track.offsetLeft, behavior:motion.matches ? 'instant' : 'smooth'});
  }
  dots.forEach((dot,index) => dot.addEventListener('click', () => scrollToCard(index)));
  track.addEventListener('scroll', () => {
    const index = Math.round(track.scrollLeft / track.clientWidth);
    dots.forEach((dot,i) => {
      if (i === index) dot.setAttribute('aria-current','true');
      else dot.removeAttribute('aria-current');
    });
  }, {passive:true});
  if (!motion.matches) {
    const finished = new Set();
    function animateCounters(group) {
      const start = performance.now();
      group.forEach(counter => { finished.add(counter); counter.textContent = '0'; });
      function animate(now) {
        const progress = motion.matches ? 1 : Math.min(1, (now - start) / 1550);
        for (const counter of group) {
          const target = Number(counter.dataset.number);
          counter.textContent = progress === 1 ? target : Math.min(target-1, Math.floor(target * (1 - (1 - progress) ** 2)));
        }
        if (progress < 1) requestAnimationFrame(animate);
      }
      requestAnimationFrame(animate);
    }
    let observer;
    function observe() {
      observer?.disconnect();
      const threshold = mobile.matches ? .995 : .82;
      observer = new IntersectionObserver(entries => {
        for (const entry of entries) {
          if (entry.intersectionRatio < threshold) continue;
          observer.unobserve(entry.target);
          const group = entry.target === track ? counters : [entry.target.querySelector('[data-number]')];
          animateCounters(group.filter(counter => !finished.has(counter)));
        }
      }, {threshold});
      if (mobile.matches) cards.forEach(card => observer.observe(card));
      else observer.observe(track);
    }
    mobile.addEventListener('change', observe);
    observe();
  }
}

const carousel = document.querySelector('.cover');
if (carousel) {
  const slides = [...carousel.querySelectorAll('.cover-slide')];
  const pause = carousel.querySelector('[data-pause]');
  const count = carousel.querySelector('[data-count]');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  let position = 0;
  let timer;
  let paused = reduced.matches;
  let touchX;
  let motionEffects = [];
  let wanted = 0;
  let request = 0;
  const imageJobs = new WeakMap();
  let resizeFrame;

  function sourcesFor(slide) {
    const picture = slide.querySelector('picture');
    const image = picture.querySelector('img');
    const source = [...picture.querySelectorAll('source')].find(node => matchMedia(node.media).matches) || image;
    return source.srcset.split(',').map(candidate => new URL(candidate.trim().split(/\s+/)[0],location.href).href);
  }

  function variant(slide) {
    const urls = sourcesFor(slide);
    const index = devicePixelRatio > 1 ? urls.length-1 : 0;
    return {key: urls[index], candidates: [...new Set([urls[index],urls[0],new URL('hero/fallback.webp',location.href).href])]};
  }

  function loadCandidate(url,signal) {
    const image = new Image();
    image.alt = '';
    image.className = 'cover-rescue';
    image.src = url;
    let timer;
    let abort;
    const finish = Promise.race([
      image.decode().then(() => image.naturalWidth > 0 ? image : null, () => null),
      new Promise(resolve => {
        abort = () => { image.removeAttribute('src'); resolve(null); };
        signal.addEventListener('abort',abort,{once:true});
        timer = setTimeout(abort,15000);
      }),
    ]);
    return finish.finally(() => {
      clearTimeout(timer);
      signal.removeEventListener('abort',abort);
    });
  }

  function stillCurrent(slide,job) {
    return imageJobs.get(slide) === job && variant(slide).key === job.key;
  }

  function paintPhoto(slide,job,image) {
    const primary = slide.querySelector('picture img');
    const preferred = primary.currentSrc === job.key && primary.complete && primary.naturalWidth;
    if (preferred) image = null;
    const url = image?.src || primary.currentSrc;
    if (!stillCurrent(slide,job) || !url) return false;
    slide.querySelector('.cover-rescue')?.remove();
    if (image && !(primary.currentSrc === url && primary.complete && primary.naturalWidth)) {
      slide.append(image);
    }
    job.url = url;
    if (!slide.hidden && typeof fitHeroCopy === 'function') fitHeroCopy(slide,url);
    return true;
  }

  function prepare(slide) {
    const {key,candidates} = variant(slide);
    const previous = imageJobs.get(slide);
    if (previous?.key === key) return previous;
    previous?.controller.abort();
    const job = {key,controller:new AbortController(),url:null};
    imageJobs.set(slide,job);
    const primary = slide.querySelector('picture img');
    primary.loading = 'eager';
    job.ready = (async () => {
      for (const url of candidates) {
        if (!stillCurrent(slide,job)) return false;
        if (primary.currentSrc === url && primary.complete && primary.naturalWidth) {
          return paintPhoto(slide,job);
        }
        const image = await loadCandidate(url,job.controller.signal);
        if (image) return paintPhoto(slide,job,image);
      }
      return false;
    })();
    return job;
  }

  function refreshPhotos() {
    const slide = slides[position];
    const job = prepare(slide);
    const displayed = slide.querySelector('.cover-rescue')?.src || job.url || slide.querySelector('picture img').currentSrc;
    if (displayed && typeof fitHeroCopy === 'function') fitHeroCopy(slide,displayed);
    if (wanted !== position) prepare(slides[wanted]);
    prepare(slides[(position+1)%slides.length]);
  }

  function onResize() {
    cancelAnimationFrame(resizeFrame);
    resizeFrame = requestAnimationFrame(() => {
      motionEffects.forEach(effect => effect.cancel());
      slides.forEach((slide,index) => { slide.hidden = index !== position; });
      refreshPhotos();
    });
  }

  for (const slide of slides) {
    const primary = slide.querySelector('picture img');
    primary.addEventListener('load', () => {
      const job = imageJobs.get(slide);
      if (job && primary.currentSrc === job.key && stillCurrent(slide,job)) paintPhoto(slide,job);
    });
  }

  function schedule() {
    clearTimeout(timer);
    if (!paused && !document.hidden && !carousel.matches(':focus-within') && !carousel.hasAttribute('aria-busy')) {
      timer = setTimeout(() => advance(1), 10500);
    }
  }
  function show(index,direction) {
    const outgoing = slides[position];
    position = index;
    const incoming = slides[position];
    motionEffects.forEach(effect => effect.cancel());
    if (typeof fitHeroCopy === 'function') fitHeroCopy(incoming,imageJobs.get(incoming).url);
    for (const slide of slides) {
      slide.hidden = slide !== incoming;
      slide.inert = slide !== incoming;
    }
    if (!reduced.matches && outgoing !== incoming && typeof incoming.animate === 'function') {
      outgoing.hidden = false;
      const options = {duration:460,easing:'cubic-bezier(.23,.7,.3,1)',fill:'both'};
      motionEffects = [
        outgoing.animate([{transform:'translateX(0)'},{transform:'translateX('+(-direction*100)+'%)'}],options),
        incoming.animate([{transform:'translateX('+(direction*100)+'%)'},{transform:'translateX(0)'}],options),
      ];
      const transition = motionEffects;
      Promise.all(transition.map(effect => effect.finished)).then(() => {
        outgoing.hidden = true;
        transition.forEach(effect => effect.cancel());
        if (motionEffects === transition) motionEffects = [];
      }).catch(() => {});
    }
    prepare(slides[(position+1)%slides.length]);
    count.textContent = (position + 1) + ' of ' + slides.length;
    schedule();
  }
  async function advance(direction) {
    clearTimeout(timer);
    const id = ++request;
    wanted = (wanted + direction + slides.length) % slides.length;
    const index = wanted;
    if (index === position) { carousel.removeAttribute('aria-busy'); schedule(); return; }
    carousel.setAttribute('aria-busy','true');
    const slide = slides[index];
    let job, ready;
    do {
      job = prepare(slide);
      ready = await job.ready;
      if (id !== request) return;
    } while (!stillCurrent(slide,job));
    carousel.removeAttribute('aria-busy');
    if (ready) show(index,direction);
    else { imageJobs.delete(slide); wanted = position; schedule(); }
  }
  function setPause(value) {
    paused = value;
    pause.textContent = paused ? '▶' : 'Ⅱ';
    pause.setAttribute('aria-label', paused ? 'Play slideshow' : 'Pause slideshow');
    schedule();
  }
  carousel.querySelector('[data-prev]').addEventListener('click', () => advance(-1));
  carousel.querySelector('[data-next]').addEventListener('click', () => advance(1));
  pause.addEventListener('click', () => setPause(!paused));
  carousel.addEventListener('keydown', event => {
    if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') {
      event.preventDefault();
      advance(event.key === 'ArrowRight' ? 1 : -1);
    }
  });
  carousel.addEventListener('touchstart', event => { touchX = event.changedTouches[0].clientX; }, {passive:true});
  carousel.addEventListener('touchend', event => {
    const travel = event.changedTouches[0].clientX - touchX;
    if (Math.abs(travel) > 55) advance(travel < 0 ? 1 : -1);
  }, {passive:true});
  carousel.addEventListener('focusin', schedule);
  carousel.addEventListener('focusout', () => requestAnimationFrame(schedule));
  document.addEventListener('visibilitychange', schedule);
  reduced.addEventListener('change', () => setPause(reduced.matches));
  const header = document.querySelector('.site-header');
  let headerFixed = header.classList.contains('scrolled');
  new MutationObserver(() => {
    const fixed = header.classList.contains('scrolled');
    if (headerFixed && !fixed) onResize();
    headerFixed = fixed;
  }).observe(header,{attributes:true,attributeFilter:['class']});
  function watchDensity() {
    const density = matchMedia(`(resolution: ${devicePixelRatio}dppx)`);
    density.addEventListener('change',() => {
      watchDensity();
      onResize();
    },{once:true});
  }
  watchDensity();
  window.addEventListener('resize',onResize);
  window.addEventListener('pageshow',onResize);
  document.addEventListener('previewlanguagechange',onResize);
  document.fonts.ready.then(onResize);
  refreshPhotos();
  setPause(paused);
}
