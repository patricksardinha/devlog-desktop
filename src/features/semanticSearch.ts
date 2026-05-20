import { listSessions } from "../services/sessionService";
import { generateEmbedding } from "../services/ollamaService";
import { cosineSimilarity } from "../utils/cosineSimilarity";
import type { Session } from "../types/session";
import { createLogger } from "../utils/logger";

const log = createLogger("features");

const TOP_K = 5;

export interface SearchHit {
  session: Session;
  score: number;
}

/**
 * Pure ranking step — exported so tests can pin the input rather than
 * mocking the network. Sessions without an embedding are excluded
 * (RAG can't rank what it can't measure).
 */
export function rankByCosine(
  queryEmbedding: number[],
  sessions: Session[],
  topK: number = TOP_K,
): SearchHit[] {
  const scored: SearchHit[] = [];
  for (const session of sessions) {
    if (!session.embedding) continue;
    if (session.embedding.length !== queryEmbedding.length) continue;
    const score = cosineSimilarity(queryEmbedding, session.embedding);
    if (score <= 0) continue;
    scored.push({ session, score });
  }
  scored.sort((a, b) => b.score - a.score);
  return scored.slice(0, topK);
}

export async function semanticSearch(query: string): Promise<SearchHit[]> {
  const trimmed = query.trim();
  if (!trimmed) return [];
  const queryEmbedding = await generateEmbedding(trimmed);
  const sessions = await listSessions();
  const hits = rankByCosine(queryEmbedding, sessions);
  log.debug("semantic search", trimmed, "→", hits.length, "hits");
  return hits;
}
