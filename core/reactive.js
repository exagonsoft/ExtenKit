/**
 * ExtenKit Reactive System v0.1
 * Simple dependency-free reactivity built on Proxy.
 */

export function reactive(target, onChange) {
  if (typeof target !== "object" || target === null)
    throw new Error("Reactive state must be an object");

  const listeners = new Set();

  const handler = {
    get(obj, prop) {
      const value = obj[prop];
      if (typeof value === "object" && value !== null) {
        return reactive(value, onChange);
      }
      return value;
    },
    set(obj, prop, value) {
      const old = obj[prop];
      if (old === value) return true;
      obj[prop] = value;
      listeners.forEach((fn) => fn(prop, value, old));
      if (onChange) onChange(prop, value, old);
      return true;
    },
  };

  const proxy = new Proxy(target, handler);
  proxy.watch = (fn) => listeners.add(fn);
  proxy.unwatch = (fn) => listeners.delete(fn);
  return proxy;
}
