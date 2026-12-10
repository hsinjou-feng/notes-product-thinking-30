(() => {
  const inSheet = parent !== window;
  if (inSheet) document.documentElement.classList.add('embed');

  const links = { prev: 'a[rel="prev"]', next: 'a[rel="next"]', close: '.close' };
  const go = to => inSheet ? parent.postMessage({ go: to }, '*') : document.querySelector(links[to])?.click();

  const keys = { ArrowLeft: 'prev', ArrowRight: 'next', Escape: 'close' };
  addEventListener('keydown', e => {
    if (e.altKey || e.ctrlKey || e.metaKey || e.shiftKey || e.isComposing || !keys[e.key]) return;
    e.preventDefault();
    go(keys[e.key]);
  });

  let from = null;
  addEventListener('touchstart', e => { from = e.touches.length === 1 ? e.touches[0] : null; }, { passive: true });
  addEventListener('touchend', e => {
    if (!from) return;
    const x = e.changedTouches[0].clientX - from.clientX, y = e.changedTouches[0].clientY - from.clientY;
    if (Math.abs(x) > 60 && Math.abs(x) > 2 * Math.abs(y)) go(x < 0 ? 'next' : 'prev');
  }, { passive: true });
})();
