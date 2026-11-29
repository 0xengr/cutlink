"use client";

import { Loader2 } from "lucide-react";
import { type FormEvent, useId, useState } from "react";
import { Button } from "@/components/ui/button";
import type { LinkJson } from "@/src/domain/link-json";
import { validateLongUrl } from "@/src/domain/validate-long-url";
import { createLink } from "@/src/frontend/api";
import { LinkResultCard } from "./link-result-card";

/** Public create form: validates locally, then sends one same-origin request. */
export function CreateLinkForm() {
  const inputId = useId();
  const errorId = `${inputId}-error`;
  const [longUrl, setLongUrl] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [fieldInvalid, setFieldInvalid] = useState(false);
  const [result, setResult] = useState<LinkJson | null>(null);
  const [reusedLink, setReusedLink] = useState(false);
  const [saving, setSaving] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);
    setFieldInvalid(false);
    setResult(null);
    setReusedLink(false);

    const validation = validateLongUrl({ longUrl }, window.location.origin);
    if (!validation.ok) {
      setError(validation.error);
      setFieldInvalid(true);
      return;
    }

    setSaving(true);
    try {
      const response = await createLink(validation.longUrl);
      if (!response.ok) {
        setError(response.error);
        return;
      }
      setResult(response.data);
      setReusedLink(response.status === 200);
    } catch {
      setError("Could not reach the server. Please try again.");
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
            aria-invalid={fieldInvalid}
            aria-describedby={fieldInvalid ? errorId : undefined}
            className="min-h-11 w-full rounded-none border border-input bg-background px-4 text-base outline-none focus-visible:border-primary focus-visible:ring-2 focus-visible:ring-ring/50 aria-[invalid=true]:border-destructive"
          />
          <Button
            type="submit"
            disabled={saving}
            className="min-h-11 shrink-0 rounded-none px-6 font-semibold uppercase tracking-wide"
          >
            {saving ? (
              <>
                <Loader2 className="animate-spin" aria-hidden="true" />
                Saving
              </>
            ) : (
              "Create Link"
            )}
          </Button>
        </div>

        {error ? (
          <p
            id={errorId}
            role="alert"
            className="mt-3 text-sm text-destructive"
          >
            {error}
          </p>
        ) : null}
        <p
          aria-live="polite"
          className="mt-3 min-h-5 text-sm text-muted-foreground"
        >
          {saving ? "Creating your Link…" : result ? "Link created." : ""}
        </p>
      </form>

      {result ? <LinkResultCard link={result} reusedLink={reusedLink} /> : null}
    </div>
  );
}
