use tauri::{AppHandle, State};
use tauri::Manager;
use rusqlite::params;
use crate::models::note::Note;

fn get_db_path(app_handle: &AppHandle) -> String {
    let app_dir = app_handle.path().app_data_dir().unwrap_or_default();
    format!("{}/markv.db", app_dir.display())
}

#[tauri::command]
pub async fn get_notes(
    app_handle: AppHandle,
    file_path: String,
) -> Result<Vec<Note>, String> {
    let db_path = get_db_path(&app_handle);
    let conn = rusqlite::Connection::open(&db_path).map_err(|e| e.to_string())?;

    let mut stmt = conn
        .prepare("SELECT id, file_path, section_id, content, created_at, updated_at FROM notes WHERE file_path = ?1 ORDER BY created_at ASC")
        .map_err(|e| e.to_string())?;

    let notes = stmt
        .query_map(params![file_path], |row| {
            Ok(Note {
                id: row.get(0)?,
                file_path: row.get(1)?,
                section_id: row.get(2)?,
                content: row.get(3)?,
                created_at: row.get(4)?,
                updated_at: row.get(5)?,
            })
        })
        .map_err(|e| e.to_string())?
        .filter_map(|r| r.ok())
        .collect();

    Ok(notes)
}

#[tauri::command]
pub async fn create_note(
    app_handle: AppHandle,
    file_path: String,
    section_id: String,
    content: String,
) -> Result<Note, String> {
    let db_path = get_db_path(&app_handle);
    let conn = rusqlite::Connection::open(&db_path).map_err(|e| e.to_string())?;

    let id = uuid::Uuid::new_v4().to_string();
    let now = chrono::Utc::now().to_rfc3339();

    conn.execute(
        "INSERT INTO notes (id, file_path, section_id, content, created_at, updated_at) VALUES (?1, ?2, ?3, ?4, ?5, ?6)",
        params![&id, &file_path, &section_id, &content, &now, &now],
    ).map_err(|e| e.to_string())?;

    Ok(Note {
        id,
        file_path,
        section_id,
        content,
        created_at: now.clone(),
        updated_at: now,
    })
}

#[tauri::command]
pub async fn update_note(
    app_handle: AppHandle,
    note_id: String,
    content: String,
) -> Result<(), String> {
    let db_path = get_db_path(&app_handle);
    let conn = rusqlite::Connection::open(&db_path).map_err(|e| e.to_string())?;

    let now = chrono::Utc::now().to_rfc3339();

    conn.execute(
        "UPDATE notes SET content = ?1, updated_at = ?2 WHERE id = ?3",
        params![&content, &now, &note_id],
    ).map_err(|e| e.to_string())?;

    Ok(())
}

#[tauri::command]
pub async fn delete_note(
    app_handle: AppHandle,
    note_id: String,
) -> Result<(), String> {
    let db_path = get_db_path(&app_handle);
    let conn = rusqlite::Connection::open(&db_path).map_err(|e| e.to_string())?;

    conn.execute(
        "DELETE FROM notes WHERE id = ?1",
        params![&note_id],
    ).map_err(|e| e.to_string())?;

    Ok(())
}
