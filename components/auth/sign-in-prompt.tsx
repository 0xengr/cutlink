import { PromptCard } from "@/components/ui/prompt-card";

/** A protected page explains how to continue instead of failing with a 404. */
export function SignInPrompt() {
  return (
    <PromptCard
      headingId="sign-in-prompt-heading"
      heading="Sign in to see your Links"
      description="Only the Owner can see these Links. Sign in to continue."
      actionHref="/sign-in"
      actionLabel="Sign in"
    />
  );
}
