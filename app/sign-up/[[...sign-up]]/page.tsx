import { SignUp } from "@clerk/nextjs";
import { Suspense } from "react";
import { SetClaimNotice } from "@/components/auth/claim-marker";

export default function SignUpPage() {
  return (
    <div className="flex min-h-screen items-center justify-center">
      <SetClaimNotice />
      <Suspense>
        <SignUp forceRedirectUrl="/api/v2/owner/claim" />
      </Suspense>
    </div>
  );
}
