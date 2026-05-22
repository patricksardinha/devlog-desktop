# DevLog Desktop

> A **local-first** desktop journal for developers. Log your work sessions,
> generate weekly recaps for standups, and search your history in plain
> language — all on your machine, no cloud, no account.

[![Built with AgentKit](https://img.shields.io/badge/built%20with-AgentKit-7C3AED?style=flat&labelColor=1F2937)](https://github.com/patricksardinha/agentkit-cli)
[![CI](https://github.com/patricksardinha/devlog-desktop/actions/workflows/ci.yml/badge.svg)](.github/workflows/ci.yml)
[![Release](https://github.com/patricksardinha/devlog-desktop/actions/workflows/release.yml/badge.svg)](.github/workflows/release.yml)
![Platform](https://img.shields.io/badge/platform-Windows-blue)
![Tauri](https://img.shields.io/badge/Tauri-2.x-24C8DB?logo=tauri)
![React](https://img.shields.io/badge/React-19-61DAFB?logo=react)

---

## Why DevLog Desktop?

Most developer journals are either too heavy (full PM tools) or too
ephemeral (a `notes.txt` you never re-read). DevLog Desktop sits in the
middle:

- **Fast input** — log a session in seconds while context is fresh.
- **Local-first** — every byte stays in your IndexedDB. No telemetry,
  no account, no network calls except to your own Ollama daemon.
- **AI when you want it, none when you don't** — summaries and natural
  language search use a local LLM through [Ollama](https://ollama.com).
  Logging works fine without it.

---

## Features

- ✅ **Session logging** — title, duration, description, blockers,
  project tag
- ✅ **Session list** — chronological view with date-range and tag
  filters
- ✅ **Weekly summary** — one-click recap of the last 7 days, ready to
  paste into a standup
- ✅ **Natural language search** — _"when did I work on auth?"_,
  _"what blocked me last week?"_ — powered by local embeddings
- ✅ **Markdown export** — save summaries or session lists to disk via
  the native file dialog (browser fallback included)
- ✅ **Dark / light theme** — toggled in-app, persisted locally
- ✅ **i18n** — English and French, language persisted locally
- ✅ **Auto-updater ready** — Tauri updater plugin wired against a
  public releases feed (see [BUILD.md](BUILD.md))
- ✅ **Graceful degradation** — if Ollama isn't running, logging still
  works; only summaries and search are disabled

---

## Quick start

### Install

Grab the latest installer from the [releases page](https://github.com/patricksardinha/devlog-desktop-releases/releases/latest):

- `DevLog Desktop_x.y.z_x64_en-US.msi` — Windows MSI
- `DevLog Desktop_x.y.z_x64-setup.exe` — Windows NSIS

Both are signed by the release pipeline. macOS support is on the
roadmap.

### Enable AI features (optional, recommended)

Summaries and semantic search need a local Ollama daemon and two small
models:

```powershell
# 1. Install Ollama from https://ollama.com/download
# 2. Pull the models DevLog uses
ollama pull llama3.2          # ~2 GB — used for summaries
ollama pull nomic-embed-text  # ~270 MB — used for embeddings

# 3. Start the daemon (Ollama installer registers it as a service on Windows;
#    you can also run it manually)
ollama serve
```

Open DevLog Desktop — the **Ollama ready** badge in the header turns
green when the daemon is reachable on `localhost:11434`.

---

## Build from source

### Prerequisites

| Tool | Version |
|------|---------|
| Node.js | 20+ (tested on 24) |
| npm | 10+ |
| Rust | 1.77+ (stable) |
| Cargo | matches Rust |

On Windows you also need the [WebView2 runtime](https://developer.microsoft.com/en-us/microsoft-edge/webview2/)
(pre-installed on Windows 11) and the [MSVC build tools](https://visualstudio.microsoft.com/visual-cpp-build-tools/).

### Commands

```powershell
# Clone and install
git clone https://github.com/patricksardinha/devlog-desktop.git
cd devlog-desktop
npm install

# Frontend dev server (browser-only, no Tauri runtime)
npm run dev

# Full app in dev mode (hot reload + Tauri shell)
npm run tauri:dev

# Production build (frontend bundle)
npm run build

# Production build (full app + MSI + NSIS installers)
npm run tauri:build

# Type check
npx tsc --noEmit

# Tests
npm test
```

---

## Project layout

```
devlog-desktop/
├── src/                          ← React 19 + TS frontend
│   ├── components/               ← Presentational components
│   ├── pages/                    ← Route-level screens
│   ├── features/                 ← Weekly summary, RAG search, export
│   ├── services/                 ← sessionService, ollamaService
│   ├── db/                       ← Dexie schema
│   ├── hooks/                    ← useTheme, useOllamaStatus
│   ├── utils/                    ← isTauri, logger, cosineSimilarity
│   ├── locales/                  ← en.json, fr.json
│   └── types/                    ← Shared TS types
├── src-tauri/                    ← Rust backend
│   ├── src/
│   │   ├── main.rs               ← Tauri entry point
│   │   ├── lib.rs                ← Builder + plugin registration
│   │   └── commands.rs           ← IPC commands
│   ├── icons/                    ← Generated app icons
│   ├── Cargo.toml
│   └── tauri.conf.json
├── agents/                       ← Agent specs (AgentKit)
├── .github/workflows/            ← CI + release pipelines
├── AGENT_WORKFLOW.md             ← Six-agent decomposition
├── PROJECT_BLUEPRINT.md          ← Original spec
├── BUILD.md                      ← Release engineering guide
└── CLAUDE.md                     ← Codebase conventions
```

---

## Architecture

### Local-first, by construction

Sessions, embeddings, theme preference, and language preference all live
in IndexedDB (via Dexie 4) and `localStorage`. The only network call the
app makes is to `localhost:11434` for Ollama — and only when AI features
are invoked.

### Session shape

```ts
// src/types/session.ts
export interface Session {
  id: string;                  // crypto.randomUUID()
  title: string;
  durationMinutes: number;
  description: string;
  blockers: string;
  projectTag: string;
  createdAt: string;           // ISO 8601 — sortable, indexable
  embedding: number[] | null;  // null if logged offline
}
```

### Ollama client (no npm package needed)

The whole client is a thin `fetch` wrapper. Functions throw
`OllamaUnavailableError` when the daemon is unreachable so callers can
switch to the degraded path:

```ts
// src/services/ollamaService.ts (excerpt)
import { generateEmbedding, OllamaUnavailableError } from "./ollamaService";

try {
  const vector = await generateEmbedding("Refactored login flow");
  // → number[] from nomic-embed-text
} catch (err) {
  if (err instanceof OllamaUnavailableError) {
    // Save the session without an embedding; user keeps working.
  } else {
    throw err;
  }
}
```

### RAG search

On save, each session is embedded with `nomic-embed-text` and stored
alongside the row. On search, the query is embedded and cosine-similarity
is computed against every stored vector. Top-5 hits are returned.

```ts
// src/features/semanticSearch.ts (excerpt)
export function rankByCosine(
  queryEmbedding: number[],
  sessions: Session[],
  topK = 5,
): SearchHit[] {
  return sessions
    .filter((s) => s.embedding && s.embedding.length === queryEmbedding.length)
    .map((s) => ({ session: s, score: cosineSimilarity(queryEmbedding, s.embedding!) }))
    .filter((h) => h.score > 0)
    .sort((a, b) => b.score - a.score)
    .slice(0, topK);
}
```

### IPC commands (Rust → TS)

Per the [CLAUDE.md](CLAUDE.md) convention, all IPC handlers live in
`src-tauri/src/commands.rs` and are invoked from TS via
`@tauri-apps/api/core`:

```rust
// src-tauri/src/commands.rs
#[tauri::command]
pub fn ping() -> &'static str {
    "pong"
}
```

```ts
// Calling from the frontend, with browser fallback
import { isTauri } from "./utils/isTauri";

if (isTauri()) {
  const { invoke } = await import("@tauri-apps/api/core");
  const reply = await invoke<string>("ping");
}
```

**Rule of thumb**: every `@tauri-apps/*` import is dynamic and gated by
`isTauri()`. This keeps the frontend usable in a plain browser (for
fast iteration and tests) and means missing plugins never crash the
bundle.

### Markdown export

`exportMarkdown` picks its strategy at runtime:

```ts
// src/features/exportMarkdown.ts
export async function exportMarkdown(name: string, content: string) {
  if (isTauri()) {
    const { save } = await import("@tauri-apps/plugin-dialog");
    const { writeTextFile } = await import("@tauri-apps/plugin-fs");
    const target = await save({ defaultPath: name, filters: [{ name: "Markdown", extensions: ["md"] }] });
    if (target) await writeTextFile(target, content);
  } else {
    // Browser fallback: Blob + <a download>
  }
}
```

### Internationalization

i18n strings live in [`src/locales/en.json`](src/locales/en.json) and
[`src/locales/fr.json`](src/locales/fr.json). No raw user-visible strings
in JSX:

```tsx
import { useTranslation } from "react-i18next";

function SessionsHeader() {
  const { t } = useTranslation();
  return <h2>{t("sessions.listHeading")}</h2>;
}
```

Adding a new locale: drop `xx.json` next to the existing files, register
it in `src/i18n.ts`, and add the option to `LanguageSwitch`.

---

## Testing

The project ships **37 tests across 6 files**, run with Vitest. The Dexie
tests use [`fake-indexeddb`](https://github.com/dumbmatter/fakeIndexedDB)
so no real browser is needed; Ollama tests mock `fetch` globally.

```powershell
npm test            # one shot
npm run test:watch  # watch mode
```

Sample run:

```
✓ src/utils/__tests__/cosineSimilarity.test.ts   (6)
✓ src/services/__tests__/ollamaService.test.ts   (9)
✓ src/db/__tests__/sessionService.test.ts        (8)
✓ src/features/__tests__/weeklySummary.test.ts   (4)
✓ src/features/__tests__/semanticSearch.test.ts  (5)
✓ src/features/__tests__/exportMarkdown.test.ts  (5)

Test Files  6 passed (6)
Tests       37 passed (37)
```

---

## Releases

Releases follow a **two-repo model**:

| Role | Repo |
|------|------|
| Source (private) | `devlog-desktop` |
| Installers + updater feed (public) | `devlog-desktop-releases` |

Tag-driven: pushing `vX.Y.Z` triggers the `release.yml` workflow, which
builds + signs the Windows installers, generates `latest.json` for the
Tauri auto-updater, and publishes everything to the public releases
repo.

The signing key, GitHub PAT, and one-time activation steps are
documented in [BUILD.md](BUILD.md).

---

## Roadmap

- [x] Windows MSI + NSIS installers
- [x] Tauri auto-updater plumbing (activation deferred to first signed release)
- [ ] macOS `.dmg` + universal binary
- [ ] Linux `.AppImage`
- [ ] Session edit (currently: create + delete only)
- [ ] Markdown rendering for the summary preview
- [ ] Per-tag weekly summaries
- [ ] Backup / restore (JSON dump of the IndexedDB store)

---

## Contributing

This repo was scaffolded with [**AgentKit**](https://github.com/patricksardinha/agentkit-cli) —
a small CLI that decomposes a project blueprint into a sequence of
specialized agents, each owning a single layer with its own success
criterion. The result is a codebase laid out around six agents that any
contributor (or AI assistant) can follow:

1. Read [CLAUDE.md](CLAUDE.md) for codebase conventions
2. Read [AGENT_WORKFLOW.md](AGENT_WORKFLOW.md) for the layer ownership
3. Stick to the layer you're touching — see each agent's
   `agents/agent-N-*/skills.md` for hard rules

Before opening a PR:

```powershell
npx tsc --noEmit
npm test
npm run build
```

All three must exit 0 — CI enforces the same gate.

---

## Stack

- [Tauri 2](https://tauri.app) — Rust desktop shell
- [React 19](https://react.dev) + [TypeScript 5](https://www.typescriptlang.org)
- [Vite 7](https://vite.dev)
- [Tailwind CSS 4](https://tailwindcss.com) (CSS-first, no config file)
- [Dexie 4](https://dexie.org) — IndexedDB wrapper
- [Ollama](https://ollama.com) — local LLM runtime (`llama3.2` + `nomic-embed-text`)
- [i18next](https://www.i18next.com) — locales + detection
- [Vitest 3](https://vitest.dev) + [fake-indexeddb](https://github.com/dumbmatter/fakeIndexedDB)

---

## License

Released under the [MIT License](LICENSE). © 2026 Patrick Sardinha.
