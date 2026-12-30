#!/usr/bin/env node
/**
 * Generate Ed25519 PEM keypair for Attested Evidence Packs.
 *
 * Usage:
 *   node scripts/evidence/generate-ed25519-keys.mjs
 *
 * Then set in .env.local / Studio shared/.env:
 *   EVIDENCE_ED25519_KEY_ID=fk-evidence-2026-09
 *   EVIDENCE_ED25519_PRIVATE_KEY="<pem with \n escaped or multiline secret>"
 *
 * Public JWKS is derived at runtime from the private key
 * (GET /.well-known/forgekit-evidence-keys.json).
 */

import { generateKeyPairSync } from "node:crypto";

const { privateKey, publicKey } = generateKeyPairSync("ed25519");
const privPem = privateKey.export({ type: "pkcs8", format: "pem" }).toString();
const pubPem = publicKey.export({ type: "spki", format: "pem" }).toString();
const keyId = `fk-evidence-${new Date().toISOString().slice(0, 7)}`;

console.log("# --- copy into .env.local / Studio shared/.env (PRIVATE — never commit) ---");
console.log(`EVIDENCE_ED25519_KEY_ID=${keyId}`);
console.log(
  `EVIDENCE_ED25519_PRIVATE_KEY=${JSON.stringify(privPem)}`,
);
console.log("");
console.log("# --- public PEM (optional backup; JWKS is auto-published) ---");
console.log(pubPem);
console.log("# DigiCert RFC 3161 TSA needs NO API key:");
console.log("#   http://timestamp.digicert.com");
console.log("# Docs: https://knowledge.digicert.com/general-information/rfc3161-compliant-time-stamp-authority-server");
