/**
 * ExtenKit Store + Event System v0.2
 * Adds automatic persistence to chrome.storage or localStorage
 */

const _listeners = new Map(); // global event bus

export const events = {
  on(event, cb) {
    if (!_listeners.has(event)) _listeners.set(event, new Set());
    _listeners.get(event).add(cb);
  },
  off(event, cb) {
    _listeners.get(event)?.delete(cb);
  },
  emit(event, data) {
    _listeners.get(event)?.forEach((cb) => cb(data));
  },
};

/**
 * Determine if we're inside an extension environment
 */
function hasChromeStorage() {
  return typeof chrome !== "undefined" && chrome.storage && chrome.storage.local;
}

/**
 * Save state persistently
 */
async function persistState(key, state) {
  try {
    if (hasChromeStorage()) {
      await chrome.storage.local.set({ [key]: state });
    } else {
      localStorage.setItem(key, JSON.stringify(state));
    }
  } catch (err) {
    console.warn("[ExtenKit] Failed to persist store:", err);
  }
}

/**
 * Load saved state
 */
async function loadState(key, fallback = {}) {
  try {
    if (hasChromeStorage()) {
      const data = await chrome.storage.local.get(key);
      return data[key] || fallback;
    } else {
      const saved = localStorage.getItem(key);
      return saved ? JSON.parse(saved) : fallback;
    }
  } catch {
    return fallback;
  }
}

/**
 * Create a persistent reactive store
 */
export async function createPersistentStore(key, initialState) {
  const saved = await loadState(key, initialState);
  const store = new Proxy(saved, {
    set(target, prop, val) {
      target[prop] = val;
      events.emit("store:update", { key: prop, value: val });
      persistState(key, target);
      return true;
    },
  });
  return store;
}

/**
 * Subscribe components to store updates
 */
export function subscribeToStore(el, store, keys = []) {
  const handler = ({ key, value }) => {
    if (keys.length === 0 || keys.includes(key)) {
      if (el.onStoreUpdate) el.onStoreUpdate(key, value);
    }
  };
  events.on("store:update", handler);
  el._storeUnsubscribe = () => events.off("store:update", handler);
}
