import type { Metadata } from "next";
import { buildMetadata, type PageMetaInput } from "@/lib/seo/metadata";
import { isDraftPage, isNoindexPage } from "@/lib/pseo/page-status";

export async function buildPseoMetadata(input: PageMetaInput): Promise<Metadata> {
  const [draft, noindex] = await Promise.all([
    isDraftPage(input.path),
    isNoindexPage(input.path),
  ]);
  return buildMetadata({
    ...input,
    draftNoIndex: draft,
    noIndex: input.noIndex || noindex,
  });
}
