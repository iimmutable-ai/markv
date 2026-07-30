use tauri::{AppHandle, Manager};
use rusqlite::params;

pub fn get_db_path(app_handle: &AppHandle) -> String {
    let app_dir = app_handle.path().app_data_dir().unwrap_or_default();
    // Ensure directory exists
    std::fs::create_dir_all(&app_dir).ok();
    format!("{}/markv.db", app_dir.display())
}

pub async fn init_database(app_handle: &AppHandle) -> Result<(), String> {
    let db_path = get_db_path(app_handle);
    let conn = rusqlite::Connection::open(&db_path).map_err(|e| e.to_string())?;

    conn.execute(
        "CREATE TABLE IF NOT EXISTS notes (
            id TEXT PRIMARY KEY,
            file_path TEXT NOT NULL,
            section_id TEXT NOT NULL,
            content TEXT NOT NULL,
            created_at TEXT NOT NULL,
            updated_at TEXT NOT NULL
        )",
        [],
    ).map_err(|e| e.to_string())?;

    // Create index for faster lookups
    conn.execute(
        "CREATE INDEX IF NOT EXISTS idx_notes_file_path ON notes(file_path)",
        [],
    ).map_err(|e| e.to_string())?;

    conn.execute(
        "CREATE INDEX IF NOT EXISTS idx_notes_section_id ON notes(section_id)",
        [],
    ).map_err(|e| e.to_string())?;

    Ok(())
}
