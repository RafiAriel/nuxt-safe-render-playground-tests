# Security Policy

Last updated: 2026-06-23

This security policy applies to this Playwright-based Nuxt SSR playground test project for the `nuxt-safe-render` VS Code extension.

## Project Scope

This repository is a test project.

It contains Playwright-based Nuxt SSR playground scenarios used to test and validate selected behavior of the `nuxt-safe-render` VS Code extension.

Security reports for this repository should relate to the test project itself, including:

- unsafe handling of local files;
- unintended exposure of local paths or generated artifacts;
- unsafe test-runner behavior;
- unsafe dependency usage;
- unsafe Marketplace or local extension loading behavior;
- accidental inclusion of sensitive files;
- issues in test infrastructure that could affect users running the project.

Security issues in the `nuxt-safe-render` extension itself should be reported in the extension repository or through the appropriate extension security channel.

## Supported Versions

This project is currently maintained from the main public repository.

Only the latest version of this test project is actively considered for security review and fixes.

Older commits, forks, downloaded ZIP files, copied versions, or modified versions may not receive updates.

## Reporting a Security Issue

Please do not report sensitive security issues in a public GitHub issue.

If GitHub Security Advisories are enabled for this repository, please use them to report security issues privately.

If private reporting is not available, open a public issue with only a minimal, non-sensitive description and ask for a private reporting channel. Do not include exploit details, secrets, tokens, private paths, personal information, or sensitive files in the public issue.

## What to Include

When reporting a security issue, please include as much non-sensitive information as possible:

- a short description of the issue;
- steps to reproduce, if safe to share;
- affected files or commands;
- your operating system;
- Node.js version;
- Yarn version;
- relevant package versions;
- whether the issue occurs in Marketplace mode, local extension mode, or both;
- the possible impact.

Do not include secrets, tokens, private source code, private `.env` files, private logs, personal data, or sensitive screenshots unless a private reporting channel has been established.

## Generated Files and Local Artifacts

Running this project may generate local artifacts such as:

```text
.tmp/
results/
test-results/
playwright-report/
.vscode-test/
nuxt-app/.nuxt/
nuxt-app/.output/
node_modules/
nuxt-app/node_modules/
```

These files should not be committed to the repository.

Before opening an issue, pull request, or public discussion, review logs and generated files to make sure they do not contain sensitive local paths, private project names, personal data, secrets, or other confidential information.

## Dependency Security

This project depends on third-party packages and tools, including Nuxt, Vue, Playwright, VS Code test tooling, and related dependencies.

Dependency vulnerabilities may appear over time.

Users are responsible for reviewing dependency warnings and deciding whether updates are appropriate for their environment.

## No Security Guarantee

This project is a testing utility.

It does not guarantee that a Nuxt application, VS Code extension, dependency tree, local environment, or generated output is secure.

Passing the tests in this project does not mean that an application or extension is free from vulnerabilities.

## Responsible Disclosure

Please act responsibly when reporting security issues.

Do not use this project to attack, disrupt, access, modify, or expose systems, repositories, files, accounts, extensions, or data that you do not own or have permission to test.
