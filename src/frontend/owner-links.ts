import type { LinkJson } from "@/src/domain/link-json";
import type { ApiResult } from "./api";

export type OwnerLinksPayload = { links: LinkJson[] };

export type OwnerLinksOutcome =
  | { kind: "links"; links: LinkJson[] }
  | { kind: "sign-in" }
  | { kind: "error"; message: string };

export const LIST_FALLBACK_MESSAGE =
  "Could not load your Links. Please try again.";

/** Turn the Owner list response into the one state the dashboard can render. */
export function ownerLinksOutcome(
  result: ApiResult<OwnerLinksPayload>,
): OwnerLinksOutcome {
  if (!result.ok) {
    if (result.status === 401) return { kind: "sign-in" };
    if (result.status === 403) {
      return {
        kind: "error",
        message: "You don't have access to these Links.",
      };
    }
    if (result.status === 404) {
      return { kind: "error", message: "These Links could not be found." };
    }
    return { kind: "error", message: result.error || LIST_FALLBACK_MESSAGE };
  }

  return { kind: "links", links: result.data.links };
}
