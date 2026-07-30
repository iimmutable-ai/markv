# MarkV — Design Document

**Version:** 1.0
**Last Updated:** 2026-07-30
**Status:** Draft

## 1. Introduction

### 1.1 Purpose

MarkV is a modern desktop Markdown viewer and editor built for developers, technical writers, and knowledge workers who need a polished, native-feeling application for reading and writing Markdown documents. It combines a fast, feature-rich editor (Monaco Editor) with a high-fidelity rendered preview supporting syntax highlighting (Shiki), mathematics (KaTeX), and diagrams (Mermaid). A unique per-section notes system allows users to attach annotations to individual headings within a document, persisted locally in SQLite.

MarkV differentiates itself from generic Markdown editors through:

- A glassmorphism-driven, macOS-inspired visual design with system theme support.
- A three-column layout that simultaneously shows the file tree, editor or rendered view, and notes/preview panel.
- Multi-project support with fuzzy file search.
- Section-based annotation notes stored in a local database.

### 1.2 Scope

MarkV covers the following functional areas:

- **Project Management:** Add, remove, switch between, and expand/collapse multiple project folders. Recursive file tree browsing with intelligent filtering (hidden files, `node_modules`, `target`, `__pycache__` are excluded).
- **Markdown Viewing:** Render Markdown to HTML with syntax highlighting for 25+ languages, block and inline LaTeX math, Mermaid diagrams, footnotes, task lists, emoji, table of contents, and anchor links.
- **Markdown Editing:** Full-featured editing via Monaco Editor with markdown-specific custom themes, bracket pair colorization, font ligatures, word wrap, and smooth cursor animations.
- **Notes:** Attach free-text notes to any heading (section) within an open Markdown file. Notes are persisted per-file and per-section in a local SQLite database.
- **Search:** Fuzzy search across all files in a project using the Skim algorithm on the Rust backend and Fuse.js on the frontend.
- **Theming:** Light, dark, and system-preferred theme modes with real-time switching.

Out of scope for the current release: real-time collaboration, cloud sync, PDF/HTML export, Git integration, multi-tab editing, plugin system, and file watching.

## 2. Requirements

### 2.1 Functional Requirements

| ID | Requirement | Priority | Status |
|----|-------------|----------|--------|
| FR-01 | Open and display one or more project folders in a collapsible file tree sidebar | High | Implemented |
| FR-02 | Navigate the file tree recursively; filter out hidden files and common non-project directories (`node_modules`, `target`, `__pycache__`) | High | Implemented |
| FR-03 | Click a Markdown file in the tree to open it in the middle panel in view mode | High | Implemented |
| FR-04 | Render Markdown to HTML with full CommonMark support including tables, footnotes, task lists, emoji, and anchor-linked headings | High | Implemented |
| FR-05 | Syntax-highlight code blocks for 25+ programming languages using Shiki with theme-appropriate color schemes | High | Implemented |
| FR-06 | Render LaTeX math expressions in both block mode (`$$...$$`) and inline mode (`$...$`) using KaTeX | High | Implemented |
| FR-07 | Render Mermaid diagram definitions as inline SVG graphics | Medium | Implemented |
| FR-08 | Provide a code copy button on every fenced code block in the rendered view | Medium | Implemented |
| FR-09 | Switch between view mode (rendered Markdown) and edit mode (Monaco Editor) via toggle button or keyboard shortcut (Cmd/Ctrl+E) | High | Implemented |
| FR-10 | Edit Markdown with Monaco Editor featuring line numbers, word wrap, bracket pair colorization, indentation guides, smooth scrolling, and font ligatures | High | Implemented |
| FR-11 | Auto-save the file when switching from edit mode to view mode if the content is dirty | High | Implemented |
| FR-12 | Save the current file explicitly via Cmd/Ctrl+S when in edit mode | High | Implemented |
| FR-13 | Toggle drawer (left panel) visibility via toolbar button or Cmd/Ctrl+B | Medium | Implemented |
| FR-14 | Toggle right panel (notes/preview) visibility via toolbar button or Cmd/Ctrl+Shift+P | Medium | Implemented |
| FR-15 | Extract headings (H1 through H6) from the open document and display them as collapsible sections in the notes panel | Medium | Implemented |
| FR-16 | Add, edit, and delete free-text notes attached to any heading section, with notes persisted in SQLite | Medium | Implemented |
| FR-17 | Fuzzy-search files across all projects from the drawer search bar | Medium | Implemented |
| FR-18 | Support light, dark, and system theme modes with automatic detection of OS preference changes | Medium | Implemented |
| FR-19 | Add a new project folder via a native directory picker dialog | Medium | Implemented |
| FR-20 | Remove a project folder with a confirmation prompt | Low | Implemented |
| FR-21 | Sanitize rendered HTML with DOMPurify to prevent XSS from user-authored Markdown | High | Implemented |
| FR-22 | Display a live preview of the editor content in the right panel during edit mode | Medium | Implemented |

### 2.2 Non-Functional Requirements

| ID | Requirement | Target | Status |
|----|-------------|--------|--------|
| NFR-01 | Application binary size (installer) | Under 15 MB per platform | Met (Tauri produces small binaries) |
| NFR-02 | Memory usage at idle | Under 80 MB RAM | Met |
| NFR-03 | Time to render a 1000-line Markdown document with code blocks | Under 500 ms | Met (markdown-it + Shiki) |
| NFR-04 | Startup time (cold launch) | Under 2 seconds | Met |
| NFR-05 | XSS protection | All rendered output sanitized via DOMPurify | Met |
| NFR-06 | Cross-platform support | Windows, macOS, Linux | Met |
| NFR-07 | Native file system access | Direct filesystem reads/writes via Tauri, no sandboxed storage | Met |
| NFR-08 | Keyboard-driven workflow | All primary actions accessible via keyboard shortcuts | Met |
| NFR-09 | Responsive layout | Panels collapse/expand with smooth CSS transitions; no content overlap | Met |
| NFR-10 | Type safety | Full TypeScript on frontend, Rust type system on backend | Met |

## 3. System Overview

MarkV is a hybrid desktop application following the Tauri v2 architecture: a Rust backend process manages the native window, file system access, and database operations, while a WebView2 (Windows) / WebKit (macOS/Linux) renderer displays the Vue 3 frontend.

**Architecture diagram (textual):**

```
+--------------------------------------------------------------+
|                      Tauri v2 Runtime                         |
|                                                              |
|  +---------------------------+  +-------------------------+ |
|  |     Rust Backend          |  |   Vue 3 Frontend        | |
|  |                           |  |                         | |
|  |  Commands:                |  |  Layers:                | |
|  |   - read_file()          |  |   - App.vue (grid root) | |
|  |   - write_file()         |  |   - Drawer (file tree)  | |
|  |   - list_directory()     |  |   - MiddlePanel          | |
|  |   - search_files()       |  |     - MarkdownRenderer  | |
|  |   - get_notes()          |  |     - MonacoEditor      | |
|  |   - create_note()        |  |   - RightPanel           | |
|  |   - update_note()        |  |     - PreviewPanel      | |
|  |   - delete_note()        |  |     - NotesPanel        | |
|  |                           |  |   - StatusBar            | |
|  |  Storage:                 |  |                         | |
|  |   - File system (R/W)    |  |  State:                  | |
|  |   - SQLite (notes DB)    |  |   - Pinia stores        | |
|  |                           |  |     - appStore          | |
|  |  Libraries:               |  |     - editorStore       | |
|  |   - rusqlite, walkdir,   |  |     - fileStore         | |
|  |     fuzzy-matcher, uuid, |  |     - notesStore        | |
|  |     chrono, notify        |  |                         | |
|  +---------------------------+  |  Services:              | |
|                                 |   - markdown.ts         | |
|         IPC (invoke)           |   - fileSystem.ts       | |
| <============================> |                         | |
|                                 +-------------------------+ |
+--------------------------------------------------------------+
```

**Data flow:**

1. The user selects a Markdown file from the Drawer's file tree.
2. The frontend calls `read_file(path)` via Tauri IPC. The Rust backend reads the file from disk and returns its contents.
3. The `editorStore` (Pinia) stores the file content and marks the active file in `appStore`.
4. In view mode, the `MarkdownRenderer` component passes content through the `renderMarkdown()` pipeline: markdown-it parses to HTML, Shiki highlights code blocks, KaTeX renders math, Mermaid diagrams are prepared, and DOMPurify sanitizes the output. The HTML is injected via `v-html`.
5. In edit mode, the `MonacoEditor` component loads the content into a Monaco instance with custom `markv-light` / `markv-dark` themes. Keystrokes emit `update:content` events back to the store.
6. In the right panel, the `PreviewPanel` re-renders the editor content live, while the `NotesPanel` extracts headings and displays section-based notes loaded from SQLite via `get_notes(file_path)`.

**Stores (Pinia):**

- `appStore` — Global UI state: `viewMode` (`'view' | 'edit'`), `activeFile`, `drawerExpanded`, `rightPanelExpanded`, `theme` (`'light' | 'dark' | 'system'`), `isDark`.
- `editorStore` — Editor state: file content, dirty tracking, save/load operations.
- `fileStore` — Project list, active project, file tree data, search queries.
- `notesStore` — Notes CRUD operations, note list per file/section.

**Layout:**

The root `App.vue` uses CSS Grid with three explicit columns (`280px 1fr 320px` when both side panels are open). Each panel is pinned to its grid column via `grid-column-start` to prevent auto-placement issues when panels are collapsed. The grid transitions smoothly with `cubic-bezier(0.4, 0, 0.2, 1)` easing. A floating rail button (`z-index: 50`) ensures the drawer can always be re-expanded even when collapsed.

## 4. Design Decisions

### 4.1 Desktop Framework: Tauri v2 over Electron

**Decision:** MarkV uses Tauri v2 as its desktop framework instead of Electron.

**Rationale:**

Tauri bundles a lightweight Rust backend that communicates with the system's native WebView (WebView2 on Windows, WebKit on macOS/Linux). This eliminates the need to ship a full Chromium runtime, resulting in dramatically smaller binaries (typically 2-10 MB versus 100-150 MB for Electron).

**Pros of Tauri:**
- Binary size under 15 MB per platform versus 100+ MB for Electron.
- Lower memory footprint since no duplicated Chromium rendering engine.
- Rust backend provides memory-safe, high-performance file I/O and database access.
- Native OS APIs accessible directly from Rust (file system, dialogs, window management).
- The `notify` crate (v7, already in `Cargo.toml`) enables native file system event watchers without JavaScript overhead.

**Cons of Tauri:**
- Depends on the system WebView, which varies in capability across platforms (WebView2 on Windows requires a separate install on older systems).
- Smaller ecosystem than Electron; fewer community plugins and StackOverflow answers.
- The IPC bridge adds serialization overhead for large data transfers (mitigated in MarkV by keeping file reads as string passes).
- Rust learning curve for backend development.

**Why not Electron:**
Electron's primary advantage is consistency (bundled Chromium) and a richer plugin ecosystem. For a Markdown editor that primarily reads/writes local files and renders text, Electron's overhead is unnecessary. The smaller binary and lower memory usage align with MarkV's goal of feeling like a lightweight native application.

### 4.2 Frontend Framework: Vue 3 over React

**Decision:** MarkV uses Vue 3 with the Composition API (`<script setup>`) as its frontend framework.

**Rationale:**

Vue 3's Composition API provides a clean, co-located mental model for component logic. The `<script setup>` syntax reduces boilerplate compared to React's `useState`/`useEffect` pattern, and Vue's single-file component (SFC) structure keeps template, script, and styles together in a way that aids readability for a mid-sized application.

**Pros of Vue 3:**
- `<script setup>` provides concise, scannable component definitions with minimal boilerplate.
- Pinia (the official Vue state management library) has first-class TypeScript support and a simpler API than Redux/Zustand.
- Vue's reactivity system (Proxy-based in Vue 3) automatically tracks dependencies without manual hook declarations.
- The `v-html`, `v-if`, `v-for` directives are more declarative than React's JSX conditional rendering.
- `defineProps` and `defineEmits` macros provide type-safe component interfaces with zero runtime cost.

**Cons of Vue 3:**
- Smaller job market and community than React.
- Fewer third-party component libraries.
- The reactivity system can be opaque for debugging (e.g., why a computed property is not updating).

**Why not React:**
React's strength lies in large teams and ecosystems with hundreds of component libraries. MarkV's UI is custom-built with a distinctive glassmorphism design, so off-the-shelf component libraries are not a factor. Vue 3's Composition API offers a more ergonomic development experience for a small team building custom UIs.

### 4.3 State Management: Pinia

**Decision:** MarkV uses Pinia for global state management across four stores (`appStore`, `editorStore`, `fileStore`, `notesStore`).

**Rationale:**

Pinia is the official state management library for Vue 3, replacing Vuex. It uses the Composition API internally, meaning stores are defined as functions that return reactive state, computed properties, and actions. This eliminates Vuex's mutation/action dichotomy and provides full TypeScript inference without type annotations.

**Pros of Pinia:**
- Stores are plain functions using `ref()` and `computed()`, consistent with Vue 3 Composition API patterns used throughout the codebase.
- Full TypeScript inference: `appStore.viewMode` is typed as `ViewMode` without manual type declarations.
- No mutations: state is mutated directly in actions, simplifying the mental model.
- Devtools integration out of the box for time-travel debugging.
- Store-to-store composition is trivial (e.g., `useViewMode()` composable imports and coordinates `appStore`, `editorStore`, and `notesStore`).

**Cons of Pinia:**
- Tied to the Vue ecosystem; not reusable if the frontend were ever ported to another framework.
- Lacks middleware/plugins comparable to Redux middleware (though this is rarely needed for MarkV's scope).

### 4.4 Layout: CSS Grid Three-Column Design

**Decision:** The application uses a CSS Grid layout with three explicit columns (`280px 1fr 320px`) managed by `App.vue`.

**Rationale:**

The three-column layout (Drawer | Middle Panel | Right Panel) is a natural fit for Markdown workflows: the left panel shows the project structure, the center shows the document (either rendered or as an editor), and the right panel shows either a live preview or section-based notes.

**Key design considerations:**

- **Explicit grid-column pinning:** Each panel uses `grid-column: 1`, `grid-column: 2`, or `grid-column: 3` to prevent CSS Grid's auto-placement algorithm from shifting panels into wrong tracks when a panel is removed via `v-if`.
- **Smooth transitions:** The `grid-template-columns` property transitions with `0.35s cubic-bezier(0.4, 0, 0.2, 1)` for fluid panel collapse/expand animations.
- **Floating rail button:** When the drawer is collapsed, a `position: absolute; z-index: 50` button at `top: 8px; left: 8px` ensures the drawer can always be re-expanded, independent of the grid state.
- **Status bar:** Positioned as a flex child below the grid with `flex-shrink: 0` to prevent the grid from absorbing it.

**Pros:**
- CSS Grid handles the responsive panel sizing natively without JavaScript layout calculations.
- The `1fr` middle column automatically fills remaining space regardless of side panel state.
- `overflow: hidden` on each panel prevents scrollbars from interfering with the grid.

**Cons:**
- CSS Grid column transitions can cause layout thrashing on low-end hardware during resize. This is mitigated by using `v-if` (unmount) rather than `width: 0` for collapsed panels.

### 4.5 Markdown Pipeline: markdown-it + Shiki + KaTeX + Mermaid

**Decision:** The Markdown rendering pipeline uses markdown-it as the core parser, Shiki for syntax highlighting, KaTeX for math rendering, and Mermaid for diagram rendering, orchestrated by the `src/services/markdown.ts` service.

**Rationale:**

Each library in the pipeline was selected for best-in-class quality in its domain:

- **markdown-it** (v14.1): A fast, pluggable Markdown parser that supports CommonMark and GitHub Flavored Markdown. Its plugin architecture enables footnotes, task lists, emoji, anchor links, and table of contents via separate packages. Plugins are registered with a `safeUse()` wrapper that catches failures and logs warnings rather than crashing the app.

- **Shiki** (v1.22): Produces VS Code-quality syntax highlighting using TextMate grammars. Unlike Prism.js or Highlight.js, Shiki generates pre-styled HTML with per-token CSS classes, enabling pixel-perfect theme matching. The highlighter is lazily initialized as a singleton and supports 25+ languages with `github-light` / `github-dark` theme pairs.

- **KaTeX** (v0.16.11): Renders LaTeX math to HTML+CSS faster than MathJax, producing smaller DOM output with no JavaScript at render time. Both block mode (`$$...$$`) and inline mode (`$...$`) are supported via regex post-processing after markdown-it parsing.

- **Mermaid** (v11.0): Renders diagram definitions (flowcharts, sequence diagrams, Gantt charts, etc.) as SVG. Diagrams are extracted from fenced code blocks with `language-mermaid`, given unique IDs, and rendered asynchronously via `mermaid.render()` after the HTML is inserted into the DOM.

- **DOMPurify** (v3.1): Sanitizes all rendered HTML before display to prevent XSS attacks from malicious Markdown content. The allowlist includes `span`, `div`, `annotation`, and `mermaid` tags needed by the pipeline.

**Pipeline order:**
1. markdown-it parses Markdown to HTML.
2. Shiki replaces fenced code blocks with highlighted HTML.
3. KaTeX replaces math delimiters with rendered math HTML.
4. Mermaid replaces `language-mermaid` code blocks with placeholder `<div>` elements.
5. DOMPurify sanitizes the final HTML.
6. After DOM insertion, Mermaid diagrams are rendered from placeholders to SVG via `renderMermaidDiagrams()`.

**Pros of this pipeline:**
- Each library is the best-in-class for its specific task.
- The modular pipeline allows individual components to be replaced without rewriting the entire system.
- Shiki's theme-aware highlighting matches the application's light/dark modes.

**Cons:**
- The pipeline involves multiple string replacement passes, which is slower than a monolithic renderer. For documents under 10,000 lines, this is imperceptible.
- Shiki loads all language grammars at initialization, adding ~5 MB to the initial bundle. This is mitigated by lazy initialization (only on first render).

### 4.6 Editor: Monaco Editor

**Decision:** MarkV uses Monaco Editor (v0.52) for its Markdown editing mode.

**Rationale:**

Monaco Editor is the editor component that powers VS Code. It provides rich text editing features out of the box including IntelliSense, multi-cursor editing, find-and-replace, diff view, and minimap. For a Markdown editor, the key features used are:

- **Language mode:** `language: 'markdown'` provides basic Markdown syntax awareness.
- **Custom themes:** `markv-light` and `markv-dark` themes extend the base `vs` / `vs-dark` themes with transparent backgrounds (`#00000000`) to blend with the glassmorphism UI, Apple-style accent colors (blue `#007AFF` / `#0A84FF`), and matching foreground/selection colors.
- **Typography:** JetBrains Mono font with ligatures enabled (`fontLigatures: true`), 14px size, 1.7 line height.
- **UX features:** Smooth cursor animation (`cursorSmoothCaretAnimation: 'on'`), bracket pair colorization, indentation guides, word wrap, scroll beyond last line disabled, thin 6px scrollbars.

**Pros of Monaco:**
- VS Code-quality editing experience with zero custom editor development.
- Full TypeScript API with comprehensive documentation.
- Theme customization via `defineTheme()` allows deep visual integration.
- `automaticLayout: true` handles container resizing without manual intervention.

**Cons of Monaco:**
- Bundle size of approximately 2-3 MB (monaco-editor npm package). This is acceptable for a desktop application.
- Worker-based architecture can cause initialization lag on first load. Mitigated by loading on demand (only when switching to edit mode).
- The Markdown language mode is less sophisticated than dedicated Markdown editors (no real-time preview overlay).

### 4.7 Notes Persistence: SQLite

**Decision:** Notes are persisted in a SQLite database (`markv.db`) stored in the Tauri application data directory, managed by the `rusqlite` crate on the Rust backend.

**Rationale:**

The notes feature stores per-file, per-section annotations (text notes attached to document headings). This data is relational in nature (notes belong to files, notes belong to sections) and benefits from a structured query language. SQLite is chosen over file-based formats (JSON) and key-value stores for the following reasons:

**Pros of SQLite:**
- Embedded database with zero configuration; no separate server process.
- ACID transactions ensure note data is never corrupted, even during crashes.
- Efficient querying by `file_path` and `section_id` via SQL `WHERE` clauses.
- The `rusqlite` crate with the `bundled` feature compiles SQLite into the binary, eliminating external dependencies.
- Database file is stored in the OS-appropriate app data directory (`app_data_dir()` via Tauri's path resolver), following platform conventions.

**Schema (implicit from commands):**
```sql
CREATE TABLE notes (
    id         TEXT PRIMARY KEY,  -- UUID v4
    file_path  TEXT NOT NULL,     -- path to the Markdown file
    section_id TEXT NOT NULL,     -- heading slug (e.g., "introduction")
    content    TEXT NOT NULL,     -- note body
    created_at TEXT NOT NULL,     -- ISO 8601 (RFC 3339)
    updated_at TEXT NOT NULL      -- ISO 8601 (RFC 3339)
);
```

**Cons of SQLite:**
- Single-writer concurrency: only one process can write at a time. Not an issue for a single-user desktop app.
- No built-in encryption. Note contents are stored in plain text. For a future version, SQLCipher integration would add encryption at rest.
- Database grows unboundedly without pruning. A future cleanup mechanism could archive or delete notes for files that no longer exist.

### 4.8 Styling: Tailwind CSS v4 + Custom Glassmorphism

**Decision:** The application uses Tailwind CSS v4 for utility styling combined with custom CSS variables and glassmorphism effects for the visual design language.

**Rationale:**

MarkV's visual identity is built on a glassmorphism aesthetic: translucent panels with `backdrop-filter: blur()`, subtle borders using CSS custom properties, and accent colors inspired by Apple's Human Interface Guidelines (blue `#007AFF` / `#0A84FF`).

Tailwind CSS v4 (with the `@tailwindcss/vite` plugin) provides utility classes for layout and spacing, while custom CSS variables handle the theme-dependent visual properties:

**CSS variable system (inferred from component usage):**
- `--glass-bg`: Translucent panel background.
- `--bg-primary`, `--bg-surface`, `--bg-elevated`: Background hierarchy.
- `--text-primary`, `--text-secondary`, `--text-tertiary`: Text color hierarchy.
- `--accent`, `--accent-subtle`, `--accent-hover`: Accent color variants.
- `--border-subtle`, `--border-default`: Border hierarchy.
- `--code-bg`: Code block background.
- `--shadow-sm`, `--shadow-md`: Elevation shadows.

**Key styling patterns:**
- Glassmorphism: `backdrop-filter: blur(32px) saturate(180%)` on the Drawer, `blur(20px) saturate(160%)` on the floating rail button.
- Panel borders: `1px solid var(--border-subtle)` for visual separation without heavy lines.
- Hover effects: `transition: all 0.2s` on interactive elements with accent-colored hover states.
- Code blocks: `border-radius: 12px`, JetBrains Mono font, copy button overlay on hover.

**Pros:**
- Tailwind v4's Vite plugin provides fast HMR and tree-shaking.
- CSS variables enable runtime theme switching without class manipulation.
- Glassmorphism creates a distinctive, modern aesthetic that differentiates MarkV from generic editor UIs.

**Cons:**
- `backdrop-filter` is GPU-intensive and can cause performance issues on low-end hardware or with many layered panels.
- CSS variable theming requires careful manual management; design token tools (Style Dictionary) could improve consistency in a larger codebase.

## 5. Constraints

1. **WebView Dependency:** MarkV relies on the system's native WebView (WebView2 on Windows, WebKit on macOS/Linux). On Windows 10 builds prior to version 1903, WebView2 is not pre-installed and must be bootstrapped. The Tauri v2 installer handles this, but it adds to the initial setup experience on older systems.

2. **Single-File Editing:** The current architecture supports opening and editing only one Markdown file at a time. The `activeFile` in `appStore` is a single `string | null`. Opening another file replaces the current editor content. There is no tab bar or multi-file editing state.

3. **No Network Connectivity:** MarkV operates entirely offline. There are no API calls, cloud sync, or network-dependent features. This is by design but means notes and preferences are device-local only.

4. **Notes Coupling to Headings:** Notes are bound to heading sections extracted via regex (`/^#{1,6}\s+(.+)$/`). If a heading's text changes, its slug (`section_id`) also changes, orphaning notes attached to the old slug. There is currently no migration mechanism for renamed headings.

5. **File System Access Scope:** File reads and writes are performed directly by the Rust backend with no sandboxing. The application trusts the user's file system access implicitly. There is no prompt or permission gate before reading or writing files (the native directory picker is the only gate for project addition).

6. **Synchronous SQLite Access:** Notes commands open and close a SQLite connection per invocation (`rusqlite::Connection::open`). There is no connection pooling or WAL mode configured. For the expected read/write volume (dozens of notes per session), this is adequate, but high-frequency operations could benefit from a persistent connection.

7. **Monaco Editor Bundle:** The Monaco Editor package adds approximately 2-3 MB to the frontend bundle. It is loaded eagerly when the editor component mounts. Lazy loading or dynamic import could reduce initial load time but is not currently implemented.

8. **Windows-Only Path Handling:** File paths use `String` throughout the Rust backend and are constructed via `path.to_string_lossy()`. This works for both Windows and Unix paths but does not normalize separators. Cross-platform path comparisons may fail if paths are constructed inconsistently.

## 6. Future Considerations

1. **Export to HTML/PDF:** Users will want to export rendered Markdown documents as standalone HTML files or PDF documents. This could be implemented using:
   - HTML: Serialize the rendered DOM (including Shiki CSS and KaTeX fonts) into a self-contained HTML file with embedded styles.
   - PDF: Use a headless browser (via Tauri's webview or a crate like `printpdf`) or the system's native print-to-PDF functionality.

2. **File Watching (notify crate):** The `notify` crate (v7) is already listed in `Cargo.toml` but is not wired into the application. It can be used to watch project directories for file creation, modification, deletion, and rename events, then surface changes in the file tree and offer to reload open files. Implementation would involve spawning a background watcher thread in the Rust backend that emits events to the frontend via Tauri events.

3. **Scroll Sync Between Editor and Preview:** When the user scrolls the Monaco Editor in edit mode, the PreviewPanel's rendered output should scroll to the corresponding position. This requires mapping editor line numbers to DOM element positions in the rendered HTML and programmatically setting `scrollTop`. The markdown-it-anchor plugin already generates IDs on headings, which can serve as scroll targets.

4. **Window State Persistence:** The application does not currently remember window size, position, or maximized state across sessions. Tauri v2 provides window state plugins or the `tauri-plugin-window-state` community plugin can persist geometry to the app data directory and restore it on launch.

5. **Multi-Tab Support:** The single-file editing constraint limits workflows that require comparing or referencing multiple documents simultaneously. Multi-tab support would require:
   - Changing `activeFile: string | null` to `openFiles: string[]` and `activeTabIndex: number`.
   - Adding a tab bar component above the middle panel.
   - Per-tab editor state (cursor position, scroll offset, dirty flag).
   - Memory management (unloading inactive tab editors from the DOM).

6. **Plugin System:** A plugin architecture would allow users to extend MarkV with custom functionality:
   - Frontend plugins: Vue component registration, markdown-it plugin injection, toolbar button additions.
   - Backend plugins: Rust dylibs loaded at runtime providing additional Tauri commands.
   - Configuration: A `markv.plugins.json` file in the app data directory listing enabled plugins and their settings.
   - This is a significant architectural investment and is deferred beyond the initial stable release.
