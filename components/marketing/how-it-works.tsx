const steps = [
  {
    number: "01",
    title: "Paste a Long URL",
    body: "Copy it straight from your browser.",
  },
  {
    number: "02",
    title: "Get a Short URL",
    body: "We create a Link with a Short code you can copy.",
  },
  {
    number: "03",
    title: "Share and count Clicks",
    body: "Each time someone follows your Short URL, that's a Click.",
  },
];

/** Three short steps that explain the effort before a visitor starts. */
export function HowItWorks() {
  return (
    <section
      aria-labelledby="how-it-works-heading"
      className="border-b border-border"
    >
      <div className="mx-auto max-w-7xl px-6 py-24 sm:px-10 sm:py-32">
        <h2
          id="how-it-works-heading"
          className="text-4xl font-bold tracking-tight sm:text-6xl"
        >
          How it works.
        </h2>
        <ol className="mt-16 grid gap-12 sm:grid-cols-3">
          {steps.map((step) => (
            <li key={step.number}>
              <span
                aria-hidden="true"
                className="font-mono text-sm text-primary"
              >
                {step.number}
              </span>
              <h3 className="mt-6 text-xl font-semibold">{step.title}</h3>
              <p className="mt-3 leading-7 text-muted-foreground">
                {step.body}
              </p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
