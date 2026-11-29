import { Suspense } from "react";
import { DashboardLinks } from "@/components/links/dashboard-links";

export default function DashboardPage() {
  return (
    <main className="mx-auto flex w-full max-w-5xl flex-1 flex-col px-6 py-16 sm:px-10 sm:py-24">
      <p className="font-mono text-xs uppercase tracking-[0.2em] text-muted-foreground">
        Cutlink / Dashboard
      </p>
      <h1 className="mt-6 text-4xl font-semibold tracking-tight sm:text-5xl">
        Your Links
      </h1>
      <p className="mt-5 max-w-xl text-lg leading-8 text-muted-foreground">
        Every Link you own, with its Short URL and Clicks at a glance.
      </p>
      <div className="mt-12">
        <Suspense
          fallback={
            <p aria-live="polite" className="text-sm text-muted-foreground">
              Loading your Links…
            </p>
          }
        >
          <DashboardLinks />
        </Suspense>
      </div>
    </main>
  );
}
