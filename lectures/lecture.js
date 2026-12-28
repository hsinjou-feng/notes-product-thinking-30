addEventListener('DOMContentLoaded', () => {
  const $ = s => document.querySelector(s);
  const root = document.documentElement;
  const nav = $('.nav'), menu = $('.menu'), here = $('.here'), toggle = $('.here button');

  const openMenu = on => {
    root.classList.toggle('menu-open', on);
    menu.setAttribute('aria-expanded', on);
    if (on) $('.nav [aria-current]').focus({ preventScroll: true });
    else if (nav.contains(document.activeElement)) menu.focus();
  };
  const openHere = on => { here.classList.toggle('open', on); toggle.setAttribute('aria-expanded', on); };
  menu.addEventListener('click', () => openMenu(true));
  toggle.addEventListener('click', () => openHere(!here.classList.contains('open')));
  addEventListener('click', e => {
    if (root.classList.contains('menu-open') && !e.target.closest('.nav, .menu')) openMenu(false);
    if (e.target.closest('.here a') || !e.target.closest('.here')) openHere(false);
  });
  addEventListener('pageshow', () => openMenu(false));

  // Keep the current lecture visible in the sidebar
  const now = $('.nav [aria-current]');
  const center = () => { nav.scrollTop = Math.max(0, now.offsetTop - nav.clientHeight / 2); };

  // Collapse the sidebar on wide screens and remember the choice
  const fold = $('.fold');
  const label = root.lang.startsWith('en') ? ['Hide contents', 'Show contents'] : ['收合目錄', '展開目錄'];
  const setFold = off => {
    root.classList.toggle('nav-off', off);
    fold.setAttribute('aria-expanded', !off);
    fold.title = label[+off];
    fold.setAttribute('aria-label', fold.title);
    center();
  };
  fold.addEventListener('click', () => {
    const off = !root.classList.contains('nav-off');
    setFold(off);
    spy();
    try { off ? localStorage.setItem('nav', 'off') : localStorage.removeItem('nav'); } catch {}
  });
  setFold(root.classList.contains('nav-off'));

  // Mark the section being read
  const marks = [...document.querySelectorAll('.here a')].map(a => [a, document.getElementById(a.hash.slice(1))]);
  let picked = null; // the outline link just clicked, until the reader scrolls on
  const spy = () => {
    let at = marks[0][0];
    for (const [a, h] of marks) if (h.getBoundingClientRect().top < 200) at = a;
    if (scrollY > 0 && innerHeight + scrollY >= root.scrollHeight - 4) at = picked || marks.at(-1)[0];
    for (const [a] of marks) a.classList.toggle('on', a === at);
  };
  for (const type of ['wheel', 'touchmove', 'keydown', 'pointerdown']) addEventListener(type, () => { if (picked) { picked = null; spy(); } }, { passive: true });
  here.addEventListener('click', e => { picked = e.target.closest('a'); spy(); });
  addEventListener('scroll', spy, { passive: true });
  addEventListener('resize', spy);
  spy();

  const go = to => $(`a[rel="${to}"]`)?.click();
  addEventListener('keydown', e => {
    if (e.altKey || e.ctrlKey || e.metaKey || e.shiftKey || e.isComposing) return;
    if (e.key === 'Escape') { openMenu(false); openHere(false); }
    if (root.classList.contains('menu-open')) return;
    if (e.key === 'ArrowLeft') go('prev');
    if (e.key === 'ArrowRight') go('next');
  });

  let from = null;
  addEventListener('touchstart', e => { from = e.touches.length === 1 ? e.touches[0] : null; }, { passive: true });
  addEventListener('touchend', e => {
    if (!from) return;
    const x = e.changedTouches[0].clientX - from.clientX, y = e.changedTouches[0].clientY - from.clientY;
    if (Math.abs(x) <= 60 || Math.abs(x) <= 2 * Math.abs(y)) return;
    if (root.classList.contains('menu-open')) { if (x < 0) openMenu(false); }
    else go(x < 0 ? 'next' : 'prev');
  }, { passive: true });
});
