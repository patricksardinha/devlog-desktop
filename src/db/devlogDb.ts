import Dexie, { type EntityTable } from "dexie";
import type { Session } from "../types/session";

/**
 * Dexie 4 schema for DevLog Desktop.
 *
 * Indexes:
 *   - `id`          primary key (uuid string)
 *   - `createdAt`   ISO 8601 string — enables date-range queries
 *   - `projectTag`  free-text tag — enables tag filter
 *
 * Embeddings are stored on the same row as a `number[]` to keep RAG search
 * to a single Dexie read on startup. If embedding volumes ever justify it,
 * split into a separate table — the service façade will absorb that change.
 */
export class DevlogDb extends Dexie {
  sessions!: EntityTable<Session, "id">;

  constructor() {
    super("devlog");
    this.version(1).stores({
      sessions: "id, createdAt, projectTag",
    });
  }
}

export const db = new DevlogDb();
