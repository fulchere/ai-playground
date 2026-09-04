import { appendCustody } from "@/lib/evidence/custody";
import {
  getEvidencePack,
  listPacksDueForPurge,
  memoryDeletePrefix,
  memoryGetFile,
  persistCustody,
  readEvidenceObject,
  updateEvidencePack,
  upsertEvidenceTombstone,
} from "@/lib/evidence/store";
import { deletePrefix } from "@/lib/storage/r2";
import { isR2Configured } from "@/lib/storage/r2";

function toB64(buf: Buffer | null): string | null {
  return buf ? buf.toString("base64") : null;
}

async function readPrefixFile(
  prefix: string,
  name: string,
): Promise<Buffer | null> {
  const key = `${prefix}/${name}`;
  const mem = memoryGetFile(key);
  if (mem) return mem;
  return readEvidenceObject(key);
}

/**
 * Purge expired evidence binaries, write tombstones, keep pack rows + manifests.
 */
export async function purgeExpiredEvidencePacks(opts?: {
  limit?: number;
}): Promise<{ purged: number; errors: string[] }> {
  const due = await listPacksDueForPurge(opts?.limit ?? 50);
  let purged = 0;
  const errors: string[] = [];

  for (const pack of due) {
    if (pack.binariesPurgedAt) continue;
    try {
      const fresh = (await getEvidencePack(pack.id)) ?? pack;
      if (fresh.binariesPurgedAt) continue;

      const prefix = fresh.r2Prefix;
      const manifest = fresh.manifest;
      const packRoot =
        fresh.packRootSha256 ?? manifest?.pack_root_sha256 ?? null;
      if (!packRoot) {
        errors.push(`${fresh.id}: missing pack_root`);
        continue;
      }

      let tsrB64: string | null = null;
      let otsB64: string | null = null;
      if (prefix) {
        tsrB64 = toB64(await readPrefixFile(prefix, "manifest.tsr"));
        otsB64 = toB64(await readPrefixFile(prefix, "manifest.ots"));
      }

      const artifactHashes: Record<string, string> = {};
      for (const a of manifest?.artifacts ?? []) {
        artifactHashes[a.name] = a.sha256;
      }

      await upsertEvidenceTombstone({
        packId: fresh.id,
        packRootSha256: packRoot,
        artifactHashes,
        rfc3161TsrB64: tsrB64,
        otsB64,
        keyId: manifest?.signing.key_id ?? null,
        retainedUntil: fresh.retainedUntil,
      });

      if (prefix) {
        memoryDeletePrefix(prefix);
        if (isR2Configured()) {
          await deletePrefix(prefix);
        }
      }

      const now = new Date().toISOString();
      await updateEvidencePack(fresh.id, { binariesPurgedAt: now });

      const custody = appendCustody(manifest?.custody ?? [], {
        actor: "system",
        action: "binaries_purged",
        detail: "Retention expired; binaries deleted, tombstone retained",
      });
      const last = custody[custody.length - 1];
      if (last) await persistCustody(fresh.id, last);

      purged++;
    } catch (e) {
      errors.push(
        `${pack.id}: ${e instanceof Error ? e.message : String(e)}`,
      );
    }
  }

  return { purged, errors };
}
