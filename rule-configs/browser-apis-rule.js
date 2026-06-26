const path = require("path");

const knownRuntimeValues = [
  "File",
  "ResizeObserver",
  "IntersectionObserver",
  "MutationObserver",
  "Audio",
  "WebSocket",
  "BroadcastChannel",
  "OffscreenCanvas",
  "FileReader",
  "AudioContext",
  "URL.createObjectURL",
  "URL.revokeObjectURL",
  "createImageBitmap"
];

function extractRuntimeValues(errorText) {
  if (!errorText) {
    return [];
  }

  return knownRuntimeValues.filter((value) => errorText.includes(value));
}

module.exports = {
  ruleId: "browser-apis-rule",
  diagnosticCode: "NUXT_SSR_BROWSER_API",
  scenarioFile: path.join("scenarios", "browser-apis-rule", "scenarios.json"),
  resultDir: path.join("results", "browser-apis-rule"),
  knownRuntimeValues,
  extractRuntimeValues,
};
