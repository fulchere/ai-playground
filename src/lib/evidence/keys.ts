import {
  createPrivateKey,
  createPublicKey,
  generateKeyPairSync,
  sign,
  verify,
  type KeyObject,
} from "node:crypto";

const KEY_ID_ENV = "EVIDENCE_ED25519_KEY_ID";
const PRIVATE_KEY_ENV = "EVIDENCE_ED25519_PRIVATE_KEY";

export type EvidenceKeyPair = {
  keyId: string;
  privateKey: KeyObject;
  publicKey: KeyObject;
};

/** In-memory ephemeral key for local/dev when env unset (not for prod attestations). */
let ephemeral: EvidenceKeyPair | null = null;

export function getEvidenceKeyPair(): EvidenceKeyPair {
  const keyId = process.env[KEY_ID_ENV]?.trim() || "fk-evidence-dev";
  const pem = process.env[PRIVATE_KEY_ENV]?.trim();

  if (pem) {
    const privateKey = createPrivateKey(pem);
    const publicKey = createPublicKey(privateKey);
    return { keyId, privateKey, publicKey };
  }

  if (!ephemeral) {
    const { privateKey, publicKey } = generateKeyPairSync("ed25519");
    ephemeral = { keyId: "fk-evidence-ephemeral", privateKey, publicKey };
    console.warn(
      "[evidence] EVIDENCE_ED25519_PRIVATE_KEY unset — using ephemeral Ed25519 key (dev only)",
    );
  }
  return ephemeral;
}

export function signPackRoot(packRootSha256Hex: string): {
  keyId: string;
  signatureBase64: string;
  alg: "Ed25519";
} {
  const { keyId, privateKey } = getEvidenceKeyPair();
  const message = Buffer.from(packRootSha256Hex, "utf8");
  const signature = sign(null, message, privateKey);
  return {
    keyId,
    signatureBase64: signature.toString("base64"),
    alg: "Ed25519",
  };
}

export function verifyPackRootSignature(
  packRootSha256Hex: string,
  signatureBase64: string,
  publicKey?: KeyObject,
): boolean {
  const key = publicKey ?? getEvidenceKeyPair().publicKey;
  try {
    return verify(
      null,
      Buffer.from(packRootSha256Hex, "utf8"),
      key,
      Buffer.from(signatureBase64, "base64"),
    );
  } catch {
    return false;
  }
}

/** JWK for Ed25519 public key (OKP). */
export function evidencePublicJwk(): {
  kty: "OKP";
  crv: "Ed25519";
  x: string;
  kid: string;
  use: "sig";
  alg: "EdDSA";
} {
  const { keyId, publicKey } = getEvidenceKeyPair();
  const jwk = publicKey.export({ format: "jwk" }) as {
    kty: string;
    crv: string;
    x: string;
  };
  return {
    kty: "OKP",
    crv: "Ed25519",
    x: jwk.x,
    kid: keyId,
    use: "sig",
    alg: "EdDSA",
  };
}

export function evidenceJwks(): { keys: ReturnType<typeof evidencePublicJwk>[] } {
  return { keys: [evidencePublicJwk()] };
}
