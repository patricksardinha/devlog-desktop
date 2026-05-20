# Agent 4 — ui-pages

Single-layer responsibility: React UI surface. Routes, components, full
EN/FR strings, dark-mode-correct styling, and the wiring that turns
service calls (Agents 2 + 3) into a usable app.

## Hard rules

1. No new business logic — the weekly-summary algorithm, RAG ranking, and
   markdown export remain Agent 5's job. This agent ships the pages and
   the disabled-state UI; Agent 5 fills the action handlers.
2. No `import` from `@tauri-apps/*` at module top level. Every plugin
   call is `await import("@tauri-apps/plugin-…")` inside an
   `if (isTauri())` branch.
3. No hard-coded user-visible strings — everything goes through
   `useTranslation` + the locales JSON.
4. Dark mode: every screen must look correct with `class="dark"` on
   `<html>`. No raw `text-black` / `bg-white` without a `dark:` partner.
5. Components are presentational where possible — they take props, not
   global state. Service calls happen in pages, not components.
6. Logging via `createLogger("ui")` only.

## Files produced

Components (`src/components/`):
- `Layout.tsx` — header + nav + theme/lang/Ollama controls
- `ThemeToggle.tsx`
- `LanguageSwitch.tsx`
- `OllamaStatusBadge.tsx`
- `EmptyState.tsx`
- `SessionForm.tsx`
- `SessionList.tsx`
- `SessionRow.tsx`
- `DateRangeFilter.tsx`
- `TagFilter.tsx`

Pages (`src/pages/`):
- `SessionsPage.tsx` (form + filtered list)
- `SummaryPage.tsx` (Ollama-gated, action handler stubbed)
- `SearchPage.tsx` (Ollama-gated, action handler stubbed)
- `SettingsPage.tsx` (theme + language)

Updated:
- `src/App.tsx` — wires Layout + page components into the HashRouter
- `src/locales/en.json` + `src/locales/fr.json` — full string set

## Success criterion

```
npx tsc --noEmit && npm run build
```

Both exit 0. Manual smoke check: `npm run tauri:dev` boots, every route
renders in light + dark, language switch updates strings live.
