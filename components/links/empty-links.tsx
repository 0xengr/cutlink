import { PromptCard } from "@/components/ui/prompt-card";

/** An Owner with no Links gets a clear next step. */
export function EmptyLinks() {
  return (
    <PromptCard
      headingId="empty-links-heading"
      heading="No Links yet"
      description="Create a Link and it will appear here for you to manage."
      actionHref="/"
      actionLabel="Create a Link"
    />
  );
}
