import { createLogger } from "../utils/logger";

const log = createLogger("ollama");

export const OLLAMA_BASE_URL = "http://localhost:11434";
export const OLLAMA_SUMMARY_MODEL = "llama3.2";
export const OLLAMA_EMBEDDING_MODEL = "nomic-embed-text";

/** Thrown when the Ollama daemon can't be reached. UI uses this to switch
 *  to the degraded path (session logging still works without summaries /
 *  search). */
export class OllamaUnavailableError extends Error {
  constructor(message = "Ollama is not reachable at " + OLLAMA_BASE_URL) {
    super(message);
    this.name = "OllamaUnavailableError";
  }
}

async function safeFetch(
  url: string,
  init: RequestInit & { timeoutMs?: number } = {},
): Promise<Response> {
  const { timeoutMs = 30_000, ...rest } = init;
  try {
    return await fetch(url, {
      ...rest,
      signal: rest.signal ?? AbortSignal.timeout(timeoutMs),
    });
  } catch (err) {
    log.warn("fetch failed", url, err);
    throw new OllamaUnavailableError();
  }
}

/** Cheap, fast health check. Returns false on any error or non-2xx. */
export async function isOllamaAvailable(): Promise<boolean> {
  try {
    const res = await fetch(`${OLLAMA_BASE_URL}/api/tags`, {
      signal: AbortSignal.timeout(1500),
    });
    return res.ok;
  } catch {
    return false;
  }
}

interface GenerateResponse {
  response?: string;
  error?: string;
}

export async function generateSummary(prompt: string): Promise<string> {
  const res = await safeFetch(`${OLLAMA_BASE_URL}/api/generate`, {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({
      model: OLLAMA_SUMMARY_MODEL,
      prompt,
      stream: false,
    }),
    timeoutMs: 120_000,
  });
  if (!res.ok) {
    throw new Error(`Ollama generate failed: ${res.status} ${res.statusText}`);
  }
  const data = (await res.json()) as GenerateResponse;
  if (data.error) throw new Error(`Ollama error: ${data.error}`);
  return (data.response ?? "").trim();
}

interface EmbeddingsResponse {
  embedding?: number[];
  error?: string;
}

export async function generateEmbedding(text: string): Promise<number[]> {
  const res = await safeFetch(`${OLLAMA_BASE_URL}/api/embeddings`, {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({
      model: OLLAMA_EMBEDDING_MODEL,
      prompt: text,
    }),
    timeoutMs: 60_000,
  });
  if (!res.ok) {
    throw new Error(`Ollama embeddings failed: ${res.status} ${res.statusText}`);
  }
  const data = (await res.json()) as EmbeddingsResponse;
  if (data.error) throw new Error(`Ollama error: ${data.error}`);
  if (!Array.isArray(data.embedding) || data.embedding.length === 0) {
    throw new Error("Ollama returned an empty embedding");
  }
  return data.embedding;
}
