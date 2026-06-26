const path = require("path");

const knownRuntimeValues = [
  "window",
  "screen",
  "matchMedia",
  "navigator"
];

function extractRuntimeValues(errorText) {
  if (!errorText) {
    return [];
  }

  return knownRuntimeValues.filter((value) => errorText.includes(value));
}

module.exports = {
  ruleId: "viewport-device-conditional-rendering-rule",
  diagnosticCode: "NUXT_SSR_VIEWPORT_DEVICE_RENDERING",
  scenarioFile: path.join("scenarios", "viewport-device-conditional-rendering-rule", "scenarios.json"),
  resultDir: path.join("results", "viewport-device-conditional-rendering-rule"),
  knownRuntimeValues,
  extractRuntimeValues,
};
