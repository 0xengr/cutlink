"use client";

import { Loader2 } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { type FormEvent, useEffect, useId, useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import type { LinkJson } from "@/src/domain/link-json";
import { validateLongUrl } from "@/src/domain/validate-long-url";
import { apiFetch } from "@/src/frontend/api";
import { type EditFailure, editFailure } from "@/src/frontend/link-detail";

/** An edit failure that can be shown inline; sign-in failures navigate away. */
type InlineEditFailure = Exclude<EditFailure, { kind: "sign-in" }>;

function Field({
  label,
  value,
  mono = false,
}: {
  label: string;
  value: string;
  mono?: boolean;
}) {
  return (
    <div className="border-t border-border pt-4">
      <dt className="text-xs font-medium uppercase tracking-[0.14em] text-muted-foreground">
        {label}
      </dt>
      <dd className={`mt-2 break-all text-sm ${mono ? "font-mono" : ""}`}>
        {value}
      </dd>
    </div>
  );
}

/** Detail fields plus an inline Long URL editor; the Short code is never edited. */
export function LinkDetailView({ link }: { link: LinkJson }) {
  const router = useRouter();
  const inputId = useId();
  const headingId = `${inputId}-heading`;
  const errorId = `${inputId}-error`;
  const summaryHeadingId = `${inputId}-summary-heading`;
  const summaryRef = useRef<HTMLDivElement>(null);
  const [current, setCurrent] = useState(link);
  const [editing, setEditing] = useState(false);
  const [longUrl, setLongUrl] = useState(link.longUrl);
  const [fieldError, setFieldError] = useState<string | null>(null);
  const [submitFailure, setSubmitFailure] = useState<InlineEditFailure | null>(
    null,
  );
  const [focusSummary, setFocusSummary] = useState(false);
  const [saving, setSaving] = useState(false);
  const [announcement, setAnnouncement] = useState("");

  useEffect(() => {
    if (!focusSummary || !fieldError) return;
    summaryRef.current?.focus();
    setFocusSummary(false);
  }, [focusSummary, fieldError]);

  function startEditing() {
    setLongUrl(current.longUrl);
    setFieldError(null);
    setSubmitFailure(null);
    setEditing(true);
  }

  function cancelEditing() {
    setEditing(false);
    setLongUrl(current.longUrl);
    setFieldError(null);
    setSubmitFailure(null);
    setAnnouncement("Edit cancelled.");
  }

  function checkLongUrl(value: string, focusOnError: boolean) {
    const validation = validateLongUrl(
      { longUrl: value },
      window.location.origin,
    );
    if (!validation.ok) {
      setFieldError(validation.error);
      if (focusOnError) setFocusSummary(true);
      return null;
    }
    setFieldError(null);
    setFocusSummary(false);
    return validation.longUrl;
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSubmitFailure(null);
    setAnnouncement("");

    const normalized = checkLongUrl(longUrl, true);
    if (!normalized) return;

    setSaving(true);
    try {
      const response = await apiFetch<LinkJson>(
        `/api/v2/links/${encodeURIComponent(current.shortCode)}`,
        { method: "PATCH", body: { longUrl: normalized } },
      );
      if (!response.ok) {
        const failure = editFailure(response);
        if (failure.kind === "sign-in") {
          window.location.assign("/sign-in");
          return;
        }
        if (failure.kind === "field") {
          setFieldError(failure.message);
          setFocusSummary(true);
        } else {
          setSubmitFailure(failure);
        }
        return;
      }
      setCurrent(response.data);
      setLongUrl(response.data.longUrl);
      setEditing(false);
      setFieldError(null);
      setAnnouncement("Long URL saved.");
      router.refresh();
    } catch {
      setSubmitFailure({
        kind: "generic",
        message: "Could not reach the server. Please try again.",
      });
    } finally {
      setSaving(false);
    }
  }

  return (
    <div>
      <Link
        href="/dashboard"
        className="inline-flex min-h-11 items-center text-sm underline underline-offset-4"
      >
        Back to dashboard
      </Link>

      <dl className="mt-8 grid grid-cols-1 gap-6 sm:grid-cols-2">
        <Field label="Short URL" value={current.shortUrl} mono />
        <Field label="Short code" value={current.shortCode} mono />
        <Field label="Long URL" value={current.longUrl} />
        <Field label="Clicks" value={String(current.clickCount)} mono />
      </dl>

      <section
        aria-labelledby={headingId}
        className="mt-10 border border-border bg-card p-6"
      >
        <h2 id={headingId} className="text-lg font-semibold tracking-tight">
          Edit Long URL
        </h2>
        <p aria-live="polite" className="sr-only">
          {announcement}
        </p>

        {editing ? (
          <form onSubmit={handleSubmit} aria-busy={saving} noValidate>
            <label
              htmlFor={inputId}
              className="mt-4 block text-xs font-medium uppercase tracking-[0.14em] text-muted-foreground"
            >
              New Long URL
            </label>
            <input
              id={inputId}
              name="longUrl"
              type="url"
              inputMode="url"
              autoComplete="url"
              value={longUrl}
              onChange={(event) => setLongUrl(event.target.value)}
              onBlur={() => checkLongUrl(longUrl, false)}
              aria-invalid={fieldError !== null}
              aria-describedby={fieldError ? errorId : undefined}
              className="mt-3 min-h-11 w-full rounded-none border border-input bg-background px-4 text-base outline-none focus-visible:border-primary focus-visible:ring-2 focus-visible:ring-ring/50 aria-[invalid=true]:border-destructive"
            />
            {fieldError ? (
              <p
                id={errorId}
                role="alert"
                className="mt-3 text-sm text-destructive"
              >
                {fieldError}
              </p>
            ) : null}

            <div className="mt-5 flex flex-wrap gap-3">
              <Button
                type="submit"
                disabled={saving}
                className="min-h-11 rounded-none px-6 font-semibold uppercase tracking-wide"
              >
                {saving ? (
                  <>
                    <Loader2
                      className="animate-spin motion-reduce:animate-none"
                      aria-hidden="true"
                    />
                    Saving
                  </>
                ) : (
                  "Save"
                )}
              </Button>
              <Button
                type="button"
                variant="outline"
                onClick={cancelEditing}
                disabled={saving}
                className="min-h-11 rounded-none px-6"
              >
                Cancel
              </Button>
            </div>

            {fieldError ? (
              <div
                ref={summaryRef}
                tabIndex={-1}
                role="alert"
                aria-labelledby={summaryHeadingId}
                className="mt-4 border-l-2 border-destructive bg-destructive/5 p-4 focus:ring-2 focus:ring-ring/60"
              >
                <h3 id={summaryHeadingId} className="text-sm font-semibold">
                  There&apos;s a problem with your Long URL
                </h3>
                <ul className="mt-2 list-disc pl-5 text-sm">
                  <li>
                    <a
                      href={`#${inputId}`}
                      className="inline-flex min-h-11 items-center underline underline-offset-4"
                    >
                      {fieldError}
                    </a>
                  </li>
                </ul>
              </div>
            ) : null}

            {submitFailure ? (
              <div
                role="alert"
                className="mt-4 border-l-2 border-destructive bg-destructive/5 p-4 text-sm text-destructive"
              >
                {submitFailure.message}
              </div>
            ) : null}
          </form>
        ) : (
          <div>
            <p className="mt-3 break-all text-sm text-muted-foreground">
              {current.longUrl}
            </p>
            <Button
              type="button"
              onClick={startEditing}
              className="mt-5 min-h-11 rounded-none px-6 font-semibold uppercase tracking-wide"
            >
              Edit Long URL
            </Button>
          </div>
        )}
      </section>
    </div>
  );
}
