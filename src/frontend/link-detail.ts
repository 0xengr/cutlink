import type { LinkJson } from "@/src/domain/link-json";
import type { ApiResult } from "./api";
import { LIST_FALLBACK_MESSAGE, type OwnerLinksPayload } from "./owner-links";

export const DETAIL_FALLBACK_MESSAGE =
  "Could not load this Link. Please try again.";

export type LinkDetailOutcome =
  | { kind: "link"; link: LinkJson }
  | { kind: "sign-in" }
  | { kind: "forbidden" }
  | { kind: "not-found" }
  | { kind: "error"; message: string };

/**
 * Combine the public Link read with the Owner's list: membership distinguishes
 * someone else's Link (403) from one that no longer exists (404).
 */
export function linkDetailOutcome(
  detail: ApiResult<LinkJson>,
  list: ApiResult<OwnerLinksPayload>,
): LinkDetailOutcome {
  if (!detail.ok) {
    if (detail.status === 401) return { kind: "sign-in" };
    if (detail.status === 403) return { kind: "forbidden" };
    if (detail.status === 404) return { kind: "not-found" };
    return {
      kind: "error",
      message: detail.error || DETAIL_FALLBACK_MESSAGE,
    };
  }

  if (!list.ok) {
    if (list.status === 401) return { kind: "sign-in" };
    if (list.status === 403) return { kind: "forbidden" };
    if (list.status === 404) return { kind: "not-found" };
    return { kind: "error", message: list.error || LIST_FALLBACK_MESSAGE };
  }

  const owned = list.data.links.some(
    (candidate) => candidate.shortCode === detail.data.shortCode,
  );
  return owned ? { kind: "link", link: detail.data } : { kind: "forbidden" };
}

export type EditFailure =
  | { kind: "field"; message: string }
  | { kind: "forbidden"; message: string }
  | { kind: "not-found"; message: string }
  | { kind: "sign-in" }
  | { kind: "generic"; message: string };

type FailedResult = Extract<ApiResult<unknown>, { ok: false }>;

/** Turn a failed edit response into guidance a visitor can act on. */
export function editFailure({ status, error }: FailedResult): EditFailure {
  if (status === 400) {
    return {
      kind: "field",
      message: error || "Something went wrong. Please try again.",
    };
  }
  if (status === 401) return { kind: "sign-in" };
  if (status === 403) {
    return { kind: "forbidden", message: "This Link is not yours to edit." };
  }
  if (status === 404) {
    return { kind: "not-found", message: "This Link was not found." };
  }
  return {
    kind: "generic",
    message: error || "Something went wrong. Please try again.",
  };
}

export type DeleteFailure =
  | { kind: "forbidden"; message: string }
  | { kind: "not-found"; message: string }
  | { kind: "sign-in" }
  | { kind: "generic"; message: string };

/** Turn a failed delete response into guidance a visitor can act on. */
export function deleteFailure({ status, error }: FailedResult): DeleteFailure {
  if (status === 401) return { kind: "sign-in" };
  if (status === 403) {
    return { kind: "forbidden", message: "This Link is not yours to delete." };
  }
  if (status === 404) {
    return {
      kind: "not-found",
      message: "This Link was already deleted or does not exist.",
    };
  }
  return {
    kind: "generic",
    message: error || "Something went wrong. Please try again.",
  };
}
