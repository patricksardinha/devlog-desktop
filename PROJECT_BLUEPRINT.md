# DevLog Desktop — Project Blueprint

## Goal

A desktop app where developers log their work sessions as they go.
At the end of the week it generates a summary ready to paste into a standup
or a report. Sessions can be searched in natural language across the full history.
Everything stays local — no cloud, no account, no data leaving the machine.

## Features

- **Session logging**: create a session with a title, duration, description
  of what was worked on, and any blockers encountered
- **Session list**: view all past sessions, filter by date or project tag
- **Weekly summary**: automatically generate a readable summary of the week's
  sessions, ready to copy-paste for a standup or weekly report
- **Natural language search**: search across all past sessions using plain
  language (e.g. "when did I work on auth?" or "what blocked me last week?")
  powered by local embeddings — no API key required
- **Export**: export a summary or session list as a markdown file
- **Dark/light theme**: toggle between dark and light mode, persisted locally
- **Minimal UI**: clean, distraction-free interface focused on fast input

## Tech constraints

- Desktop app — Tauri v2 (Windows first, then macOS)
- All data stays local — no Supabase, no auth, no cloud sync
- React 19 + TypeScript + Vite 7
- Tailwind CSS v4 (CSS-first, no config file)
- Dexie 4 (IndexedDB) for local storage of sessions and embeddings
- Ollama for local AI — summaries and embeddings run on the user's machine
  - Model for summaries   : llama3.2
  - Model for embeddings  : nomic-embed-text
  - Ollama must be running locally (localhost:11434)
  - If Ollama is not running, the app must degrade gracefully
    (summaries and search are disabled, session logging still works)
- i18n: English and French (i18next)
- No authentication — the app opens directly to the main screen

## Architecture notes

- No Supabase — remove auth entirely, no ProtectedRoute, no bypass mode
- RAG implementation:
    - On session save: generate embedding via Ollama nomic-embed-text
    - Store embedding as JSON array in Dexie alongside the session
    - On search: generate embedding for the query, compute cosine similarity
      against all stored embeddings, return top 5 results
- Ollama client: a small service file (src/services/ollamaService.ts)
  that wraps fetch calls to localhost:11434 — no npm package needed
- Export: use Tauri fs plugin to write markdown files to the user's chosen path
- The app uses HashRouter (required for Tauri file:// protocol)
- Auto-updater: include Tauri updater plugin for future releases
- CI/CD: GitHub Actions — build and release NSIS + MSI installers on tag v*
- Two GitHub repos:
    - private: devlog-desktop (source code)
    - public : devlog-desktop-releases (installers + latest.json)
