# Agent 2 — data-dexie

Single-layer responsibility: local persistence via Dexie 4 (IndexedDB) +
typed CRUD service. No UI, no Ollama, no embedding generation.

## Hard rules

1. The `Session.embedding` field exists but is `number[] | null` —
   Agent 2 only reads/writes it; populating it is Agent 3 + Agent 4's job.
2. Service functions return plain typed objects, not Dexie Tables — UI
   code must never `import { db }` directly.
3. IDs are `crypto.randomUUID()` strings, not auto-increment integers
   (stable across exports/imports later).
4. Dates stored as ISO 8601 strings (sortable, indexable, JSON-safe).
5. All console output through `createLogger("data")`.
6. Tests use `fake-indexeddb` + Vitest's jsdom env — no real browser
   needed.

## Files produced

- `src/types/session.ts` — `Session`, `NewSession` interfaces
- `src/db/devlogDb.ts` — Dexie schema, exported `db` singleton
- `src/services/sessionService.ts` — CRUD façade
- `src/db/__tests__/sessionService.test.ts` — round-trip + filtering tests
- `package.json` adds `fake-indexeddb` + `jsdom` to devDependencies

## Success criterion

```
npx tsc --noEmit && npm test
```

Both exit 0. The new tests cover create/list/get/update/delete,
date-range filtering, tag filtering, and embedding round-trip.
