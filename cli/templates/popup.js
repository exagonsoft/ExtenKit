import { createComponent, mount } from "./extenkit/index.js";
import { homeModule } from "./modules/home/index.js";
import { aboutModule } from "./modules/about/index.js";

const Layout = createComponent({
  name: "Layout",
  state: { current: "home" },
  template: () => `
    <header>
      <button data-click="goHome">🏠 Home</button>
      <button data-click="goAbout">ℹ️ About</button>
    </header>
    <main id="content"></main>
  `,
  style: `
    header {
      background: #202124;
      color: white;
      padding: 8px 12px;
      font-size: 1.1em;
    }
    header button {
      margin-right: 8px;
    }
    main { padding: 12px; min-height: 200px; }
  `,
  methods: {
    goHome() {
      renderPage(this, homeModule);
    },
    goAbout() {
      renderPage(this, aboutModule);
    }
  },
  mounted() {
    renderPage(this, homeModule);
  }
});

function renderPage(layout, module) {
  const container = layout.querySelector("#content");
  mount(module(), container);
}

mount(Layout, document.getElementById("layout"));
