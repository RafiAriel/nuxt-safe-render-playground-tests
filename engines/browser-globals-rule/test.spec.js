const { defineRuleSuite } = require("../run-rule-suite");

const ruleConfig = require("../../rule-configs/browser-globals-rule");
const scenariosFile = require("../../scenarios/browser-globals-rule/scenarios.json");

defineRuleSuite({
  ruleConfig,
  scenariosFile,
});
