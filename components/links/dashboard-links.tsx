import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { SignInPrompt } from "@/components/auth/sign-in-prompt";
import { getOwnerId } from "@/src/auth";
import { apiFetch } from "@/src/frontend/api";
import {
  LIST_FALLBACK_MESSAGE,
  type OwnerLinksPayload,
  ownerLinksOutcome,
} from "@/src/frontend/owner-links";
import { EmptyLinks } from "./empty-links";
import { LinkTable } from "./link-table";
import { LinksLoadedAnnouncement } from "./links-loaded";

function DashboardError({ message }: { message: string }) {
  return (
    <p
      role="alert"
      className="border-l-2 border-destructive bg-destructive/5 p-4 text-sm text-destructive"
    >
      {message}
    </p>
  );
}

/** Server read of the Owner Link list through the existing same-origin API. */
export async function DashboardLinks() {
  if (!(await getOwnerId())) return <SignInPrompt />;

  const requestHeaders = await headers();
  const host =
    requestHeaders.get("x-forwarded-host") ?? requestHeaders.get("host");
  if (!host) {
    return <DashboardError message={LIST_FALLBACK_MESSAGE} />;
  }
  const origin = `${requestHeaders.get("x-forwarded-proto") ?? "http"}://${host}`;

  const outcome = ownerLinksOutcome(
    await apiFetch<OwnerLinksPayload>("/api/v2/links", {
      method: "GET",
      origin,
      cookie: requestHeaders.get("cookie") ?? undefined,
    }),
  );

  if (outcome.kind === "sign-in") redirect("/sign-in");
  if (outcome.kind === "error") {
    return <DashboardError message={outcome.message} />;
  }
  return (
    <>
      <LinksLoadedAnnouncement />
      {outcome.links.length === 0 ? (
        <EmptyLinks />
      ) : (
        <LinkTable links={outcome.links} />
      )}
    </>
  );
}
