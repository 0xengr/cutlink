import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { SignInPrompt } from "@/components/auth/sign-in-prompt";
import { PromptCard } from "@/components/ui/prompt-card";
import { getOwnerId } from "@/src/auth";
import type { LinkJson } from "@/src/domain/link-json";
import { apiFetch, serverReadOptions } from "@/src/frontend/api";
import {
  DETAIL_FALLBACK_MESSAGE,
  linkDetailOutcome,
} from "@/src/frontend/link-detail";
import {
  LIST_FALLBACK_MESSAGE,
  type OwnerLinksPayload,
} from "@/src/frontend/owner-links";
import { LinkDetailView } from "./link-detail-view";

/** Server read of one Link, using the existing public read and owner list. */
export async function LinkDetail({ shortCode }: { shortCode: string }) {
  if (!(await getOwnerId())) return <SignInPrompt />;

  const readOptions = serverReadOptions(await headers());
  if (!readOptions) {
    return (
      <p role="alert" className="text-sm text-destructive">
        {DETAIL_FALLBACK_MESSAGE}
      </p>
    );
  }

  const [detail, list] = await Promise.all([
    apiFetch<LinkJson>(`/api/v1/links/${encodeURIComponent(shortCode)}`, {
      method: "GET",
      ...readOptions,
    }),
    apiFetch<OwnerLinksPayload>("/api/v2/links", {
      method: "GET",
      ...readOptions,
    }),
  ]);

  const outcome = linkDetailOutcome(detail, list);
  if (outcome.kind === "sign-in") redirect("/sign-in");
  if (outcome.kind === "link") return <LinkDetailView link={outcome.link} />;

  if (outcome.kind === "forbidden") {
    return (
      <PromptCard
        headingId="detail-forbidden-heading"
        heading="Not your Link"
        description="This Link belongs to another Owner."
        actionHref="/dashboard"
        actionLabel="Back to dashboard"
      />
    );
  }
  if (outcome.kind === "not-found") {
    return (
      <PromptCard
        headingId="detail-not-found-heading"
        heading="Link not found"
        description="This Link does not exist, or its Short URL no longer works."
        actionHref="/dashboard"
        actionLabel="Back to dashboard"
      />
    );
  }
  return (
    <p role="alert" className="text-sm text-destructive">
      {outcome.message || LIST_FALLBACK_MESSAGE}
    </p>
  );
}
