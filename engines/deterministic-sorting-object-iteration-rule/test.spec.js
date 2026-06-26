const { defineRuleSuite } = require("../run-rule-suite");

const ruleConfig = require("../../rule-configs/deterministic-sorting-object-iteration-rule");
const scenariosFile = require("../../scenarios/deterministic-sorting-object-iteration-rule/scenarios.json");

defineRuleSuite({
  ruleConfig,
  scenariosFile,
});
