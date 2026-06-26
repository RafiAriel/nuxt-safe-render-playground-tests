const fs = require("fs");
const { expect } = require("@playwright/test");

const testConfig = require("../config/test-config");
const { readCurrentRunData } = require("../utils/run-data/run-data");

async function runRuntimeEngine({ page, scenario, ruleConfig }) {
  const runData = readCurrentRunData();

  const pageErrors = [];
  const consoleErrors = [];

  page.on("pageerror", (error) => {
    pageErrors.push(error && error.message ? error.message : String(error));
  });

  page.on("console", (message) => {
    if (message.type() === "error") {
      consoleErrors.push(message.text());
    }
  });

  let response = null;
  let gotoErrorText = null;
  let pageText = null;

  try {
    response = await page.goto(scenario.route, {
      waitUntil: "domcontentloaded",
      timeout: testConfig.runtimeNavigationTimeoutMs || 15000,
    });
  } catch (error) {
    gotoErrorText = error && error.message ? error.message : String(error);
  }

  await waitForRuntimeToSettle(page);

  try {
    pageText = await page.locator("body").innerText({
      timeout: 3000,
    });
  } catch (error) {
    pageText = null;
  }

  const serverOutput = readServerOutput(runData.serverOutputPath);

  const runtimeErrorText = [
    gotoErrorText,
    ...pageErrors,
    ...consoleErrors,
    pageText,
    serverOutput,
  ]
    .filter(Boolean)
    .join("\n");

  const runtimeValues = ruleConfig.extractRuntimeValues
    ? ruleConfig.extractRuntimeValues(runtimeErrorText)
    : [];

  return {
    scenarioId: scenario.id,
    route: scenario.route,
    url: page.url(),
    httpStatus: response ? response.status() : null,
    ok: response ? response.ok() : false,
    gotoErrorText,
    pageErrors,
    consoleErrors,
    pageText,
    serverOutput,
    runtimeErrorText,
    runtimeValues,
  };
}

async function waitForRuntimeToSettle(page) {
  try {
    await expect
      .poll(
        async () => {
          try {
            const text = await page.locator("body").innerText({
              timeout: 1000,
            });

            return text.length > 0;
          } catch (error) {
            return false;
          }
        },
        {
          message: "[RuntimeEngine] Waiting for page body text",
          timeout: testConfig.runtimeOutputTimeoutMs || 5000,
          intervals: testConfig.runtimeOutputPollIntervals || [250, 500, 1000],
        },
      )
      .toBe(true);
  } catch (error) {
    // Do not fail the test here. Some unsafe scenarios fail before a body exists.
  }
}

function readServerOutput(serverOutputPath) {
  if (!serverOutputPath || !fs.existsSync(serverOutputPath)) {
    return "";
  }

  return fs.readFileSync(serverOutputPath, "utf8");
}

module.exports = {
  runRuntimeEngine,
};
