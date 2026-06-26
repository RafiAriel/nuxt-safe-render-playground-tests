const fs = require("fs");
const path = require("path");

const { generatedPlaywrightConfigFile, projectRoot } = require("../../config/test-paths");

function writeGeneratedPlaywrightConfig({ baseURL }) {
  if (!baseURL) {
    throw new Error("[GeneratedPlaywrightConfig] Missing baseURL.");
  }

  fs.mkdirSync(path.dirname(generatedPlaywrightConfigFile), {
    recursive: true,
  });

  const baseConfigPath = path.join(projectRoot, "playwright.config.js");

  const content = [
    "const { defineConfig } = require('@playwright/test');",
    `const baseConfig = require(${JSON.stringify(baseConfigPath)});`,
    `const projectRoot = ${JSON.stringify(projectRoot)};`,
    "",
    "module.exports = defineConfig({",
    "  ...baseConfig,",
    "  // This generated config lives under .tmp/run-data.",
    "  // Keep test discovery rooted at the project root, not next to this temporary config file.",
    "  testDir: projectRoot,",
    "  use: {",
    "    ...(baseConfig.use || {}),",
    `    baseURL: ${JSON.stringify(baseURL)},`,
    "  },",
    "});",
    "",
  ].join("\n");

  fs.writeFileSync(generatedPlaywrightConfigFile, content, "utf8");
  return generatedPlaywrightConfigFile;
}

module.exports = {
  writeGeneratedPlaywrightConfig,
};
