#!/usr/bin/env node
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

/* -------------------------------------------------------------------------- */
/*  Helpers                                                                   */
/* -------------------------------------------------------------------------- */

const projectName = process.argv[2];
const args = process.argv.slice(3);

if (!projectName) {
  console.error("❌ Please specify a project name:");
  console.error("   npx create-extenkit my-extension [flags]");
  process.exit(1);
}

function replacePlaceholders(content, replacements) {
  let result = content;
  for (const [key, val] of Object.entries(replacements)) {
    const regex = new RegExp(`{{${key}}}`, "g");
    result = result.replace(regex, val);
  }
  return result;
}

function rewriteTemplateContent(fileName, content) {
  if (fileName.includes("popup.html") || fileName.includes("popup.js")) {
    content = content
      .replaceAll("../../assets/styles.css", "./assets/styles.css")
      .replaceAll("../../extenkit", "./extenkit")
      .replaceAll("../core/", "./extenkit/")
      .replaceAll("modules/home/", "./modules/home/")
      .replaceAll("modules/about/", "./modules/about/");
  }
  return content;
}

// Parse CLI flags
const flags = Object.fromEntries(
  args
    .filter((arg) => arg.startsWith("--"))
    .map((arg) => {
      const [key, val] = arg.replace(/^--/, "").split("=");
      return [key, val || true];
    })
);

const targetDir = path.resolve(process.cwd(), projectName);
if (fs.existsSync(targetDir)) {
  console.error(`❌ Folder '${projectName}' already exists.`);
  process.exit(1);
}

fs.mkdirSync(targetDir, { recursive: true });

const templateDir = path.join(__dirname, "templates");
const coreDir = path.resolve(__dirname, "../core");

const extensionName = projectName;
const extensionDesc = `A browser extension named ${extensionName}, built with ExtenKit.`;

/* -------------------------------------------------------------------------- */
/*  Template Copy Helper                                                      */
/* -------------------------------------------------------------------------- */

function copyTemplate(baseName, srcDir = templateDir, destDir = targetDir) {
  const from = path.join(srcDir, baseName);
  const to = path.join(destDir, path.basename(baseName));

  if (!fs.existsSync(from)) {
    console.warn(`⚠️ Missing template: ${baseName}`);
    return;
  }

  const stats = fs.statSync(from);
  if (stats.isDirectory()) {
    fs.mkdirSync(to, { recursive: true });
    for (const file of fs.readdirSync(from)) {
      copyTemplate(file, from, to);
    }
  } else {
    let content = fs.readFileSync(from, "utf8");
    content = rewriteTemplateContent(baseName, content);
    content = replacePlaceholders(content, {
      EXTENSION_NAME: extensionName,
      PROJECT_NAME: projectName,
      DESCRIPTION: extensionDesc,
    });
    fs.writeFileSync(to, content);
  }
}

/* -------------------------------------------------------------------------- */
/*  Manifest Selection (V2 vs V3)                                             */
/* -------------------------------------------------------------------------- */

if (flags["manifest-v2"]) {
  console.log("🦊 Using Firefox (Manifest V2) template...");
  copyTemplate("manifest.v2.json");
  fs.renameSync(
    path.join(targetDir, "manifest.v2.json"),
    path.join(targetDir, "manifest.json")
  );
} else {
  copyTemplate("manifest.json");
}

/* -------------------------------------------------------------------------- */
/*  Core + Folder Structure                                                   */
/* -------------------------------------------------------------------------- */

fs.mkdirSync(path.join(targetDir, "extenkit"), { recursive: true });
fs.cpSync(coreDir, path.join(targetDir, "extenkit"), { recursive: true });

// basic structure
const folders = [
  "modules",
  "modules/options",
  "modules/background",
  "modules/content",
  "assets",
  "icons"
];

for (const folder of folders) {
  fs.mkdirSync(path.join(targetDir, folder), { recursive: true });
}

/* -------------------------------------------------------------------------- */
/*  Assets (icon + styles + ico from templates)                               */
/* -------------------------------------------------------------------------- */

const iconSrc = path.join(templateDir, "icon.png");
if (fs.existsSync(iconSrc)) {
  fs.copyFileSync(iconSrc, path.join(targetDir, "assets", "icon.png"));
}

const icoSrc = path.join(templateDir, "icon.ico");
if (fs.existsSync(icoSrc)) {
  fs.copyFileSync(icoSrc, path.join(targetDir, "icon.ico"));
}

const stylesSrc = path.join(templateDir, "styles.css");
if (fs.existsSync(stylesSrc)) {
  fs.copyFileSync(stylesSrc, path.join(targetDir, "assets", "styles.css"));
}

/* -------------------------------------------------------------------------- */
/*  popup.html + popup.js in root (from templates)                            */
/* -------------------------------------------------------------------------- */

copyTemplate("popup.html", templateDir, targetDir);
copyTemplate("popup.js", templateDir, targetDir);

/* -------------------------------------------------------------------------- */
/*  Copy all modules from templates/modules                                   */
/* -------------------------------------------------------------------------- */

const modulesSrcDir = path.join(templateDir, "modules");
const modulesDestDir = path.join(targetDir, "modules");

if (fs.existsSync(modulesSrcDir)) {
  console.log("🧩 Copying template modules...");
  for (const moduleFolder of fs.readdirSync(modulesSrcDir)) {
    const from = path.join(modulesSrcDir, moduleFolder);
    const to = path.join(modulesDestDir, moduleFolder);

    if (fs.statSync(from).isDirectory()) {
      fs.mkdirSync(to, { recursive: true });
      for (const file of fs.readdirSync(from)) {
        copyTemplate(file, from, to);
      }
    }
  }
  console.log("✅ Modules copied successfully.");
} else {
  console.warn("⚠️ No modules found in templates/modules.");
}

/* -------------------------------------------------------------------------- */
/*  Options + Background (from templates)                                     */
/* -------------------------------------------------------------------------- */

if (flags["with-options"]) {
  console.log("⚙️ Adding options page...");
  copyTemplate(
    "options.html",
    templateDir,
    path.join(targetDir, "modules/options")
  );
  copyTemplate(
    "options.js",
    templateDir,
    path.join(targetDir, "modules/options")
  );
}

if (flags["with-background"]) {
  console.log("🧠 Adding background service worker...");
  copyTemplate(
    "background.js",
    templateDir,
    path.join(targetDir, "modules/background")
  );
}

/* -------------------------------------------------------------------------- */
/*  Manifest Fix: popup path + background                                     */
/* -------------------------------------------------------------------------- */

const manifestPath = path.join(targetDir, "manifest.json");
if (fs.existsSync(manifestPath)) {
  const manifest = JSON.parse(fs.readFileSync(manifestPath, "utf8"));

  if (manifest.action) manifest.action.default_popup = "popup.html";
  if (manifest.browser_action)
    manifest.browser_action.default_popup = "popup.html";

  if (flags["with-background"]) {
    manifest.background = {
      service_worker: "modules/background/background.js",
    };
  }

  if (manifest.action?.default_icon) {
    for (const size in manifest.action.default_icon) {
      manifest.action.default_icon[size] = "assets/icon.png";
    }
  }

  fs.writeFileSync(manifestPath, JSON.stringify(manifest, null, 2));
}

/* -------------------------------------------------------------------------- */
/*  Package.json + README                                                     */
/* -------------------------------------------------------------------------- */

const pkg = {
  name: projectName,
  version: "0.1.0",
  type: "module",
  description: extensionDesc,
  author: "",
  license: "MIT",
};
fs.writeFileSync(
  path.join(targetDir, "package.json"),
  JSON.stringify(pkg, null, 2)
);

const readme = `# ${extensionName}
A modular browser extension built with **ExtenKit Framework**.

## 📦 Structure
- popup.html → Root popup layout
- popup.js → ExtenKit root controller
- modules/ → Feature modules (home, about, settings, etc.)
- assets/ → Shared icons and styles
- extenkit/ → Core framework utilities

## 🚀 Quick Start
1. Open Chrome or Firefox and go to chrome://extensions/ or about:debugging#/runtime/this-firefox
2. Enable Developer Mode
3. Load the folder: ${projectName}/
4. Open the popup from your toolbar
`;

fs.writeFileSync(path.join(targetDir, "README.md"), readme);

/* -------------------------------------------------------------------------- */
/*  Done Message                                                              */
/* -------------------------------------------------------------------------- */

console.log(`
✅ Successfully created ${extensionName}!

📁 Project structure:
  ${projectName}/
  ├── manifest.json
  ├── popup.html
  ├── popup.js
  ├── icon.ico
  ├── assets/
  │   ├── icon.png
  │   └── styles.css
  ├── modules/
  │   ├── home/
  │   ├── about/
  │   ├── options/
  │   └── background/
  ├── extenkit/
  └── README.md

✨ Built with ExtenKit Framework
`);
