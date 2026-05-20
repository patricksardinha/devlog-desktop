import { db } from "../db/devlogDb";
import { createLogger } from "../utils/logger";
import type {
  NewSession,
  Session,
  SessionUpdate,
} from "../types/session";

const log = createLogger("data");

function uuid(): string {
  if (typeof crypto !== "undefined" && "randomUUID" in crypto) {
    return crypto.randomUUID();
  }
  // Vanishingly unlikely on supported targets, but keep a safe fallback.
  return `id-${Date.now()}-${Math.random().toString(16).slice(2)}`;
}

export async function createSession(input: NewSession): Promise<Session> {
  const row: Session = {
    id: uuid(),
    createdAt: new Date().toISOString(),
    embedding: input.embedding ?? null,
    title: input.title,
    durationMinutes: input.durationMinutes,
    description: input.description,
    blockers: input.blockers,
    projectTag: input.projectTag,
  };
  await db.sessions.add(row);
  log.debug("created session", row.id);
  return row;
}

export async function getSession(id: string): Promise<Session | undefined> {
  return db.sessions.get(id);
}

export async function listSessions(): Promise<Session[]> {
  return db.sessions.orderBy("createdAt").reverse().toArray();
}

export async function listSessionsBetween(
  fromIso: string,
  toIso: string,
): Promise<Session[]> {
  return db.sessions
    .where("createdAt")
    .between(fromIso, toIso, true, true)
    .reverse()
    .sortBy("createdAt");
}

export async function listSessionsByTag(tag: string): Promise<Session[]> {
  return db.sessions
    .where("projectTag")
    .equals(tag)
    .reverse()
    .sortBy("createdAt");
}

export async function updateSession(
  id: string,
  patch: SessionUpdate,
): Promise<Session> {
  const existing = await db.sessions.get(id);
  if (!existing) throw new Error(`Session ${id} not found`);
  const next: Session = { ...existing, ...patch, id: existing.id, createdAt: existing.createdAt };
  await db.sessions.put(next);
  return next;
}

export async function deleteSession(id: string): Promise<void> {
  await db.sessions.delete(id);
}
