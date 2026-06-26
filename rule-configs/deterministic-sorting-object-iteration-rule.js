const path = require("path");

const knownRuntimeValues = [
  "sort",
  "Object.keys",
  "Object.entries",
  "Math.random"
];

function extractRuntimeValues(errorText) {
  if (!errorText) {
    return [];
  }

  return knownRuntimeValues.filter((value) => errorText.includes(value));
}

module.exports = {
  ruleId: "deterministic-sorting-object-iteration-rule",
  diagnosticCode: "NUXT_SSR_NONDETERMINISTIC_ORDER",
  scenarioFile: path.join("scenarios", "deterministic-sorting-object-iteration-rule", "scenarios.json"),
  resultDir: path.join("results", "deterministic-sorting-object-iteration-rule"),
  knownRuntimeValues,
  extractRuntimeValues,
};
