# AGENT_WORKFLOW.md — devlog-desktop

> Decomposition produced during Phase 0 from PROJECT_BLUEPRINT.md.
> Six specialized agents, ordered by dependency. Each agent has a single
> coherent layer, a runnable success criterion, and an explicit out-of-scope
> list to prevent leakage.

---

## Agent 1 — Infra & Configuration

**Slug:** `infra-scaffold`
**Layer:** Project bootstrap, build toolchain, theming + i18n shells.

**Scope / deliverables**
- Scaffold a Tauri v2 project at the repo root (`src-tauri/` + Vite frontend).
- React 19 + TypeScript + Vite 7 frontend wired into Tauri.
- Tailwind CSS v4 in CSS-first mode (no `tailwind.config.js`); single
  entry `src/styles.css` with `@import "tailwindcss";`.
- `package.json` scripts match `CLAUDE.md`: `tauri:dev`, `tauri:build`,
  `dev`, `test`, `tsc --noEmit`.
- HashRouter mounted at app root (file:// compatibility).
- Theme toggle infrastructure: `useTheme` hook, `dark`/`light` persisted in
  `localStorage`, Tailwind `dark:` variants enabled via `class` strategy.
- i18next configured with `en` and `fr` resource files, default `en`,
  language persisted in `localStorage`.
- `isTauri()` helper in `src/utils/` (used by every later plugin call).
- Centralized logger in `src/utils/logger.ts` (no raw `console.*` elsewhere).
- `.gitignore` for `node_modules/`, `dist/`, `src-tauri/target/`.

**Out of scope**
- No Dexie code, no Ollama code, no real pages/components beyond a stub
  `App.tsx` that renders the router + theme + i18n providers.
- No CI workflow yet.

**Success criterion**
```
npm install && npx tsc --noEmit && npm run build
```
All three must exit 0. The dev server (`npm run tauri:dev`) must also start
without runtime errors (manual smoke check by the agent).

---

## Agent 2 — Data Layer (Dexie / IndexedDB)

**Slug:** `data-dexie`
**Layer:** Local persistence + typed session service.

**Scope / deliverables**
- Dexie 4 database `src/db/devlogDb.ts` with `sessions` table:
  `id` (uuid string, primary), `title`, `durationMinutes`, `description`,
  `blockers`, `projectTag`, `createdAt` (ISO string), `embedding`
  (`number[] | null`, populated later by Agent 3).
- Indexes on `createdAt` and `projectTag`.
- Service `src/services/sessionService.ts` with:
  `createSession`, `listSessions`, `listSessionsBetween(from, to)`,
  `listSessionsByTag(tag)`, `getSession(id)`, `updateSession`, `deleteSession`.
- Strongly typed `Session` and `NewSession` interfaces in `src/types/session.ts`.
- Unit tests under `src/db/__tests__/` using Vitest + `fake-indexeddb`:
  CRUD round-trip, date-range filtering, tag filtering, embedding read/write.

**Out of scope**
- No UI. No Ollama. No embedding computation — only storing/reading the
  field is exercised here.

**Success criterion**
```
npx tsc --noEmit && npm test
```
Both exit 0. Test suite includes the new Dexie tests and they all pass.

---

## Agent 3 — Ollama Integration & RAG primitives

**Slug:** `ollama-service`
**Layer:** Local AI client + math primitives. No UI.

**Scope / deliverables**
- `src/services/ollamaService.ts` wrapping `fetch` to `http://localhost:11434`:
  - `isOllamaAvailable(): Promise<boolean>` (GET `/api/tags` with timeout).
  - `generateSummary(prompt: string): Promise<string>` (POST `/api/generate`,
    model `llama3.2`, `stream: false`).
  - `generateEmbedding(text: string): Promise<number[]>` (POST `/api/embeddings`,
    model `nomic-embed-text`).
  - All functions throw a typed `OllamaUnavailableError` when the daemon
    is unreachable so callers can degrade gracefully.
- `src/utils/cosineSimilarity.ts` — pure function, fully unit-tested.
- `src/hooks/useOllamaStatus.ts` — polls `isOllamaAvailable` every 30s,
  exposes `{ available, lastCheckedAt }`.
- Unit tests for cosine similarity (orthogonal, identical, opposite, zero
  vectors) and for the service (mocked `fetch`).

**Out of scope**
- No UI integration. No actual embedding stored in Dexie yet — that
  happens when Agent 4 wires the session form to call `generateEmbedding`.

**Success criterion**
```
npx tsc --noEmit && npm test
```
Both exit 0. New tests for cosine + ollama service mocks all pass.

---

## Agent 4 — UI & Pages

**Slug:** `ui-pages`
**Layer:** React components, routing, screens, full styling, full i18n strings.

**Scope / deliverables**
- Routes (HashRouter): `/` (sessions log), `/summary` (weekly summary),
  `/search` (natural language search), `/settings` (theme + language).
- Components in `src/components/`:
  `SessionForm`, `SessionList`, `SessionRow`, `DateRangeFilter`,
  `TagFilter`, `ThemeToggle`, `LanguageSwitch`, `OllamaStatusBadge`,
  `EmptyState`, `Layout` (header + nav).
- `SessionForm` calls `sessionService.createSession`. When Ollama is
  available, it also calls `generateEmbedding` and stores the vector;
  when not, the session is saved without an embedding and a small badge
  warns the user.
- Tailwind v4 utility classes throughout, dark mode honored on every screen.
- Full English + French translations for every visible string — no
  hard-coded literals in JSX.
- All Tauri plugin imports inside these components are dynamic
  (`const { open } = await import('@tauri-apps/plugin-dialog')`) and
  gated by `isTauri()`, with a browser fallback path.

**Out of scope**
- Weekly summary generation logic, RAG search logic, markdown export —
  those are Agent 5. This agent wires the routes and disabled-state UI
  for those screens, but the heavy logic lives in Agent 5.
- No CI workflow.

**Success criterion**
```
npx tsc --noEmit && npm run build
```
Both exit 0. Manual smoke check: `npm run tauri:dev` boots and every
route renders without console errors in both light and dark mode.

---

## Agent 5 — Advanced Features (Summary, Search, Export)

**Slug:** `features-rag-export`
**Layer:** Weekly summary, natural-language RAG search, markdown export.

**Scope / deliverables**
- `src/features/weeklySummary.ts`:
  - Groups the past 7 days of sessions, builds a structured prompt,
    calls `ollamaService.generateSummary`, returns markdown.
  - Renders inside `/summary` with copy-to-clipboard.
- `src/features/semanticSearch.ts`:
  - Embeds the query via `generateEmbedding`, computes cosine similarity
    against every stored session's embedding, returns the top 5.
  - Renders inside `/search` with highlighted snippets.
- `src/features/exportMarkdown.ts`:
  - Dynamic-imports `@tauri-apps/plugin-fs` + `@tauri-apps/plugin-dialog`,
    gated by `isTauri()`. In a browser, falls back to `Blob` + `<a download>`.
  - Two entry points: export current summary, export filtered session list.
- Graceful degradation: when `isOllamaAvailable()` returns false, the
  summary and search screens show a clear "Ollama is not running" state
  and disable their primary actions (already stubbed by Agent 4 — this
  agent fills the logic).
- Unit tests: prompt-builder snapshot test, top-K ranking test with a
  fixed embedding fixture, export filename formatting test.

**Out of scope**
- No new routes, no new top-level components beyond what Agent 4 stubbed.
- No installer, no auto-updater wiring.

**Success criterion**
```
npx tsc --noEmit && npm test && npm run build
```
All three exit 0. Manual smoke check on `/summary` and `/search` with
Ollama running, plus on `/search` with Ollama stopped (must show the
degraded state, not crash).

---

## Agent 6 — Build, Release & Auto-updater

**Slug:** `build-release`
**Layer:** Packaging, CI/CD, two-repo release pipeline, updater plugin.

**Scope / deliverables**
- Tauri updater plugin enabled in `src-tauri/tauri.conf.json`, endpoint
  pointing at `https://github.com/<owner>/devlog-desktop-releases/releases/latest/download/latest.json`.
- Signing keys: documented in `BUILD.md` (key generation, where to set
  `TAURI_SIGNING_PRIVATE_KEY` in GitHub Actions secrets) — do NOT commit
  any private key.
- `.github/workflows/release.yml`:
  - Triggers on push of tag `v*`.
  - Builds Windows NSIS + MSI installers on `windows-latest`.
  - Generates the signed `latest.json`.
  - Pushes installers + `latest.json` to the public
    `devlog-desktop-releases` repo via a deploy key or `GH_PAT` secret.
- `.github/workflows/ci.yml`: on every PR runs
  `npx tsc --noEmit && npm test && npm run build`.
- `BUILD.md` describing local + CI build, the two-repo layout, and how
  to cut a release.

**Out of scope**
- No new product features.
- macOS build pipeline (blueprint says "Windows first, then macOS" — leave
  a TODO comment in the workflow with the matrix entry commented out).

**Success criterion**
```
npm run tauri:build
```
Exits 0 and produces an `.msi` and an `.exe` (NSIS) under
`src-tauri/target/release/bundle/`. `actionlint` (or equivalent) finds
no syntax errors in the workflow files.

---

## Dependency Graph

```
1 infra-scaffold
        ↓
2 data-dexie
        ↓
3 ollama-service
        ↓
4 ui-pages          (depends on 1, 2, 3)
        ↓
5 features-rag-export   (depends on 2, 3, 4)
        ↓
6 build-release
```

No agent may start before its predecessors' success criteria pass.
