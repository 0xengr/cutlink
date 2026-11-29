"use client";

import { Check } from "lucide-react";
import Link from "next/link";
import { useEffect, useState } from "react";
import { clearClaimNotice, readClaimNotice } from "@/src/frontend/claim-notice";

/** One-time hint after signup; Link data itself always comes from the API. */
export function ClaimNotice() {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const storage = window.sessionStorage;
    if (!readClaimNotice(storage)) return;
    clearClaimNotice(storage);
    setVisible(true);
  }, []);

  return (
    <div aria-live="polite">
      {visible ? (
        <div className="flex flex-wrap items-center gap-x-4 gap-y-2 border-b border-primary/20 bg-primary/5 px-6 py-2 text-sm sm:px-10">
          <Check className="size-5 shrink-0 text-primary" aria-hidden="true" />
          <p>
            Your Anonymous Link is now yours. The Link you created before
            signing up has been claimed for you.
          </p>
          <Link
            href="/dashboard"
            className="inline-flex min-h-11 items-center font-semibold text-primary underline underline-offset-4 outline-none focus-visible:ring-2 focus-visible:ring-ring/60"
          >
            See your Links
          </Link>
        </div>
      ) : null}
    </div>
  );
}
