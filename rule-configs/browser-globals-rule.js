const path = require("path");

const knownRuntimeValues = [
  "window",
  "document",
  "localStorage",
  "sessionStorage",
  "navigator",
  "location",
  "history",
  "innerWidth",
  "innerHeight",
  "matchMedia",
  "indexedDB",
];

const propertyToRuntimeValue = [
  {
    runtimeValue: "window",
    properties: [
      "innerWidth",
      "innerHeight",
      "location",
      "history",
      "navigator",
      "matchMedia",
    ],
  },
  {
    runtimeValue: "document",
    properties: [
      "title",
      "body",
      "documentElement",
      "querySelector",
      "querySelectorAll",
      "createElement",
      "getElementById",
    ],
  },
  {
    runtimeValue: "localStorage",
    properties: ["getItem", "setItem", "removeItem", "clear"],
  },
  {
    runtimeValue: "sessionStorage",
    properties: ["getItem", "setItem", "removeItem", "clear"],
  },
];

function unique(values) {
  return Array.from(new Set(values));
}

function escapeRegExp(value) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

function extractRuntimeValues(errorText) {
  if (!errorText) {
    return [];
  }

  const directRuntimeValues = knownRuntimeValues.filter((value) => {
    const escaped = escapeRegExp(value);

    const patterns = [
      new RegExp(`\\b${escaped}\\s+is\\s+not\\s+defined\\b`, "i"),
      new RegExp(`ReferenceError:\\s*${escaped}\\b`, "i"),
      new RegExp(`\\b${escaped}\\b`, "i"),
    ];

    return patterns.some((pattern) => pattern.test(errorText));
  });

  const propertyRuntimeValues = propertyToRuntimeValue
    .filter(({ properties }) => {
      return properties.some((propertyName) => {
        const escapedPropertyName = escapeRegExp(propertyName);

        const patterns = [
          new RegExp(`reading\\s+['"]${escapedPropertyName}['"]`, "i"),
          new RegExp(
            `Cannot\\s+read\\s+properties\\s+of\\s+undefined[\\s\\S]*${escapedPropertyName}`,
            "i",
          ),
          new RegExp(
            `Cannot\\s+read\\s+properties\\s+of\\s+null[\\s\\S]*${escapedPropertyName}`,
            "i",
          ),
          new RegExp(`\\b${escapedPropertyName}\\b`, "i"),
        ];

        return patterns.some((pattern) => pattern.test(errorText));
      });
    })
    .map(({ runtimeValue }) => runtimeValue);

  return unique([...directRuntimeValues, ...propertyRuntimeValues]);
}

module.exports = {
  ruleId: "browser-globals-rule",
  diagnosticCode: "NUXT_SSR_BROWSER_GLOBAL",
  scenarioFile: path.join(
    "scenarios",
    "browser-globals-rule",
    "scenarios.json",
  ),
  resultDir: path.join("results", "browser-globals-rule"),
  knownRuntimeValues,
  extractRuntimeValues,
};
