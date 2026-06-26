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

const args = process.argv.slice(2);

if (args.length === 0) {
  console.error(
    [
      "[run-rule] Missing rule folder name.",
      "",
      "Usage:",
      "  yarn test:rule <rule-folder-name> [playwright args]",
      "",
      "Examples:",
      "  yarn test:rule browser-globals-rule",
      "  yarn test:rule browser-globals-rule --headed",
      "  yarn test:rule browser-globals-rule --debug",
      "  yarn test:rule browser-globals-rule --extension-mode=local --extension-root=../nuxt-safe-render",
    ].join("\n"),
  );

  process.exit(1);
}

const ruleFolderName = args[0];
const { playwrightArgs, runnerOptions } = extractRunnerArgs(args.slice(1));
const registryEntry = ruleRegistry.find((entry) => entry.ruleId === ruleFolderName);

if (!registryEntry) {
  console.error(
    [
      `[run-rule] Unknown rule folder: ${ruleFolderName}`,
      "",
      "Known rules:",
      ...ruleRegistry.map((entry) => `- ${entry.ruleId}`),
    ].join("\n"),
  );

  process.exit(1);
}

run().catch(async (error) => {
  await stopNuxtServer();
  console.error(error && error.stack ? error.stack : error);
  process.exit(1);
});

async function run() {
  const specPath = path.join(
    projectRoot,
    "engines",
    ruleFolderName,
    "test.spec.js",
  );

  if (!fs.existsSync(specPath)) {
    throw new Error(
      [
        `[run-rule] Spec file not found for rule folder: ${ruleFolderName}`,
        "",
        "Expected file:",
        specPath,
        "",
        "Make sure this file exists:",
        `engines/${ruleFolderName}/test.spec.js`,
      ].join("\n"),
    );
  }

  const { entries, ruleConfigs } = loadRuleEntries([registryEntry]);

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
      rules: [ruleFolderName],
      diagnosticsPath: diagnosticsRunDataFile,
      serverOutputPath: nuxtServerOutputFile,
      generatedPlaywrightConfigPath: generatedPlaywrightConfigFile,
      createdAt: new Date().toISOString(),
    });

    const generatedConfigPath = writeGeneratedPlaywrightConfig({
      baseURL: nuxt.baseUrl,
    });

    status = runPlaywright({
      specPaths: [specPath],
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
        "[run-rule] Playwright CLI was not found.",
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

  console.log("[run-rule] Running Playwright:");
  console.log(`${command} ${commandArgs.join(" ")}`);

  const result = spawnSync(command, commandArgs, {
    cwd: projectRoot,
    stdio: "inherit",
    shell: false,
  });

  if (result.error) {
    console.error("[run-rule] Failed to start Playwright process.");
    console.error(result.error);
    return 1;
  }

  if (result.signal) {
    console.error(
      `[run-rule] Playwright process exited with signal: ${result.signal}`,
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
      `[run-rule] Unsupported extension mode: ${value}`,
      "Supported values:",
      "- marketplace",
      "- local",
    ].join("\n"),
  );
}
