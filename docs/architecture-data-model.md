# Architecture & Data Model

## 1. System Architecture

MarkV is a desktop Markdown viewer/editor built on the **Tauri** framework. It uses a **Rust** backend for filesystem access and SQLite note persistence, and a **Vue 3** frontend with **Pinia** state management. The two sides communicate exclusively through **Tauri IPC** (`invoke` / `#[tauri::command]`).

### Component Diagram

```
+---------------------------------------------------------------------+
|                          Desktop Window                             |
|                                                                     |
|  +--------------------------+    Tauri IPC    +--------------------+ |
|  |      Vue 3 Frontend      | <------------> |   Rust Backend     | |
|  |                          |   invoke()     |                    | |
|  |  +---------+ +---------+ |   #[command]    |  +--------------+ | |
|  |  | App.vue | | Drawer  | |                 |  |  commands/   | | |
|  |  +---------+ +---------+ |                 |  |  file.rs     | | |
|  |  +---------+ +---------+ |                 |  |  notes.rs    | | |
|  |  | Middle  | |  Right  | |                 |  +--------------+ | |
|  |  |  Panel  | |  Panel  | |                 |  +--------------+ | |
|  |  +---------+ +---------+ |                 |  |  services/   | | |
|  |  +---------+             |                 |  |  db.rs       | | |
|  |  | Status  |             |                 |  |  (SQLite)    | | |
|  |  |  Bar    |             |                 |  +--------------+ | |
|  |  +---------+             |                 |  +--------------+ | |
|  |                          |                 |  |  models/     | | |
|  |  +---------------------+ |                 |  |  file.rs     | | |
|  |  |   Pinia Stores       | |                 |  |  note.rs     | | |
|  |  | app | editor | files | |                 |  +--------------+ | |
|  |  | notes               | |                 |                    | |
|  |  +---------------------+ |                 |                    | |
|  |                          |                 |  Filesystem I/O    | |
|  |  +---------------------+ |                 |  (std::fs, walkdir)|
|  |  |  Composables        | |                 |                    | |
|  |  | useViewMode          | |                 |  markv.db         | |
|  |  | useMarkdownRenderer  | |                 |  (rusqlite)       | |
|  |  | useNotes             | |                 |                    | |
|  |  +---------------------+ |                 +--------------------+ |
|  |                          |                                        |
|  |  +---------------------+ |                                        |
|  |  |  Services            | |                                        |
|  |  | fileSystem.ts         | |                                        |
|  |  | tauri.ts             | |                                        |
|  |  | markdown.ts          | |                                        |
|  |  +---------------------+ |                                        |
|  +--------------------------+                                        |
+---------------------------------------------------------------------+
```

### Tauri Commands (IPC Boundary)

The backend registers nine Tauri commands that the frontend invokes by name:

| Command | Source | Purpose |
|---------|--------|---------|
| `read_file` | `commands::file::read_file` | Read a text file from disk |
| `write_file` | `commands::file::write_file` | Write text content to disk |
| `list_directory` | `commands::file::list_directory` | List immediate children of a directory |
| `list_directory_recursive` | `commands::file::list_directory_recursive` | Recursively list all files/dirs, building a tree |
| `search_files` | `commands::file::search_files` | Fuzzy-match file names via `skim::SkimMatcherV2` |
| `get_notes` | `commands::notes::get_notes` | Query SQLite for notes belonging to a file |
| `create_note` | `commands::notes::create_note` | Insert a new note into SQLite |
| `update_note` | `commands::notes::update_note` | Update note content and `updated_at` |
| `delete_note` | `commands::notes::delete_note` | Delete a note by ID |

### Frontend Layers

| Layer | Responsibility |
|-------|---------------|
| **Components** | `App.vue` orchestrates a three-column CSS Grid layout. `Drawer` (left), `MiddlePanel` (center), `RightPanel` (right), `StatusBar` (bottom). Each column is pinned via `grid-column` to prevent auto-placement when a panel collapses (`v-if`). |
| **Pinia Stores** | Four stores (`app`, `editor`, `files`, `notes`) hold all reactive state. They cross-reference each other via `useXxxStore()` (Pinia composition stores). |
| **Composables** | `useViewMode` registers global keyboard shortcuts (`Cmd+E`, `Cmd+B`, `Cmd+Shift+P`, `Cmd+S`). `useMarkdownRenderer` watches `editor.content` and debounces rendering. `useNotes` watches `app.activeFile` and loads notes reactively. |
| **Services** | `tauri.ts` is a thin typed wrapper around `invoke()`. `fileSystem.ts` exposes filesystem operations. `markdown.ts` handles markdown-it parsing, Shiki syntax highlighting, KaTeX math, Mermaid diagrams, and DOMPurify sanitization. |

### Backend Layers

| Layer | Responsibility |
|-------|---------------|
| **commands/** | Thin async functions annotated with `#[tauri::command]` that validate inputs and delegate to filesystem or database operations. |
| **services/db** | `init_database` creates the `notes` table and indexes (`idx_notes_file_path`, `idx_notes_section_id`) at startup via `rusqlite`. |
| **models/** | `FileInfo` (serializable file metadata), `Note` (persisted note row), `SearchResult` (content search result with score). |

### External Dependencies (Backend)

- `rusqlite` -- SQLite embedded database
- `walkdir` -- recursive directory traversal
- `fuzzy_matcher` (`skim::SkimMatcherV2`) -- fuzzy file search
- `uuid` -- note ID generation
- `chrono` -- timestamp formatting (RFC 3339)
- `tauri-plugin-fs`, `tauri-plugin-dialog`, `tauri-plugin-sql` -- Tauri capability plugins

### External Dependencies (Frontend)

- `markdown-it` + plugins (footnote, task-lists, emoji, anchor, toc-done-right) -- Markdown parsing
- `shiki` -- syntax highlighting (26 languages, dual-theme)
- `katex` -- LaTeX math rendering
- `mermaid` -- diagram rendering
- `dompurify` -- XSS sanitization
- `pinia` -- state management
- `@tauri-apps/api` -- IPC invoke

---

## 2. Data Model

### Entity-Relationship Diagram

```
                       +------------------+
                       |     Project      |
                       +------------------+
                       | name: String     |
                       | path: String     |  (unique, PK in-memory)
                       | files: FileInfo[]|
                       +--------+---------+
                                | has many (in-memory tree)
                                | 1
            +-------------------+-------------------+
            |                                       |
            | N                                     | N
     +------+------+                          +-----+-----+
     |  FileInfo    |                          |   Note    |
     +-------------+                          +-----------+
     | name        |                          | id: String|
     | path        |                          | file_path |
     | is_dir      |                          | section_id|
     | is_file     |                          | content   |
     | size        |                          | created_at|
     | modified?   |                          | updated_at|
     | children?   |                          +-----------+
     +------+------+                               ^
            | self-referential (tree)              |
            +--------------------------------------+
           Note.file_path references FileInfo.path
           Note.section_id references heading id extracted from file content
```

### Entity Definitions

#### Project

**Source**: `src/types/file.ts` (`Project` interface)

In-memory container. No Rust counterpart; it exists only on the frontend.

| Field | Type | Constraints |
|-------|------|-------------|
| `name` | `string` | User-provided display name |
| `path` | `string` | Absolute filesystem path; serves as unique key |
| `files` | `FileInfo[]` | Top-level children from `list_directory_recursive` |

#### FileInfo

**Sources**: `src/types/file.ts` (`FileInfo` interface), `src-tauri/src/models/file.rs` (`FileInfo` struct)

Mirror-mapped across the IPC boundary via Serde JSON serialization.

| Field | TypeScript Type | Rust Type | Constraints |
|-------|----------------|-----------|-------------|
| `name` | `string` | `String` | File or directory base name |
| `path` | `string` | `String` | Absolute path |
| `is_dir` | `boolean` | `bool` | `true` if directory |
| `is_file` | `boolean` | `bool` | `true` if regular file |
| `size` | `number` | `u64` | File size in bytes |
| `modified` | `string \| undefined` | `Option<String>` | Unix epoch seconds as string |
| `children` | `FileInfo[] \| undefined` | `Option<Vec<FileInfo>>` | Present for directories (recursive listing) |

**Tree structure**: Directories have `children` populated (self-referential). Depth is capped at 20 levels on the Rust side (`build_tree` guards with `depth > 20`). Entries starting with `.` and common non-project directories (`node_modules`, `target`, `__pycache__`) are excluded during recursive traversal.

#### Note

**Sources**: `src/types/note.ts` (`Note` interface), `src-tauri/src/models/note.rs` (`Note` struct)

Persisted in SQLite table `notes`. IDs are UUID v4 strings generated server-side by `uuid::Uuid::new_v4()`.

| Field | TypeScript Type | Rust Type | DB Column | Constraints |
|-------|----------------|-----------|-----------|-------------|
| `id` | `string` | `String` | `TEXT PRIMARY KEY` | UUID v4 |
| `file_path` | `string` | `String` | `TEXT NOT NULL` | Absolute file path; indexed (`idx_notes_file_path`) |
| `section_id` | `string` | `String` | `TEXT NOT NULL` | Heading slug from `extractHeadings`; indexed (`idx_notes_section_id`) |
| `content` | `string` | `String` | `TEXT NOT NULL` | Note body |
| `created_at` | `string` | `String` | `TEXT NOT NULL` | RFC 3339 timestamp via `chrono::Utc::now().to_rfc3339()` |
| `updated_at` | `string` | `String` | `TEXT NOT NULL` | RFC 3339 timestamp; updated on content change |

#### SectionInfo

**Source**: `src/types/note.ts` (`SectionInfo` interface)

Transient type used to map headings extracted from rendered markdown to DOM elements.

| Field | Type | Description |
|-------|------|-------------|
| `id` | `string` | Slugified heading text (e.g., `"introduction"`) |
| `level` | `number` | Heading level (1--6) |
| `text` | `string` | Raw heading text (trimmed, anchors removed) |
| `element` | `HTMLElement \| null` | Reference to the DOM element after rendering |

#### AppState

**Source**: `src/types/app.ts` (`AppState` interface)

This is the nominal type; the actual Pinia store (`stores/app.ts`) holds additional derived fields.

| Field | Type | Default | Description |
|-------|------|---------|-------------|
| `viewMode` | `ViewMode` (`'view' \| 'edit'`) | `'view'` | Toggle between render and editor |
| `activeFile` | `string \| null` | `null` | Path of the currently open file |
| `rightPanelExpanded` | `boolean` | `true` | Whether right panel is visible |
| `theme` | `Theme` (`'light' \| 'dark' \| 'system'`) | `'system'` | Theme preference |
| `drawerExpanded` | `boolean` | `true` | Whether left drawer is visible |

**Additional store fields not in interface**:

| Field | Type | Description |
|-------|------|-------------|
| `isDark` | `boolean` | Resolved dark-mode flag (derived from theme + OS preference) |
| `isEditMode` | `ComputedRef\<boolean\>` | `viewMode === 'edit'` |
| `isViewMode` | `ComputedRef\<boolean\>` | `viewMode === 'view'` |

#### EditorState

**Source**: `src/types/app.ts` (`EditorState` interface)

Nominal type; the actual Pinia store (`stores/editor.ts`) has additional fields.

| Field | Type | Description |
|-------|------|-------------|
| `content` | `string` | Current editor text (may be unsaved) |
| `originalContent` | `string` | Content at last save point |
| `cursorPosition` | `{ line: number; column: number }` | Current cursor location |
| `isDirty` | `boolean` | `content !== originalContent` |
| `isSaving` | `boolean` | True during an active save operation |
| `wordCount` | `number` | Computed from `content` |
| `lineCount` | `number` | Computed from `content` |
| `charCount` | `number` | Computed from `content` |
| `hasChanges` | `ComputedRef\<boolean\>` | `content !== originalContent` |

#### SearchResult

**Source**: `src/types/file.ts` (`SearchResult` interface), `src-tauri/src/models/file.rs` (`SearchResult` struct)

| Field | TypeScript Type | Rust Type | Description |
|-------|----------------|-----------|-------------|
| `path` | `string` | `String` | File path |
| `name` | `string` | `String` | File name |
| `line` | `number` | `i32` | Line number of match |
| `content` | `string` | `String` | Matching line content |
| `score` | `number` | `f64` | Fuzzy match confidence (higher = better) |

---

## 3. Data Flow

### File Open -> Read -> Render

```
User clicks file in Drawer
        |
        v
FileStore: (no explicit openFile action; caller sets file externally)
        |
        v
AppStore.setActiveFile(path)
        |
        +---> EditorStore.loadFile(path)
        |         |
        |         v
        |     tauri.invoke('read_file', { path })
        |         |
        |         v  (Rust: fs::read_to_string)
        |     EditorStore.setOriginalContent(text)
        |     EditorStore.updateStats()   --> wordCount, lineCount, charCount
        |
        +---> useNotes composable watches appStore.activeFile
        |         |
        |         v
        |     NotesStore.loadNotes(filePath)
        |         |
        |         v
        |     tauri.invoke('get_notes', { filePath })
        |         |
        |         v  (Rust: SELECT ... WHERE file_path = ?)
        |     NotesStore.notes.set(filePath, result)
        |
        +---> useMarkdownRenderer watches editorStore.content
                  |
                  v
              renderMarkdown(content, isDark)
                  |
                  v  (markdown-it parse)
                  |  (Shiki code blocks)
                  |  (KaTeX math)
                  |  (Mermaid diagrams)
                  |  (DOMPurify sanitize)
                  v
              renderedHtml ref updated
              (triggered by Vue reactivity on content change)
```

### Editor Change -> Debounce -> Preview

```
Keystroke in editor textarea
        |
        v
EditorStore.setContent(newContent)
        |
        +---> isDirty = (content !== originalContent)
        +---> updateStats()  --> recalculate word/line/char count
        +---> debouncedSave() (300ms debounce via utils/debounce)
        |         |
        |         v
        |     tauri.invoke('write_file', { path: activeFile, content })
        |         |
        |         v  (Rust: fs::write)
        |     originalContent = content
        |     isDirty = false
        |
        +---> Vue reactivity: editorStore.content changes
                  |
                  v
              useMarkdownRenderer: debouncedRender(newContent)
                  (16ms debounce, ~60fps target)
                  |
                  v
              renderMarkdown(content, isDark)
                  |
                  v
              renderedHtml updated --> preview panel re-renders
```

### Note CRUD

```
CREATE:
  NotesStore.addNote(sectionId, content)
      |
      v
  tauri.invoke('create_note', { filePath, sectionId, content })
      |
      v  (Rust: INSERT INTO notes ... UUID + chrono timestamp)
  Returns Note object --> push into notes Map
  Fallback: if Tauri fails, create local Note with crypto.randomUUID()

READ:
  NotesStore.loadNotes(filePath)
      |
      v
  tauri.invoke('get_notes', { filePath })
      |
      v  (Rust: SELECT ... WHERE file_path = ? ORDER BY created_at ASC)
  notes.set(filePath, result)
  Computed: currentNotes, notesBySection, totalNotesCount

UPDATE:
  NotesStore.updateNote(noteId, content)
      |
      v
  tauri.invoke('update_note', { noteId, content })
      |
      v  (Rust: UPDATE notes SET content=..., updated_at=... WHERE id=?)
  Update local Note in Map; set updated_at = new Date().toISOString()

DELETE:
  NotesStore.deleteNote(noteId)
      |
      v
  tauri.invoke('delete_note', { noteId })
      |
      v  (Rust: DELETE FROM notes WHERE id=?)
  Filter note out of local Map
```

### Project Add -> List Directory -> Tree

```
User adds project folder
        |
        v
FileStore.addProject(path, name)
        |
        v
tauri.invoke('list_directory_recursive', { path })
        |
        v  (Rust: fs::read_dir + build_tree recursive, depth<=20)
    |   Skips: dotfiles, node_modules, target, __pycache__
    |   Sorts: directories first, then alphabetical
        v
FileStore.projects.push({ name, path, files })
FileStore.activeProject = path
FileStore.currentFileTree = files
FileStore.expandedProjects.add(path)  (auto-expand)
```

### Search -> Filter -> Display

```
User types in search box
        |
        v
FileStore.setSearchQuery(query)
        |
        v
filteredTree (computed) or getFilteredTreeForProject(projectPath)
        |
        v
filterTree(currentFileTree, query.toLowerCase())
    |   Recursive reduce: includes node if name matches OR any descendant matches
    |   Matching nodes preserve their children; non-matching parents get filtered children
        v
Drawer renders filtered tree
```

---

## 4. State Management

### Store Overview

MarkV uses four Pinia composition stores. All stores use the setup function syntax (`defineStore('name', () => { ... })`). Stores reference each other directly by calling `useXxxStore()` at action/computed call time (not at store creation time), which avoids circular initialization issues.

### Store Interaction Diagram

```
                +-----------------+
                |   App Store     |
                | (id: 'app')     |
                +--------+--------+
                         |
          viewMode       | activeFile        theme / isDark
      +------------------+------------------------+
      |                  |                        |
      v                  v                        v
+-----------+    +---------------+       +---------------+
|   Editor  |    |    Files      |       |  Markdown    |
|   Store   |    |    Store      |       |  Renderer    |
| (id:'editor')  | (id:'files')  |       | (composable) |
+-----------+    +---------------+       +---------------+
      |                  |
      | saveFile uses    | removeProject resets
      | fileSystem       | editor + notes
      |                  |
      +------------------+
                  |
                  v
         +---------------+
         |    Notes      |
         |    Store       |
         | (id:'notes')   |
         +---------------+
                |
                | uses tauri.invoke for CRUD
                v
         +---------------+
         |    Tauri      |
         |    Service     |
         | (tauri.ts)     |
         +---------------+
```

### App Store (`stores/app.ts`)

**Purpose**: Global UI state -- view mode, theme, panel visibility, active file selection.

| Field | Type | Default | Description |
|-------|------|---------|-------------|
| `viewMode` | `ref<ViewMode>` | `'view'` | `'view'` or `'edit'` |
| `activeFile` | `ref<string \| null>` | `null` | Currently selected file path |
| `rightPanelExpanded` | `ref<boolean>` | `true` | Right panel visibility |
| `drawerExpanded` | `ref<boolean>` | `true` | Left drawer visibility |
| `theme` | `ref<Theme>` | `'system'` | `'light'`, `'dark'`, or `'system'` |
| `isDark` | `ref<boolean>` | `false` | Resolved from `theme` + OS media query |

| Computed | Returns |
|----------|---------|
| `isEditMode` | `viewMode === 'edit'` |
| `isViewMode` | `viewMode === 'view'` |

| Action | Effect |
|--------|--------|
| `setViewMode(mode)` | Sets `viewMode` |
| `toggleViewMode()` | Flips between `'view'` and `'edit'` |
| `setActiveFile(path)` | Sets `activeFile` to `path` or `null` |
| `toggleRightPanel()` | Flips `rightPanelExpanded` |
| `setRightPanelExpanded(bool)` | Directly sets panel state |
| `toggleDrawer()` | Flips `drawerExpanded` |
| `setDrawerExpanded(bool)` | Directly sets drawer state |
| `setTheme(t)` | Sets `theme`, calls `applyTheme()` |
| `applyTheme()` | Toggles `dark` class on `<html>` based on `theme` |
| `initTheme()` | Applies theme; registers `prefers-color-scheme` listener |

**Consumers**: `App.vue` (grid columns), `useViewMode` (shortcuts), `useMarkdownRenderer` (theme-aware rendering), `useNotes` (watches `activeFile`), `EditorStore` (reads `activeFile` for save path), `FileStore` (reads `activeFile` indirectly).

### Editor Store (`stores/editor.ts`)

**Purpose**: Buffer for the currently open file's content, dirty tracking, cursor position, text statistics, and auto-save.

| Field | Type | Default |
|-------|------|---------|
| `content` | `ref<string>` | `''` |
| `originalContent` | `ref<string>` | `''` |
| `cursorPosition` | `ref<{ line: number; column: number }>` | `{ line: 1, column: 1 }` |
| `isDirty` | `ref<boolean>` | `false` |
| `isSaving` | `ref<boolean>` | `false` |
| `wordCount` | `ref<number>` | `0` |
| `lineCount` | `ref<number>` | `0` |
| `charCount` | `ref<number>` | `0` |

| Computed | Returns |
|----------|---------|
| `hasChanges` | `content !== originalContent` |

| Action | Effect |
|--------|--------|
| `setContent(text)` | Sets `content`, updates dirty flag, calls `updateStats()` and `debouncedSave()` |
| `setOriginalContent(text)` | Sets both `content` and `originalContent` to same value; dirty = false |
| `setCursorPosition(line, col)` | Updates cursor position |
| `updateStats()` | Recomputes `charCount`, `lineCount` (newline split), `wordCount` (alphanumeric token split) |
| `saveFile()` | Writes `content` to `activeFile` via `fileSystem.writeFile`; syncs `originalContent` |
| `loadFile(path)` | Reads file via `fileSystem.readFile`, calls `setOriginalContent` |
| `reset()` | Clears all fields to defaults |

**Auto-save**: `debouncedSave` is a 300ms debounced function. On every `setContent` call, it schedules a save. It reads `appStore.activeFile` and `hasChanges` at invocation time to decide whether to actually write.

**Dependencies**: `useAppStore()` (for `activeFile`), `fileSystem` service (for `readFile`/`writeFile`), `debounce` utility.

### Files Store (`stores/files.ts`)

**Purpose**: Manages the list of open projects, the active project's file tree, folder expand/collapse state, and search filtering.

| Field | Type | Default |
|-------|------|---------|
| `projects` | `ref<Project[]>` | `[]` |
| `activeProject` | `ref<string \| null>` | `null` |
| `expandedFolders` | `ref<Set<string>>` | `new Set()` |
| `expandedProjects` | `ref<Set<string>>` | `new Set()` |
| `searchQuery` | `ref<string>` | `''` |
| `currentFileTree` | `ref<FileInfo[]>` | `[]` |
| `isLoading` | `ref<boolean>` | `false` |
| `error` | `ref<string \| null>` | `null` |

| Computed / Getter | Returns |
|-------------------|---------|
| `filteredTree` | `currentFileTree` filtered by `searchQuery` (recursive) |
| `activeProjectFiles` | `files array of the active project |
| `getFilteredTreeForProject(path)` | Per-project filtered tree (function, not computed) |

| Action | Effect |
|--------|--------|
| `addProject(path, name)` | Calls `list_directory_recursive`, pushes to `projects`, sets as active, auto-expands |
| `removeProject(path)` | Filters out project; if active, resets editor/notes/app; cleans expand state |
| `setActiveProject(path)` | Switches `activeProject` and `currentFileTree` |
| `toggleProjectExpand(path)` | Toggles project row in `expandedProjects` |
| `isProjectExpanded(path)` | Check if project is in `expandedProjects` |
| `expandFolder(path)` / `collapseFolder(path)` / `toggleFolder(path)` | Manage `expandedFolders` set |
| `isExpanded(path)` | Check if folder is in `expandedFolders` |
| `setSearchQuery(query)` | Sets search text; `filteredTree` computed reacts |
| `refreshTree()` | Re-adds active project (re-reads from disk) |

**Cross-store dependencies**: On `removeProject`, directly calls `editorStore.reset()`, `notesStore.reset()`, and `appStore.setActiveFile(null)`.

**Tree filtering algorithm** (`filterTree` helper): Recursively walks `FileInfo[]`. If a node's `name` includes the query (case-insensitive), it is included with all its children. Otherwise, if it has children, recurse and include the node only if any descendant matches (with filtered children).

### Notes Store (`stores/notes.ts`)

**Purpose**: Manages per-file notes stored in SQLite. Notes are grouped by file path and section ID.

| Field | Type | Default |
|-------|------|---------|
| `notes` | `ref<Map<string, Note[]>>` | `new Map()` |
| `activeNoteSection` | `ref<string \| null>` | `null` |
| `isLoading` | `ref<boolean>` | `false` |
| `currentFilePath` | `ref<string \| null>` | `null` |

| Computed | Returns |
|----------|---------|
| `currentNotes` | `notes.get(currentFilePath)` or `[]` |
| `notesBySection` | `Map<section_id, Note[]>` regrouped from `currentNotes` |
| `totalNotesCount` | `currentNotes.length` |

| Action | Effect |
|--------|--------|
| `loadNotes(filePath)` | Sets `currentFilePath`, invokes `get_notes`, stores result in `notes` Map |
| `addNote(sectionId, content)` | Invokes `create_note`, pushes result to Map. Fallback: local Note with `crypto.randomUUID()` |
| `updateNote(noteId, content)` | Invokes `update_note`, updates local copy's `content` and `updated_at` |
| `deleteNote(noteId)` | Invokes `delete_note`, filters out of local Map |
| `setActiveSection(id)` | Sets `activeNoteSection` |
| `getNotesForSection(sectionId)` | Returns `currentNotes` filtered by `section_id` |
| `reset()` | Clears the `notes` Map and resets `currentFilePath` / `activeNoteSection` |

**Resilience**: Every Tauri invoke call has a catch block that falls back to local-only operation. This means notes are functional even if the SQLite backend is unavailable (though changes won't persist across restarts).

### Reactive Watch Chains

```
AppStore.activeFile  --[watch in useNotes.ts]-->  NotesStore.loadNotes(filePath)
AppStore.activeFile  --[watch in useMarkdownRenderer.ts]-->  (indirect via editorStore.content)
EditorStore.content  --[watch in useMarkdownRenderer.ts]-->  debouncedRender()
AppStore.isDark       --[watch in useMarkdownRenderer.ts]-->  debouncedRender(editorContent)
Keyboard shortcuts   --[useViewMode.ts onMounted]-->         toggleViewMode / toggleDrawer / toggleRightPanel / saveFile
```

### Store Communication Patterns

1. **Top-down via activeFile**: `AppStore.activeFile` is the primary coordination key. When it changes, `useNotes` triggers a note load, and the editor's `loadFile` is called separately by the file-selection handler.

2. **Cross-store direct calls**: `FileStore.removeProject` directly calls into `EditorStore`, `NotesStore`, and `AppStore`. `EditorStore.saveFile` and `debouncedSave` read `AppStore.activeFile`. `useViewMode` calls both `AppStore.toggleViewMode()` and `EditorStore.saveFile()`.

3. **No event bus**: Stores communicate through direct function calls and Vue's `watch` reactivity. There is no event emitter or pub/sub pattern.

4. **Frontend-only Project/FileInfo state**: Projects and file trees exist only in `FileStore` (frontend memory). They are re-read from disk on each `addProject` or `refreshTree` call. There is no backend caching of the tree.
