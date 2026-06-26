const fs = require("fs");
const os = require("os");
const path = require("path");

function createSafeVscodeHostRunner({ collectorPath }) {
  const runnerPath = path.join(
    os.tmpdir(),
    `nuxt-safe-render-vscode-host-runner-${process.pid}.js`,
  );

  const runnerSource = [
    `'use strict';`,
    "",
    `const collector = require(${JSON.stringify(collectorPath)});`,
    "",
    "async function run() {",
    "  await collector.run();",
    "}",
    "",
    "module.exports = {",
    "  run",
    "};",
    "",
  ].join("\n");

  fs.writeFileSync(runnerPath, runnerSource, "utf8");

  return runnerPath;
}

function removeSafeVscodeHostRunner(runnerPath) {
  if (runnerPath && fs.existsSync(runnerPath)) {
    fs.unlinkSync(runnerPath);
  }
}

module.exports = {
  createSafeVscodeHostRunner,
  removeSafeVscodeHostRunner,
};
