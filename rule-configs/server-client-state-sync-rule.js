const path = require("path");

const knownRuntimeValues = [
  "import.meta.client",
  "process.client",
  "typeof window"
];

function extractRuntimeValues(errorText) {
  if (!errorText) {
    return [];
  }

  return knownRuntimeValues.filter((value) => errorText.includes(value));
}

module.exports = {
  ruleId: "server-client-state-sync-rule",
  diagnosticCode: "NUXT_SSR_UNSYNCED_SERVER_CLIENT_STATE",
  scenarioFile: path.join("scenarios", "server-client-state-sync-rule", "scenarios.json"),
  resultDir: path.join("results", "server-client-state-sync-rule"),
  knownRuntimeValues,
  extractRuntimeValues,
};
