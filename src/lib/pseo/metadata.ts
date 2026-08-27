import type { Metadata } from "next";
import { buildMetadata, type PageMetaInput } from "@/lib/seo/metadata";
import { isDraftPage } from "@/lib/pseo/page-status";

export async function buildPseoMetadata(input: PageMetaInput): Promise<Metadata> {
  const draft = await isDraftPage(input.path);
  return buildMetadata({ ...input, draftNoIndex: draft });
}
