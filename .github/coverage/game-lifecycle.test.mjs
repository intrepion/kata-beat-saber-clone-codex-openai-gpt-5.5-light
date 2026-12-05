import assert from 'node:assert/strict';
import { test } from 'node:test';
import { registerHooks } from 'node:module';

const gameUrl = new URL('../../src/game.ts', import.meta.url).href;
registerHooks({ resolve(specifier, context, next) {
  if (context.parentURL === gameUrl && specifier === 'three') {
    return next(new URL('../../tools/coverage/tests/graphics.mjs', import.meta.url).href, context);
  }
  return next(specifier, context);
} });

test('fallback timing, reduced motion, keyboard restart and disposal', async () => {
  const { NeonSaberGame } = await import(gameUrl);
  const events = () => ({
    listeners: new Map(),
    addEventListener(name, handler) { this.listeners.set(name, handler); },
    removeEventListener(name, handler) { assert.equal(this.listeners.get(name), handler); this.listeners.delete(name); },
  });
  const arena = { ...events(), clientWidth: 640, clientHeight: 420, appendChild() {},
    getBoundingClientRect: () => ({ left: 0, top: 0, width: 640, height: 420 }) };
  const frame = new Map();
  let id = 0;
  globalThis.requestAnimationFrame = callback => { const key = ++id; frame.set(key, callback); return key; };
  globalThis.cancelAnimationFrame = key => frame.delete(key);
  const local = new Map();
  globalThis.window = { ...events(), devicePixelRatio: 1, localStorage: {
    getItem: key => local.get(key) ?? null, setItem: (key,value) => local.set(key,value)
  }, requestAnimationFrame() {}, setTimeout() {} };
  const node = () => ({ textContent: '', innerHTML: '', hidden: false, classList: { add() {}, remove() {} } });
  const overlayEl = { ...node(), querySelector: () => null };
  let now = 0;
  const restore = Object.getOwnPropertyDescriptor(performance, 'now');
  Object.defineProperty(performance, 'now', { configurable: true, value: () => now });
  const game = new NeonSaberGame({ arena, shell: node(), scoreEl: node(), comboEl: node(), missesEl: node(),
    feedbackEl: node(), bestEl: node(), overlayEl, reducedMotionInput: { checked: true }, muteInput: { checked: true } });
  const step = () => { const [key,callback] = frame.entries().next().value; frame.delete(key); callback(); };
  try {
    const send = key => window.listeners.get('keydown')({ key });
    arena.listeners.get('pointermove')({ clientX: 320, clientY: 210 });
    send('x');
    assert.equal(overlayEl.hidden, false);
    send('R');
    assert.equal(overlayEl.hidden, true);
    game.setTestElapsed(99999);
    assert.equal(game.getSnapshot().ended, false);
    now = 3000;
    step();
    assert.equal(globalThis.fixtureRenderer.camera.position.z, 6);
    now = (game.getSnapshot().trackDuration + 4) * 1000;
    step();
    assert.equal(game.getSnapshot().ended, true);
    assert.equal(overlayEl.hidden, false);
    arena.listeners.get('pointermove')({ clientX: 320, clientY: 210 });
    assert.equal(game.getSnapshot().score, 0);
  } finally {
    game.dispose();
    if (restore) Object.defineProperty(performance, 'now', restore);
    else delete performance.now;
  }
  assert.equal(frame.size, 0);
  assert.equal(arena.listeners.size, 0);
  assert.equal(window.listeners.size, 0);
});
