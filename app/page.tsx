import { ClaimNotice } from "@/components/links/claim-notice";
import { FinalCta } from "@/components/marketing/final-cta";
import { Hero } from "@/components/marketing/hero";
import { HowItWorks } from "@/components/marketing/how-it-works";
import { ValueStrip } from "@/components/marketing/value-strip";

export default function Home() {
  return (
    <main className="flex flex-1 flex-col">
      <ClaimNotice />
      <Hero />
      <ValueStrip />
      <HowItWorks />
      <FinalCta />
    </main>
  );
}
