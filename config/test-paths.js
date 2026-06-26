const os = require("os");
const path = require("path");

const projectRoot = path.resolve(__dirname, "..");
const nuxtAppRoot = path.join(projectRoot, "nuxt-app");

const marketplaceExtensionId = "RafiAriel.nuxt-safe-render";
const defaultLocalExtensionRoot = path.resolve(projectRoot, "../nuxt-safe-render");

const resultsRoot = path.join(projectRoot, "results");
const tmpRoot = path.join(projectRoot, ".tmp");
const runDataRoot = path.join(tmpRoot, "run-data");
const currentRunDataFile = path.join(runDataRoot, "current-run.json");
const diagnosticsRunDataFile = path.join(runDataRoot, "diagnostics.json");
const generatedPlaywrightConfigFile = path.join(
  runDataRoot,
  "playwright.generated.config.js",
);
const nuxtServerOutputFile = path.join(runDataRoot, "nuxt-server-output.log");
const vscodeTestRoot = path.join(projectRoot, ".vscode-test");
const marketplaceExtensionsDir = path.join(
  os.tmpdir(),
  "nuxt-safe-render-marketplace-extensions",
);
const vscodeDiagnosticInputFile = path.join(
  tmpRoot,
  "vscode-diagnostic-input.json",
);

module.exports = {
  projectRoot,
  nuxtAppRoot,
  marketplaceExtensionId,
  defaultLocalExtensionRoot,
  resultsRoot,
  tmpRoot,
  runDataRoot,
  currentRunDataFile,
  diagnosticsRunDataFile,
  generatedPlaywrightConfigFile,
  nuxtServerOutputFile,
  vscodeTestRoot,
  marketplaceExtensionsDir,
  vscodeDiagnosticInputFile,
};
