"use client";

import { Check, Copy } from "lucide-react";
import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import type { LinkJson } from "@/src/domain/link-json";
import { EXISTING_LINK_MESSAGE } from "@/src/frontend/create-feedback";

type CopyState = "idle" | "copied" | "failed";

const copyFeedback = {
  idle: {
    Icon: Copy,
    label: "Copy Short URL",
    message: "",
  },
  copied: {
    Icon: Check,
    label: "Copied",
    message: "Short URL copied to clipboard.",
  },
  failed: {
    Icon: Copy,
    label: "Copy failed",
    message: "Could not copy. Select the Short URL and copy it manually.",
  },
};

function Field({
  label,
  value,
  mono = false,
  href,
}: {
  label: string;
  value: string;
  mono?: boolean;
  href?: string;
}) {
  return (
    <div className="border-t border-border pt-4">
      <dt className="text-xs font-medium uppercase tracking-[0.14em] text-muted-foreground">
        {label}
      </dt>
      <dd className={`mt-2 break-all text-sm ${mono ? "font-mono" : ""}`}>
        {href ? (
          <a
            href={href}
            className="inline-flex min-h-11 items-center underline decoration-1 underline-offset-4 outline-none hover:text-primary focus-visible:ring-2 focus-visible:ring-ring/50"
          >
            {value}
          </a>
        ) : (
          value
        )}
      </dd>
    </div>
  );
}

/** The four fields returned by the create endpoint, with a Copy control. */
export function LinkResultCard({
  link,
  reusedLink = false,
}: {
  link: LinkJson;
  reusedLink?: boolean;
}) {
  const [copyState, setCopyState] = useState<CopyState>("idle");
  const feedback = copyFeedback[copyState];

  useEffect(() => {
    if (copyState === "idle") return;
    const timer = setTimeout(() => setCopyState("idle"), 2000);
    return () => clearTimeout(timer);
  }, [copyState]);

  async function copyShortUrl() {
    try {
      await navigator.clipboard.writeText(link.shortUrl);
      setCopyState("copied");
    } catch {
      setCopyState("failed");
    }
  }

  return (
    <section
      aria-labelledby="link-result-heading"
      className="mt-12 border border-border bg-card p-6 sm:p-8"
    >
      <div className="flex flex-wrap items-center justify-between gap-4">
        <h2
          id="link-result-heading"
          className="text-xl font-semibold tracking-tight"
        >
          Your Link
        </h2>
        <Button
          type="button"
          variant="outline"
          onClick={copyShortUrl}
          className="min-h-11 rounded-none px-4"
        >
          <feedback.Icon aria-hidden="true" />
          {feedback.label}
        </Button>
      </div>

      <p
        aria-live="polite"
        className="mt-3 min-h-5 text-sm text-muted-foreground"
      >
        {feedback.message}
      </p>

      {reusedLink ? (
        <p className="mt-2 text-sm text-muted-foreground">
          {EXISTING_LINK_MESSAGE}
        </p>
      ) : null}

      <dl className="mt-6 grid grid-cols-1 gap-6 sm:grid-cols-2">
        <Field
          label="Short URL"
          value={link.shortUrl}
          mono
          href={link.shortUrl}
        />
        <Field label="Short code" value={link.shortCode} mono />
        <Field label="Long URL" value={link.longUrl} />
        <Field label="Clicks" value={String(link.clickCount)} mono />
      </dl>
    </section>
  );
}
