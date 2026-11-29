import { verifyWebhook, type WebhookEvent } from "@clerk/nextjs/webhooks";
import type { NextRequest } from "next/server";
import { getReadLinkDeps } from "@/src/adapters";
import { withRequestLogging } from "@/src/logging";
import { handleUserDeletion } from "@/src/use-cases/handle-user-deletion";

/** Public Clerk webhook: signature verification, never a user session, is the gate. */
export const POST = withRequestLogging(
  async (request: NextRequest, _context: unknown) => {
    let event: WebhookEvent;
    try {
      event = await verifyWebhook(request);
    } catch {
      return new Response("Webhook verification failed", { status: 400 });
    }

    // Only deletion changes anything. Other (possibly out-of-order) events
    // must never put an Owner back on these links.
    if (event.type === "user.deleted" && event.data.id) {
      await handleUserDeletion(event.data.id, getReadLinkDeps());
    }

    return new Response("OK", { status: 200 });
  },
);
