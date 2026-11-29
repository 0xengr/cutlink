import { ArrowRight } from "lucide-react";

/** Illustrative before → after card. It creates and reads nothing. */
export function BeforeAfterExample() {
  return (
    <section
      aria-labelledby="example-heading"
      className="reveal border border-border bg-card p-8 sm:p-10"
    >
      <h2
        id="example-heading"
        className="font-mono text-xs uppercase tracking-[0.2em] text-muted-foreground"
      >
        Example
      </h2>
      <div className="mt-8">
        <dl>
          <dt className="text-xs font-medium uppercase tracking-[0.14em] text-muted-foreground">
            Long URL
          </dt>
          <dd className="mt-3 break-all font-mono text-sm text-muted-foreground">
            https://example.com/articles/a-very-long-address
          </dd>
        </dl>
        <ArrowRight
          className="my-6 size-5 rotate-90 text-muted-foreground sm:rotate-0"
          aria-hidden="true"
        />
        <dl className="grid gap-6 sm:grid-cols-2">
          <div>
            <dt className="text-xs font-medium uppercase tracking-[0.14em] text-muted-foreground">
              Short URL
            </dt>
            <dd className="mt-3 break-all font-mono text-lg font-semibold text-primary">
              cut.link/7Kp2Q
            </dd>
          </div>
          <div>
            <dt className="text-xs font-medium uppercase tracking-[0.14em] text-muted-foreground">
              Short code
            </dt>
            <dd className="mt-3 font-mono text-lg font-semibold text-primary">
              7Kp2Q
            </dd>
          </div>
        </dl>
      </div>
    </section>
  );
}
