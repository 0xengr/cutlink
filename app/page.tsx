import { ClaimNotice } from "@/components/links/claim-notice";
import { CreateLinkForm } from "@/components/links/create-link-form";

export default function Home() {
  return (
    <main className="mx-auto flex w-full max-w-3xl flex-1 flex-col px-6 py-16 sm:px-10 sm:py-24">
      <ClaimNotice />
      <p className="font-mono text-xs uppercase tracking-[0.2em] text-muted-foreground">
        Cutlink / 01
      </p>
      <h1 className="mt-6 text-4xl font-semibold tracking-tight sm:text-6xl">
        Shorten a long URL.
      </h1>
      <p className="mt-5 max-w-xl text-lg leading-8 text-muted-foreground">
        Paste an address, create a Link, and share the Short URL. No account
        needed for your first one.
      </p>
      <div className="mt-12">
        <CreateLinkForm />
      </div>
    </main>
  );
}
