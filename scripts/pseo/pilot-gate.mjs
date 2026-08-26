#!/usr/bin/env node
/** Pilot gate monitoring — 4 week indexation and CTR targets */
console.log(JSON.stringify({
  pilotGate: {
    durationWeeks: 4,
    indexationRate: { target: 0.7, current: null, passed: null },
    ctrInformational: { target: 0.015, current: null, passed: null },
    ctrCommercial: { target: 0.025, current: null, passed: null },
    avgEngagementSeconds: { target: 45, current: null, passed: null },
  },
  action: "Monitor weekly in GSC + GA4. Pause scaling if indexation < 70% after week 4.",
  dashboard: "/dashboard/pseo",
}, null, 2));
