const { defineRuleSuite } = require("../run-rule-suite");

const ruleConfig = require("../../rule-configs/browser-apis-rule");
const scenariosFile = require("../../scenarios/browser-apis-rule/scenarios.json");

defineRuleSuite({
  ruleConfig,
  scenariosFile,
});
