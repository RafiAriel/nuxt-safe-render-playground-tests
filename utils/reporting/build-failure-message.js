function buildFailureMessage({ scenario, ruleConfig, comparisonResult, reportPaths }) {
  const failureReasons = comparisonResult.failureReasons || [];

  return [
    `Scenario failed: ${scenario.id}`,
    `Rule: ${ruleConfig.ruleId}`,
    `File: ${scenario.file}`,
    `Route: ${scenario.route}`,
    '',
    'Failure reasons:',
    ...(failureReasons.length > 0
      ? failureReasons.map((reason) => `- ${reason}`)
      : ['- No failure reasons were provided.']),
    '',
    'Result files:',
    `- ${reportPaths.runtimeResultPath}`,
    `- ${reportPaths.diagnosticResultPath}`,
    `- ${reportPaths.comparisonResultPath}`,
    `- ${reportPaths.summaryPath}`
  ].join('\n');
}

module.exports = {
  buildFailureMessage
};
