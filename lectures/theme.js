(() => {
  const root = document.documentElement;
  let lang;
  try { lang = localStorage.getItem('lang'); } catch {}
  if (root.dataset.en && lang === 'en') location.replace(root.dataset.en + location.hash);

  const device = matchMedia('(prefers-color-scheme: dark)');
  const valid = t => t === 'light' || t === 'dark';
  const system = () => device.matches ? 'dark' : 'light';
  const set = t => { root.dataset.theme = t; };

  let chosen;
  try { chosen = localStorage.getItem('theme'); } catch {}
  set(valid(chosen) ? chosen : system());

  device.addEventListener('change', () => { if (!valid(chosen)) set(system()); });

  addEventListener('click', e => {
    const to = e.target.closest?.('.lang');
    if (to) {
      try { localStorage.setItem('lang', to.lang); } catch {}
      if (document.querySelector('.toc')) to.hash = location.hash;
    }
  });

  addEventListener('click', e => {
    if (!e.target.closest?.('.theme')) return;
    const t = root.dataset.theme === 'dark' ? 'light' : 'dark';
    set(t);
    // Choosing the device's own mode goes back to following the device
    chosen = t === system() ? null : t;
    try { chosen ? localStorage.setItem('theme', chosen) : localStorage.removeItem('theme'); } catch {}
    for (const f of document.querySelectorAll('iframe')) f.contentWindow.postMessage({ theme: t, chosen }, '*');
  });

  for (const type of ['contextmenu', 'copy', 'cut', 'dragstart']) addEventListener(type, e => e.preventDefault());

  addEventListener('message', e => {
    if (parent === window || e.source !== parent || !valid(e.data?.theme)) return;
    set(e.data.theme);
    if ('chosen' in e.data) chosen = e.data.chosen;
  });
})();
