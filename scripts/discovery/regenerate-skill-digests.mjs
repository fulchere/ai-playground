#!/usr/bin/env node
/**
 * Regenerate sha256 digests for agent-skills index after SKILL.md edits.
 * Usage: node scripts/discovery/regenerate-skill-digests.mjs
 */
import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";
import { resolve, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "../..");
const SKILLS_FILE = resolve(ROOT, "src/lib/discovery/agent-skills.ts");

const source = readFileSync(SKILLS_FILE, "utf8");
const bodyRegex = /body: `([\s\S]*?)`,\n  \}/g;

let match;
let count = 0;
while ((match = bodyRegex.exec(source)) !== null) {
  const body = match[1];
  const digest = `sha256:${createHash("sha256").update(body).digest("hex")}`;
  console.log(`Skill body ${++count}: ${digest}`);
}

console.log(
  "\nDigests are computed at module load in agent-skills.ts - edit SKILL_BODIES there.",
);
