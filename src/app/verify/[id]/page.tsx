import { AEP_DISCLAIMER } from "@/lib/evidence/constants";
import { getEvidencePack } from "@/lib/evidence/store";
import { verifyPackRootSignature } from "@/lib/evidence/keys";
import type { Metadata } from "next";

/** Runtime DB lookup — incompatible with cacheComponents + `dynamic = "force-dynamic"`. */
export const instant = false;

type Props = { params: Promise<{ id: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { id } = await params;
  return {
    title: `Verify Evidence Pack ${id} · ForgeKit`,
    description:
      "Public verification of a ForgeKit tamper-evident evidence pack. Not an affidavit or legal opinion.",
    robots: { index: false, follow: false },
  };
}

export default async function VerifyEvidencePage({ params }: Props) {
  const { id } = await params;
  const pack = id?.startsWith("aep_") ? await getEvidencePack(id) : null;

  if (!pack) {
    return (
      <main className="mx-auto max-w-2xl px-6 py-16 font-sans">
        <h1 className="text-2xl font-semibold tracking-tight">Pack not found</h1>
        <p className="mt-3 text-neutral-600">
          No evidence pack matches this id, or it has expired.
        </p>
      </main>
    );
  }

  const manifest = pack.manifest;
  const sigOk =
    manifest != null &&
    verifyPackRootSignature(
      manifest.pack_root_sha256,
      manifest.signing.signature,
    );

  const statusLabel =
    pack.status === "completed"
      ? sigOk
        ? "PASS — signature verifies"
        : "FAIL — signature mismatch"
      : pack.status === "failed"
        ? "FAILED"
        : pack.status.toUpperCase();

  const statusColor =
    pack.status === "completed" && sigOk
      ? "text-emerald-700"
      : pack.status === "failed" || (pack.status === "completed" && !sigOk)
        ? "text-red-700"
        : "text-amber-700";

  return (
    <main className="mx-auto max-w-2xl px-6 py-16 font-sans text-neutral-900">
      <p className="text-sm uppercase tracking-wide text-neutral-500">
        ForgeKit Evidence
      </p>
      <h1 className="mt-2 text-3xl font-semibold tracking-tight">
        Verify pack
      </h1>
      <p className={`mt-4 text-lg font-medium ${statusColor}`}>{statusLabel}</p>

      {pack.binariesPurgedAt ? (
        <p
          role="status"
          className="mt-4 border border-amber-300 bg-amber-50 px-4 py-3 text-sm text-amber-900"
        >
          Binaries expired; hashes and timestamps retained. The ZIP archive is
          no longer available. Signature verification still uses the sealed
          manifest.
        </p>
      ) : null}

      <dl className="mt-8 space-y-3 text-sm">
        <div>
          <dt className="text-neutral-500">Pack ID</dt>
          <dd className="font-mono break-all">{pack.id}</dd>
        </div>
        <div>
          <dt className="text-neutral-500">URL</dt>
          <dd className="break-all">{pack.url}</dd>
        </div>
        {pack.finalUrl && pack.finalUrl !== pack.url ? (
          <div>
            <dt className="text-neutral-500">Final URL</dt>
            <dd className="break-all">{pack.finalUrl}</dd>
          </div>
        ) : null}
        {manifest ? (
          <>
            <div>
              <dt className="text-neutral-500">Pack root SHA-256</dt>
              <dd className="font-mono break-all text-xs">
                {manifest.pack_root_sha256}
              </dd>
            </div>
            <div>
              <dt className="text-neutral-500">RFC 3161 TSA</dt>
              <dd>
                {manifest.timestamps.rfc3161.tsa}
                {manifest.timestamps.rfc3161.gen_time
                  ? ` · ${manifest.timestamps.rfc3161.gen_time}`
                  : ""}
              </dd>
            </div>
            <div>
              <dt className="text-neutral-500">Signing key</dt>
              <dd className="font-mono">{manifest.signing.key_id}</dd>
            </div>
            <div>
              <dt className="text-neutral-500">Artifacts</dt>
              <dd>
                <ul className="mt-1 list-disc pl-5">
                  {manifest.artifacts.map((a) => (
                    <li key={a.name} className="font-mono text-xs">
                      {a.name}: {a.sha256.slice(0, 16)}… ({a.bytes} B)
                    </li>
                  ))}
                </ul>
              </dd>
            </div>
          </>
        ) : null}
        {pack.error ? (
          <div>
            <dt className="text-neutral-500">Error</dt>
            <dd>{pack.error}</dd>
          </div>
        ) : null}
      </dl>

      <p className="mt-10 border-t border-neutral-200 pt-6 text-sm text-neutral-600">
        {AEP_DISCLAIMER}
      </p>
      <p className="mt-3 text-xs text-neutral-500">
        Public keys:{" "}
        <a
          className="underline"
          href="/.well-known/forgekit-evidence-keys.json"
        >
          /.well-known/forgekit-evidence-keys.json
        </a>
      </p>
    </main>
  );
}
