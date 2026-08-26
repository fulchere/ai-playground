#!/usr/bin/env node
/** Quarterly pruning — identify bottom performers (stub using local metrics) */
console.log(JSON.stringify({
  action: "prune_sprint",
  rules: {
    zeroImpressions: "delete + 301 to parent hub",
    lowCtr: "noindex if impressions > 0 and CTR < 0.5%",
    position40plus: "enrich content, do not delete",
  },
  candidates: [],
  note: "Connect GSC API for live impression data",
}, null, 2));
