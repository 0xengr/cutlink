"use client";

import { useEffect } from "react";
import { setClaimNotice } from "@/src/frontend/claim-notice";

/** Signup marks the session before Clerk runs the existing claim redirect. */
export function SetClaimNotice() {
  useEffect(() => {
    setClaimNotice(window.sessionStorage);
  }, []);

  return null;
}
