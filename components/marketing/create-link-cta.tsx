import { ArrowRight } from "lucide-react";
import Link from "next/link";

/** One primary link to the create tool, shared by the hero and closing band. */
export function CreateLinkCta() {
  return (
    <Link
      href="/create"
      className="inline-flex min-h-11 items-center justify-center gap-2 rounded-none bg-primary px-6 py-3 font-semibold text-primary-foreground outline-none hover:bg-primary/85 focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
    >
      Create a Link
      <ArrowRight className="size-4" aria-hidden="true" />
    </Link>
  );
}
