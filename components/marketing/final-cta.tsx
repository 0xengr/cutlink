import { CreateLinkCta } from "./create-link-cta";

/** Dark closing band with the same single call to action as the hero. */
export function FinalCta() {
  return (
    <section
      aria-labelledby="final-cta-heading"
      className="bg-foreground text-background"
    >
      <div className="mx-auto flex max-w-7xl flex-col gap-10 px-6 py-24 sm:px-10 sm:py-32 lg:flex-row lg:items-end lg:justify-between">
        <div>
          <h2
            id="final-cta-heading"
            className="max-w-3xl text-4xl font-bold tracking-tight sm:text-6xl"
          >
            Ready to shorten something?
          </h2>
          <p className="mt-6 text-lg leading-8 text-background">
            Create a Link and share the Short URL in seconds.
          </p>
        </div>
        <CreateLinkCta />
      </div>
    </section>
  );
}
