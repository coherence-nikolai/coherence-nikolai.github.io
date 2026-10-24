import {test} from 'node:test';
import assert from 'node:assert/strict';
import {createScreenWakeLock} from '../screen-wake-lock.mjs';
const tick = () => new Promise(resolve => setImmediate(resolve));
function lease() {
  return { releases: 0, listener: null, release() { this.releases++; this.listener?.(); return Promise.resolve(); }, addEventListener(_, listener) { this.listener = listener; } };
}
test('repeated render requests share one lease and pause releases it', async () => {
  let requests = 0; const lock = lease();
  const controller = createScreenWakeLock({wakeLock: {async request() { requests++; return lock; }}});
  controller.setActive(true); controller.setActive(true); await tick(); controller.setActive(true);
  assert.equal(requests, 1); controller.setActive(false); await tick(); assert.equal(lock.releases, 1);
});
test('leaving before permission resolves releases the late lease', async () => {
  let finish; const lock = lease();
  const controller = createScreenWakeLock({wakeLock: {request: () => new Promise(resolve => { finish = resolve; })}});
  controller.setActive(true); controller.setActive(false); finish(lock); await tick();
  assert.equal(lock.releases, 1);
});
test('unsupported browser reports fallback without throwing', () => {
  const reports = []; const controller = createScreenWakeLock({onUnavailable: value => reports.push(value)});
  controller.setActive(true); controller.setActive(true); assert.deepEqual(reports, [true]);
});
test('rejection does not trigger a request loop; explicit resume retries', async () => {
  let requests = 0; const reports = [];
  const controller = createScreenWakeLock({wakeLock: {async request() { requests++; throw Error('Denied'); }}, onUnavailable: value => reports.push(value)});
  controller.setActive(true); await tick(); controller.setActive(true); await tick(); assert.equal(requests, 1);
  controller.setActive(false); controller.setActive(true); await tick(); assert.equal(requests, 2); assert.deepEqual(reports, [true, true]);
});
test('OS revocation reports fallback and does not reacquire automatically', async () => {
  const lock = lease(); let requests = 0; const reports = [];
  const controller = createScreenWakeLock({wakeLock: {async request() { requests++; return lock; }}, onUnavailable: value => reports.push(value)});
  controller.setActive(true); await tick(); await lock.release(); controller.setActive(true); await tick();
  assert.equal(requests, 1); assert.deepEqual(reports, [false, true]);
});
test('explicit resume acquires a new lease after a completed pause', async () => {
  const locks = [];
  const controller = createScreenWakeLock({wakeLock: {async request() { const lock = lease(); locks.push(lock); return lock; }}});
  controller.setActive(true); await tick(); controller.setActive(false); await tick(); controller.setActive(true); await tick();
  assert.equal(locks.length, 2); assert.equal(locks[0].releases, 1); assert.equal(locks[1].releases, 0);
});
