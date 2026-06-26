# Changelog

All notable changes to this project will be documented in this file.

This project follows a simple changelog format for tracking changes to the Playwright-based Nuxt SSR playground tests for the `nuxt-safe-render` VS Code extension.

## [0.1.0] - 2026-06-23

### Added

- Initial public version of the `nuxt-safe-render` playground test project.
- Added Playwright-based Nuxt SSR scenario testing.
- Added Marketplace-based extension testing as the default mode.
- Added optional local extension testing mode through explicit CLI arguments.
- Added support for running all rules together.
- Added support for running each rule separately from the terminal.
- Added generated Playwright config support for dynamic Nuxt runtime URLs.
- Added runner-managed Nuxt startup.
- Added runner-managed VS Code diagnostics collection.
- Added precomputed per-run diagnostics data under temporary run output.
- Added separate Playwright tests for each scenario in the report.
- Added 10 representative scenarios for each existing rule.

### Rules Covered

- `browser-globals-rule`
- `browser-apis-rule`
- `browser-only-import-rule`
- `nondeterministic-values-rule`
- `locale-timezone-rule`
- `viewport-device-conditional-rendering-rule`
- `random-ids-generated-keys-rule`
- `deterministic-sorting-object-iteration-rule`
- `server-client-state-sync-rule`

### Notes

- The test suite contains representative coverage only. It is not exhaustive.
- Some failures may be intentional known failures when the tests describe desired behavior that is not yet implemented or fixed in the currently tested extension version.
- Generated files such as `.tmp/`, `results/`, `test-results/`, `playwright-report/`, `.vscode-test/`, and Nuxt build output should not be committed.
