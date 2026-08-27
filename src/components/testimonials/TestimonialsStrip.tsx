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

export function TestimonialsStrip() {
  const featured = APPROVED[0];
  if (!featured) return null;

  return (
    <section className="border-b border-border py-10">
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <blockquote className="max-w-2xl border-l-2 border-border pl-5 text-sm leading-relaxed">
          <p className="text-foreground">&ldquo;{featured.quote}&rdquo;</p>
          <footer className="mt-3 font-mono text-xs text-muted">
            {featured.author} · {featured.role}, {featured.company}
          </footer>
        </blockquote>
      </div>
    </section>
  );
}
