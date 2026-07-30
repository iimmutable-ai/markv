# MarkV UAT Test Plan

**Version:** 0.1.0
**Product:** MarkV — Modern Markdown Viewer
**Date:** 2026-07-30
**Status:** Draft

---

## 1. Test Environment

| Item                | Requirement                              |
|---------------------|------------------------------------------|
| Operating System    | Windows 10+, macOS 12+, Ubuntu 22.04+    |
| Runtime             | WebView2 (Windows), WKWebView (macOS), WebKitGTK (Linux) |
| Window Size         | 1400 x 900 (default from `tauri.conf.json`) |
| Minimum Window      | 900 x 600 (`minWidth` / `minHeight`)    |
| Node.js             | 18+                                      |
| Rust                | 1.85+                                    |
| Build Command       | `npm run tauri dev` (dev) / `npm run tauri build` (production) |
| Dev Server          | `http://localhost:1420`                  |

### Environment Notes

- The app window opens at 1400x900 by default. All tests assume this resolution unless otherwise noted.
- On Windows, WebView2 must be installed (ships with Windows 11; installable on Windows 10 via `Evergreen Standalone Installer`).
- Test both light and dark themes for every scenario.

---

## 2. Test Scenarios

| ID | Feature | Preconditions | Steps | Expected Result | Priority | Status |
|----|---------|----------------|-------|-----------------|----------|--------|
| TS-001 | Add project folder | App running, no projects open | 1. Click the `+` button in the Drawer header. 2. A native folder picker dialog opens. 3. Select a folder containing markdown files. 4. Confirm the selection. | The project appears in the Drawer project list. The project row auto-expands, showing its file tree. The project is set as the active project. | High | Not Run |
| TS-002 | Switch between projects | At least two projects added to the Drawer | 1. Click the name/label of a non-active project in the Drawer. 2. The previously active project deselects. | Clicked project becomes active (highlighted with accent background). Its file tree becomes visible (auto-expanded). `activeProject` in the `files` store updates. | High | Not Run |
| TS-003 | Close a project with confirmation | One or more projects open in the Drawer | 1. Hover over a project row. 2. The close (`X`) button appears on the right side. 3. Click the `X` button. 4. A confirmation bar appears with "Close project?", Close, and Cancel buttons. 5. Click "Close". | The confirmation bar disappears. The project is removed from the list. If the closed project was active: editor resets, notes reset, active file is set to null. Expanded folder state for that project is cleaned from `expandedFolders`. If another project exists, it becomes active. | High | Not Run |
| TS-004 | Expand/collapse project file tree | At least one project added | 1. Click the chevron icon on a project header row. 2. The file tree collapses (chevron points right, folder icon changes to closed folder). 3. Click the chevron again. | Toggling: Step 1 collapses the nested file tree. Step 3 re-expands it. The project's `expandedProjects` Set in the `files` store is updated accordingly. | Medium | Not Run |
| TS-005 | Open a markdown file for viewing | A project with markdown files is added and expanded in the Drawer | 1. Click a `.md` file in the file tree. | The file opens in view mode. `activeFile` is set in the `app` store. Editor store loads the file content. `MarkdownRenderer` displays the rendered HTML. The file is highlighted in the file tree. | High | Not Run |
| TS-006 | Syntax highlighting in rendered view | A markdown file with fenced code blocks (e.g., ` ```typescript `) is open in view mode | 1. Observe the rendered code block. | The code block uses Shiki syntax highlighting with the appropriate theme (`github-light` for light mode, `github-dark` for dark mode). Keywords, strings, comments, and numbers have distinct colors. The code block has rounded corners (12px), subtle border, and monospace font (JetBrains Mono). | High | Not Run |
| TS-007 | Math rendering (KaTeX) | A markdown file containing `$$ E = mc^2 $$` (block math) and `$a^2 + b^2 = c^2$` (inline math) is open in view mode | 1. Observe the rendered output. | Block math renders in a `<div class="katex-display">` with full display-mode KaTeX formatting. Inline math renders inline with KaTeX. If math expression has an error, a `math-error` element is shown instead of crashing. | High | Not Run |
| TS-008 | Diagram rendering (Mermaid) | A markdown file with a ```` ```mermaid ```` code block containing valid Mermaid syntax (e.g., `graph TD; A-->B`) is open in view mode | 1. Open the file in view mode. 2. Wait for the rendering pipeline to complete. | The mermaid code block is replaced by an SVG diagram rendered by Mermaid. The diagram is visible in the rendered view. If Mermaid rendering fails, a warning is logged to the console but the app does not crash. | High | Not Run |
| TS-009 | Copy code button on code blocks | A markdown file with fenced code blocks is open in view mode | 1. Hover over a `<pre>` code block. 2. A copy button appears in the top-right corner of the code block. 3. Click the copy button. | The copy button becomes visible on hover (opacity transitions from 0 to 1). Clicking copies the raw code text to the clipboard. The button icon changes to a checkmark and turns green (`.copied` class). After 2 seconds, the icon reverts to the copy icon. | Medium | Not Run |
| TS-010 | Switch to edit mode (Ctrl+E) | A markdown file is open in view mode | 1. Press `Ctrl+E` (or `Cmd+E` on macOS). | The view toggles from View mode to Edit mode. The `MarkdownRenderer` is unmounted and the `MonacoEditor` is mounted in its place. The toolbar mode toggle button updates to show Edit as active. The right panel switches from NotesPanel to PreviewPanel (live preview). | High | Not Run |
| TS-011 | Live preview while editing | A markdown file is open in edit mode, right panel is visible | 1. Type text in the Monaco editor. 2. Observe the right panel Preview. | The Preview panel re-renders on every content change (via `watch` on `editorStore.content`). The rendering pipeline runs: markdown-it parse, Shiki highlight, KaTeX math, Mermaid diagrams, DOMPurify sanitize. A pulsing blue dot appears on the Preview header while rendering is in progress. | High | Not Run |
| TS-012 | Auto-save behavior | A markdown file is open in edit mode | 1. Type changes in the Monaco editor. 2. Stop typing and wait at least 300ms. 3. Observe the toolbar dirty indicator and saving indicator. | `editorStore.setContent()` calls `debouncedSave()` with a 300ms debounce. After the debounce fires, `fileSystem.writeFile()` is called via Tauri IPC. The toolbar "Saving..." indicator appears with a pulsing icon during save. After save completes, the dirty indicator (amber dot) disappears. `originalContent` is updated to match `content`. | High | Not Run |
| TS-013 | Manual save (Ctrl+S) | A markdown file is open in edit mode with unsaved changes | 1. Press `Ctrl+S` (or `Cmd+S` on macOS). | The `useViewMode` composable intercepts the keyboard shortcut and calls `editorStore.saveFile()`. The file is saved immediately (no debounce). The dirty indicator clears. The toolbar Save button becomes disabled (`hasChanges` is false). | High | Not Run |
| TS-014 | Add/edit/delete notes on a section | A markdown file with headings (e.g., `# Section 1`, `## Sub-section`) is open in view mode, right panel is visible showing NotesPanel | 1. Observe the Notes panel — headings from the markdown file are listed as collapsible sections. 2. Click "Add note" under a section. 3. Type a note in the textarea. 4. Press `Ctrl+Enter` or click "Add". 5. The note appears in the section. 6. Click "Edit" on the note. 7. Modify the text. 8. Press `Ctrl+Enter` or click "Save". 9. Click the delete (trash) icon on the note. | Each step works: Notes are created via `notesStore.addNote()` (Tauri IPC `create_note`), updated via `updateNote()`, and deleted via `deleteNote()`. The note count badge on the Notes header updates. Section note counts update. If Tauri IPC fails, a local fallback note is created (using `crypto.randomUUID()`). | High | Not Run |
| TS-015 | Toggle drawer collapse and re-expand (Ctrl+B) | The Drawer is visible and expanded | 1. Press `Ctrl+B` (or `Cmd+B`). 2. The Drawer collapses (the 280px column transitions to 0px with a 0.35s cubic-bezier animation). 3. A floating rail button appears at top-left (z-index 50, position absolute). 4. Click the floating rail button (or press `Ctrl+B` again). | The Drawer re-expands. The three-column layout is preserved: the Middle panel stays in column 2 (via `.col-middle { grid-column: 2 }`), and the Right panel stays in column 3 (via `.col-right { grid-column: 3 }`). The floating rail button disappears when the drawer is expanded. | High | Not Run |
| TS-016 | Toggle right panel (Ctrl+Shift+P) | The right panel is visible | 1. Press `Ctrl+Shift+P` (or `Cmd+Shift+P`). 2. The right panel collapses (320px to 0px with animation). 3. Press `Ctrl+Shift+P` again. | The right panel re-appears. The Middle panel remains in column 2 and does not shift to column 3. The layout grid template columns transition smoothly. | High | Not Run |
| TS-017 | Switch light/dark theme | App running in any state | 1. Click the theme toggle button (moon/sun icon) in the Drawer footer. 2. Observe all panels. | CSS variables flip between light and dark values. `document.documentElement.classList` toggles `dark`. The markdown renderer re-renders (watches `appStore.isDark`) with the appropriate Shiki theme. Monaco editor switches between `markv-light` and `markv-dark` custom themes. Status bar, toolbar, and all panels reflect the new theme. | Medium | Not Run |
| TS-018 | Fuzzy file search | At least one project with files is added to the Drawer | 1. Click the search input in the Drawer. 2. Type a partial file name (e.g., "read" to match "README.md"). 3. Observe the file tree. | The file tree filters in real-time as the user types (`SearchBar.vue` watches the `query` ref and calls `fileStore.setSearchQuery()`). The `filterTree()` helper performs a case-insensitive substring match on `node.name`. Folders whose children match are preserved (with filtered children). Non-matching items are hidden. The clear button (`X`) appears when query is non-empty. | Medium | Not Run |
| TS-019 | Collapsible panels don't break layout | App running with all three panels visible | 1. Collapse the Drawer (Ctrl+B). 2. Verify the Middle panel occupies column 2 and the Right panel occupies column 3. 3. Collapse the Right panel (Ctrl+Shift+P). 4. Verify the Middle panel still occupies column 2. 5. Expand the Right panel. 6. Expand the Drawer. 7. Verify all three panels are visible in their correct columns. | At every step, CSS Grid auto-placement does not shift panels to wrong columns. Each panel has an explicit `grid-column` class (`col-drawer: 1`, `col-middle: 2`, `col-right: 3`). The `v-if` directives unmount collapsed panels without affecting grid-column placement of remaining panels. The toolbar inside MiddlePanel is never pushed off-screen. | High | Not Run |
| TS-020 | Status bar shows correct file info | A markdown file is open | 1. Open a markdown file. 2. Observe the status bar. 3. Switch to edit mode. 4. Move the cursor in the editor. 5. Make unsaved changes. | Status bar left section shows file directory and file name. Center section shows "View Mode" or "Edit Mode" with accent color. In edit mode, it shows `Ln N, Col N` cursor position. In edit mode with unsaved changes, an amber "Modified" indicator appears. Right section shows word count and line count (computed by `editorStore.updateStats()`). Encoding is always "UTF-8". | Medium | Not Run |

---

## 3. Sign-Off

| Role              | Name        | Signature     | Date         |
|-------------------|-------------|---------------|--------------|
| Product Owner     |             |               |              |
| QA Lead           |             |               |              |
| Developer         |             |               |              |
| Release Manager   |             |               |              |

**Sign-off Criteria:**

- All High-priority scenarios must pass.
- No more than 2 Medium-priority scenarios may remain open, with documented exceptions.
- All regression scenarios (see `regression-test-plan.md`) must pass.
