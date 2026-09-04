#!/usr/bin/env node
/**
 * Lint AEP marketing/certificate copy for banned phrases.
 * Usage: node scripts/evidence/lint-aep-copy.mjs
 */

import { readdirSync, readFileSync, statSync } from "fs";
import { join, relative } from "path";

const ROOT = process.cwd();

const BANNED = [
  "court-admissible",
  "court admissible",
  "court-ready",
  "court ready",
  "legally conclusive",
  "fre 902 compliant",
  "self-authenticating",
];

const SCAN_DIRS = [
  "src/app/evidence",
  "src/lib/evidence/certificate.ts",
];

/** Also scan disclaimer export only (not the banned-list source of truth). */
const EXTRA_SNIPPETS = [
  {
    file: "src/lib/evidence/constants.ts",
    extract: (text) => {
      const m = text.match(
        /export const AEP_DISCLAIMER\s*=\s*"([^"]+)"/,
      );
      return m?.[1] ?? "";
    },
  },
];

function walk(path) {
  const st = statSync(path);
  if (st.isFile()) {
    if (/\.(tsx?|jsx?|md|mjs|cjs)$/.test(path)) return [path];
    return [];
  }
  const out = [];
  for (const name of readdirSync(path)) {
    if (name === "node_modules" || name === ".next") continue;
    out.push(...walk(join(path, name)));
  }
  return out;
}

function collectFiles() {
  const files = [];
  for (const entry of SCAN_DIRS) {
    const abs = join(ROOT, entry);
    try {
      files.push(...walk(abs));
    } catch {
      /* missing optional path */
    }
  }
  return [...new Set(files)];
}

function checkText(label, text, violations) {
  const lower = text.toLowerCase();
  for (const phrase of BANNED) {
    if (lower.includes(phrase)) {
      violations.push({ file: label, phrase });
    }
  }
  if (lower.includes("affidavit")) {
    const denial =
      lower.includes("not a legal opinion, affidavit") ||
      /not .*affidavit|no affidavits|without.*affidavit/i.test(text);
    if (!denial) {
      violations.push({
        file: label,
        phrase: "affidavit (without denial)",
      });
    }
  }
}

function main() {
  const files = collectFiles();
  const violations = [];

  for (const file of files) {
    checkText(relative(ROOT, file), readFileSync(file, "utf8"), violations);
  }

  for (const extra of EXTRA_SNIPPETS) {
    const abs = join(ROOT, extra.file);
    try {
      const text = extra.extract(readFileSync(abs, "utf8"));
      if (text) checkText(`${extra.file}#AEP_DISCLAIMER`, text, violations);
    } catch {
      /* ignore */
    }
  }

  if (violations.length > 0) {
    console.error("AEP copy lint failed:\n");
    for (const v of violations) {
      console.error(`  ${v.file}: banned "${v.phrase}"`);
    }
    process.exit(1);
  }

  console.log(
    `AEP copy lint OK (${files.length} files + disclaimer snippet scanned).`,
  );
}

main();
