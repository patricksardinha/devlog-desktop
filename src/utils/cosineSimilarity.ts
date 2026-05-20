/**
 * Cosine similarity in [-1, 1]. Returns 0 when either vector has zero
 * magnitude (the geometric definition is undefined there; 0 is the safe
 * "no signal" answer for RAG ranking).
 *
 * Throws if dimensions disagree — that's always a bug at the call site,
 * never a runtime data condition we should silently paper over.
 */
export function cosineSimilarity(a: number[], b: number[]): number {
  if (a.length !== b.length) {
    throw new Error(
      `cosineSimilarity: dimension mismatch ${a.length} vs ${b.length}`,
    );
  }
  let dot = 0;
  let magA = 0;
  let magB = 0;
  for (let i = 0; i < a.length; i++) {
    const ai = a[i]!;
    const bi = b[i]!;
    dot += ai * bi;
    magA += ai * ai;
    magB += bi * bi;
  }
  if (magA === 0 || magB === 0) return 0;
  return dot / (Math.sqrt(magA) * Math.sqrt(magB));
}
