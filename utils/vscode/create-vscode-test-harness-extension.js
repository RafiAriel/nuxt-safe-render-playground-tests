const fs = require("fs");
const os = require("os");
const path = require("path");

function createVscodeTestHarnessExtension() {
  const harnessPath = path.join(
    os.tmpdir(),
    `nuxt-safe-render-vscode-test-harness-${process.pid}`,
  );

  removeVscodeTestHarnessExtension(harnessPath);
  fs.mkdirSync(harnessPath, { recursive: true });

  fs.writeFileSync(
    path.join(harnessPath, "package.json"),
    JSON.stringify(
      {
        name: "nuxt-safe-render-vscode-test-harness",
        displayName: "Nuxt Safe Render VS Code Test Harness",
        description:
          "Minimal development extension used only to run VS Code extension-host tests for nuxt-safe-render.",
        version: "0.0.0",
        publisher: "nuxt-safe-render-tests",
        engines: {
          vscode: "^1.95.0",
        },
        categories: ["Other"],
        activationEvents: [],
        main: "./extension.js",
      },
      null,
      2,
    ),
    "utf8",
  );

  fs.writeFileSync(
    path.join(harnessPath, "extension.js"),
    [
      "'use strict';",
      "",
      "function activate() {}",
      "function deactivate() {}",
      "",
      "module.exports = { activate, deactivate };",
      "",
    ].join("\n"),
    "utf8",
  );

  return harnessPath;
}

function removeVscodeTestHarnessExtension(harnessPath) {
  if (!harnessPath || !fs.existsSync(harnessPath)) {
    return;
  }

  fs.rmSync(harnessPath, {
    recursive: true,
    force: true,
  });
}

module.exports = {
  createVscodeTestHarnessExtension,
  removeVscodeTestHarnessExtension,
};
