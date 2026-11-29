import { BeforeAfterExample } from "./before-after-example";
import { CreateLinkCta } from "./create-link-cta";

/** Full-bleed hero with an oversized headline and an illustrative example. */
export function Hero() {
  return (
    <section className="border-b border-border">
      <div className="mx-auto grid max-w-7xl gap-16 px-6 py-24 sm:px-10 sm:py-32 lg:grid-cols-[1.1fr_0.9fr] lg:items-center">
        <div className="reveal">
          <p className="font-mono text-xs uppercase tracking-[0.2em] text-muted-foreground">
            Cutlink / Short URLs
          </p>
          <h1 className="mt-8 text-[clamp(3.5rem,9vw,8.5rem)] leading-[0.9] font-bold tracking-[-0.05em]">
            Shorten anything.
          </h1>
          <p className="mt-10 max-w-xl text-lg leading-8 text-muted-foreground">
            Turn a Long URL into a Short URL you can share. Create your first
            Link without signing in.
          </p>
          <div className="mt-12">
            <CreateLinkCta />
          </div>
        </div>
        <BeforeAfterExample />
      </div>
    </section>
  );
}
