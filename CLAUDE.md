# CLAUDE.md — Tauri Project

## Stack
- Framework : Tauri (Rust + TypeScript frontend)
- Language  : Rust (backend) + TypeScript (frontend)
- Build     : Cargo + Vite

## Commands
- `npm run tauri:dev`   — development (hot reload)
- `npm run tauri:build` — production bundle
- `npm run dev`         — frontend only
- `npx tsc --noEmit`   — type check
- `npm test`            — run tests

## Structure
src/            ← frontend (TypeScript)
  components/
  utils/
src-tauri/      ← Rust backend
  src/
    main.rs     ← Tauri entry point
    commands.rs ← Tauri commands (IPC)
  tauri.conf.json

> A PROJECT_BLUEPRINT.md is present — Claude Code will read it during Phase 0.

## Conventions
1. IPC commands defined in `src-tauri/src/commands.rs`
2. Frontend invokes via `@tauri-apps/api/tauri`
3. No direct filesystem access from frontend
4. All console output goes through a centralized logger
5. Always use `isTauri()` before any Tauri plugin call
6. All Tauri plugin imports must be dynamic (never top-level)
7. Every Tauri plugin call must have a browser fallback
