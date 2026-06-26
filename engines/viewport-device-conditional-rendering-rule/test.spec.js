const { defineRuleSuite } = require("../run-rule-suite");

const ruleConfig = require("../../rule-configs/viewport-device-conditional-rendering-rule");
const scenariosFile = require("../../scenarios/viewport-device-conditional-rendering-rule/scenarios.json");

defineRuleSuite({
  ruleConfig,
  scenariosFile,
});
