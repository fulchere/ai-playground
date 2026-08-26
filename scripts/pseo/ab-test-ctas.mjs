#!/usr/bin/env node
/** A/B test config for comparison page CTAs */
console.log(JSON.stringify({
  experiments: [
    { id: "tldr_placement", variants: ["above_fold", "below_table"], metric: "signup_ctr" },
    { id: "cta_copy", variants: ["Start free", "Get API key", "Try ForgeKit"], metric: "signup_ctr" },
  ],
  note: "Wire to Vercel Edge Config or PostHog for production A/B testing",
}, null, 2));
