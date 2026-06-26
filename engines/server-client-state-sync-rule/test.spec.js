const { defineRuleSuite } = require("../run-rule-suite");

const ruleConfig = require("../../rule-configs/server-client-state-sync-rule");
const scenariosFile = require("../../scenarios/server-client-state-sync-rule/scenarios.json");

defineRuleSuite({
  ruleConfig,
  scenariosFile,
});
