# MarkV Tauri IPC API Documentation

Complete reference for all Tauri IPC commands exposed by the Rust backend and consumed by the TypeScript frontend.

---

## Table of Contents

- [Backend Rust Commands](#backend-rust-commands)
  - [File Operations](#file-operations)
  - [Notes Operations](#notes-operations)
- [Data Models](#data-models)
- [Frontend Service Layer](#frontend-service-layer)
  - [tauri.ts -- Invoke Wrapper](#taurits--invoke-wrapper)
  - [fileSystem.ts -- File Service](#filesystemts--file-service)
- [Pinia Stores](#pinia-stores)
  - [useFileStore (files.ts)](#usefilestore-filests)
  - [useNotesStore (notes.ts)](#usenotesstore-notests)
  - [useEditorStore (editor.ts)](#useeditorstore-editorts)

---

## Backend Rust Commands

All commands are registered in `src-tauri/src/lib.rs` via `tauri::generate_handler![]`.

### File Operations

Source: `src-tauri/src/commands/file.rs`

---

#### `read_file`

Reads the entire contents of a file at the given path as a UTF-8 string.

| Field       | Value                          |
|-------------|--------------------------------|
| Command     | `read_file`                    |
| Parameters  | `path: String` (required)     |
| Returns     | `String`                       |
| Error       | `String` -- e.g. `"Failed to read file: No such file or directory (os error 2)"` |

**Example invocation (TypeScript):**

```ts
const content = await tauri.invoke<string>('read_file', { path: '/home/user/project/README.md' })
```

---

#### `write_file`

Writes the given content string to a file at the given path. Creates the file if it does not exist; overwrites it entirely if it does.

| Field       | Value                                         |
|-------------|-----------------------------------------------|
| Command     | `write_file`                                  |
| Parameters  | `path: String` (required), `content: String` (required) |
| Returns     | `()` (void / `null` in JSON)                  |
| Error       | `String` -- e.g. `"Failed to write file: Permission denied (os error 13)"` |

**Example invocation (TypeScript):**

```ts
await tauri.invoke('write_file', { path: '/home/user/project/README.md', content: '# Hello' })
```

---

#### `list_directory`

Lists the immediate children of a directory. Returns entries sorted directories-first (alphabetically within each group). Each directory entry has `children: None`.

| Field       | Value                          |
|-------------|--------------------------------|
| Command     | `list_directory`              |
| Parameters  | `path: String` (required)     |
| Returns     | `Vec<FileInfo>`                |
| Error       | `String` -- `"Path is not a directory"` if path is not a dir; OS errors from `read_dir` or `metadata` |

**Example invocation (TypeScript):**

```ts
const entries = await tauri.invoke<FileInfo[]>('list_directory', { path: '/home/user/project' })
// entries: [{ name: 'src', path: '/home/user/project/src', is_dir: true, is_file: false, size: 4096, ... }, ...]
```

---

#### `list_directory_recursive`

Lists the immediate children of a directory, with nested `children` populated recursively for directories. Applies the same sort order as `list_directory`. Hidden entries (starting with `.`) and common non-project directories (`node_modules`, `target`, `__pycache__`) are excluded from the recursive traversal. Depth is capped at 20 levels to prevent stack overflow.

| Field       | Value                          |
|-------------|--------------------------------|
| Command     | `list_directory_recursive`     |
| Parameters  | `path: String` (required)     |
| Returns     | `Vec<FileInfo>` (with `children` populated for directories) |
| Error       | `String` -- `"Path is not a directory"` if path is not a dir; OS errors from `read_dir` or `metadata` |

**Example invocation (TypeScript):**

```ts
const tree = await tauri.invoke<FileInfo[]>('list_directory_recursive', { path: '/home/user/project' })
// tree: [{ name: 'src', children: [{ name: 'main.rs', ... }, ...], ... }, { name: 'Cargo.toml', children: null, ... }]
```

---

#### `search_files`

Fuzzy-searches filenames under a project directory using `skim`-style fuzzy matching (`SkimMatcherV2`). Walks the directory tree (following symlinks), skipping hidden entries and `node_modules`/`target`. Results are sorted by match score (highest first) and truncated to a maximum of 100 entries. The `modified` and `children` fields of returned `FileInfo` are always `None`.

| Field       | Value                                                                 |
|-------------|-----------------------------------------------------------------------|
| Command     | `search_files`                                                        |
| Parameters  | `project_path: String` (required), `query: String` (required)        |
| Returns     | `Vec<FileInfo>` (max 100 items)                                       |
| Error       | `String` -- OS errors from reading metadata                           |

**Example invocation (TypeScript):**

```ts
const results = await tauri.invoke<FileInfo[]>('search_files', { projectPath: '/home/user/project', query: 'Readme' })
```

> **Note on parameter naming:** The Rust side uses snake_case `project_path`, but the frontend service passes it as camelCase `projectPath`. Tauri automatically maps camelCase (JS) to snake_case (Rust) by convention.

---

### Notes Operations

Source: `src-tauri/src/commands/notes.rs`

All note commands use a local SQLite database located at `{app_data_dir}/markv.db`. The notes table schema:

```sql
CREATE TABLE notes (
    id TEXT PRIMARY KEY,
    file_path TEXT NOT NULL,
    section_id TEXT NOT NULL,
    content TEXT NOT NULL,
    created_at TEXT NOT NULL,
    updated_at TEXT NOT NULL
);
```

All note commands inject `app_handle: AppHandle` automatically by Tauri -- it is **not** passed from the frontend.

---

#### `get_notes`

Retrieves all notes associated with a given file path, ordered by `created_at ASC`.

| Field       | Value                                                          |
|-------------|----------------------------------------------------------------|
| Command     | `get_notes`                                                    |
| Parameters  | `file_path: String` (required, injected by Tauri as `filePath` from JS) |
| Returns     | `Vec<Note>`                                                    |
| Error       | `String` -- SQLite connection or query errors                  |

**Example invocation (TypeScript):**

```ts
const notes = await tauri.invoke<Note[]>('get_notes', { filePath: '/home/user/project/docs/guide.md' })
```

---

#### `create_note`

Creates a new note for a given file path and section. Generates a UUID v4 for `id` and sets `created_at` / `updated_at` to the current UTC timestamp in RFC 3339 format.

| Field       | Value                                                                             |
|-------------|-----------------------------------------------------------------------------------|
| Command     | `create_note`                                                                     |
| Parameters  | `file_path: String` (required), `section_id: String` (required), `content: String` (required) |
| Returns     | `Note` (the newly created note with all fields populated)                        |
| Error       | `String` -- SQLite errors on insert                                              |

**Example invocation (TypeScript):**

```ts
const note = await tauri.invoke<Note>('create_note', {
  filePath: '/home/user/project/docs/guide.md',
  sectionId: 'heading-1',
  content: 'Remember to update this section',
})
```

---

#### `update_note`

Updates the content and `updated_at` timestamp of an existing note by its ID.

| Field       | Value                                          |
|-------------|------------------------------------------------|
| Command     | `update_note`                                  |
| Parameters  | `note_id: String` (required), `content: String` (required) |
| Returns     | `()` (void / `null` in JSON)                   |
| Error       | `String` -- SQLite errors on update            |

**Example invocation (TypeScript):**

```ts
await tauri.invoke('update_note', {
  noteId: '550e8400-e29b-41d4-a716-446655440000',
  content: 'Updated note text',
})
```

---

#### `delete_note`

Deletes a note by its ID.

| Field       | Value                          |
|-------------|--------------------------------|
| Command     | `delete_note`                  |
| Parameters  | `note_id: String` (required)  |
| Returns     | `()` (void / `null` in JSON)   |
| Error       | `String` -- SQLite errors on delete |

**Example invocation (TypeScript):**

```ts
await tauri.invoke('delete_note', { noteId: '550e8400-e29b-41d4-a716-446655440000' })
```

---

## Data Models

### `FileInfo` (shared between Rust and TypeScript)

**Rust** (`src-tauri/src/models/file.rs`):

```rust
pub struct FileInfo {
    pub name: String,
    pub path: String,
    pub is_dir: bool,
    pub is_file: bool,
    pub size: u64,
    pub modified: Option<String>,     // Unix epoch seconds as string, or None
    pub children: Option<Vec<FileInfo>>,
}
```

**TypeScript** (`src/types/file.ts`):

```ts
interface FileInfo {
  name: string
  path: string
  is_dir: boolean
  is_file: boolean
  size: number
  modified?: string
  children?: FileInfo[]
}
```

### `SearchResult` (Rust only -- defined but not used by any command)

```rust
pub struct SearchResult {
    pub path: String,
    pub name: String,
    pub line: i32,
    pub content: String,
    pub score: f64,
}
```

### `Note` (shared between Rust and TypeScript)

**Rust** (`src-tauri/src/models/note.rs`):

```rust
pub struct Note {
    pub id: String,              // UUID v4
    pub file_path: String,
    pub section_id: String,
    pub content: String,
    pub created_at: String,      // RFC 3339
    pub updated_at: String,      // RFC 3339
}
```

**TypeScript** (`src/types/note.ts`):

```ts
interface Note {
  id: string
  file_path: string
  section_id: string
  content: string
  created_at: string
  updated_at: string
}
```

### `Project` (TypeScript only)

```ts
interface Project {
  name: string
  path: string
  files: FileInfo[]
}
```

### `SectionInfo` (TypeScript only)

```ts
interface SectionInfo {
  id: string
  level: number
  text: string
  element: HTMLElement | null
}
```

---

## Frontend Service Layer

### `tauri.ts` -- Invoke Wrapper

**File:** `src/services/tauri.ts`

A thin typed wrapper around `@tauri-apps/api/core`'s `invoke` function. Every IPC call in the frontend goes through this wrapper.

```ts
import { invoke } from '@tauri-apps/api/core'

export const tauri = {
  invoke: async <T>(command: string, args?: Record<string, unknown>): Promise<T> => {
    return await invoke<T>(command, args)
  },
}
```

- `command` -- the exact string name of the Rust `#[tauri::command]` function.
- `args` -- an object whose keys are the parameter names in camelCase (Tauri auto-converts to snake_case on the Rust side).
- Returns `Promise<T>` where `T` is the expected return type of the Rust command.

---

### `fileSystem.ts` -- File Service

**File:** `src/services/fileSystem.ts`

Wraps file-related IPC commands and adds pure-frontend utility helpers.

#### IPC Wrappers (call the backend)

| Function                  | IPC Command                  | Parameters                          | Returns           |
|---------------------------|------------------------------|-------------------------------------|-------------------|
| `readFile(path)`          | `read_file`                  | `path: string`                      | `Promise<string>` |
| `writeFile(path, content)`| `write_file`                 | `path: string, content: string`     | `Promise<void>`   |
| `listDirectory(path)`      | `list_directory`             | `path: string`                      | `Promise<FileInfo[]>` |
| `listDirectoryRecursive(path)` | `list_directory_recursive` | `path: string`                      | `Promise<FileInfo[]>` |
| `searchFiles(projectPath, query)` | `search_files`       | `projectPath: string, query: string` | `Promise<FileInfo[]>` |

#### Pure-Frontend Utilities (no IPC)

| Function                  | Parameters    | Returns     | Description                                           |
|---------------------------|---------------|-------------|-------------------------------------------------------|
| `getFileExtension(path)`  | `path: string`| `Promise<string>` | Extracts the lowercase file extension (synchronous logic, returns empty string if none). |
| `isMarkdownFile(path)`    | `path: string`| `boolean`   | Returns `true` if the extension is a known Markdown variant (`md`, `markdown`, `mdown`, `mkd`, `mkdn`, `mdwn`, `mdtxt`, `mdtext`, `text`). |
| `getFileName(path)`       | `path: string`| `string`    | Returns the last path segment (file/directory name).  |
| `getDirectoryName(path)`   | `path: string`| `string`    | Returns the second-to-last path segment (parent directory name). |

---

## Pinia Stores

### `useFileStore` (`files.ts`)

**File:** `src/stores/files.ts`

Manages the project list, file tree, folder expand/collapse state, and search filtering.

#### State

| Ref                    | Type                          | Default               |
|------------------------|-------------------------------|-----------------------|
| `projects`             | `ref<Project[]>`              | `[]`                  |
| `activeProject`        | `ref<string \| null>`         | `null`                |
| `expandedFolders`      | `ref<Set<string>>`            | `new Set()`           |
| `expandedProjects`     | `ref<Set<string>>`            | `new Set()`           |
| `searchQuery`          | `ref<string>`                 | `''`                  |
| `currentFileTree`      | `ref<FileInfo[]>`             | `[]`                  |
| `isLoading`            | `ref<boolean>`                | `false`               |
| `error`                | `ref<string \| null>`         | `null`                |

#### Computed

| Property                    | Type           | Description                                            |
|-----------------------------|----------------|--------------------------------------------------------|
| `filteredTree`              | `FileInfo[]`   | `currentFileTree` filtered by `searchQuery` (client-side substring match on names, recursive). |
| `activeProjectFiles`        | `FileInfo[]`   | The `files` array of the currently active project.     |

#### Actions that call IPC services

| Action              | Service Call                                      | Description                                                                 |
|---------------------|---------------------------------------------------|-----------------------------------------------------------------------------|
| `addProject(path, name)` | `fileSystem.listDirectoryRecursive(path)` | Loads the recursive file tree for a new project, pushes it to `projects`, sets it as active, and expands it. Sets `isLoading` / `error`. |
| `refreshTree()`     | `fileSystem.listDirectoryRecursive(path)`         | Re-calls `addProject` for the active project to reload its file tree.       |

#### Actions that are purely local (no IPC)

| Action                    | Description                                                      |
|---------------------------|------------------------------------------------------------------|
| `removeProject(path)`     | Removes a project from the list. Resets editor/notes/activeFile if it was the active project. Cleans up expanded-folder state. |
| `setActiveProject(path)`  | Switches active project and updates `currentFileTree`.           |
| `toggleProjectExpand(path)` | Toggles whether a project row is expanded.                    |
| `isProjectExpanded(path)` | Returns whether a project row is expanded.                       |
| `expandFolder(path)`      | Adds a path to the `expandedFolders` set.                        |
| `collapseFolder(path)`    | Removes a path from the `expandedFolders` set.                   |
| `toggleFolder(path)`      | Toggles expand/collapse for a folder.                            |
| `isExpanded(path)`        | Returns whether a folder is expanded.                             |
| `setSearchQuery(query)`   | Sets the search query string used for client-side tree filtering. |
| `getFilteredTreeForProject(projectPath)` | Returns the filtered tree for a specific project.     |

---

### `useNotesStore` (`notes.ts`)

**File:** `src/stores/notes.ts`

Manages notes loaded from the SQLite backend, keyed by file path. Notes are cached in a `Map<string, Note[]>`.

#### State

| Ref                  | Type                      | Default  |
|----------------------|---------------------------|----------|
| `notes`              | `ref<Map<string, Note[]>>`| `new Map()` |
| `activeNoteSection`  | `ref<string \| null>`     | `null`   |
| `isLoading`          | `ref<boolean>`            | `false`  |
| `currentFilePath`     | `ref<string \| null>`     | `null`   |

#### Computed

| Property            | Type                           | Description                                                       |
|---------------------|--------------------------------|-------------------------------------------------------------------|
| `currentNotes`      | `Note[]`                       | Notes for the current file path (empty array if none).             |
| `notesBySection`    | `Map<string, Note[]>`          | Notes grouped by `section_id`.                                     |
| `totalNotesCount`   | `number`                       | Total number of notes for the current file path.                   |

#### Actions that call IPC

All note actions use `tauri.invoke` directly (not the `fileSystem` service).

| Action           | IPC Command & Args                                                                 | Description                                                                                          |
|------------------|------------------------------------------------------------------------------------|------------------------------------------------------------------------------------------------------|
| `loadNotes(filePath)` | `tauri.invoke<Note[]>('get_notes', { filePath })`                               | Loads all notes for a file path from SQLite. Caches results in the `notes` map. Falls back to empty array on error. |
| `addNote(sectionId, content)` | `tauri.invoke<Note>('create_note', { filePath, sectionId, content })` | Creates a new note via the backend. Pushes it into the local cache. On failure, creates a local-only note with `crypto.randomUUID()` and ISO timestamps as fallback. |
| `updateNote(noteId, content)` | `tauri.invoke('update_note', { noteId, content })`                        | Updates a note's content via the backend. Reflects changes locally. On failure, updates locally only. |
| `deleteNote(noteId)` | `tauri.invoke('delete_note', { noteId })`                                    | Deletes a note via the backend. Removes it from the local cache. On failure, removes locally only.  |

#### Actions that are purely local (no IPC)

| Action                    | Description                                                      |
|---------------------------|------------------------------------------------------------------|
| `setActiveSection(sectionId)` | Sets which document section is currently active for notes.   |
| `getNotesForSection(sectionId)` | Returns notes filtered to a specific `section_id`.          |
| `reset()`                 | Clears all state: notes map, active section, current file path.  |

---

### `useEditorStore` (`editor.ts`)

**File:** `src/stores/editor.ts`

Manages the editor content, dirty state, and auto-save/save/load behavior.

#### State

| Ref               | Type      | Default |
|-------------------|-----------|---------|
| `content`         | `ref<string>` | `''`  |
| `originalContent` | `ref<string>` | `''`  |
| `cursorPosition`  | `ref<{ line: number, column: number }>` | `{ line: 1, column: 1 }` |
| `isDirty`         | `ref<boolean>` | `false` |
| `isSaving`        | `ref<boolean>` | `false` |
| `wordCount`       | `ref<number>` | `0`   |
| `lineCount`       | `ref<number>` | `0`   |
| `charCount`       | `ref<number>` | `0`   |

#### Computed

| Property      | Type      | Description                                          |
|---------------|-----------|------------------------------------------------------|
| `hasChanges`  | `boolean` | `true` when `content !== originalContent`.           |

#### Actions that call IPC services

| Action           | Service Call                                          | Description                                                                                                    |
|------------------|-------------------------------------------------------|----------------------------------------------------------------------------------------------------------------|
| `saveFile()`     | `fileSystem.writeFile(activeFile, content)`           | Saves editor content to disk immediately. Uses `useAppStore().activeFile` as the target path. Sets `isDirty = false` on success. |
| `loadFile(path)` | `fileSystem.readFile(path)`                           | Reads file contents from disk and sets both `content` and `originalContent`. Updates word/line/char counts.  |
| (implicit)       | `fileSystem.writeFile(activeFile, content)`           | `setContent()` triggers a debounced auto-save (300ms delay) via `debouncedSave()` whenever the content changes and there are unsaved changes. |

#### Actions that are purely local (no IPC)

| Action                 | Description                                                        |
|------------------------|--------------------------------------------------------------------|
| `setContent(newContent)` | Sets editor content, marks dirty, updates stats, triggers debounced auto-save. |
| `setOriginalContent(newContent)` | Sets both `content` and `originalContent` (marks clean). Updates stats. |
| `setCursorPosition(line, column)` | Updates the cursor position.                                   |
| `updateStats()`        | Recalculates `wordCount`, `lineCount`, and `charCount` from content. |
| `reset()`              | Clears all editor state back to defaults.                          |

---

## Tauri Plugins Used

Registered in `src-tauri/src/lib.rs`:

| Plugin                      | Purpose                                    |
|-----------------------------|--------------------------------------------|
| `tauri_plugin_fs`           | File system access                         |
| `tauri_plugin_dialog`       | Native file/folder picker dialogs          |
| `tauri_plugin_sql`          | SQLite database support (used by notes)    |

---

## Naming Convention

Tauri automatically converts between JavaScript camelCase parameter names and Rust snake_case parameter names. The table below maps the frontend arg names to the Rust parameter names for each command:

| Rust Parameter      | Frontend Arg Name  |
|---------------------|--------------------|
| `path`              | `path`             |
| `content`           | `content`          |
| `project_path`      | `projectPath`      |
| `query`             | `query`            |
| `file_path`         | `filePath`         |
| `section_id`        | `sectionId`        |
| `note_id`           | `noteId`           |
