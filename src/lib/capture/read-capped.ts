import { CAPTURE_LIMITS } from "@/lib/capture/limits";

export class CaptureTooLargeError extends Error {
  constructor(message = "CAPTURE_TOO_LARGE") {
    super(message);
    this.name = "CaptureTooLargeError";
  }
}

export async function readBodyCapped(
  body: ReadableStream<Uint8Array>,
  maxBytes = CAPTURE_LIMITS.maxBodyBytes,
): Promise<Buffer> {
  const reader = body.getReader();
  const chunks: Uint8Array[] = [];
  let total = 0;

  for (;;) {
    const { done, value } = await reader.read();
    if (done) break;
    total += value.byteLength;
    if (total > maxBytes) {
      await reader.cancel();
      throw new CaptureTooLargeError();
    }
    chunks.push(value);
  }

  return Buffer.concat(chunks);
}
