module.exports = {
  ci: {
    collect: {
      url: [
        "http://localhost:3000/",
        "http://localhost:3000/tools/screenshot",
        "http://localhost:3000/tools/pdf",
        "http://localhost:3000/tools/qr",
        "http://localhost:3000/tools/og",
        "http://localhost:3000/tools/json-validator",
        "http://localhost:3000/docs",
        "http://localhost:3000/screenshots/github-com",
        "http://localhost:3000/comparisons/browserless-vs-forgekit",
        "http://localhost:3000/best-api/screenshot-api/nodejs",
        "http://localhost:3000/integrations/zapier",
        "http://localhost:3000/signup",
      ],
      numberOfRuns: 3,
      settings: {
        preset: "desktop",
        chromeFlags: "--no-sandbox --headless",
      },
    },
    assert: {
      assertions: {
        "categories:performance": ["error", { minScore: 0.85 }],
        "cumulative-layout-shift": ["error", { maxNumericValue: 0.05 }],
        "largest-contentful-paint": ["warn", { maxNumericValue: 3500 }],
        "total-blocking-time": ["warn", { maxNumericValue: 200 }],
      },
    },
    upload: {
      target: "temporary-public-storage",
    },
  },
};
