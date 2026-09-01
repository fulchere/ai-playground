module.exports = {
  ci: {
    collect: {
      url: [
        "http://localhost:3000/",
        "http://localhost:3000/tools/screenshot",
        "http://localhost:3000/tools/pdf",
        "http://localhost:3000/tools/qr",
        "http://localhost:3000/tools/og",
        "http://localhost:3000/tools/markdown",
        "http://localhost:3000/docs",
        "http://localhost:3000/screenshots/github-com",
        "http://localhost:3000/compare/browserless",
        "http://localhost:3000/best-api/screenshot/javascript",
        "http://localhost:3000/integrations/zapier",
        "http://localhost:3000/pricing",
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
