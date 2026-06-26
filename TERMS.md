# Terms of Use

Last updated: 2026-06-23

These Terms of Use apply to this Playwright-based Nuxt SSR playground test project for the `nuxt-safe-render` VS Code extension.

By using, copying, running, modifying, or distributing this project, you agree to these Terms of Use.

## Purpose of This Project

This project is a testing playground for the `nuxt-safe-render` VS Code extension.

It is intended to provide automated Playwright-based test scenarios for selected Nuxt SSR safety cases.

The project may test scenarios from two angles:

- Nuxt SSR runtime behavior.
- VS Code diagnostics collected from a real VS Code Extension Host.

The purpose of this project is to help validate and demonstrate selected extension behavior. It is not intended to be a complete verification system for all possible Nuxt, Vue, SSR, hydration, runtime, browser, dependency, or build scenarios.

## Basic and Representative Coverage Only

The tests in this project are basic, representative, and non-exhaustive.

They do not cover every possible Nuxt, Vue, SSR, hydration, browser API, runtime, build, dependency, package, framework, module, plugin, configuration, deployment, or project-structure scenario.

Passing these tests does not mean that:

- the extension detects every possible issue;
- the extension avoids every possible false positive;
- the extension avoids every possible false negative;
- a Nuxt application is SSR-safe;
- a Nuxt application is hydration-safe;
- a Nuxt application is production-ready;
- a Nuxt application is secure, stable, or free from runtime issues.

Failing these tests does not necessarily mean that the extension is unusable, unsafe, or incorrect in all cases. A failure may indicate a known limitation, an expected current behavior, an environment issue, a version difference, or a case that requires further review.

## No Guarantee of Accuracy

This project may include:

- incomplete scenarios;
- outdated assumptions;
- incorrect expectations;
- false positives;
- false negatives;
- environment-specific behavior;
- version-specific behavior;
- differences caused by Nuxt, Vue, VS Code, Playwright, Node.js, browser, dependency, or extension changes.

The results are provided for development, validation, and demonstration purposes only.

You should not rely on this project as the sole basis for determining whether a Nuxt application is production-ready, secure, stable, SSR-safe, hydration-safe, or free from bugs.

## Marketplace Extension Testing

By default, this project may install or update and test the latest available Marketplace version of the `nuxt-safe-render` VS Code extension.

The tested behavior may therefore reflect the currently published Marketplace version, not necessarily any local development version of the extension.

Marketplace availability, extension version changes, installation behavior, network availability, VS Code test-instance behavior, and extension-host behavior may affect test results.

If you use local extension mode, the tested behavior may reflect your local clone, local build state, local dependencies, or local configuration.

## Known Failures

Some tests may intentionally remain failing when they describe desired behavior that is not yet implemented or not yet fixed in the currently tested extension version.

Known failures are not necessarily infrastructure failures.

A test command may exit with a non-zero exit code even when the test runner itself is working correctly.

## No Professional Advice

This project does not provide legal, security, accessibility, performance, production-readiness, compliance, or professional software-engineering advice.

It is a technical testing utility only.

You are responsible for reviewing and validating your own code, dependencies, applications, and production behavior.

## Use at Your Own Risk

You are responsible for how you use this project and how you interpret its results.

The author is not responsible for any loss, damage, production issue, missed bug, incorrect diagnostic, false confidence, development delay, data loss, dependency issue, security issue, or other consequence resulting from the use of this project.

## No Warranty

This project is provided “as is” and “as available”, without warranties of any kind, express or implied.

This includes, without limitation, warranties of correctness, completeness, reliability, accuracy, availability, fitness for a particular purpose, merchantability, non-infringement, compatibility with any specific environment, or compatibility with any specific version of Nuxt, Vue, VS Code, Playwright, Node.js, browser, dependency, or extension.

## Third-Party Packages and Tools

This project may use third-party packages, tools, frameworks, and services, including but not limited to Nuxt, Vue, Playwright, VS Code test tooling, and related dependencies.

Those third-party components are owned by their respective authors and are subject to their own licenses, terms, notices, and policies.

Third-party notices, where provided, may be listed in `THIRD-PARTY-NOTICES.txt`.

## Generated Files and Local Artifacts

Running this project may generate local files, temporary files, test reports, downloaded VS Code test instances, Playwright artifacts, Nuxt build artifacts, and other runtime output.

These generated files are local artifacts and are not part of the source distribution unless explicitly committed.

You are responsible for reviewing generated output before sharing, publishing, or committing it.

## Changes to This Project

This project may change over time.

Tests, scenarios, expectations, file names, commands, runner behavior, dependencies, documentation, and project structure may be added, removed, renamed, reorganized, or updated as the extension, Nuxt, Vue, Playwright, VS Code, Node.js, or related tooling evolves.

## License

Use of this project is also subject to the license included in the repository.

If there is any conflict between these Terms of Use and the repository license regarding rights granted under the license, the license controls for those licensing rights.
