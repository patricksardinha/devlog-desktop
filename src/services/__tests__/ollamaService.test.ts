import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import {
  generateEmbedding,
  generateSummary,
  isOllamaAvailable,
  OllamaUnavailableError,
  OLLAMA_BASE_URL,
} from "../ollamaService";

function jsonResponse(body: unknown, init: { status?: number } = {}): Response {
  return new Response(JSON.stringify(body), {
    status: init.status ?? 200,
    headers: { "content-type": "application/json" },
  });
}

describe("ollamaService", () => {
  const fetchSpy = vi.spyOn(globalThis, "fetch");

  beforeEach(() => {
    fetchSpy.mockReset();
  });

  afterEach(() => {
    fetchSpy.mockReset();
  });

  describe("isOllamaAvailable", () => {
    it("returns true on a 200 from /api/tags", async () => {
      fetchSpy.mockResolvedValueOnce(jsonResponse({ models: [] }));
      expect(await isOllamaAvailable()).toBe(true);
      expect(fetchSpy).toHaveBeenCalledWith(
        `${OLLAMA_BASE_URL}/api/tags`,
        expect.objectContaining({ signal: expect.any(AbortSignal) }),
      );
    });

    it("returns false when fetch rejects (daemon down)", async () => {
      fetchSpy.mockRejectedValueOnce(new TypeError("connection refused"));
      expect(await isOllamaAvailable()).toBe(false);
    });

    it("returns false on a non-2xx response", async () => {
      fetchSpy.mockResolvedValueOnce(jsonResponse({}, { status: 500 }));
      expect(await isOllamaAvailable()).toBe(false);
    });
  });

  describe("generateSummary", () => {
    it("posts to /api/generate and returns the trimmed response", async () => {
      fetchSpy.mockResolvedValueOnce(
        jsonResponse({ response: "  this week you shipped X.  " }),
      );
      const out = await generateSummary("recap");
      expect(out).toBe("this week you shipped X.");
      const [url, init] = fetchSpy.mock.calls[0] ?? [];
      expect(url).toBe(`${OLLAMA_BASE_URL}/api/generate`);
      expect(init).toMatchObject({ method: "POST" });
      const body = JSON.parse((init as RequestInit).body as string);
      expect(body).toMatchObject({
        model: "llama3.2",
        prompt: "recap",
        stream: false,
      });
    });

    it("throws OllamaUnavailableError when fetch rejects", async () => {
      fetchSpy.mockRejectedValueOnce(new TypeError("network"));
      await expect(generateSummary("x")).rejects.toBeInstanceOf(
        OllamaUnavailableError,
      );
    });

    it("throws a non-OllamaUnavailableError on a non-2xx response", async () => {
      fetchSpy.mockResolvedValueOnce(jsonResponse({}, { status: 500 }));
      await expect(generateSummary("x")).rejects.toThrow(/Ollama generate failed: 500/);
    });
  });

  describe("generateEmbedding", () => {
    it("returns the embedding array on success", async () => {
      const vec = [0.1, -0.2, 0.3];
      fetchSpy.mockResolvedValueOnce(jsonResponse({ embedding: vec }));
      expect(await generateEmbedding("hello")).toEqual(vec);
      const [url, init] = fetchSpy.mock.calls[0] ?? [];
      expect(url).toBe(`${OLLAMA_BASE_URL}/api/embeddings`);
      const body = JSON.parse((init as RequestInit).body as string);
      expect(body).toMatchObject({
        model: "nomic-embed-text",
        prompt: "hello",
      });
    });

    it("throws when the daemon returns an empty embedding", async () => {
      fetchSpy.mockResolvedValueOnce(jsonResponse({ embedding: [] }));
      await expect(generateEmbedding("x")).rejects.toThrow(/empty embedding/);
    });

    it("throws OllamaUnavailableError when fetch rejects", async () => {
      fetchSpy.mockRejectedValueOnce(new TypeError("network"));
      await expect(generateEmbedding("x")).rejects.toBeInstanceOf(
        OllamaUnavailableError,
      );
    });
  });
});
