import { Suspense } from "react";
import { LinkDetail } from "@/components/links/link-detail";

export default function LinkDetailPage({
  params,
  searchParams,
}: {
  params: Promise<{ shortCode: string }>;
  searchParams: Promise<{ view?: string | string[] }>;
}) {
  return (
    <main className="mx-auto flex w-full max-w-5xl flex-1 flex-col px-6 py-16 sm:px-10 sm:py-24">
      <p className="font-mono text-xs uppercase tracking-[0.2em] text-muted-foreground">
        Cutlink / Link detail
      </p>
      <h1 className="mt-6 text-4xl font-semibold tracking-tight sm:text-5xl">
        Link detail
      </h1>
      <div className="mt-12">
        <Suspense
          fallback={
            <p aria-live="polite" className="text-sm text-muted-foreground">
              Loading this Link…
            </p>
          }
        >
          <LinkDetail params={params} searchParams={searchParams} />
        </Suspense>
      </div>
    </main>
  );
}
