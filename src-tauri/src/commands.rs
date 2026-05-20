/// Health-check IPC command. Later agents add real commands here per the
/// CLAUDE.md convention: all IPC defined in this file, frontend invokes
/// via `@tauri-apps/api/core`.
#[tauri::command]
pub fn ping() -> &'static str {
    "pong"
}
