const path = require("path");

const knownRuntimeValues = [
  "Math.random",
  "Date.now",
  "randomUUID"
];

function extractRuntimeValues(errorText) {
  if (!errorText) {
    return [];
  }

  return knownRuntimeValues.filter((value) => errorText.includes(value));
}

module.exports = {
  ruleId: "random-ids-generated-keys-rule",
  diagnosticCode: "NUXT_SSR_UNSTABLE_GENERATED_ID",
  scenarioFile: path.join("scenarios", "random-ids-generated-keys-rule", "scenarios.json"),
  resultDir: path.join("results", "random-ids-generated-keys-rule"),
  knownRuntimeValues,
  extractRuntimeValues,
};
