import { notFound } from "next/navigation";
import Link from "next/link";
import {
  createServiceClient,
  isSupabaseServiceConfigured,
} from "@/lib/supabase/service";

export const instant = false;

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  return {
    title: `Shared result — ${slug}`,
    openGraph: { title: `ForgeKit result: ${slug}` },
  };
}

export default async function ResultPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  if (!isSupabaseServiceConfigured()) notFound();
  const { slug } = await params;
  const supabase = createServiceClient();
  const { data: row } = await supabase
    .from("playground_results")
    .select("*")
    .eq("slug", slug)
    .gt("expires_at", new Date().toISOString())
    .single();

  if (!row) notFound();

  await supabase
    .from("playground_results")
    .update({ view_count: row.view_count + 1 })
    .eq("id", row.id);

  const isImage = row.mime.startsWith("image/");
  const dataUrl = row.storage_path.startsWith("data:")
    ? row.storage_path
    : null;

  return (
    <div className="mx-auto max-w-3xl px-4 py-16 sm:px-6">
      <h1 className="text-2xl font-bold">Shared {row.tool} result</h1>
      <p className="mt-2 text-sm text-muted">{row.view_count + 1} views</p>
      <div className="mt-8 rounded-xl border border-border bg-card p-6">
        {isImage && dataUrl ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={dataUrl} alt="Shared result" className="max-w-full rounded-lg" />
        ) : (
          <p className="text-muted">Preview unavailable</p>
        )}
      </div>
      <Link
        href="/signup"
        className="mt-8 inline-block rounded-md bg-accent px-5 py-2.5 text-sm font-medium text-white"
      >
        Create your own with ForgeKit
      </Link>
    </div>
  );
}
