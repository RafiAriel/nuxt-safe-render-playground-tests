# deterministic-sorting-object-iteration-rule scenarios

This folder contains 10 representative runtime + VS Code diagnostic scenarios for `deterministic-sorting-object-iteration-rule`.

Each scenario defines:

- `file`: the Vue file opened by the VS Code Extension Host.
- `route`: the Nuxt SSR route visited by Playwright.
- `expectedFindings`: the expected diagnostic findings for strict comparison.

Each expected finding is matched by the pair:

- `diagnosticCode`
- `rangeValue`

The suite intentionally includes both warning scenarios and no-warning scenarios.
