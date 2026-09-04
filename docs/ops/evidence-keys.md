# Evidence Pack keys (Ed25519 + TSA)

Generate and configure signing keys for Attested Evidence Packs.

## Generate

```bash
npm run evidence:gen-keys
# or
node scripts/evidence/generate-ed25519-keys.mjs
```

Set in `.env.local` and Vercel:

| Env | Purpose |
|-----|---------|
| `EVIDENCE_ED25519_KEY_ID` | Stable key id (e.g. `fk-evidence-2026-09`) |
| `EVIDENCE_ED25519_PRIVATE_KEY` | PKCS#8 PEM (JSON-stringified or `\n`-escaped) |

RFC 3161 DigiCert TSA needs **no API key** (`http://timestamp.digicert.com`). Optional: `EVIDENCE_TSA_URL`, `EVIDENCE_TSA_FAILOVER_URL`. Never set `EVIDENCE_TSA_MOCK=1` in production.

## Smoke

```bash
FK_API_KEY=fk_live_... npm run evidence:smoke
# or FORGEKIT_API_KEY=... EVIDENCE_SMOKE_BASE_URL=https://useforgekit.dev npm run evidence:smoke
```

Checks JWKS → create pack → poll → verify page PASS.

## openssl ts -verify (optional)

After downloading `manifest.tsr` from a pack ZIP:

```bash
# Extract imprint from pack_root_sha256 (32-byte binary)
# DigiCert publishes TSA certs; verification depends on local trust store.
openssl ts -verify -in manifest.tsr -data pack_root.bin -CAfile digicert-tsa-ca.pem
```

Document the CA chain you use for partner audits; ForgeKit verify page checks Ed25519 pack-root signature against published JWKS.

## Related

- [evidence-retention.md](./evidence-retention.md)
- [evidence-support-macro.md](./evidence-support-macro.md)
- Postman: [../postman/forgekit-evidence-packs.postman_collection.json](../postman/forgekit-evidence-packs.postman_collection.json)
