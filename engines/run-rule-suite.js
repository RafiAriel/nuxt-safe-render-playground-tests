const { test, expect } = require("@playwright/test");

const { runRuntimeEngine } = require("./runtime-engine");
const { runComparisonEngine } = require("./comparison-engine");
const { runReportEngine } = require("./report-engine");
const { buildFailureMessage } = require("../utils/reporting/build-failure-message");
const { readDiagnosticResult } = require("../utils/run-data/run-data");

function defineRuleSuite({ ruleConfig, scenariosFile }) {
  const scenarios = scenariosFile.scenarios;

  test.describe(ruleConfig.ruleId, () => {
    for (const scenario of scenarios) {
      test(`${scenario.id}: Nuxt runtime + precomputed VS Code diagnostics + strict comparison`, async ({ page }, testInfo) => {
        let runtimeResult;
        let comparisonResult;
        let reportPaths;

        const diagnosticResult = readDiagnosticResult({
          ruleId: ruleConfig.ruleId,
          scenarioId: scenario.id,
        });

        await test.step("Run Nuxt SSR runtime check", async () => {
          runtimeResult = await runRuntimeEngine({
            page,
            scenario,
            ruleConfig,
          });
        });

        await test.step("Compare expected diagnostic findings", async () => {
          comparisonResult = runComparisonEngine({
            scenario,
            runtimeResult,
            diagnosticResult,
          });
        });

        await test.step("Write result files", async () => {
          reportPaths = await runReportEngine({
            scenario,
            ruleConfig,
            runtimeResult,
            diagnosticResult,
            comparisonResult,
          });
        });

        await test.step("Attach result files", async () => {
          await attachJson(testInfo, "runtime-result", reportPaths.runtimeResultPath);
          await attachJson(testInfo, "diagnostic-result", reportPaths.diagnosticResultPath);
          await attachJson(testInfo, "comparison-result", reportPaths.comparisonResultPath);
          await attachJson(testInfo, "summary", reportPaths.summaryPath);
        });

        await test.step("Assert scenario passed", async () => {
          expect(
            comparisonResult.passed,
            buildFailureMessage({
              scenario,
              ruleConfig,
              comparisonResult,
              reportPaths,
            }),
          ).toBe(true);
        });
      });
    }
  });
}

async function attachJson(testInfo, name, filePath) {
  await testInfo.attach(name, {
    path: filePath,
    contentType: "application/json",
  });
}

module.exports = {
  defineRuleSuite,
};
