import { renderOgImage } from "@/lib/og-image";
import { buildShipPack, verifyShip, type ShipPackInput } from "@/lib/ship/pack";
import type { ShipVerifyResult } from "@/lib/ship/pack";

export type ShipBundleInput = ShipPackInput & {
  /** OG certificate title override */
  certificateTitle?: string;
};

export type ShipBundleResult = {
  pack: ReturnType<typeof buildShipPack>;
  liveAudit: ShipVerifyResult;
  certificate: {
    contentType: string;
    dataUri: string;
    width: number;
    height: number;
  };
  meta: {
    note: string;
    generatedAt: string;
  };
};

const BUNDLE_NOTE =
  "pack contains generated discovery files (not deployed to your site). liveAudit reflects the currently-live site at request time.";

export async function runShipBundle(input: ShipBundleInput): Promise<ShipBundleResult> {
  const pack = buildShipPack(input);
  const liveAudit = await verifyShip(input.url);

  const title = input.certificateTitle ?? `${input.name} — Agent-Ready`;
  const ogResponse = renderOgImage({
    title,
    description: `Score ${liveAudit.score}/100 (${liveAudit.grade}) · ForgeKit Ship Bundle`,
    template: "gradient",
    watermark: false,
  });

  const buffer = Buffer.from(await ogResponse.arrayBuffer());
  const dataUri = `data:image/png;base64,${buffer.toString("base64")}`;

  return {
    pack,
    liveAudit,
    certificate: {
      contentType: "image/png",
      dataUri,
      width: 1200,
      height: 630,
    },
    meta: {
      note: BUNDLE_NOTE,
      generatedAt: new Date().toISOString(),
    },
  };
}
