/* Ordinary section links gain one focused collection at a time. */
const panes = [...document.querySelectorAll('.house-collection-pane')];
const navigation = document.querySelector('[data-collection-nav]');
if (panes.length && navigation) {
  const links = [...navigation.querySelectorAll('[data-collection-link]')];
  const status = document.querySelector('[data-collection-status]');
  const keys = new Set(panes.map(pane => pane.dataset.pane));
  const aliases = {
    'tone-apps': 'tone-apps', 'sota-family': 'sota-family', 'study-support': 'study-support', experiments: 'experiments', 'other-work': 'other-work',
    labs: 'apps', 'tone-comics': 'stories', 'neurodivergent-support': 'study-support', return: 'welcome', places: 'practice-hall'
  };
  let current = null;
  let pendingHistory = 0;
  const decode = hash => {
    try { return decodeURIComponent(hash.replace(/^#/, '')); } catch { return ''; }
  };
  const destination = hash => {
    const raw = decode(hash);
    const id = aliases[raw] || raw;
    const target = id ? document.getElementById(id) : null;
    const pane = target?.closest('.house-collection-pane');
    return { target, pane: pane?.dataset.pane || (keys.has(id) ? id : current || 'tone') };
  };
  const show = (hash, { scroll = false, focus = false, announce = false } = {}) => {
    const result = destination(hash);
    const pane = panes.find(item => item.dataset.pane === result.pane) || panes[0];
    for (const item of panes) item.hidden = item !== pane;
    for (const link of links) {
      if (link.dataset.collectionLink === pane.dataset.pane) link.setAttribute('aria-current', 'true');
      else link.removeAttribute('aria-current');
    }
    const changed = current !== pane.dataset.pane;
    current = pane.dataset.pane;
    document.body.dataset.collectionView = current;
    if (announce && changed && status) status.textContent = `${links.find(link => link.dataset.collectionLink === current)?.textContent || 'Collection'} is now shown.`;
    const target = result.target && pane.contains(result.target) ? result.target : pane;
    if (scroll) target.scrollIntoView({ block: 'start', behavior: 'instant' });
    if (focus) {
      const heading = target.matches('h1,h2,h3') ? target : target.querySelector('h1,h2,h3');
      const focusTarget = heading || target;
      if (!focusTarget.hasAttribute('tabindex')) focusTarget.setAttribute('tabindex', '-1');
      focusTarget.focus({ preventScroll: true });
    }
    if (changed) document.dispatchEvent(new CustomEvent('house:collectionchange', { detail: { pane: current } }));
  };
  const localPath = path => path.replace(/\/+$/, '') || '/';
  document.addEventListener('click', event => {
    if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    const anchor = event.target.closest('a[href]');
    if (!anchor || anchor.hasAttribute('download') || (anchor.target && anchor.target !== '_self')) return;
    let url;
    try { url = new URL(anchor.href, location.href); } catch { return; }
    if (url.origin !== location.origin || localPath(url.pathname) !== localPath(location.pathname) || !url.hash) return;
    const { target } = destination(url.hash);
    if (!target || !target.closest('.house-collection-pane')) return;
    event.preventDefault();
    if (location.hash !== url.hash) history.pushState(null, '', `${url.pathname}${url.search}${url.hash}`);
    show(url.hash, { scroll: true, focus: true, announce: true });
  });
  const restoreHistory = () => {
    cancelAnimationFrame(pendingHistory);
    pendingHistory = requestAnimationFrame(() => {
      show(location.hash, { scroll: Boolean(location.hash), announce: true });
      pendingHistory = 0;
    });
  };
  addEventListener('hashchange', restoreHistory);
  addEventListener('popstate', restoreHistory);
  document.body.dataset.collectionEnhanced = 'true';
  show(location.hash);
  if (location.hash) requestAnimationFrame(() => show(location.hash, { scroll: true }));
}
