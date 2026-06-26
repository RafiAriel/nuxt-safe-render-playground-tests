const fs = require('fs');
const path = require('path');

const { resultsRoot } = require('../config/test-paths');

async function cleanRuleResults(ruleConfig) {
  const ruleResultDir = path.join(resultsRoot, ruleConfig.ruleId);
  fs.rmSync(ruleResultDir, { recursive: true, force: true });
  fs.mkdirSync(ruleResultDir, { recursive: true });
}

async function runReportEngine({ scenario, ruleConfig, runtimeResult, diagnosticResult, comparisonResult }) {
  const scenarioResultDir = path.join(resultsRoot, ruleConfig.ruleId, scenario.id);
  fs.mkdirSync(scenarioResultDir, { recursive: true });

  const reportPaths = {
    runtimeResultPath: path.join(scenarioResultDir, 'runtime-result.json'),
    diagnosticResultPath: path.join(scenarioResultDir, 'diagnostic-result.json'),
    comparisonResultPath: path.join(scenarioResultDir, 'comparison-result.json'),
    summaryPath: path.join(scenarioResultDir, 'summary.json'),
    ruleSummaryPath: path.join(resultsRoot, ruleConfig.ruleId, 'rule-summary.json')
  };

  writeJson(reportPaths.runtimeResultPath, runtimeResult);
  writeJson(reportPaths.diagnosticResultPath, diagnosticResult);
  writeJson(reportPaths.comparisonResultPath, comparisonResult);

  const summary = {
    id: scenario.id,
    ruleId: ruleConfig.ruleId,
    passed: comparisonResult.passed,
    failureReasons: comparisonResult.failureReasons,
    runtimeFailed: runtimeResult.runtimeFailed,
    diagnosticsFound: diagnosticResult.diagnosticsFound,
    expectedFindingsCount: (scenario.expectedFindings || []).length,
    actualDiagnosticFindingsCount: (diagnosticResult.diagnosticFindings || []).length,
    httpStatus: runtimeResult.httpStatus
  };

  writeJson(reportPaths.summaryPath, summary);
  writeJson(reportPaths.ruleSummaryPath, buildRuleSummary(ruleConfig));

  return reportPaths;
}

function buildRuleSummary(ruleConfig) {
  const ruleResultDir = path.join(resultsRoot, ruleConfig.ruleId);
  const tests = [];

  if (!fs.existsSync(ruleResultDir)) {
    return {
      ruleId: ruleConfig.ruleId,
      passed: true,
      total: 0,
      passedCount: 0,
      failedCount: 0,
      tests
    };
  }

  for (const entry of fs.readdirSync(ruleResultDir, { withFileTypes: true })) {
    if (!entry.isDirectory()) {
      continue;
    }

    const summaryFile = path.join(ruleResultDir, entry.name, 'summary.json');
    if (!fs.existsSync(summaryFile)) {
      continue;
    }

    const summary = JSON.parse(fs.readFileSync(summaryFile, 'utf8'));
    tests.push({
      id: summary.id,
      passed: summary.passed,
      failureReasons: summary.failureReasons || []
    });
  }

  tests.sort((left, right) => left.id.localeCompare(right.id));

  const passedCount = tests.filter((test) => test.passed).length;
  const failedCount = tests.length - passedCount;

  return {
    ruleId: ruleConfig.ruleId,
    passed: failedCount === 0,
    total: tests.length,
    passedCount,
    failedCount,
    tests
  };
}

function writeJson(filePath, value) {
  fs.mkdirSync(path.dirname(filePath), { recursive: true });
  fs.writeFileSync(filePath, JSON.stringify(value, null, 2), 'utf8');
}

module.exports = {
  cleanRuleResults,
  runReportEngine
};
