import Link from "next/link";
import { PseoHubFooter } from "@/components/pseo/UtilityCta";

const CATEGORY_LABELS: Record<string, string> = {
  "browser-automation": "Browser automation",
  "screenshot-api": "Screenshot APIs",
  "pdf-api": "PDF APIs",
};

export function AlternativesHubContent({
  competitors,
}: {
  competitors: Array<{ slug: string; name: string; category: string }>;
}) {
  const byCategory = competitors.reduce<Record<string, typeof competitors>>((acc, c) => {
    (acc[c.category] ??= []).push(c);
    return acc;
  }, {});

  return (
    <>
      <section>
        <h2>Switching guides</h2>
        <p>
          These pages focus on migration paths and when to leave an incumbent tool — not
          side-by-side benchmark tables. For feature and pricing comparisons, see{" "}
          <Link href="/comparisons" className="text-accent hover:underline">
            API comparisons
          </Link>
          .
        </p>
      </section>

      {Object.entries(byCategory).map(([cat, items]) => (
        <section key={cat} className="mt-8">
          <h2>{CATEGORY_LABELS[cat] ?? cat.replace(/-/g, " ")}</h2>
          <ul className="mt-4 grid gap-2 sm:grid-cols-2">
            {items.map((c) => (
              <li key={c.slug}>
                <Link
                  prefetch={false}
                  href={`/alternatives/${c.slug}`}
                  className="text-accent hover:underline"
                >
                  {c.name} alternative
                </Link>
              </li>
            ))}
          </ul>
        </section>
      ))}

      <PseoHubFooter
        primaryHref="/signup?ref=alternative"
        primaryLabel="Get API key"
        secondaryLinks={[
          { href: "/comparisons", label: "Browse comparisons" },
          { href: "/docs", label: "API docs" },
        ]}
      />
    </>
  );
}
