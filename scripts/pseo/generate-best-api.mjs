#!/usr/bin/env node
/** Generates best-api-matrix.json with 80 entries */
import { writeFileSync } from "fs";
import { join, dirname } from "path";
import { fileURLToPath } from "url";

const __dirname = dirname(fileURLToPath(import.meta.url));

const UTILITIES = ["screenshot-api", "pdf-api", "qr-code-api", "og-image-api", "link-preview-api", "json-validator-api", "html-to-pdf-api", "url-to-pdf-api", "website-screenshot-api", "headless-browser-api"];
const LANGUAGES = ["nodejs", "python", "go", "ruby", "php", "java", "csharp", "rust", "typescript", "kotlin"];

const entries = [];
for (const utility of UTILITIES) {
  for (const language of LANGUAGES) {
    if (entries.length >= 80) break;
    const slug = `${utility}-for-${language}`;
    const langName = language === "nodejs" ? "Node.js" : language === "csharp" ? "C#" : language.charAt(0).toUpperCase() + language.slice(1);
    const utilName = utility.replace(/-/g, " ").replace(/\bapi\b/, "API");
    entries.push({
      utility,
      language,
      slug,
      title: `Best ${utilName} for ${langName}`,
      description: `Compare ${langName} libraries and SDKs for ${utilName}. ForgeKit offers a unified REST API with ${langName} examples.`,
      tags: [utility, language, "best-api", "developer"],
    });
  }
}

writeFileSync(join(__dirname, "../../data/pseo/best-api-matrix.json"), JSON.stringify(entries, null, 2));
console.log(`Generated ${entries.length} best-api entries`);
