module.exports = {
  nuxtHost: "127.0.0.1",

  testTimeoutMs: 900000,

  serverReadyTimeoutMs: 120000,
  serverReadyPollIntervals: [500, 1000, 2000],

  diagnosticsTimeoutMs: 5000,
  safeDiagnosticsSettleDelayMs: 100,

  runtimeNavigationTimeoutMs: 15000,
  runtimeOutputTimeoutMs: 5000,
  runtimeOutputPollIntervals: [250, 500, 1000],
};
