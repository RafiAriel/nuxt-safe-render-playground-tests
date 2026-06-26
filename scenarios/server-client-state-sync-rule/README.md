# server-client-state-sync-rule scenarios

This folder contains 10 representative runtime + VS Code diagnostic scenarios for `server-client-state-sync-rule`.

Each scenario defines:

- `file`: the Vue file opened by the VS Code Extension Host.
- `route`: the Nuxt SSR route visited by Playwright.
- `expectedFindings`: the expected diagnostic findings for strict comparison.

Each expected finding is matched by the pair:

- `diagnosticCode`
- `rangeValue`

The suite intentionally includes both warning scenarios and no-warning scenarios.
