const { defineRuleSuite } = require("../run-rule-suite");

const ruleConfig = require("../../rule-configs/random-ids-generated-keys-rule");
const scenariosFile = require("../../scenarios/random-ids-generated-keys-rule/scenarios.json");

defineRuleSuite({
  ruleConfig,
  scenariosFile,
});
