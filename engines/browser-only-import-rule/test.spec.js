const { defineRuleSuite } = require("../run-rule-suite");

const ruleConfig = require("../../rule-configs/browser-only-import-rule");
const scenariosFile = require("../../scenarios/browser-only-import-rule/scenarios.json");

defineRuleSuite({
  ruleConfig,
  scenariosFile,
});
