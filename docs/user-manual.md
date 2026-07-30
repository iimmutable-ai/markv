# MarkV User Manual

MarkV is a modern, native Markdown viewer and editor built with Tauri, Vue, and Monaco Editor. It renders your Markdown files with rich features including syntax highlighting, math equations, Mermaid diagrams, and more -- all running locally as a fast desktop application.

---

## 1. Getting Started

### Prerequisites

Before you can run MarkV from source, make sure you have the following installed on your system:

- **Node.js 18 or later** -- required for the Vue frontend toolchain.
- **Rust** (latest stable) -- required by Tauri for the native backend. Install it from [rustup.rs](https://rustup.rs/).
- **WebView2** (Windows only) -- Microsoft Edge WebView2 Runtime, which ships with modern Windows 10/11 by default. If it is missing, the Tauri installer will prompt you to download it.
- **npm** (included with Node.js) for managing frontend dependencies.

### Installation

1. Clone the repository:
   ```bash
   git clone <repository-url>
   cd markv
   ```

2. Install the frontend dependencies:
   ```bash
   npm install
   ```

3. Launch the application in development mode:
   ```bash
   npm run tauri dev
   ```

This command starts the Vite dev server and opens a native window. The first build may take a minute while Rust compiles the Tauri backend.

### First Launch

When MarkV opens you will see a three-column layout inside a 1400 x 900 pixel window (resizable, with a minimum of 900 x 600):

- **Left column (Drawer)** -- 280 px wide. Displays the "M" logo and app name at the top, a search bar, and a list of your projects. The footer contains a theme toggle and the version label ("v0.1.0").
- **Center column (Middle Panel)** -- expands to fill the remaining space. Contains a toolbar at the top and a content area below. Since no file is open yet, you will see a centered placeholder message: "No File Selected" with the prompt "Select a markdown file from the drawer to view or edit it."
- **Right column (Right Panel)** -- 320 px wide. Displays either the Notes panel or a live Preview panel depending on the current mode.
- **Status Bar** -- a thin bar at the very bottom showing file path, current mode, cursor position (in edit mode), word count, line count, and the encoding (UTF-8).

To get started, click the **+** button in the drawer header to add your first project folder.

---

## 2. Interface Overview

MarkV uses a **three-column layout** driven by CSS Grid. Panels expand and collapse smoothly with an animated transition (0.35 s cubic-bezier curve). Each panel is pinned to its own grid column so collapsing one never pushes the others into the wrong position.

### Left Panel -- Drawer

The drawer is your project navigator. It contains:

- **Header** -- the MarkV logo, application name, and an "Add Project" button (the **+** icon).
- **Search Bar** -- a text input that filters files across all projects in real time. Type to narrow down visible files; click the clear button (the "x" circle) to reset.
- **Project List** -- each project you have added appears as a row with a folder icon, the project name, and a chevron to expand or collapse its file tree. A small **X** close button appears on hover. The currently active project is highlighted.
- **Footer** -- a sun/moon icon button for toggling the theme, and the current version string.

When the drawer is collapsed it is completely hidden (0 px width). A small floating **hamburger rail button** (32 x 32 px, top-left corner) appears so you can always re-open it. The drawer can also be toggled from the toolbar or with the keyboard shortcut **Ctrl+B**.

### Center Panel -- Middle Panel

The center column holds the main content area:

- **Toolbar** -- a horizontal bar with three groups of controls (described below).
- **Content Area** -- displays either the rendered Markdown view or the Monaco editor, depending on the active mode. When no file is open, a friendly empty-state message is shown.

### Right Panel -- Right Panel

This panel changes its content based on the current mode:

- **View Mode** -- shows the **Notes** panel where you can attach per-section notes to the current document.
- **Edit Mode** -- shows a live **Preview** panel that re-renders the Markdown in real time as you type.

The panel can be toggled from the toolbar or with the keyboard shortcut **Ctrl+Shift+P**.

### Status Bar

A persistent bar at the bottom of the window. It is divided into three sections:

| Section | Information Shown |
|---|---|
| Left | Full file path (directory highlighted in a subtle color, filename in a brighter weight). Shows "No file open" when nothing is selected. |
| Center | Current mode ("View Mode" or "Edit Mode"), cursor line/column position in edit mode, and a yellow dot indicator when there are unsaved changes. |
| Right | Word count, line count, and file encoding (UTF-8). |

---

## 3. Project Management

### Adding a Project Folder

1. Click the **+** button in the top-right of the drawer header.
2. A native folder picker dialog opens titled "Select Project Folder."
3. Choose a directory and confirm. The directory name is used as the project label.
4. MarkV reads the folder recursively and displays all files in a tree structure. The new project is automatically set as active and expanded.

### Switching Between Projects

Click on any project row in the drawer to make it the active project. The file tree updates to show that project's contents, and the project name is highlighted with the accent color.

### Closing a Project

1. Hover over a project row -- a small **X** button appears on the right side.
2. Click the **X** button. A confirmation bar slides in asking "Close project?" with **Close** and **Cancel** buttons.
3. Click **Close** to remove the project. If the closed project was active, MarkV switches to the next available project (or shows no project if none remain). The editor and notes are reset when the active project is removed.

### Expanding and Collapsing File Trees

Each project row has a **chevron** on its left edge:
- Click the **right-pointing chevron** (`>` ) to expand the project and reveal its file tree.
- Click the **down-pointing chevron** (`v`) to collapse it again.

Folders within the file tree can also be expanded and collapsed independently by clicking on them. The search bar filters the visible tree in real time -- only files and folders matching the query are shown.

---

## 4. Viewing Markdown

### Opening a File

Navigate the file tree in the drawer and click any Markdown file. MarkV loads the file content, switches to **View Mode** automatically, and renders it in the center panel.

### Supported File Formats

MarkV recognizes files with the following extensions as Markdown: `.md`, `.markdown`, `.mdown`, `.mkd`, `.mkdn`, `.mdwn`, `.mdtxt`, `.mdtext`, `.text`.

### Rendered Features

The Markdown renderer (powered by markdown-it with DOMPurify sanitization) supports a rich set of features:

**Syntax Highlighting**
Code blocks with a language tag (e.g., ` ```javascript `) are highlighted with **Shiki** using the GitHub Light or GitHub Dark theme, depending on your active theme. Over 25 languages are supported including JavaScript, TypeScript, Python, Rust, Go, Java, C/C++, C#, PHP, Ruby, Swift, Kotlin, HTML, CSS, SCSS, SQL, Bash, PowerShell, JSON, YAML, XML, Dockerfile, and TOML.

**Copy Code Buttons**
Every code block gets a floating "copy" button in its top-right corner on hover. Click it to copy the raw code to your clipboard. The button icon changes to a checkmark for 2 seconds to confirm the action.

**Math Equations (KaTeX)**
Inline math is written between single dollar signs: `$E = mc^2$`. Block-level math uses double dollar signs: `$$\int_0^1 x\,dx$$`. Equations are rendered with KaTeX.

**Mermaid Diagrams**
Write a Mermaid diagram inside a fenced code block tagged with `mermaid`:

    ```mermaid
    graph TD
      A[Start] --> B[End]
    ```

The diagram is rendered as an SVG when the Markdown is displayed.

**Table of Contents**
Use the `[toc]` marker anywhere in your document to insert an auto-generated table of contents built from headings at levels 1 through 3.

**Task Lists**
GFM-style task lists are fully supported:

```
- [x] Completed item
- [ ] Pending item
```

Checkboxes are rendered with labels and can be visually toggled.

**Footnotes**
Footnote syntax (`[^1]` and `[^1]: Definition`) renders numbered superscript links with a footnote section at the bottom of the document.

**Emojis**
Standard emoji shortcodes (`:smile:`, `:rocket:`) are rendered inline using the markdown-it-emoji plugin.

**Anchor Links**
All headings at levels 1 through 4 automatically receive anchor IDs. Click any heading to copy its link reference.

**Linkify and Typography**
Plain URLs in text are automatically converted to clickable links. Typographic enhancements (smart quotes, em dashes, etc.) are enabled.

---

## 5. Editing Markdown

### Switching to Edit Mode

When viewing a Markdown file, click the **Edit** button in the toolbar's center mode toggle (or press **Ctrl+E**). The center panel is replaced by the Monaco code editor and the right panel switches from Notes to the live Preview.

### Monaco Editor Features

MarkV embeds the Monaco editor (the same engine behind VS Code) with the following configuration:

- **Language**: Markdown, with custom color themes (`markv-light` and `markv-dark`) that match the app's accent colors.
- **Font**: JetBrains Mono (with SF Mono, Fira Code, and Menlo as fallbacks), 14 px size, ligatures enabled.
- **Line height**: 1.7 for comfortable reading.
- **Word wrap**: Enabled (`wordWrap: 'on'`).
- **Line numbers**: Always visible.
- **Bracket pair colorization**: Enabled, with visual bracket pair and indentation guides.
- **Smooth scrolling**: Enabled.
- **Cursor**: Smooth caret animation and blinking.
- **Minimap**: Disabled to maximize editing space.
- **Tab size**: 2 spaces.

### Live Preview

When in Edit Mode, the right panel shows a **live Preview** that re-renders the full Markdown output every time the editor content changes. A small pulsing dot appears in the preview header while rendering is in progress. The preview includes all the same rendering features as View Mode (syntax highlighting, math, Mermaid, etc.).

### Auto-Save Behavior

Edits are auto-saved with a **300 ms debounce**. After you stop typing, the file is written to disk automatically. During a save, the toolbar shows a pulsing "Saving..." indicator and the status bar displays a yellow dot next to "Modified." Once the save completes, the dirty indicator disappears and the "Saving..." text vanishes.

### Saving Manually

You can trigger an immediate save at any time by pressing **Ctrl+S** or clicking the **Save** button in the toolbar (visible only in Edit Mode when there are unsaved changes). The Save button is disabled when the content already matches the file on disk.

When switching from Edit Mode back to View Mode (via **Ctrl+E**), any unsaved changes are saved automatically before the mode switches.

---

## 6. Notes System

### What Are Notes?

Notes are short text annotations you can attach to specific sections (headings) of a Markdown document. They help you record comments, reminders, or questions alongside the content without modifying the original file. Notes are stored per-file and persist between sessions.

### How the Notes Panel Works

The Notes panel appears in the right column when you are in **View Mode** and have a Markdown file open. The panel:

1. **Extracts headings** from the current document (all levels, H1 through H6).
2. **Groups notes by section** -- each heading becomes a collapsible section in the panel, and its indentation reflects the heading level.
3. **Shows a badge** with the total note count in the panel header, and per-section counts beside each heading.

If the document has no headings, the panel shows "No sections found" with the hint "Add headings (# H1, ## H2) to create note sections."

### Adding a Note

1. Find the section (heading) where you want to attach a note.
2. Click the **"Add note"** button (a dashed-border button with a plus icon) below the section's existing notes.
3. A text area appears with the placeholder "Write a note..."
4. Type your note.
5. Press **Ctrl+Enter** (or **Cmd+Enter** on macOS) to submit, or click the **Add** button.
6. The note appears in the section and the badge count updates.

### Editing a Note

1. Click the **Edit** link below an existing note.
2. The note switches to a text area pre-filled with the current content.
3. Modify the text and press **Ctrl+Enter** (or **Cmd+Enter**) to save, or click **Save**. Click **Cancel** to discard changes.

### Deleting a Note

Click the **trash icon** (red on hover) next to a note to delete it immediately. There is no confirmation prompt.

### Expanding and Collapsing Sections

Click any heading row in the Notes panel to toggle its expansion state. All sections are expanded by default when a new document is opened. Sections are visually indented based on their heading level (H1 at the left, H2 indented 12 px, H3 indented 24 px, etc.).

---

## 7. Keyboard Shortcuts

| Shortcut | Action | Context |
|---|---|---|
| **Ctrl+E** (or **Cmd+E**) | Toggle between View Mode and Edit Mode | Always. When switching away from Edit Mode, unsaved changes are auto-saved first. |
| **Ctrl+B** (or **Cmd+B**) | Toggle the left drawer (open/close) | Always. A floating rail button also appears when the drawer is closed. |
| **Ctrl+Shift+P** (or **Cmd+Shift+P**) | Toggle the right panel (open/close) | Always. In View Mode this controls the Notes panel; in Edit Mode it controls the Preview panel. |
| **Ctrl+S** (or **Cmd+S**) | Save the current file manually | Only in Edit Mode. Triggers an immediate write to disk. |
| **Ctrl+Enter** (or **Cmd+Enter**) | Submit a note (add or save edit) | When the Notes panel text area is focused. |

---

## 8. Themes

MarkV supports **Light** and **Dark** themes. There is also a **System** option that follows your operating system's preference (and reacts automatically if the system theme changes).

### Toggling the Theme

Click the **sun/moon icon** in the bottom-left corner of the drawer footer. Clicking it toggles between light and dark mode. The current selection applies immediately to the entire interface -- including the Markdown renderer (code blocks switch between GitHub Light and GitHub Dark), the Monaco editor (switches between `markv-light` and `markv-dark` themes), the status bar, and all UI panels.

### Theme Persistence

The theme setting is managed by the app store and initialized on launch. The system theme listener reacts to OS-level changes in real time, so if you choose the system option and change your OS dark mode setting, MarkV will follow along.

---

## 9. FAQ

### What file formats does MarkV support?

MarkV recognizes and opens Markdown files with these extensions: `.md`, `.markdown`, `.mdown`, `.mkd`, `.mkdn`, `.mdwn`, `.mdtxt`, `.mdtext`, `.text`. Non-Markdown files are visible in the project file tree but cannot be opened for viewing or editing.

### How are files tracked?

When you add a project folder, MarkV reads its entire contents recursively and builds an in-memory file tree. Files are listed from the filesystem at the time the project is added. If you add, rename, or delete files on disk, the changes are not reflected until you re-add the project or trigger a tree refresh. The file tree search is purely local -- it filters the in-memory tree by filename matching your query (case-insensitive).

### Where are notes stored?

Notes are persisted through the Tauri backend via the `get_notes`, `create_note`, `update_note`, and `delete_note` commands. They are stored per-file, keyed by file path and section ID (derived from the heading text). If the backend is unavailable, notes fall back to an in-memory store for the session and are lost when the application closes. Notes are tied to the document's headings -- if you remove or rename a heading, notes for the old heading ID will no longer appear under the new heading.

### Does MarkV auto-save my edits?

Yes. While editing, changes are auto-saved with a 300 ms debounce after you stop typing. A "Saving..." indicator appears in the toolbar during the write, and a yellow dot in the status bar shows when there are unsaved changes. You can also save manually with **Ctrl+S** at any time.

### Can I use MarkV without adding a project?

MarkV requires at least one project folder to be added before you can open files. The drawer is the entry point for all file access. Click the **+** button to get started.

### What happens if I close the active project?

When you close the project that is currently active, MarkV switches to the next available project in your list. If there are no other projects, the editor is reset and the content area shows the "No File Selected" empty state. Any unsaved notes for files in the removed project are cleared from memory.
