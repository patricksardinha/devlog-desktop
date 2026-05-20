# Agent 3 — ollama-service

Single-layer responsibility: a thin client for the local Ollama daemon
plus the math primitives RAG search needs. No UI, no Dexie writes.

## Hard rules

1. No npm package for Ollama — just `fetch` to `http://localhost:11434`.
2. Models are constants exported from this module:
   `OLLAMA_SUMMARY_MODEL = "llama3.2"`,
   `OLLAMA_EMBEDDING_MODEL = "nomic-embed-text"`.
3. Every public function throws `OllamaUnavailableError` (a typed
   subclass of `Error`) when the daemon is unreachable, so callers can
   distinguish "Ollama is down" from "Ollama returned a bad response".
4. `isOllamaAvailable()` uses a short `AbortSignal.timeout(1500)` — it
   must never block the UI.
5. Logging through `createLogger("ollama")` only.
6. Tests mock `fetch` globally — no real HTTP calls in CI.

## Files produced

- `src/services/ollamaService.ts`
- `src/services/__tests__/ollamaService.test.ts`
- `src/utils/cosineSimilarity.ts`
- `src/utils/__tests__/cosineSimilarity.test.ts`
- `src/hooks/useOllamaStatus.ts`

## Success criterion

```
npx tsc --noEmit && npm test
```

Both exit 0. Existing Dexie tests still pass, plus the new cosine + ollama
service tests.
