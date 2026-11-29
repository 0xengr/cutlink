"use client";

import { Check } from "lucide-react";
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
        <div className="mb-10 flex gap-3 border-l-2 border-primary bg-primary/5 p-4">
          <Check
            className="mt-0.5 size-5 shrink-0 text-primary"
            aria-hidden="true"
          />
          <div>
            <p className="text-sm font-semibold">
              Your Anonymous Link is now yours.
            </p>
            <p className="mt-1 text-sm text-muted-foreground">
              The Link you created before signing up has been claimed for you.
            </p>
          </div>
        </div>
      ) : null}
    </div>
  );
}
