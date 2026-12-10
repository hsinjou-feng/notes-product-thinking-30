const $ = s => document.querySelector(s);
const links = [...document.querySelectorAll('.toc li a')];
const viewer = $('.viewer'), panel = $('.panel'), frame = $('.panel iframe');
const idOf = a => a.getAttribute('href').match(/(\d\d)\.html/)[1];
let at = -1, dir = 0, timer;

function show(k) {
  at = k;
  const a = links[k];
  $('.mod').textContent = a.closest('section').querySelector('h2').lastChild.textContent;
  const no = a.firstChild.textContent;
  $('.now').innerHTML = `${document.documentElement.lang === 'en' ? `Lecture ${no}` : `第 ${no} 講`}<span>${k + 1} / ${links.length}</span>`;
  $('.prev').disabled = k === 0;
  $('.next').disabled = k === links.length - 1;
  panel.style.setProperty('--p', (k + 1) / links.length);
  frame.style.setProperty('--d', dir);
  frame.classList.add('swap');
  frame.title = a.lastChild.textContent;
  // replace() keeps each lecture out of the browser history
  frame.contentWindow.location.replace(a.href);
}

// The address (#02) decides which lecture is open
function sync() {
  const id = location.hash.slice(1);
  const k = links.findIndex(a => idOf(a) === id);
  if (k < 0) return hide();
  clearTimeout(timer);
  viewer.classList.remove('closing');
  if (!viewer.open) {
    at = -1;
    viewer.showModal();
    viewer.scrollTop = 0;
    document.documentElement.classList.add('locked');
  }
  if (k !== at) show(k);
  dir = 0;
}

function hide() {
  if (!viewer.open) return;
  viewer.classList.add('closing');
  clearTimeout(timer);
  timer = setTimeout(() => {
    viewer.close();
    viewer.classList.remove('closing');
    document.documentElement.classList.remove('locked');
    links[at]?.scrollIntoView({ block: 'center' });
    links[at]?.focus({ preventScroll: true });
  }, 250);
}

function go(to) {
  if (!viewer.open || viewer.classList.contains('closing')) return;
  if (to === 'close') {
    if (history.state?.sheet) history.back();
    else { history.replaceState(null, '', location.pathname + location.search); sync(); }
    return;
  }
  dir = to === 'next' ? 1 : -1;
  const a = links[at + dir];
  if (!a) return;
  history.replaceState(history.state, '', '#' + idOf(a));
  sync();
}

links.forEach(a => a.addEventListener('click', e => {
  if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
  e.preventDefault();
  history[viewer.open ? 'replaceState' : 'pushState']({ sheet: true }, '', '#' + idOf(a));
  sync();
}));

frame.addEventListener('load', () => {
  frame.classList.remove('swap');
  frame.contentWindow.postMessage({ theme: document.documentElement.dataset.theme }, '*');
});

viewer.addEventListener('click', e => {
  if (e.target === viewer || e.target.closest('.out, .x')) go('close');
  else if (e.target.closest('.prev')) go('prev');
  else if (e.target.closest('.next')) go('next');
});
viewer.addEventListener('cancel', e => { e.preventDefault(); go('close'); });

addEventListener('keydown', e => {
  if (e.altKey || e.ctrlKey || e.metaKey || e.shiftKey || !viewer.open) return;
  if (e.key === 'ArrowLeft') go('prev');
  if (e.key === 'ArrowRight') go('next');
});
addEventListener('message', e => {
  if (e.source === frame.contentWindow && ['prev', 'next', 'close'].includes(e.data?.go)) go(e.data.go);
});

let y0 = null;
const head = $('.panel header');
head.addEventListener('touchstart', e => { y0 = e.touches[0].clientY; }, { passive: true });
head.addEventListener('touchend', e => { if (y0 !== null && e.changedTouches[0].clientY - y0 > 50) go('close'); y0 = null; });

addEventListener('popstate', sync);
addEventListener('hashchange', sync);
sync();
