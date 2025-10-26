/**
 * ExtenKit Component System v0.4
 * Fix: inputs keep focus (smart updates instead of full re-render)
 */
export function createComponent({
  name,
  state = {},
  template,
  methods = {},
  style,
  mounted,
  updated,
  destroyed,
}) {
  const el = document.createElement("div");
  el.dataset.component = name || "Component";

  // scoped style (once per component)
  if (style && name && !document.querySelector(`#style-${name}`)) {
    const tag = document.createElement("style");
    tag.id = `style-${name}`;
    tag.textContent = style;
    document.head.appendChild(tag);
  }

  // lifecycle refs
  el._mounted = mounted;
  el._updated = updated;
  el._destroyed = destroyed;

  // bind methods to element
  for (const [k, fn] of Object.entries(methods)) el[k] = fn.bind(el);

  // render template once
  el.innerHTML = template(state);

  // collect bindings
  const binds = el.querySelectorAll("[data-bind]");
  const inputs = el.querySelectorAll("[data-input]");
  const clicks = el.querySelectorAll("[data-click]");

  // set up click handlers
  clicks.forEach((node) => {
    const act = node.dataset.click;
    node.onclick = () => el[act]?.();
  });

  // initial text + input bindings
  const updateBinds = () => {
    binds.forEach((node) => {
      const prop = node.dataset.bind;
      const val = el.state[prop];
      if (node.textContent !== val) node.textContent = val ?? "";
    });

    inputs.forEach((input) => {
      const prop = input.dataset.input;
      const val = el.state[prop] ?? "";
      if (input.value !== val) input.value = val;
    });

    if (el._updated) el._updated();
  };

  // initialize inputs (two-way binding)
  inputs.forEach((input) => {
    const prop = input.dataset.input;
    input.value = state[prop] ?? "";
    input.addEventListener("input", (e) => {
      el.state[prop] = e.target.value;
    });
  });

  // reactive state proxy
  el.state = new Proxy(state, {
    set(target, key, value) {
      target[key] = value;
      updateBinds();
      return true;
    },
  });

  // expose lifecycle control
  el.render = () => {
    if (el._mounted) el._mounted();
    updateBinds();
    return el;
  };

  el.destroy = () => {
    if (el._destroyed) el._destroyed();
    el.remove();
  };

  return el;
}
