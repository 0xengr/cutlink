"use client";

import { Loader2 } from "lucide-react";
import Link from "next/link";
import { type FormEvent, useEffect, useId, useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import type { LinkJson } from "@/src/domain/link-json";
import { validateLongUrl } from "@/src/domain/validate-long-url";
import { createLink } from "@/src/frontend/api";
import {
  type CreateFailure,
  createFailure,
  EXISTING_LINK_MESSAGE,
  NETWORK_FAILURE,
} from "@/src/frontend/create-feedback";
import { LinkResultCard } from "./link-result-card";

/** Public create form: validates on blur or submit, then sends one request. */
export function CreateLinkForm() {
  const inputId = useId();
  const errorId = `${inputId}-error`;
  const summaryHeadingId = `${inputId}-summary-heading`;
  const summaryRef = useRef<HTMLDivElement>(null);
  const submitFailureRef = useRef<HTMLDivElement>(null);
  const [longUrl, setLongUrl] = useState("");
  const [fieldError, setFieldError] = useState<string | null>(null);
  const [submitFailure, setSubmitFailure] = useState<CreateFailure | null>(
    null,
  );
  const [focusSummary, setFocusSummary] = useState(false);
  const [result, setResult] = useState<LinkJson | null>(null);
  const [reusedLink, setReusedLink] = useState(false);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!focusSummary || !fieldError) return;
    summaryRef.current?.focus();
    setFocusSummary(false);
  }, [focusSummary, fieldError]);

  useEffect(() => {
    if (submitFailure) submitFailureRef.current?.focus();
  }, [submitFailure]);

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
    setResult(null);
    setReusedLink(false);

    const normalized = checkLongUrl(longUrl, true);
    if (!normalized) return;

    setSaving(true);
    try {
      const response = await createLink(normalized);
      if (!response.ok) {
        const failure = createFailure(response);
        if (failure.kind === "field") {
          setFieldError(failure.message);
          setFocusSummary(true);
        } else {
          setSubmitFailure(failure);
        }
        return;
      }
      setResult(response.data);
      setReusedLink(response.status === 200);
    } catch {
      setSubmitFailure(NETWORK_FAILURE);
    } finally {
      setSaving(false);
    }
  }

  return (
    <div>
      <form onSubmit={handleSubmit} aria-busy={saving} noValidate>
        <label
          htmlFor={inputId}
          className="text-xs font-medium uppercase tracking-[0.14em] text-muted-foreground"
        >
          Long URL
        </label>
        <div className="mt-3 flex flex-col gap-3 sm:flex-row">
          <input
            id={inputId}
            name="longUrl"
            type="url"
            inputMode="url"
            autoComplete="url"
            placeholder="https://example.com/a/long/address"
            value={longUrl}
            onChange={(event) => setLongUrl(event.target.value)}
            onBlur={() => checkLongUrl(longUrl, false)}
            aria-invalid={fieldError !== null}
            aria-describedby={fieldError ? errorId : undefined}
            className="min-h-11 w-full rounded-none border border-input bg-background px-4 text-base outline-none focus-visible:border-primary focus-visible:ring-2 focus-visible:ring-ring/50 aria-[invalid=true]:border-destructive"
          />
          <Button
            type="submit"
            disabled={saving}
            className="min-h-11 shrink-0 rounded-none px-6 font-semibold uppercase tracking-wide"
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
              "Create Link"
            )}
          </Button>
        </div>

        {fieldError ? (
          <p
            id={errorId}
            role="alert"
            className="mt-3 text-sm text-destructive"
          >
            {fieldError}
          </p>
        ) : null}

        <p
          aria-live="polite"
          className="mt-3 min-h-5 text-sm text-muted-foreground"
        >
          {saving
            ? "Creating your Link…"
            : result
              ? reusedLink
                ? EXISTING_LINK_MESSAGE
                : "Link created."
              : ""}
        </p>

        {fieldError ? (
          <div
            ref={summaryRef}
            tabIndex={-1}
            role="alert"
            aria-labelledby={summaryHeadingId}
            className="mt-4 border-l-2 border-destructive bg-destructive/5 p-4 focus:ring-2 focus:ring-ring/60"
          >
            <h2 id={summaryHeadingId} className="text-sm font-semibold">
              There&apos;s a problem with your Long URL
            </h2>
            <ul className="mt-2 list-disc pl-5 text-sm">
              <li>
                <a
                  href={`#${inputId}`}
                  className="inline-flex min-h-11 items-center underline underline-offset-4 outline-none focus-visible:ring-2 focus-visible:ring-ring/50"
                >
                  {fieldError}
                </a>
              </li>
            </ul>
          </div>
        ) : null}

        {submitFailure ? (
          <div
            ref={submitFailureRef}
            tabIndex={-1}
            role={submitFailure.kind === "generic" ? "alert" : "status"}
            className={`mt-4 border-l-2 p-4 text-sm focus:ring-2 focus:ring-ring/60 ${
              submitFailure.kind === "generic"
                ? "border-destructive bg-destructive/5 text-destructive"
                : "border-primary bg-primary/5"
            }`}
          >
            <p>{submitFailure.message}</p>
            {submitFailure.kind === "quota" ? (
              <Link
                href="/sign-up"
                className="mt-2 inline-flex min-h-11 items-center font-medium underline underline-offset-4 outline-none focus-visible:ring-2 focus-visible:ring-ring/50"
              >
                Sign up
              </Link>
            ) : null}
          </div>
        ) : null}
      </form>

      {result ? <LinkResultCard link={result} reusedLink={reusedLink} /> : null}
    </div>
  );
}
