const fs = require("fs");
const net = require("net");
const path = require("path");
const { spawn } = require("child_process");
const { request } = require("@playwright/test");

const testConfig = require("../config/test-config");

let nuxtProcess = null;
let serverOutput = "";
let serverOutputFile = null;
let processExitInfo = null;
let currentServer = null;

async function startNuxtServer({ cwd, host = testConfig.nuxtHost, outputFile }) {
  if (nuxtProcess && currentServer) {
    return currentServer;
  }

  serverOutput = "";
  serverOutputFile = outputFile || null;
  processExitInfo = null;

  if (serverOutputFile) {
    fs.mkdirSync(path.dirname(serverOutputFile), { recursive: true });
    fs.writeFileSync(serverOutputFile, "", "utf8");
  }

  const port = await findFreePort(host);
  const baseUrl = `http://${host}:${port}`;
  const nuxtCliPath = resolveNuxtCliPath(cwd);

  nuxtProcess = spawn(
    process.execPath,
    [nuxtCliPath, "dev", "--host", host, "--port", String(port)],
    {
      cwd,
      shell: false,
      windowsHide: true,
    },
  );

  nuxtProcess.stdout.on("data", (chunk) => {
    appendServerOutput(chunk.toString());
  });

  nuxtProcess.stderr.on("data", (chunk) => {
    appendServerOutput(chunk.toString());
  });

  nuxtProcess.on("exit", (code, signal) => {
    processExitInfo = { code, signal };

    appendServerOutput(
      [
        "",
        `[Nuxt process exited: code=${code}, signal=${signal}]`,
        "",
      ].join("\n"),
    );

    nuxtProcess = null;
    currentServer = null;
  });

  nuxtProcess.on("error", (error) => {
    processExitInfo = {
      code: null,
      signal: null,
      error,
    };

    appendServerOutput(
      [
        "",
        "[Nuxt process failed to start]",
        error.message,
        "",
      ].join("\n"),
    );

    nuxtProcess = null;
    currentServer = null;
  });

  currentServer = {
    host,
    port,
    baseUrl,
    outputFile: serverOutputFile,
  };

  await waitForServerReady({ baseUrl });

  return currentServer;
}

async function stopNuxtServer() {
  if (!nuxtProcess) {
    return;
  }

  const processToKill = nuxtProcess;
  nuxtProcess = null;
  currentServer = null;

  processToKill.kill();
}

function getServerOutput() {
  return serverOutput;
}

function resolveNuxtCliPath(nuxtAppRoot) {
  const candidates = [
    path.join(nuxtAppRoot, "node_modules", "nuxt", "bin", "nuxt.mjs"),
    path.join(nuxtAppRoot, "node_modules", "nuxt", "bin", "nuxt.js"),
  ];

  const found = candidates.find((candidate) => fs.existsSync(candidate));

  if (!found) {
    throw new Error(
      [
        "[NuxtServerController] Nuxt CLI was not found.",
        "",
        "Expected one of:",
        ...candidates.map((candidate) => `- ${candidate}`),
        "",
        "Try running:",
        "  cd nuxt-app",
        "  yarn install",
      ].join("\n"),
    );
  }

  return found;
}

async function waitForServerReady({ baseUrl }) {
  const requestContext = await request.newContext({
    ignoreHTTPSErrors: true,
  });

  const startedAt = Date.now();
  const timeoutMs = testConfig.serverReadyTimeoutMs;
  const intervals = testConfig.serverReadyPollIntervals || [500, 1000, 2000];
  let attempt = 0;
  let lastError = null;

  try {
    while (Date.now() - startedAt < timeoutMs) {
      if (processExitInfo) {
        throw buildServerNotReadyError({
          baseUrl,
          reason: "Nuxt process exited before the server became ready.",
          originalError: lastError,
        });
      }

      try {
        const response = await requestContext.get(baseUrl, {
          timeout: 2000,
        });

        await response.dispose();
        return;
      } catch (error) {
        lastError = error;
      }

      await delay(intervals[Math.min(attempt, intervals.length - 1)]);
      attempt += 1;
    }

    throw buildServerNotReadyError({
      baseUrl,
      reason: "Nuxt process did not become ready before timeout.",
      originalError: lastError,
    });
  } finally {
    await requestContext.dispose();
  }
}

function buildServerNotReadyError({ baseUrl, reason, originalError }) {
  return new Error(
    [
      "[NuxtServerController] Nuxt server did not become ready.",
      `Checked URL: ${baseUrl}`,
      "",
      processExitInfo
        ? [
            reason,
            `Exit code: ${processExitInfo.code}`,
            `Signal: ${processExitInfo.signal}`,
            processExitInfo.error ? `Error: ${processExitInfo.error.message}` : "",
          ]
            .filter(Boolean)
            .join("\n")
        : reason,
      "",
      "Original error:",
      originalError && originalError.message
        ? originalError.message
        : originalError
          ? String(originalError)
          : "none",
      "",
      "Server output:",
      getServerOutput(),
    ].join("\n"),
  );
}

function appendServerOutput(text) {
  serverOutput += text;

  if (serverOutputFile) {
    fs.appendFileSync(serverOutputFile, text, "utf8");
  }
}

function findFreePort(host) {
  return new Promise((resolve, reject) => {
    const server = net.createServer();

    server.once("error", reject);

    server.listen(0, host, () => {
      const address = server.address();
      const port = address && typeof address === "object" ? address.port : null;

      server.close(() => {
        if (!port) {
          reject(new Error("[NuxtServerController] Failed to allocate a free port."));
          return;
        }

        resolve(port);
      });
    });
  });
}

function delay(ms) {
  return new Promise((resolve) => {
    setTimeout(resolve, ms);
  });
}

module.exports = {
  startNuxtServer,
  stopNuxtServer,
  getServerOutput,
};
