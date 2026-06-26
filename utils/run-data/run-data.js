const fs = require("fs");
const path = require("path");

const {
  runDataRoot,
  currentRunDataFile,
  diagnosticsRunDataFile,
} = require("../../config/test-paths");

function resetRunData() {
  fs.rmSync(runDataRoot, { recursive: true, force: true });
  fs.mkdirSync(runDataRoot, { recursive: true });
}

function writeCurrentRunData(value) {
  writeJson(currentRunDataFile, value);
}

function readCurrentRunData() {
  return readRequiredJson(
    currentRunDataFile,
    [
      "[RunData] Missing current run data.",
      "The tests must be started through the runner, not directly through Playwright.",
      "Use one of:",
      "  yarn test:browser-globals",
      "  yarn test:all",
      "",
      `Expected file: ${currentRunDataFile}`,
    ].join("\n"),
  );
}

function writeDiagnosticsRunData(value) {
  writeJson(diagnosticsRunDataFile, value);
}

function readDiagnosticsRunData() {
  return readRequiredJson(
    diagnosticsRunDataFile,
    [
      "[RunData] Missing precomputed diagnostics run data.",
      "The VS Code diagnostics batch must run before Playwright tests start.",
      "Use the runner scripts instead of calling Playwright directly.",
      "",
      `Expected file: ${diagnosticsRunDataFile}`,
    ].join("\n"),
  );
}

function readDiagnosticResult({ ruleId, scenarioId }) {
  const diagnostics = readDiagnosticsRunData();
  const ruleDiagnostics = diagnostics[ruleId];

  if (!ruleDiagnostics) {
    throw new Error(
      [
        "[RunData] Missing diagnostics for rule.",
        `Rule: ${ruleId}`,
        `Available rules: ${Object.keys(diagnostics).sort().join(", ") || "none"}`,
      ].join("\n"),
    );
  }

  const diagnosticResult = ruleDiagnostics[scenarioId];

  if (!diagnosticResult) {
    throw new Error(
      [
        "[RunData] Missing diagnostics for scenario.",
        `Rule: ${ruleId}`,
        `Scenario: ${scenarioId}`,
        `Available scenarios: ${Object.keys(ruleDiagnostics).sort().join(", ") || "none"}`,
      ].join("\n"),
    );
  }

  return diagnosticResult;
}

function writeJson(filePath, value) {
  fs.mkdirSync(path.dirname(filePath), { recursive: true });
  fs.writeFileSync(filePath, JSON.stringify(value, null, 2), "utf8");
}

function readRequiredJson(filePath, missingMessage) {
  if (!fs.existsSync(filePath)) {
    throw new Error(missingMessage);
  }

  return JSON.parse(fs.readFileSync(filePath, "utf8"));
}

module.exports = {
  resetRunData,
  writeCurrentRunData,
  readCurrentRunData,
  writeDiagnosticsRunData,
  readDiagnosticsRunData,
  readDiagnosticResult,
};
