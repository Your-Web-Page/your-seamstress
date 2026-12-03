import assert from 'node:assert/strict';
import test from 'node:test';
import {
  previewSelectionFromStored,
  readPreviewSelection,
  subscribePreviewSelection,
  writePreviewSelection,
} from '../src/components/preview/preview-selection';

test('only a stored off starts the tab in view-only mode', () => {
  assert.equal(previewSelectionFromStored('off'), false);
  assert.equal(previewSelectionFromStored('on'), true);
  assert.equal(previewSelectionFromStored(null), true);
  assert.equal(previewSelectionFromStored('something-else'), true);
});

test('without a browser the preview defaults to selecting and writes are inert', () => {
  assert.equal(readPreviewSelection(), true);
  assert.doesNotThrow(() => writePreviewSelection(false));
  assert.equal(readPreviewSelection(), true);
});

test('a write is stored, reaches subscribers, and stops after unsubscribe', () => {
  const storage = new Map<string, string>();
  const events = new EventTarget();
  const fakeWindow = {
    sessionStorage: {
      getItem: (key: string) => storage.get(key) ?? null,
      setItem: (key: string, value: string) => {
        storage.set(key, value);
      },
    },
    addEventListener: (type: string, listener: EventListener) =>
      events.addEventListener(type, listener),
    removeEventListener: (type: string, listener: EventListener) =>
      events.removeEventListener(type, listener),
    dispatchEvent: (event: Event) => events.dispatchEvent(event),
  };
  const globalWindow = globalThis as unknown as { window?: Window };
  const original = globalWindow.window;
  globalWindow.window = fakeWindow as unknown as Window;

  try {
    const seen: boolean[] = [];
    const unsubscribe = subscribePreviewSelection((enabled) => seen.push(enabled));

    writePreviewSelection(false);
    assert.equal(storage.get('yourweb:preview-selection'), 'off');
    assert.equal(readPreviewSelection(), false);

    writePreviewSelection(true);
    assert.deepEqual(seen, [false, true]);

    unsubscribe();
    writePreviewSelection(false);
    assert.deepEqual(seen, [false, true]);

    // A browser that refuses storage still gets a working switch for this page.
    writePreviewSelection(true);
    const blockedWindow = {
      sessionStorage: {
        getItem: () => {
          throw new Error('storage blocked');
        },
        setItem: () => {
          throw new Error('storage blocked');
        },
      },
      addEventListener: (type: string, listener: EventListener) =>
        events.addEventListener(type, listener),
      removeEventListener: (type: string, listener: EventListener) =>
        events.removeEventListener(type, listener),
      dispatchEvent: (event: Event) => events.dispatchEvent(event),
    };
    globalWindow.window = blockedWindow as unknown as Window;
    const blockedSeen: boolean[] = [];
    const stopBlocked = subscribePreviewSelection((enabled) => blockedSeen.push(enabled));
    writePreviewSelection(false);
    assert.equal(readPreviewSelection(), false);
    assert.deepEqual(blockedSeen, [false]);
    stopBlocked();
  } finally {
    if (original === undefined) delete globalWindow.window;
    else globalWindow.window = original;
  }
});
