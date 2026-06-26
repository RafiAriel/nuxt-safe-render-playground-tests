const { defineRuleSuite } = require("../run-rule-suite");

const ruleConfig = require("../../rule-configs/locale-timezone-rule");
const scenariosFile = require("../../scenarios/locale-timezone-rule/scenarios.json");

defineRuleSuite({
  ruleConfig,
  scenariosFile,
});
