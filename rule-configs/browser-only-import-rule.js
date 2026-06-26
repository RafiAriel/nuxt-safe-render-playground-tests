const path = require("path");

const knownRuntimeValues = [
  "leaflet",
  "vue3-apexcharts",
  "lottie-web",
  "mapbox-gl"
];

function extractRuntimeValues(errorText) {
  if (!errorText) {
    return [];
  }

  return knownRuntimeValues.filter((value) => errorText.includes(value));
}

module.exports = {
  ruleId: "browser-only-import-rule",
  diagnosticCode: "NUXT_SSR_BROWSER_ONLY_IMPORT",
  scenarioFile: path.join("scenarios", "browser-only-import-rule", "scenarios.json"),
  resultDir: path.join("results", "browser-only-import-rule"),
  knownRuntimeValues,
  extractRuntimeValues,
};
