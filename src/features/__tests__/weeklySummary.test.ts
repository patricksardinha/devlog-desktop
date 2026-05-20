import { describe, expect, it } from "vitest";
import {
  buildWeeklyPrompt,
  lastSevenDaysRange,
} from "../weeklySummary";
import type { Session } from "../../types/session";

function session(overrides: Partial<Session> = {}): Session {
  return {
    id: "id",
    title: "Did stuff",
    durationMinutes: 60,
    description: "Built things",
    blockers: "",
    projectTag: "",
    createdAt: "2026-05-15T09:00:00.000Z",
    embedding: null,
    ...overrides,
  };
}

describe("buildWeeklyPrompt", () => {
  it("returns a no-sessions sentinel when empty", () => {
    expect(buildWeeklyPrompt([])).toMatch(/No sessions/);
  });

  it("includes the date, tag, duration, blockers, and description", () => {
    const out = buildWeeklyPrompt([
      session({
        title: "Wire auth flow",
        projectTag: "auth",
        blockers: "waiting on legal",
        description: "Hooked up OIDC",
        durationMinutes: 90,
      }),
    ]);
    expect(out).toContain("2026-05-15");
    expect(out).toContain("[auth]");
    expect(out).toContain("Wire auth flow");
    expect(out).toContain("(90 min)");
    expect(out).toContain("(blockers: waiting on legal)");
    expect(out).toContain("Hooked up OIDC");
  });

  it("omits the blockers segment when none are present", () => {
    const out = buildWeeklyPrompt([session()]);
    expect(out).not.toMatch(/blockers:/);
  });
});

describe("lastSevenDaysRange", () => {
  it("spans exactly 7 days back from now", () => {
    const now = new Date("2026-05-20T12:00:00.000Z");
    const { fromIso, toIso } = lastSevenDaysRange(now);
    expect(toIso).toBe(now.toISOString());
    expect(fromIso).toBe("2026-05-13T12:00:00.000Z");
  });
});
