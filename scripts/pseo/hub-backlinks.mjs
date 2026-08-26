#!/usr/bin/env node
/** Hub link-building campaign checklist */
console.log(JSON.stringify({
  campaign: "hub_backlinks",
  targets: [
    { site: "SaaSHub", hub: "/comparisons", status: "pending" },
    { site: "AlternativeTo", hub: "/alternatives", status: "pending" },
    { site: "G2", hub: "/comparisons", status: "pending" },
    { site: "dev.to", hub: "/integrations", status: "pending" },
  ],
}, null, 2));
