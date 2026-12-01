/* One preference governs website atmosphere, identity and selection effects. */
const house = document.querySelector('.house-page');
const controls = [...document.querySelectorAll('[data-motion-control]')];
const reduced = matchMedia('(prefers-reduced-motion: reduce)');
const preferenceKey = 'coherence-house-light-paused';
let paused = false;
let leaving = false;
let accent;
try { paused = localStorage.getItem(preferenceKey) === 'true'; } catch { /* Preference still works in memory. */ }

function cancelAccent() {
  if (!accent) return;
  clearTimeout(accent.timer);
  accent.element.classList.remove('house-selection-light');
  accent = null;
}
function syncMotion() {
  if (!house) return;
  house.dataset.motion = reduced.matches ? 'reduced' : paused ? 'paused' : document.hidden || leaving ? 'background' : 'running';
  if (house.dataset.motion !== 'running') cancelAccent();
  for (const control of controls) {
    control.hidden = false;
    control.disabled = reduced.matches;
    control.setAttribute('aria-pressed', String(paused));
    const label = control.querySelector('[data-motion-label]');
    if (label) label.textContent = reduced.matches ? 'Still · reduced motion' : paused ? 'Resume animation' : 'Pause animation';
    const icon = control.querySelector('.house-motion-icon');
    if (icon) icon.textContent = paused ? '▷' : 'Ⅱ';
  }
  document.dispatchEvent(new CustomEvent('house:motionchange', { detail: { motion: house.dataset.motion } }));
}
function acknowledgeCollection(event) {
  cancelAccent();
  if (house?.dataset.motion !== 'running') return;
  const pane = event.detail?.pane;
  const link = [...document.querySelectorAll('[data-collection-link]')].find(element => element.dataset.collectionLink === pane);
  if (!link?.getClientRects().length) return;
  const bounds = link.getBoundingClientRect();
  if (bounds.bottom <= 0 || bounds.top >= innerHeight) return;
  link.classList.add('house-selection-light');
  accent = { element: link, timer: setTimeout(cancelAccent, 360) };
}

if (house) {
  // Layout offsets follow real dimensions; they do not drive decorative scroll motion.
  for (const [selector, property] of [['.house-header', '--house-header-height'], ['.house-collection-switcher', '--house-switcher-height']]) {
    const element = document.querySelector(selector);
    if (!element) continue;
    let previous = '';
    const measure = () => {
      const value = `${element.getBoundingClientRect().height}px`;
      if (value === previous) return;
      previous = value;
      house.style.setProperty(property, value);
    };
    new ResizeObserver(measure).observe(element);
    measure();
  }
  controls.forEach(control => control.addEventListener('click', () => {
    if (reduced.matches) return;
    paused = !paused;
    try { localStorage.setItem(preferenceKey, String(paused)); } catch { /* No storage requirement. */ }
    syncMotion();
  }));
  document.addEventListener('house:collectionchange', acknowledgeCollection);
  document.addEventListener('visibilitychange', syncMotion);
  reduced.addEventListener('change', syncMotion);
  addEventListener('pagehide', () => { leaving = true; syncMotion(); });
  addEventListener('pageshow', () => { leaving = false; syncMotion(); });
  syncMotion();
}
