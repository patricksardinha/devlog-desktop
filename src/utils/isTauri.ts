/**
 * Detects whether the frontend is running inside the Tauri runtime.
 * Use this as a guard before any dynamic-imported `@tauri-apps/*` call —
 * the same code paths must also work when served by `vite` in a browser.
 */
export function isTauri(): boolean {
  if (typeof window === "undefined") return false;
  const w = window as unknown as {
    __TAURI_INTERNALS__?: unknown;
    __TAURI__?: unknown;
  };
  return Boolean(w.__TAURI_INTERNALS__ ?? w.__TAURI__);
}
