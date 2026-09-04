import { zipSync, strToU8 } from "fflate";

export type ZipEntry = {
  name: string;
  data: Buffer | Uint8Array | string;
};

/** Build a ZIP archive (stored/deflated via fflate). */
export function buildEvidenceZip(entries: ZipEntry[]): Buffer {
  const files: Record<string, Uint8Array> = {};
  for (const e of entries) {
    if (typeof e.data === "string") {
      files[e.name] = strToU8(e.data);
    } else {
      files[e.name] = e.data instanceof Buffer ? e.data : Buffer.from(e.data);
    }
  }
  const zipped = zipSync(files, { level: 6 });
  return Buffer.from(zipped);
}
