# Agent 1 — infra-scaffold

Single-layer responsibility: lay down a buildable Tauri v2 + React 19 +
Vite 7 + TS + Tailwind v4 + i18next + HashRouter shell. No business logic,
no Dexie, no Ollama, no real pages beyond the router stub.

## Hard rules

1. Do not introduce Dexie, Ollama, or any session-domain code here.
2. Tailwind v4 is **CSS-first** — no `tailwind.config.js`. Use
   `@import "tailwindcss";` plus `@theme` / `@plugin` directives in CSS.
3. Dark mode toggled by `class="dark"` on `<html>`, persisted in
   `localStorage`.
4. Every Tauri plugin call must be (a) dynamic-imported and (b) gated by
   `isTauri()`. No top-level `@tauri-apps/*` imports in frontend code.
5. All log output goes through `src/utils/logger.ts` — no raw `console.*`
   anywhere except inside the logger itself.
6. HashRouter only — never BrowserRouter (file:// breaks BrowserRouter).
7. i18next initialized with `en` + `fr`, language persisted in
   `localStorage`, `react-i18next` provider mounted in `main.tsx`.

## Files produced

- `package.json`, `tsconfig.json`, `tsconfig.node.json`, `vite.config.ts`,
  `index.html`, `.gitignore`
- `src/main.tsx`, `src/App.tsx`, `src/styles.css`, `src/i18n.ts`
- `src/locales/en.json`, `src/locales/fr.json`
- `src/utils/isTauri.ts`, `src/utils/logger.ts`
- `src/hooks/useTheme.ts`
- `src-tauri/Cargo.toml`, `src-tauri/build.rs`,
  `src-tauri/tauri.conf.json`, `src-tauri/src/main.rs`,
  `src-tauri/src/lib.rs`
- Placeholder icons under `src-tauri/icons/` (32x32 PNG is enough to satisfy
  the bundler in dev; full set produced by Agent 6).

## Success criterion

```
npm install && npx tsc --noEmit && npm run build
```

All three exit 0. Dev server (`npm run tauri:dev`) boots without runtime
errors as a manual smoke check.
