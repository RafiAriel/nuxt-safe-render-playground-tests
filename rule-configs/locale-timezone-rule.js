const path = require("path");

const knownRuntimeValues = [
  "toLocaleString",
  "Intl.DateTimeFormat",
  "Intl.NumberFormat",
  "localeCompare"
];

function extractRuntimeValues(errorText) {
  if (!errorText) {
    return [];
  }

  return knownRuntimeValues.filter((value) => errorText.includes(value));
}

module.exports = {
  ruleId: "locale-timezone-rule",
  diagnosticCode: "NUXT_SSR_LOCALE_TIMEZONE_FORMATTING",
  scenarioFile: path.join("scenarios", "locale-timezone-rule", "scenarios.json"),
  resultDir: path.join("results", "locale-timezone-rule"),
  knownRuntimeValues,
  extractRuntimeValues,
};
