import { beforeEach, expect, test } from "bun:test";
import { NextRequest } from "next/server";
import {
  failClerkWebhookVerification,
  resetMemcached,
  setClerkUserId,
  setClerkWebhookEvent,
} from "@/src/testing/http";

beforeEach(() => {
  resetMemcached();
  setClerkWebhookEvent(null);
  failClerkWebhookVerification(false);
});

const { POST: webhookRoute } = await import("./route");
const { POST: createLinkRoute } = await import("../v1/links/route");
const { GET: readLinkRoute } = await import("../v1/links/[shortCode]/route");
const { GET: listOwnerLinksRoute } = await import("../v2/links/route");
const { GET: followLinkRoute } = await import("../../[shortCode]/route");

function context(shortCode: string) {
  return { params: Promise.resolve({ shortCode }) };
}

function webhookRequest(event: unknown) {
  return new NextRequest("https://cutlink.test/api/webhooks", {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify(event),
  });
}

function deletionEvent(id: string) {
  return { type: "user.deleted", data: { object: "user", id, deleted: true } };
}

async function deliver(event: unknown) {
  setClerkWebhookEvent(event);
  return webhookRoute(webhookRequest(event), undefined);
}

async function deliverDeletion(ownerId: string) {
  return deliver(deletionEvent(ownerId));
}

async function createAs(ownerId: string, longUrl: string) {
  setClerkUserId(ownerId);
  const created = await createLinkRoute(
    new NextRequest("https://cutlink.test/api/v1/links", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ longUrl }),
    }),
    undefined,
  );
  const { shortCode } = await created.json();
  return shortCode as string;
}

async function ownedShortCodes(ownerId: string) {
  setClerkUserId(ownerId);
  const listed = await listOwnerLinksRoute(
    new NextRequest("https://cutlink.test/api/v2/links"),
    undefined,
  );
  return ((await listed.json()).links as { shortCode: string }[]).map(
    (link) => link.shortCode,
  );
}

test("an unverified webhook is rejected and leaves the Owner in place", async () => {
  const ownerId = "owner-bad-signature";
  const shortCode = await createAs(
    ownerId,
    "https://example.com/bad-signature",
  );
  // Webhook deliveries have no signed-in user; verification is the only gate.
  setClerkUserId(null);

  failClerkWebhookVerification(true);
  const rejected = await deliverDeletion(ownerId);
  expect(rejected.status).toBe(400);

  expect(await ownedShortCodes(ownerId)).toContain(shortCode);
});

test("a verified user.deleted event clears the Owner of that user's links", async () => {
  const ownerId = "owner-deleted";
  const shortCode = await createAs(
    ownerId,
    "https://example.com/deleted-owner",
  );
  setClerkUserId(null);

  const accepted = await deliverDeletion(ownerId);
  expect(accepted.status).toBe(200);

  expect(await ownedShortCodes(ownerId)).not.toContain(shortCode);
});

test("a deleted Owner's links keep redirecting and keep their clicks", async () => {
  const ownerId = "owner-links-survive";
  const shortCode = await createAs(ownerId, "https://example.com/survives");
  setClerkUserId(null);

  const firstClick = await followLinkRoute(
    new NextRequest(`https://cutlink.test/${shortCode}`),
    context(shortCode),
  );
  expect(firstClick.status).toBe(302);

  await deliverDeletion(ownerId);

  const afterDeletion = await followLinkRoute(
    new NextRequest(`https://cutlink.test/${shortCode}`),
    context(shortCode),
  );
  expect(afterDeletion.status).toBe(302);
  expect(afterDeletion.headers.get("location")).toBe(
    "https://example.com/survives",
  );

  const read = await readLinkRoute(
    new NextRequest(`https://cutlink.test/api/v1/links/${shortCode}`),
    context(shortCode),
  );
  expect((await read.json()).clickCount).toBe(2);
});

test("repeated and out-of-order events never restore the cleared Owner", async () => {
  const ownerId = "owner-repeat-events";
  const shortCode = await createAs(
    ownerId,
    "https://example.com/repeat-events",
  );
  setClerkUserId(null);

  for (const event of [
    deletionEvent(ownerId),
    deletionEvent(ownerId), // a retry of the same delivery
    { type: "user.updated", data: { object: "user", id: ownerId } },
    { type: "user.created", data: { object: "user", id: ownerId } },
  ]) {
    expect((await deliver(event)).status).toBe(200);
  }

  expect(await ownedShortCodes(ownerId)).not.toContain(shortCode);
});

test("a deletion for another user leaves this Owner in place", async () => {
  const ownerId = "owner-not-deleted";
  const shortCode = await createAs(ownerId, "https://example.com/other-user");
  setClerkUserId(null);

  await deliverDeletion("someone-else");

  expect(await ownedShortCodes(ownerId)).toContain(shortCode);
});
