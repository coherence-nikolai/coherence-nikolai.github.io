// One screen lease per visible active practice. A late request must never keep
// the screen awake after a pause, navigation or background transition.
export function createScreenWakeLock({ wakeLock, onUnavailable = () => {} }) {
  let active = false;
  let sentinel = null;
  let pending = false;
  let blocked = false;

  function report(unavailable) { onUnavailable(unavailable); }
  async function acquire() {
    if (!active || pending || sentinel || blocked) return;
    if (!wakeLock?.request) { blocked = true; report(true); return; }
    pending = true;
    try {
      const acquired = await wakeLock.request('screen');
      if (!active) {
        await acquired.release();
      } else {
        sentinel = acquired;
        report(false);
        acquired.addEventListener('release', () => {
          if (sentinel !== acquired) return;
          sentinel = null;
          // The OS can revoke a lease (for example in low-power mode).
          // Report it quietly instead of repeatedly requesting permission.
          if (active) { blocked = true; report(true); }
        }, { once: true });
      }
    } catch {
      if (active) { blocked = true; report(true); }
    } finally {
      pending = false;
    }
  }

  return {
    setActive(value) {
      const next = Boolean(value);
      if (next !== active) blocked = false;
      active = next;
      if (!active && sentinel) {
        const released = sentinel;
        sentinel = null;
        Promise.resolve(released.release()).catch(() => {});
      }
      if (active) void acquire();
    }
  };
}
