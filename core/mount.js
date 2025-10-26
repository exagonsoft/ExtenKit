/**
 * ExtenKit mount helper v0.2
 */
export function mount(component, container) {
  if (!container) throw new Error("Mount target not found");

  // clear existing children, call destroyed on old ones
  Array.from(container.children).forEach((child) => {
    if (child.destroy) child.destroy();
    else container.removeChild(child);
  });

  const el = component.render ? component.render() : component;
  container.appendChild(el);
  if (component._mounted) component._mounted();

  return el;
}
