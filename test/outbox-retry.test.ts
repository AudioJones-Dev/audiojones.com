import assert from "node:assert/strict";
import test, { type TestContext } from "node:test";
import { dispatchLeadOutbox, kickLeadOutbox } from "../src/lib/outbox/dispatcher";

// One due row whose HubSpot note is locked (423) on the first call only.
function mockLockedNote(t: TestContext) {
  const previous = process.env;
  process.env = { ...previous };
  t.after(() => { process.env = previous; });
  process.env.DATABASE_URL = "postgres://test:test@db.example.invalid/test";
  process.env.HUBSPOT_ACCESS_TOKEN = "test";
  process.env.LEAD_OUTBOX_DISPATCH = "on";

  let status = "pending";
  let attempts = 0;
  let noteCalls = 0;
  const payload = { submittedAt: "2026-01-01T00:00:00Z", noteTitle: "Test", noteLines: [] };
  t.mock.method(globalThis, "fetch", async (url: string, init: RequestInit) => {
    if (String(url) === "https://api.hubapi.com/crm/v3/objects/notes") {
      noteCalls++;
      return noteCalls === 1
        ? new Response("Locked", { status: 423 })
        : Response.json({ id: "note-1" });
    }

    const { query, params } = JSON.parse(String(init.body));
    if (query.includes("FOR UPDATE SKIP LOCKED")) {
      assert.equal(status, "pending");
      status = "processing";
      attempts++;
      const row = { id: "00000000-0000-4000-8000-000000000001", attempts,
        event_key: "test", payload, hubspot_contact_id: "contact-1", hubspot_note_id: null };
      const fieldTypes: Record<string, number> = { attempts: 23, payload: 3802 };
      return Response.json({
        fields: Object.keys(row).map(name => ({ name, dataTypeID: fieldTypes[name] ?? 25 })),
        rows: [Object.values({ ...row, payload: JSON.stringify(payload) })],
      });
    }

    if (query.includes("SET status = 'pending'")) {
      assert.ok(params.includes("1 minutes"));
      status = "pending";
    } else if (query.includes("SET status = 'failed'")) {
      status = "failed";
    } else if (query.includes("SET status = 'delivered'")) {
      status = "delivered";
    } else {
      assert.match(query, /SET hubspot_note_id/);
      assert.ok(params.includes("note-1"));
    }
    return Response.json({ fields: [], rows: [] });
  });

  return { status: () => status, noteCalls: () => noteCalls };
}

test("a locked HubSpot note returns to pending and delivers on the next due attempt", async (t) => {
  const outbox = mockLockedNote(t);
  assert.deepEqual(await dispatchLeadOutbox(1), { claimed: 1, delivered: 0, retrying: 1, failed: 0 });
  assert.equal(outbox.status(), "pending");
  assert.deepEqual(await dispatchLeadOutbox(1), { claimed: 1, delivered: 1, retrying: 0, failed: 0 });
  assert.equal(outbox.status(), "delivered");
  assert.equal(outbox.noteCalls(), 2);
});

test("a submission retries a locked note itself, without waiting for the cron run", async (t) => {
  const outbox = mockLockedNote(t);
  t.mock.method(console, "warn", () => {});
  let waitedMs = 0;
  t.mock.method(globalThis, "setTimeout", (done: () => void, ms: number) => {
    waitedMs = ms;
    queueMicrotask(done);
  });

  await kickLeadOutbox();
  assert.equal(outbox.status(), "delivered");
  assert.equal(outbox.noteCalls(), 2);
  assert.ok(waitedMs > 60_000, "waits past the 1-minute backoff, or the row is not due yet");
});
