const fs = require("fs");
const path = require("path");
const { spawnSync } = require("child_process");

const ruleRegistry = require("../config/rule-registry");
const {
  projectRoot,
  nuxtAppRoot,
  marketplaceExtensionId,
  defaultLocalExtensionRoot,
  diagnosticsRunDataFile,
  currentRunDataFile,
  generatedPlaywrightConfigFile,
  nuxtServerOutputFile,
} = require("../config/test-paths");
const { startNuxtServer, stopNuxtServer } = require("../engines/nuxt-server-controller");
const { runVscodeDiagnosticEngineForEntries } = require("../engines/vscode-diagnostic-engine");
const { cleanRuleResults } = require("../engines/report-engine");
const {
  resetRunData,
  writeCurrentRunData,
  writeDiagnosticsRunData,
} = require("../utils/run-data/run-data");
const { writeGeneratedPlaywrightConfig } = require("../utils/playwright/write-generated-config");

const { playwrightArgs, runnerOptions } = extractRunnerArgs(process.argv.slice(2));

run().catch(async (error) => {
  await stopNuxtServer();
  console.error(error && error.stack ? error.stack : error);
  process.exit(1);
});

async function run() {
  const allRulesSpec = path.join(projectRoot, "engines", "all-rules", "test.spec.js");

  if (!fs.existsSync(allRulesSpec)) {
    throw new Error(
      [
        "[run-all] all-rules spec file was not found.",
        "",
        "Expected file:",
        allRulesSpec,
      ].join("\n"),
    );
  }

  const { entries, ruleConfigs } = loadRuleEntries(ruleRegistry);

  for (const ruleConfig of ruleConfigs) {
    await cleanRuleResults(ruleConfig);
  }

  resetRunData();

  const nuxt = await startNuxtServer({
    cwd: nuxtAppRoot,
    outputFile: nuxtServerOutputFile,
  });

  let status = 1;

  try {
    const diagnostics = await runVscodeDiagnosticEngineForEntries({
      entries,
      extensionMode: runnerOptions.extensionMode,
      extensionRoot: runnerOptions.extensionRoot,
      marketplaceExtensionId: runnerOptions.marketplaceExtensionId,
    });

    writeDiagnosticsRunData(diagnostics);
    writeCurrentRunData({
      mode: runnerOptions.extensionMode,
      rules: ruleConfigs.map((ruleConfig) => ruleConfig.ruleId),
      diagnosticsPath: diagnosticsRunDataFile,
      serverOutputPath: nuxtServerOutputFile,
      generatedPlaywrightConfigPath: generatedPlaywrightConfigFile,
      createdAt: new Date().toISOString(),
    });

    const generatedConfigPath = writeGeneratedPlaywrightConfig({
      baseURL: nuxt.baseUrl,
    });

    status = runPlaywright({
      specPaths: [allRulesSpec],
      generatedConfigPath,
      playwrightArgs,
    });
  } finally {
    await stopNuxtServer();
  }

  process.exit(status);
}

function loadRuleEntries(registryEntries) {
  const ruleConfigs = [];
  const entries = [];

  for (const entry of registryEntries) {
    const ruleConfig = require(path.join(projectRoot, entry.configPath));
    const scenariosFile = require(path.join(projectRoot, entry.scenariosPath));
    const scenarios = scenariosFile.scenarios || [];

    ruleConfigs.push(ruleConfig);

    for (const scenario of scenarios) {
      entries.push({ ruleConfig, scenario });
    }
  }

  return { entries, ruleConfigs };
}

function runPlaywright({ specPaths, generatedConfigPath, playwrightArgs }) {
  const playwrightCli = path.join(
    projectRoot,
    "node_modules",
    "playwright",
    "cli.js",
  );

  if (!fs.existsSync(playwrightCli)) {
    throw new Error(
      [
        "[run-all] Playwright CLI was not found.",
        "",
        "Expected file:",
        playwrightCli,
        "",
        "Try running:",
        "  yarn install",
      ].join("\n"),
    );
  }

  const relativeSpecs = specPaths.map((specPath) => {
    return path.relative(projectRoot, specPath).replace(/\\/g, "/");
  });

  const command = process.execPath;
  const commandArgs = [
    playwrightCli,
    "test",
    ...relativeSpecs,
    "--config",
    generatedConfigPath,
    ...playwrightArgs,
  ];

  console.log("[run-all] Running Playwright:");
  console.log(`${command} ${commandArgs.join(" ")}`);

  const result = spawnSync(command, commandArgs, {
    cwd: projectRoot,
    stdio: "inherit",
    shell: false,
  });

  if (result.error) {
    console.error("[run-all] Failed to start Playwright process.");
    console.error(result.error);
    return 1;
  }

  if (result.signal) {
    console.error(
      `[run-all] Playwright process exited with signal: ${result.signal}`,
    );
    return 1;
  }

  return result.status ?? 1;
}

function extractRunnerArgs(rawArgs) {
  const playwrightArgs = [];
  const runnerOptions = {
    extensionMode: "marketplace",
    extensionRoot: defaultLocalExtensionRoot,
    marketplaceExtensionId,
  };

  for (const arg of rawArgs) {
    if (arg.startsWith("--extension-mode=")) {
      runnerOptions.extensionMode = normalizeExtensionMode(
        arg.split("=").slice(1).join("="),
      );
      continue;
    }

    if (arg.startsWith("--extension-root=")) {
      runnerOptions.extensionRoot = path.resolve(
        arg.split("=").slice(1).join("="),
      );
      continue;
    }

    if (arg.startsWith("--marketplace-extension-id=")) {
      runnerOptions.marketplaceExtensionId = arg.split("=").slice(1).join("=");
      continue;
    }

    playwrightArgs.push(arg);
  }

  return { playwrightArgs, runnerOptions };
}

function normalizeExtensionMode(value) {
  const mode = String(value || "marketplace").trim().toLowerCase();

  if (["marketplace", "published", "remote"].includes(mode)) {
    return "marketplace";
  }

  if (["local", "development", "dev"].includes(mode)) {
    return "local";
  }

  throw new Error(
    [
      `[run-all] Unsupported extension mode: ${value}`,
      "Supported values:",
      "- marketplace",
      "- local",
    ].join("\n"),
  );
}
