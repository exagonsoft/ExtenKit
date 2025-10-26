import { createComponent } from "../../extenkit/index.js";

export function aboutModule() {
  return createComponent({
    name: "About",
    state: {},
    template: () => `
      <div class="card">
        <h3>About This Extension</h3>
        <p>This extension was built with <b>ExtenKit Framework</b>.</p>
        <p>Explore, customize, and extend freely ✨</p>
      </div>
    `,
    style: `
      .card {
        background: white;
        border-radius: 10px;
        padding: 12px;
        box-shadow: 0 2px 5px rgba(0,0,0,0.15);
        font-family: sans-serif;
      }
      h3 { margin-top: 0; }
    `
  });
}
