const { defineRuleSuite } = require("../run-rule-suite");

const ruleConfig = require("../../rule-configs/nondeterministic-values-rule");
const scenariosFile = require("../../scenarios/nondeterministic-values-rule/scenarios.json");

defineRuleSuite({
  ruleConfig,
  scenariosFile,
});
