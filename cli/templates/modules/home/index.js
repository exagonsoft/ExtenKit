import { createComponent } from "../../extenkit/index.js";

export function homeModule() {
  return createComponent({
    name: "Home",
    state: { message: "Welcome to {{EXTENSION_NAME}} ✨" },
    template: (s) => `
      <div class="card">
        <h3>Home</h3>
        <p data-bind="message"></p>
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
