# 🧩 ExtenKit

> A lightweight, build-free JavaScript framework for creating cross-browser extensions — with a single command.

[![npm version](https://img.shields.io/npm/v/create-extenkit.svg)](https://www.npmjs.com/package/create-extenkit)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](https://opensource.org/licenses/MIT)

---

## 🚀 What is ExtenKit?

**ExtenKit** is a minimal framework and scaffolding tool for building browser extensions using **vanilla JavaScript + HTML** — no bundlers, no frameworks, no headaches.

It works out of the box with:

* ✅ **Chrome**, **Edge**, **Brave** (Manifest V3)
* 🦊 **Firefox** (Manifest V2 fallback)
* 🌐 **Any browser** supporting WebExtensions API

---

## ✨ Features

* 🔧 **CLI scaffolding:** `npx create-extenkit my-extension`
* ⚡ **No build step** — runs directly inside browser extensions.
* 🧠 **Reactive components** via ExtenKit core (`extenkit/` folder)
* 💿 **Simple store system** with sync storage helpers.
* 🧩 **Flag-based generator** for options pages, background scripts, and templates.
* 🦊 **Manifest V2 support** for Firefox compatibility.
* 🖼️ Includes default icon + popup UI out of the box.

---

## 🧮 Installation

### 1. Create your extension

```bash
npx create-extenkit my-extension
```

### 2. Load into Chrome

* Go to **chrome://extensions/**
* Enable **Developer mode**
* Click **Load unpacked**
* Select your `my-extension/` folder
* Done 🎉

### 3. Load into Firefox

```bash
npx create-extenkit my-extension --manifest-v2
```

Then open **about:debugging#/runtime/this-firefox**,
click **“Load Temporary Add-on…”**, and choose the folder.

---

## ⚙️ CLI Flags

| Flag                | Description                                                |
| ------------------- | ---------------------------------------------------------- |
| `--with-options`    | Adds an `options.html` page automatically                  |
| `--with-background` | Adds a background service worker                           |
| `--manifest-v2`     | Generates a Firefox-compatible extension                   |
| `--blank`           | Generates minimal scaffold (no popup UI)                   |
| `--template=<name>` | Uses a custom template from `/templates/templates/<name>/` |

---

## 🧩 Example Usage

```bash
# Basic popup extension (MV3)
npx create-extenkit my-extension

# Firefox-friendly version
npx create-extenkit my-extension --manifest-v2

# With background and options pages
npx create-extenkit my-extension --with-background --with-options

# Minimal blank template
npx create-extenkit minimal --blank
```

---

## 📁 Folder Structure

```
my-extension/
├── manifest.json
├── popup.html
├── popup.js
├── styles.css
├── icon.png
├── extenkit/
│   ├── component.js
│   ├── mount.js
│   ├── store.js
│   └── index.js
└── package.json
```

---

## 🧠 ExtenKit Core

Every project includes the `extenkit/` folder which powers reactivity and store handling:

* **component.js** — lightweight component logic.
* **mount.js** — DOM mount and event binding.
* **store.js** — reactive store and persistence helpers.

No frameworks. No builds. Just native JavaScript.

---

## 🧠 Example Component

```js
import { mount, createComponent } from "./extenkit/mount.js";

const Counter = createComponent({
  template: `
    <div>
      <h3>Counter</h3>
      <button id="inc">+</button>
      <span id="count">0</span>
    </div>
  `,
  mounted() {
    const btn = this.el.querySelector("#inc");
    const count = this.el.querySelector("#count");
    let n = 0;
    btn.onclick = () => (count.textContent = ++n);
  },
});

mount(Counter, document.getElementById("app"));
```

---

## 🧠 Roadmap

* [ ] `extenkit-router` — simple hash-based navigation.
* [ ] `extenkit-ui` — built-in UI components.
* [ ] CLI project templates (`modern`, `minimal`, `dashboard`).
* [ ] Plugin support for MV3 scripting APIs.
* [ ] Publish `@extenkit/core` as independent npm module.

---

## 🧑‍💻 Development Setup (for CLI contributors)

1. Clone this repo

   ```bash
   git clone https://github.com/yourusername/ExtenKit.git
   cd ExtenKit
   ```

2. Link locally

   ```bash
   npm link
   npx create-extenkit test-extension
   ```

3. Publish

   ```bash
   npm login
   npm publish --access public
   ```

---

## 📜 License

MIT © 2025 — Built with ❤️ by the ExtenKit Team

---

## 🦯 Why ExtenKit?

Because extension development should be **instant**:

> No build tools, no frameworks — just HTML, JS, and a browser.
