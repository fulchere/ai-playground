#!/usr/bin/env node
/** i18n expansion evaluation */
console.log(JSON.stringify({
  evaluate: "i18n_expansion",
  criteria: { enIndexationRate: 0.8, revenueThreshold: "justify_translation_cost" },
  recommendation: "Defer — complete EN indexation pilot first",
  locales: ["es", "de", "fr"],
}, null, 2));
