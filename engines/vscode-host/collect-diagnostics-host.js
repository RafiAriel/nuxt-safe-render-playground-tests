const fs = require("fs");
const path = require("path");
const vscode = require("vscode");

const testConfig = require("../../config/test-config");
const { vscodeDiagnosticInputFile } = require("../../config/test-paths");

const SCAN_COMMAND = "nuxt-safe-render.scanCurrentFile";

async function run() {
  const input = readDiagnosticInput();
  const scenarios = Array.isArray(input.scenarios)
    ? input.scenarios
    : [input].filter((scenario) => scenario && scenario.filePath);

  if (scenarios.length === 0) {
    throw new Error("[collect-diagnostics-host] No scenarios were provided.");
  }

  const extensionInfo = await activateExtension(input);
  await ensureCommandExists(SCAN_COMMAND, extensionInfo);

  for (const scenario of scenarios) {
    await collectScenarioDiagnostics({
      scenario,
      extensionInfo,
    });
  }
}

async function collectScenarioDiagnostics({ scenario, extensionInfo }) {
  const uri = vscode.Uri.file(scenario.filePath);

  const document = await vscode.workspace.openTextDocument(uri);
  await vscode.window.showTextDocument(document);

  await vscode.commands.executeCommand(SCAN_COMMAND);

  if (expectsDiagnostics(scenario)) {
    await waitForDiagnostics(uri, testConfig.diagnosticsTimeoutMs);
  } else {
    await waitForDiagnosticsToSettle(
      testConfig.safeDiagnosticsSettleDelayMs || 100,
    );
  }

  const diagnostics = vscode.languages.getDiagnostics(uri);
  const targetCodes = new Set(scenario.targetDiagnosticCodes || []);

  const diagnosticFindings = diagnostics
    .filter((diagnostic) => targetCodes.has(String(diagnostic.code)))
    .map((diagnostic) => toDiagnosticFinding(document, diagnostic));

  const result = {
    id: scenario.scenarioId,
    file: scenario.filePath,
    documentLanguageId: document.languageId,
    extensionInfo,
    diagnosticsFound: diagnosticFindings.length > 0,
    diagnosticFindings,
    allDiagnostics: diagnostics.map((diagnostic) =>
      toDiagnosticFinding(document, diagnostic),
    ),
  };

  fs.mkdirSync(path.dirname(scenario.outputFile), { recursive: true });
  fs.writeFileSync(scenario.outputFile, JSON.stringify(result, null, 2), "utf8");
}

function readDiagnosticInput() {
  if (!fs.existsSync(vscodeDiagnosticInputFile)) {
    throw new Error(
      [
        "[collect-diagnostics-host] Missing diagnostic input file.",
        `Expected file: ${vscodeDiagnosticInputFile}`,
      ].join("\n"),
    );
  }

  return JSON.parse(fs.readFileSync(vscodeDiagnosticInputFile, "utf8"));
}

async function activateExtension(input) {
  if (input.extensionMode === "marketplace") {
    return activateExtensionById(input.marketplaceExtensionId);
  }

  return activateExtensionByPath(input.extensionRoot);
}

async function activateExtensionById(extensionId) {
  const matchingExtension = vscode.extensions.all.find((extension) => {
    return normalizeExtensionId(extension.id) === normalizeExtensionId(extensionId);
  });

  if (!matchingExtension) {
    const nuxtLikeExtensions = getNuxtLikeExtensions();

    throw new Error(
      [
        "[collect-diagnostics-host] Could not find the Marketplace extension by id.",
        `Expected extension id: ${extensionId}`,
        "",
        "Nuxt-like extensions found:",
        nuxtLikeExtensions.length > 0
          ? JSON.stringify(nuxtLikeExtensions, null, 2)
          : "none",
      ].join("\n"),
    );
  }

  if (!matchingExtension.isActive) {
    await matchingExtension.activate();
  }

  return toExtensionInfo(matchingExtension, "marketplace");
}

async function activateExtensionByPath(extensionRoot) {
  const normalizedExtensionRoot = normalizePath(extensionRoot);

  const matchingExtension = vscode.extensions.all.find((extension) => {
    return normalizePath(extension.extensionPath) === normalizedExtensionRoot;
  });

  if (!matchingExtension) {
    const nuxtLikeExtensions = getNuxtLikeExtensions();

    throw new Error(
      [
        "[collect-diagnostics-host] Could not find the development extension by path.",
        `Expected extension root: ${extensionRoot}`,
        "",
        "Nuxt-like extensions found:",
        nuxtLikeExtensions.length > 0
          ? JSON.stringify(nuxtLikeExtensions, null, 2)
          : "none",
      ].join("\n"),
    );
  }

  if (!matchingExtension.isActive) {
    await matchingExtension.activate();
  }

  return toExtensionInfo(matchingExtension, "local");
}

async function ensureCommandExists(commandName, extensionInfo) {
  const commands = await vscode.commands.getCommands(true);

  if (commands.includes(commandName)) {
    return;
  }

  const relatedCommands = commands
    .filter((command) => command.includes("nuxt") || command.includes("safe"))
    .sort();

  throw new Error(
    [
      `[collect-diagnostics-host] Required command was not found: ${commandName}`,
      "",
      "The extension was found and activate() was called, but the command is still missing.",
      "",
      "Extension info:",
      JSON.stringify(extensionInfo, null, 2),
      "",
      "Related commands found:",
      relatedCommands.length > 0
        ? relatedCommands.map((command) => `- ${command}`).join("\n")
        : "- none",
      "",
      "Check:",
      "- the Marketplace extension was installed successfully, or",
      "- dist/extension.js is up to date in local mode",
      "- package.json main points to ./dist/extension.js in local mode",
      "- activate() registers nuxt-safe-render.scanCurrentFile",
    ].join("\n"),
  );
}

function toDiagnosticFinding(document, diagnostic) {
  return {
    rangeValue: document.getText(diagnostic.range),
    diagnosticCode: diagnostic.code ? String(diagnostic.code) : null,
    message: diagnostic.message,
    severity: diagnostic.severity,
    source: diagnostic.source || null,
    range: {
      start: {
        line: diagnostic.range.start.line,
        character: diagnostic.range.start.character,
      },
      end: {
        line: diagnostic.range.end.line,
        character: diagnostic.range.end.character,
      },
    },
  };
}

function toExtensionInfo(extension, mode) {
  return {
    mode,
    id: extension.id,
    isActive: extension.isActive,
    extensionPath: extension.extensionPath,
    packageJSON: {
      name: extension.packageJSON?.name || null,
      publisher: extension.packageJSON?.publisher || null,
      version: extension.packageJSON?.version || null,
      main: extension.packageJSON?.main || null,
    },
  };
}

function getNuxtLikeExtensions() {
  return vscode.extensions.all
    .filter((extension) => {
      return (
        extension.id.toLowerCase().includes("nuxt") ||
        normalizePath(extension.extensionPath).includes("nuxt-safe-render")
      );
    })
    .map((extension) => ({
      id: extension.id,
      isActive: extension.isActive,
      extensionPath: extension.extensionPath,
      packageJSON: {
        name: extension.packageJSON?.name || null,
        publisher: extension.packageJSON?.publisher || null,
        version: extension.packageJSON?.version || null,
      },
    }));
}

function expectsDiagnostics(scenario) {
  return (scenario.expectedFindings || []).some((finding) => {
    return finding.diagnosticCode && finding.rangeValue;
  });
}

function waitForDiagnostics(uri, timeoutMs) {
  return new Promise((resolve) => {
    const existing = vscode.languages.getDiagnostics(uri);

    if (existing.length > 0) {
      resolve();
      return;
    }

    const disposable = vscode.languages.onDidChangeDiagnostics((event) => {
      const changed = event.uris.some((changedUri) => {
        return changedUri.toString() === uri.toString();
      });

      if (changed) {
        disposable.dispose();
        resolve();
      }
    });

    setTimeout(() => {
      disposable.dispose();
      resolve();
    }, timeoutMs);
  });
}

function waitForDiagnosticsToSettle(timeoutMs) {
  return new Promise((resolve) => {
    setTimeout(resolve, timeoutMs);
  });
}

function normalizePath(value) {
  return path.resolve(value || ".").toLowerCase().replace(/\\/g, "/");
}

function normalizeExtensionId(value) {
  return String(value || "").trim().toLowerCase();
}

module.exports = {
  run,
};
