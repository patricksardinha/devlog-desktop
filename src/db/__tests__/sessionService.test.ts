import "fake-indexeddb/auto";
import { beforeEach, describe, expect, it } from "vitest";
import { db } from "../devlogDb";
import {
  createSession,
  deleteSession,
  getSession,
  listSessions,
  listSessionsBetween,
  listSessionsByTag,
  updateSession,
} from "../../services/sessionService";

function baseInput(overrides: Partial<Parameters<typeof createSession>[0]> = {}) {
  return {
    title: "Feature A",
    durationMinutes: 45,
    description: "Built the login flow",
    blockers: "",
    projectTag: "auth",
    ...overrides,
  };
}

describe("sessionService", () => {
  beforeEach(async () => {
    await db.sessions.clear();
  });

  it("creates and reads a session round-trip", async () => {
    const created = await createSession(baseInput());
    const fetched = await getSession(created.id);
    expect(fetched).toEqual(created);
    expect(fetched?.id).toMatch(/.+/);
    expect(fetched?.createdAt).toMatch(/^\d{4}-\d{2}-\d{2}T/);
    expect(fetched?.embedding).toBeNull();
  });

  it("lists sessions newest-first", async () => {
    const a = await createSession(baseInput({ title: "A" }));
    await new Promise((r) => setTimeout(r, 5));
    const b = await createSession(baseInput({ title: "B" }));
    const list = await listSessions();
    expect(list.map((s) => s.id)).toEqual([b.id, a.id]);
  });

  it("filters by date range inclusive on both ends", async () => {
    const s1 = await createSession(baseInput({ title: "old" }));
    await db.sessions.update(s1.id, { createdAt: "2026-01-01T00:00:00.000Z" });
    const s2 = await createSession(baseInput({ title: "mid" }));
    await db.sessions.update(s2.id, { createdAt: "2026-01-15T00:00:00.000Z" });
    const s3 = await createSession(baseInput({ title: "new" }));
    await db.sessions.update(s3.id, { createdAt: "2026-02-01T00:00:00.000Z" });

    const inRange = await listSessionsBetween(
      "2026-01-10T00:00:00.000Z",
      "2026-01-31T23:59:59.999Z",
    );
    expect(inRange.map((s) => s.title)).toEqual(["mid"]);
  });

  it("filters by project tag", async () => {
    await createSession(baseInput({ projectTag: "auth" }));
    await createSession(baseInput({ projectTag: "billing" }));
    await createSession(baseInput({ projectTag: "auth" }));
    const auth = await listSessionsByTag("auth");
    expect(auth).toHaveLength(2);
    expect(auth.every((s) => s.projectTag === "auth")).toBe(true);
  });

  it("round-trips an embedding vector", async () => {
    const vec = [0.1, 0.2, 0.3, 0.4];
    const created = await createSession(baseInput({ embedding: vec }));
    const fetched = await getSession(created.id);
    expect(fetched?.embedding).toEqual(vec);
  });

  it("patches via updateSession without mutating id/createdAt", async () => {
    const s = await createSession(baseInput());
    const updated = await updateSession(s.id, {
      title: "Renamed",
      blockers: "DB migration",
    });
    expect(updated.id).toBe(s.id);
    expect(updated.createdAt).toBe(s.createdAt);
    expect(updated.title).toBe("Renamed");
    expect(updated.blockers).toBe("DB migration");
  });

  it("rejects updates to a missing id", async () => {
    await expect(updateSession("nope", { title: "x" })).rejects.toThrow(
      /not found/,
    );
  });

  it("deletes a session", async () => {
    const s = await createSession(baseInput());
    await deleteSession(s.id);
    expect(await getSession(s.id)).toBeUndefined();
  });
});
