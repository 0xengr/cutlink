"use client";

import { useEffect, useState } from "react";

/** Announce the streamed list from a live region that exists before its text. */
export function LinksLoadedAnnouncement() {
  const [message, setMessage] = useState("");

  useEffect(() => {
    setMessage("Your Links are ready.");
  }, []);

  return (
    <div aria-live="polite" className="sr-only">
      {message}
    </div>
  );
}
