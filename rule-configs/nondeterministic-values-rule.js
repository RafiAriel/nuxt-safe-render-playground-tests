const path = require("path");

const knownRuntimeValues = [
  "Math.random",
  "Date.now",
  "Date"
];

function extractRuntimeValues(errorText) {
  if (!errorText) {
    return [];
  }

  return knownRuntimeValues.filter((value) => errorText.includes(value));
}

module.exports = {
  ruleId: "nondeterministic-values-rule",
  diagnosticCode: "NUXT_SSR_NONDETERMINISTIC_VALUE",
  scenarioFile: path.join("scenarios", "nondeterministic-values-rule", "scenarios.json"),
  resultDir: path.join("results", "nondeterministic-values-rule"),
  knownRuntimeValues,
  extractRuntimeValues,
};
