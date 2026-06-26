const fs = require("fs");
const os = require("os");
const path = require("path");
const { runTests, runVSCodeCommand } = require("@vscode/test-electron");

const {
  projectRoot,
  marketplaceExtensionId,
  defaultLocalExtensionRoot,
  nuxtAppRoot,
  tmpRoot,
  marketplaceExtensionsDir,
  vscodeDiagnosticInputFile,
  resultsRoot,
} = require("../config/test-paths");

const {
  createSafeVscodeHostRunner,
  removeSafeVscodeHostRunner,
} = require("../utils/vscode/create-safe-vscode-host-runner");

const {
  createSafeExtensionDevPath,
  removeSafeExtensionDevPath,
} = require("../utils/vscode/create-safe-extension-dev-path");

const {
  createVscodeTestHarnessExtension,
  removeVscodeTestHarnessExtension,
} = require("../utils/vscode/create-vscode-test-harness-extension");

function unique(values) {
  return Array.from(new Set(values));
}

async function runVscodeDiagnosticEngine({ scenario, scenarios, ruleConfig }) {
  const scenariosToRun = scenarios || (scenario ? [scenario] : []);

  if (scenariosToRun.length === 0) {
    throw new Error("[VscodeDiagnosticEngine] No scenarios were provided.");
  }

  const entries = scenariosToRun.map((scenario) => ({ scenario, ruleConfig }));
  const resultsByRuleAndScenarioId = await runVscodeDiagnosticEngineForEntries({
    entries,
  });

  if (scenario) {
    return resultsByRuleAndScenarioId[ruleConfig.ruleId][scenario.id];
  }

  return resultsByRuleAndScenarioId[ruleConfig.ruleId];
}

async function runVscodeDiagnosticEngineForEntries({
  entries,
  extensionMode = "marketplace",
  extensionRoot = defaultLocalExtensionRoot,
  marketplaceExtensionId: requestedMarketplaceExtensionId = marketplaceExtensionId,
} = {}) {
  if (!entries || entries.length === 0) {
    throw new Error("[VscodeDiagnosticEngine] No rule/scenario entries were provided.");
  }

  fs.mkdirSync(tmpRoot, { recursive: true });

  const collectorPath = path.join(
    projectRoot,
    "engines",
    "vscode-host",
    "collect-diagnostics-host.js",
  );

  let extensionTestsPath;
  let safeExtensionDevPath;
  let marketplaceTestHarnessPath;
  let vscodeUserDataDir;
  let vscodeExtensionsDir;

  try {
    extensionTestsPath = createSafeVscodeHostRunner({
      collectorPath,
    });

    vscodeUserDataDir = path.join(
      os.tmpdir(),
      `nuxt-safe-render-vscode-user-data-${process.pid}`,
    );

    vscodeExtensionsDir =
      extensionMode === "marketplace"
        ? marketplaceExtensionsDir
        : path.join(
            os.tmpdir(),
            `nuxt-safe-render-vscode-extensions-${process.pid}`,
          );

    fs.mkdirSync(vscodeExtensionsDir, { recursive: true });

    const diagnosticInput = {
      batchId: unique(entries.map((entry) => entry.ruleConfig.ruleId)).join(","),
      extensionMode,
      marketplaceExtensionId: requestedMarketplaceExtensionId,
      extensionRoot: null,
      originalExtensionRoot: null,
      scenarios: entries.map(({ scenario, ruleConfig }) => {
        const outputDir = path.join(resultsRoot, ruleConfig.ruleId, scenario.id);
        const outputFile = path.join(outputDir, "diagnostic-result.json");

        fs.mkdirSync(outputDir, { recursive: true });

        return {
          ruleId: ruleConfig.ruleId,
          scenarioId: scenario.id,
          filePath: path.resolve(projectRoot, scenario.file),
          outputFile,
          targetDiagnosticCodes: getTargetDiagnosticCodes({
            scenario,
            ruleConfig,
          }),
          expectedFindings: scenario.expectedFindings || [],
        };
      }),
    };

    if (extensionMode === "local") {
      safeExtensionDevPath = createSafeExtensionDevPath({
        extensionRoot,
      });

      diagnosticInput.extensionRoot = safeExtensionDevPath;
      diagnosticInput.originalExtensionRoot = extensionRoot;
    }

    fs.writeFileSync(
      vscodeDiagnosticInputFile,
      JSON.stringify(diagnosticInput, null, 2),
      "utf8",
    );

    if (extensionMode === "marketplace") {
      await installMarketplaceExtensionOnce({
        extensionId: requestedMarketplaceExtensionId,
        vscodeUserDataDir,
        vscodeExtensionsDir,
      });

      marketplaceTestHarnessPath = createVscodeTestHarnessExtension();

      await runMarketplaceExtensionHostOnce({
        extensionTestsPath,
        marketplaceTestHarnessPath,
        vscodeUserDataDir,
        vscodeExtensionsDir,
      });
    } else {
      await runLocalDevelopmentExtensionHostOnce({
        extensionTestsPath,
        safeExtensionDevPath,
        vscodeUserDataDir,
        vscodeExtensionsDir,
      });
    }

    const resultsByRuleAndScenarioId = {};

    for (const { scenario, ruleConfig } of entries) {
      const outputFile = path.join(
        resultsRoot,
        ruleConfig.ruleId,
        scenario.id,
        "diagnostic-result.json",
      );

      if (!fs.existsSync(outputFile)) {
        throw new Error(
          [
            "[VscodeDiagnosticEngine] VS Code diagnostic collector finished but did not create diagnostic-result.json.",
            `Rule: ${ruleConfig.ruleId}`,
            `Scenario: ${scenario.id}`,
            `Expected output file: ${outputFile}`,
          ].join("\n"),
        );
      }

      if (!resultsByRuleAndScenarioId[ruleConfig.ruleId]) {
        resultsByRuleAndScenarioId[ruleConfig.ruleId] = {};
      }

      resultsByRuleAndScenarioId[ruleConfig.ruleId][scenario.id] = JSON.parse(
        fs.readFileSync(outputFile, "utf8"),
      );
    }

    return resultsByRuleAndScenarioId;
  } catch (error) {
    throw new Error(
      [
        "[VscodeDiagnosticEngine] Failed to collect VS Code diagnostics.",
        `Entry count: ${entries.length}`,
        `Rule(s): ${unique(entries.map((entry) => entry.ruleConfig.ruleId)).join(", ")}`,
        `Extension mode: ${extensionMode}`,
        `Marketplace extension id: ${requestedMarketplaceExtensionId}`,
        `Original extension root: ${extensionRoot}`,
        `Safe extension dev path: ${safeExtensionDevPath || "not-created"}`,
        `Marketplace test harness path: ${marketplaceTestHarnessPath || "not-created"}`,
        `VS Code user-data dir: ${vscodeUserDataDir || "not-created"}`,
        `VS Code extensions dir: ${vscodeExtensionsDir || "not-created"}`,
        `Collector path: ${collectorPath}`,
        `Safe extension tests path: ${extensionTestsPath || "not-created"}`,
        "",
        "Original error:",
        error && error.message ? error.message : String(error),
      ].join("\n"),
    );
  } finally {
    if (fs.existsSync(vscodeDiagnosticInputFile)) {
      fs.unlinkSync(vscodeDiagnosticInputFile);
    }

    removeSafeVscodeHostRunner(extensionTestsPath);
    removeSafeExtensionDevPath(safeExtensionDevPath);
    removeVscodeTestHarnessExtension(marketplaceTestHarnessPath);
  }
}

async function installMarketplaceExtensionOnce({
  extensionId,
  vscodeUserDataDir,
  vscodeExtensionsDir,
}) {
  console.log(
    `[VscodeDiagnosticEngine] Installing/updating Marketplace extension: ${extensionId}`,
  );

  await runVSCodeCommand([
    "--install-extension",
    extensionId,
    "--force",
    `--user-data-dir=${vscodeUserDataDir}`,
    `--extensions-dir=${vscodeExtensionsDir}`,
  ]);
}

async function runMarketplaceExtensionHostOnce({
  extensionTestsPath,
  marketplaceTestHarnessPath,
  vscodeUserDataDir,
  vscodeExtensionsDir,
}) {
  await runTests({
    extensionDevelopmentPath: marketplaceTestHarnessPath,
    extensionTestsPath,
    launchArgs: [
      nuxtAppRoot,
      "--disable-workspace-trust",
      "--disable-gpu",
      `--user-data-dir=${vscodeUserDataDir}`,
      `--extensions-dir=${vscodeExtensionsDir}`,
    ],
  });
}

async function runLocalDevelopmentExtensionHostOnce({
  extensionTestsPath,
  safeExtensionDevPath,
  vscodeUserDataDir,
  vscodeExtensionsDir,
}) {
  await runTests({
    extensionDevelopmentPath: safeExtensionDevPath,
    extensionTestsPath,
    launchArgs: [
      nuxtAppRoot,
      "--disable-workspace-trust",
      "--disable-gpu",
      `--user-data-dir=${vscodeUserDataDir}`,
      `--extensions-dir=${vscodeExtensionsDir}`,
    ],
  });
}

function getTargetDiagnosticCodes({ scenario, ruleConfig }) {
  return unique([
    ruleConfig.diagnosticCode,
    ...(scenario.expectedFindings || [])
      .map((finding) => finding.diagnosticCode)
      .filter(Boolean),
  ]);
}

module.exports = {
  runVscodeDiagnosticEngine,
  runVscodeDiagnosticEngineForEntries,
};
