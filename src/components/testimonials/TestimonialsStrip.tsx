import testimonials from "@/../data/testimonials.json";

type Testimonial = {
  quote: string;
  author: string;
  role: string;
  company: string;
  feature?: string;
  approved?: boolean;
};

const APPROVED = (testimonials as Testimonial[]).filter((t) => t.approved);

export function TestimonialsStrip({ limit = 3 }: { limit?: number }) {
  const items = APPROVED.slice(0, limit);
  if (items.length === 0) return null;

  return (
    <section className="border-b border-border bg-card/30 py-12">
      <div className="mx-auto grid max-w-6xl gap-6 px-4 sm:grid-cols-3 sm:px-6">
        {items.map((t) => (
          <blockquote
            key={t.author}
            className="rounded-xl border border-border bg-card p-5 text-sm"
          >
            <p className="text-foreground">&ldquo;{t.quote}&rdquo;</p>
            <footer className="mt-4 text-muted">
              <span className="font-medium text-foreground">{t.author}</span>
              <span className="block text-xs">
                {t.role}, {t.company}
              </span>
            </footer>
          </blockquote>
        ))}
      </div>
    </section>
  );
}
