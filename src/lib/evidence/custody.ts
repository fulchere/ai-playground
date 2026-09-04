import { sha256Hex } from "@/lib/evidence/hash";

export type CustodyEntry = {
  at: string;
  actor: string;
  action: string;
  detail: string | null;
  prev_hash: string | null;
  entry_hash: string;
};

export function appendCustody(
  chain: CustodyEntry[],
  input: { actor: string; action: string; detail?: string | null },
): CustodyEntry[] {
  const prev = chain.length ? chain[chain.length - 1]!.entry_hash : null;
  const at = new Date().toISOString();
  const payload = {
    at,
    actor: input.actor,
    action: input.action,
    detail: input.detail ?? null,
    prev_hash: prev,
  };
  const entry_hash = sha256Hex(JSON.stringify(payload));
  return [...chain, { ...payload, entry_hash }];
}
