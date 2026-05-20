/**
 * Persisted shape of a developer work session.
 * `embedding` is populated by the Ollama service when available; null when
 * the session was saved offline. Stored as a plain `number[]` so it round-
 * trips cleanly through IndexedDB and any future JSON export.
 */
export interface Session {
  id: string;
  title: string;
  durationMinutes: number;
  description: string;
  blockers: string;
  projectTag: string;
  createdAt: string;
  embedding: number[] | null;
}

/** Fields a caller supplies when creating a session. */
export type NewSession = Omit<Session, "id" | "createdAt" | "embedding"> & {
  embedding?: number[] | null;
};

/** Fields a caller may patch on an existing session. */
export type SessionUpdate = Partial<
  Omit<Session, "id" | "createdAt">
>;
