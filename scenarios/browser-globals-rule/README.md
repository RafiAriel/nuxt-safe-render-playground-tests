# browser-globals-rule scenarios

This folder contains 10 representative runtime + VS Code diagnostic scenarios for `browser-globals-rule`.

Each scenario defines:

- `file`: the Vue file opened by the VS Code Extension Host.
- `route`: the Nuxt SSR route visited by Playwright.
- `expectedFindings`: the expected diagnostic findings for strict comparison.

Each expected finding is matched by the pair:

- `diagnosticCode`
- `rangeValue`

The suite intentionally includes both warning scenarios and no-warning scenarios.

`typeof-window-guard-safe` is expected to produce no diagnostics even if the current extension version still reports a false positive there.
