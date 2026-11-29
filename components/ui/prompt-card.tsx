import Link from "next/link";

/** One bordered callout with a heading, explanation and single next action. */
export function PromptCard({
  headingId,
  heading,
  description,
  actionHref,
  actionLabel,
}: {
  headingId: string;
  heading: string;
  description: string;
  actionHref: string;
  actionLabel: string;
}) {
  return (
    <section
      aria-labelledby={headingId}
      className="border border-border bg-card p-6"
    >
      <h2 id={headingId} className="text-lg font-semibold tracking-tight">
        {heading}
      </h2>
      <p className="mt-2 text-sm text-muted-foreground">{description}</p>
      <Link
        href={actionHref}
        className="mt-5 inline-flex min-h-11 items-center bg-primary px-5 font-semibold text-primary-foreground outline-none focus-visible:ring-2 focus-visible:ring-ring/50"
      >
        {actionLabel}
      </Link>
    </section>
  );
}
