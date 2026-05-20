# Agent 5 — features-rag-export

Single-layer responsibility: replace the three Agent-4 feature stubs
(`weeklySummary`, `semanticSearch`, `exportMarkdown`) with real
implementations. No new routes, no new top-level components.

## Hard rules

1. Replace the stub files in place — do NOT rename or move them. The
   UI's dynamic imports already point to those paths.
2. All Ollama calls bubble `OllamaUnavailableError` up to the page; the
   page already shows the degraded-state banner from Agent 4.
3. Markdown export must work in BOTH runtimes: Tauri (dynamic-imported
   `@tauri-apps/plugin-fs` + `plugin-dialog`, gated by `isTauri()`) AND
   plain browser (Blob + anchor download). No top-level Tauri imports.
4. Top-K is exactly 5 — drop ties below score 0; never return rows
   without an embedding.
5. Logging through `createLogger("features")`.

## Files produced / modified

- `src/features/weeklySummary.ts`  (replaces Agent-4 stub)
- `src/features/semanticSearch.ts` (replaces Agent-4 stub)
- `src/features/exportMarkdown.ts` (replaces Agent-4 stub)
- `src/features/__tests__/weeklySummary.test.ts`
- `src/features/__tests__/semanticSearch.test.ts`
- `src/features/__tests__/exportMarkdown.test.ts`
- `package.json` adds `@tauri-apps/plugin-fs` and `@tauri-apps/plugin-dialog`
  to dependencies (typed but dynamic-imported)

## Success criterion

```
npx tsc --noEmit && npm test && npm run build
```

All three exit 0. Existing 23 tests still pass plus the new feature tests.
