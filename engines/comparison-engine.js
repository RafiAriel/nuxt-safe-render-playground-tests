function runComparisonEngine({ scenario, runtimeResult, diagnosticResult }) {
  const expectedFindings = scenario.expectedFindings || [];
  const actualDiagnosticFindings = diagnosticResult.diagnosticFindings || [];

  const checks = [];

  checks.push(
    checkDiagnosticsFound({
      expectedFindings,
      actualDiagnosticFindings,
    }),
  );

  checks.push(
    checkExpectedDiagnosticFindings({
      expectedFindings,
      actualDiagnosticFindings,
    }),
  );

  checks.push(
    checkUnexpectedDiagnosticFindings({
      expectedFindings,
      actualDiagnosticFindings,
    }),
  );

  for (const expectedFinding of expectedFindings) {
    checks.push(
      checkRuntimeErrorExpectation({
        expectedFinding,
        runtimeResult,
      }),
    );

    checks.push(
      checkRuntimeValueExpectation({
        expectedFinding,
        runtimeResult,
      }),
    );
  }

  const failureReasons = checks
    .filter((check) => !check.passed)
    .map((check) => check.message);

  return {
    scenarioId: scenario.id,
    passed: failureReasons.length === 0,
    checks,
    failureReasons,
  };
}

function checkDiagnosticsFound({ expectedFindings, actualDiagnosticFindings }) {
  const expectedDiagnosticsFound =
    hasExpectedDiagnosticFindings(expectedFindings);
  const actualDiagnosticsFound = actualDiagnosticFindings.length > 0;

  const passed = expectedDiagnosticsFound === actualDiagnosticsFound;

  return {
    name: "diagnosticsFound",
    passed,
    expected: expectedDiagnosticsFound,
    actual: actualDiagnosticsFound,
    message: passed
      ? `diagnosticsFound matched expected value: ${expectedDiagnosticsFound}.`
      : `Expected diagnosticsFound=${expectedDiagnosticsFound}, got ${actualDiagnosticsFound}.`,
  };
}

function checkExpectedDiagnosticFindings({
  expectedFindings,
  actualDiagnosticFindings,
}) {
  const expectedDiagnosticFindings = expectedFindings.filter((finding) => {
    return finding.diagnosticCode && finding.rangeValue;
  });

  const missingFindings = expectedDiagnosticFindings.filter(
    (expectedFinding) => {
      return !actualDiagnosticFindings.some((actualFinding) => {
        return diagnosticFindingMatchesExpected(actualFinding, expectedFinding);
      });
    },
  );

  const passed = missingFindings.length === 0;

  return {
    name: "expected diagnostic findings",
    passed,
    expected: expectedDiagnosticFindings.map(toDiagnosticKey),
    actual: actualDiagnosticFindings.map(toDiagnosticKey),
    message: passed
      ? "All expected diagnostic findings were found."
      : `Missing expected diagnostic finding(s): ${missingFindings
          .map(toDiagnosticKey)
          .join("; ")}`,
  };
}

function checkUnexpectedDiagnosticFindings({
  expectedFindings,
  actualDiagnosticFindings,
}) {
  const expectedDiagnosticFindings = expectedFindings.filter((finding) => {
    return finding.diagnosticCode && finding.rangeValue;
  });

  const unexpectedFindings = actualDiagnosticFindings.filter(
    (actualFinding) => {
      return !expectedDiagnosticFindings.some((expectedFinding) => {
        return diagnosticFindingMatchesExpected(actualFinding, expectedFinding);
      });
    },
  );

  const passed = unexpectedFindings.length === 0;

  return {
    name: "unexpected diagnostic findings",
    passed,
    expected: expectedDiagnosticFindings.map(toDiagnosticKey),
    actual: actualDiagnosticFindings.map(toDiagnosticKey),
    message: passed
      ? "No unexpected diagnostic findings were found."
      : `Unexpected diagnostic finding(s): ${unexpectedFindings
          .map(toDiagnosticKey)
          .join("; ")}`,
  };
}

function checkRuntimeErrorExpectation({ expectedFinding, runtimeResult }) {
  const expectedFragments = getRuntimeErrorFragments(expectedFinding);

  if (expectedFragments.length === 0) {
    return {
      name: `runtime error for ${expectedFinding.rangeValue}`,
      passed: true,
      expected: [],
      actual: getRuntimeErrorText(runtimeResult),
      message: `No runtime error expectation for ${expectedFinding.rangeValue}.`,
    };
  }

  const runtimeErrorText = getRuntimeErrorText(runtimeResult);

  const matched = expectedFragments.some((fragment) => {
    return runtimeErrorText.includes(fragment);
  });

  return {
    name: `runtime error for ${expectedFinding.rangeValue}`,
    passed: matched,
    expected: expectedFragments,
    actual: runtimeErrorText,
    message: matched
      ? `Runtime error text matched one expected fragment for ${expectedFinding.rangeValue}.`
      : `Runtime error text did not include expected fragment(s): ${expectedFragments.join(
          " OR ",
        )}`,
  };
}

function checkRuntimeValueExpectation({ expectedFinding, runtimeResult }) {
  if (!expectedFinding.runtimeValue) {
    return {
      name: `runtime value for ${expectedFinding.rangeValue}`,
      passed: true,
      expected: null,
      actual: getRuntimeValues(runtimeResult),
      message: `No runtime value expectation for ${expectedFinding.rangeValue}.`,
    };
  }

  const runtimeValues = getRuntimeValues(runtimeResult);
  const passed = runtimeValues.includes(expectedFinding.runtimeValue);

  return {
    name: `runtime value for ${expectedFinding.rangeValue}`,
    passed,
    expected: expectedFinding.runtimeValue,
    actual: runtimeValues,
    message: passed
      ? `Runtime values included expected value: ${expectedFinding.runtimeValue}.`
      : `Runtime values did not include expected value(s): ${expectedFinding.runtimeValue}`,
  };
}

function hasExpectedDiagnosticFindings(expectedFindings) {
  return expectedFindings.some((finding) => {
    return finding.diagnosticCode && finding.rangeValue;
  });
}

function diagnosticFindingMatchesExpected(actualFinding, expectedFinding) {
  return (
    String(actualFinding.diagnosticCode) ===
      String(expectedFinding.diagnosticCode) &&
    actualFinding.rangeValue === expectedFinding.rangeValue
  );
}

function toDiagnosticKey(finding) {
  return `code=${finding.diagnosticCode}, rangeValue=${finding.rangeValue}`;
}

function getRuntimeErrorFragments(expectedFinding) {
  if (Array.isArray(expectedFinding.runtimeErrorFragments)) {
    return expectedFinding.runtimeErrorFragments.filter(Boolean);
  }

  if (expectedFinding.runtimeError) {
    return [expectedFinding.runtimeError];
  }

  return [];
}

function getRuntimeErrorText(runtimeResult) {
  return [
    runtimeResult.runtimeErrorText,
    runtimeResult.errorText,
    runtimeResult.pageErrorText,
    runtimeResult.serverOutput,
  ]
    .filter(Boolean)
    .join("\n");
}

function getRuntimeValues(runtimeResult) {
  if (Array.isArray(runtimeResult.runtimeValues)) {
    return runtimeResult.runtimeValues;
  }

  return [];
}

module.exports = {
  runComparisonEngine,
};
