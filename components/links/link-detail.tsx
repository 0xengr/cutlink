import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { SignInPrompt } from "@/components/auth/sign-in-prompt";
import { PromptCard } from "@/components/ui/prompt-card";
import { getOwnerId } from "@/src/auth";
import type { Analytics, AnalyticsView } from "@/src/domain/analytics";
import type { LinkJson } from "@/src/domain/link-json";
import {
  analyticsFailure,
  resolveAnalyticsView,
} from "@/src/frontend/analytics";
import {
  type ApiResult,
  apiFetch,
  serverReadOptions,
} from "@/src/frontend/api";
import {
  DETAIL_FALLBACK_MESSAGE,
  linkDetailOutcome,
} from "@/src/frontend/link-detail";
import {
  LIST_FALLBACK_MESSAGE,
  type OwnerLinksPayload,
} from "@/src/frontend/owner-links";
import { AnalyticsPanel } from "./link-analytics";
import { LinkDetailView } from "./link-detail-view";

function AnalyticsSection({
  result,
  view,
  shortCode,
}: {
  result: ApiResult<Analytics>;
  view: AnalyticsView;
  shortCode: string;
}) {
  if (!result.ok) {
    const failure = analyticsFailure(result);
    if (failure.kind === "sign-in") redirect("/sign-in");
    return (
      <section
        aria-labelledby="analytics-error-heading"
        className="mt-10 border border-border bg-card p-6"
      >
        <h2
          id="analytics-error-heading"
          className="text-lg font-semibold tracking-tight"
        >
          Analytics
        </h2>
        <p
          role="alert"
          className="mt-3 border-l-2 border-destructive bg-destructive/5 p-4 text-sm text-destructive"
        >
          {failure.message}
        </p>
      </section>
    );
  }
  return (
    <AnalyticsPanel analytics={result.data} view={view} shortCode={shortCode} />
  );
}

/** Server read of one Link and its Analytics View through the existing API. */
export async function LinkDetail({
  params,
  searchParams,
}: {
  params: Promise<{ shortCode: string }>;
  searchParams: Promise<{ view?: string | string[] }>;
}) {
  const [{ shortCode }, query] = await Promise.all([params, searchParams]);
  const view = resolveAnalyticsView(query.view);

  if (!(await getOwnerId())) return <SignInPrompt />;

  const readOptions = serverReadOptions(await headers());
  if (!readOptions) {
    return (
      <p role="alert" className="text-sm text-destructive">
        {DETAIL_FALLBACK_MESSAGE}
      </p>
    );
  }

  const [detail, list, analytics] = await Promise.all([
    apiFetch<LinkJson>(`/api/v1/links/${encodeURIComponent(shortCode)}`, {
      method: "GET",
      ...readOptions,
    }),
    apiFetch<OwnerLinksPayload>("/api/v2/links", {
      method: "GET",
      ...readOptions,
    }),
    apiFetch<Analytics>(
      `/api/v2/links/${encodeURIComponent(shortCode)}/analytics?view=${view}`,
      { method: "GET", ...readOptions },
    ),
  ]);

  const outcome = linkDetailOutcome(detail, list);
  if (outcome.kind === "sign-in") redirect("/sign-in");
  if (outcome.kind === "link")
    return (
      <>
        <LinkDetailView link={outcome.link} />
        <AnalyticsSection
          result={analytics}
          view={view}
          shortCode={shortCode}
        />
      </>
    );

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
