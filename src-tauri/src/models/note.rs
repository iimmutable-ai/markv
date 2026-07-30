use serde::{Deserialize, Serialize};

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct Note {
    pub id: String,
    pub file_path: String,
    pub section_id: String,
    pub content: String,
    pub created_at: String,
    pub updated_at: String,
}
