import jsQR from "jsqr";
import sharp from "sharp";
import { assertSafeUrl } from "@/lib/ssrf";

export type QrDecodeResult = {
  found: boolean;
  data?: string;
  location?: {
    topLeft: { x: number; y: number };
    topRight: { x: number; y: number };
    bottomLeft: { x: number; y: number };
    bottomRight: { x: number; y: number };
  };
};

function stripDataUrl(input: string): Buffer {
  const prefix = /^data:image\/[a-zA-Z0-9+.-]+;base64,/i;
  const raw = prefix.test(input) ? input.replace(prefix, "") : input;
  return Buffer.from(raw, "base64");
}

async function decodeBuffer(buf: Buffer): Promise<QrDecodeResult> {
  const { data, info } = await sharp(buf)
    .ensureAlpha()
    .raw()
    .toBuffer({ resolveWithObject: true });

  const code = jsQR(
    new Uint8ClampedArray(data.buffer, data.byteOffset, data.byteLength),
    info.width,
    info.height,
  );

  if (!code) return { found: false };

  return {
    found: true,
    data: code.data,
    location: {
      topLeft: code.location.topLeftCorner,
      topRight: code.location.topRightCorner,
      bottomLeft: code.location.bottomLeftCorner,
      bottomRight: code.location.bottomRightCorner,
    },
  };
}

export async function decodeQrFromBase64(imageBase64: string): Promise<QrDecodeResult> {
  return decodeBuffer(stripDataUrl(imageBase64));
}

export async function decodeQrFromUrl(imageUrl: string): Promise<QrDecodeResult> {
  assertSafeUrl(imageUrl);
  const res = await fetch(imageUrl, {
    headers: { "User-Agent": "ForgeKit-QrDecode/1.0" },
    signal: AbortSignal.timeout(10_000),
  });
  if (!res.ok) throw new Error(`Failed to fetch image: ${res.status}`);
  const buf = Buffer.from(await res.arrayBuffer());
  if (buf.byteLength > 5_000_000) throw new Error("Image too large (max 5MB)");
  return decodeBuffer(buf);
}
