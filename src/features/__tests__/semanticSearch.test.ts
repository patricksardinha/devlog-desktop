import { describe, expect, it } from "vitest";
import { rankByCosine } from "../semanticSearch";
import type { Session } from "../../types/session";

function session(id: string, embedding: number[] | null): Session {
  return {
    id,
    title: `s${id}`,
    durationMinutes: 30,
    description: "",
    blockers: "",
    projectTag: "",
    createdAt: "2026-05-15T09:00:00.000Z",
    embedding,
  };
}

describe("rankByCosine", () => {
  it("returns top-K hits ordered by descending score", () => {
    const query = [1, 0, 0];
    const sessions = [
      session("a", [1, 0, 0]),
      session("b", [0.9, 0.1, 0]),
      session("c", [0, 1, 0]),
      session("d", [0.5, 0.5, 0]),
    ];
    const hits = rankByCosine(query, sessions, 3);
    expect(hits.map((h) => h.session.id)).toEqual(["a", "b", "d"]);
    expect(hits[0]?.score).toBeGreaterThan(hits[1]?.score ?? 0);
  });

  it("skips sessions without an embedding", () => {
    const query = [1, 0];
    const sessions = [
      session("a", null),
      session("b", [1, 0]),
    ];
    const hits = rankByCosine(query, sessions);
    expect(hits.map((h) => h.session.id)).toEqual(["b"]);
  });

  it("skips sessions with mismatched embedding dimensions", () => {
    const query = [1, 0, 0];
    const sessions = [session("a", [1, 0]), session("b", [1, 0, 0])];
    const hits = rankByCosine(query, sessions);
    expect(hits.map((h) => h.session.id)).toEqual(["b"]);
  });

  it("excludes hits with non-positive scores", () => {
    const query = [1, 0];
    const sessions = [
      session("a", [-1, 0]),
      session("b", [0, 1]),
      session("c", [1, 0]),
    ];
    const hits = rankByCosine(query, sessions);
    expect(hits.map((h) => h.session.id)).toEqual(["c"]);
  });

  it("caps the result list at topK", () => {
    const query = [1, 0];
    const sessions = Array.from({ length: 10 }, (_, i) =>
      session(`s${i}`, [1, i / 10]),
    );
    const hits = rankByCosine(query, sessions, 5);
    expect(hits).toHaveLength(5);
  });
});
