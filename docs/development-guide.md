# MarkV Development Guide

**Version:** 0.1.0
**Product:** MarkV -- Modern Markdown Viewer

---

## 1. Prerequisites

| Tool | Version | Notes |
|------|---------|-------|
| Node.js | 18+ | Required for Vite, Vue, and frontend tooling |
| npm | 9+ (ships with Node.js) | Package manager |
| Rust | 1.85+ | Required for Tauri backend |
| Cargo | Latest stable | Ships with Rust toolchain |
| WebView2 | Latest (Windows only) | Pre-installed on Windows 11; install via [Evergreen Standalone Installer](https://developer.microsoft.com/en-us/microsoft-edge/webview2/) on Windows 10 |
| Git | 2.x | Version control |

### Windows-Specific: Cargo PATH

Cargo installs to `%USERPROFILE%\.cargo\bin` by default. Add this directory to your system `PATH`:

```
setx PATH "%PATH%;%USERPROFILE%\.cargo\bin"
```

Or add it via **System Properties > Environment Variables > Path > Edit > New** and enter `%USERPROFILE%\.cargo\bin`.

Verify with:

```bash
cargo --version
```

---

## 2. Setup

```bash
# 1. Clone the repository
git clone <repository-url> markv
cd markv

# 2. Install frontend dependencies
npm install

# 3. Launch in development mode (opens Tauri window with hot reload)
npm run tauri dev
```

The first `npm run tauri dev` run will compile the Rust backend, which may take several minutes. Subsequent launches use incremental compilation and are much faster.

---

## 3. Project Structure

```
markv/
|-- package.json                     # Frontend dependencies and scripts
|-- vite.config.ts                   # Vite build config (port 1420, @ alias)
|-- tsconfig.json                    # TypeScript config
|-- src-tauri/
|   |-- Cargo.toml                   # Rust dependencies
|   |-- tauri.conf.json              # Tauri window config (1400x900)
|   |-- src/
|       |-- lib.rs                   # Tauri app entry, command registration
|       |-- main.rs                  # Main binary entry
|       |-- commands/                # Tauri IPC commands
|       |-- db.rs                    # SQLite database setup
|-- src/
|   |-- main.ts                      # Vue app entry (createApp, Pinia)
|   |-- App.vue                      # Root layout (CSS Grid, floating rail)
|   |-- env.d.ts                     # TypeScript environment declarations
|   |-- assets/                      # Static assets (icons, images)
|   |-- components/
|   |   |-- Drawer/
|   |   |   |-- Drawer.vue           # Project list, add/close/switch, file tree
|   |   |   |-- FileTreeItem.vue     # Recursive folder/file tree item
|   |   |   |-- SearchBar.vue        # File search input with clear button
|   |   |-- MiddlePanel/
|   |   |   |-- MiddlePanel.vue      # View/edit mode container
|   |   |   |-- Toolbar.vue          # Panel toggles, mode toggle, save button
|   |   |   |-- MarkdownRenderer.vue # Rendered markdown view (Shiki, KaTeX, Mermaid)
|   |   |   |-- MonacoEditor.vue     # Monaco-based markdown editor
|   |   |-- RightPanel/
|   |   |   |-- RightPanel.vue       # Notes/Preview mode switcher
|   |   |   |-- NotesPanel.vue       # Section-based notes CRUD
|   |   |   |-- PreviewPanel.vue     # Live rendered markdown preview
|   |   |-- StatusBar/
|   |       |-- StatusBar.vue        # File path, mode, cursor, word/line count
|   |-- composables/
|   |   |-- useViewMode.ts           # Keyboard shortcuts (Ctrl+E, Ctrl+B, Ctrl+Shift+P, Ctrl+S)
|   |   |-- useNotes.ts              # Notes composition helper
|   |   |-- useMarkdownRenderer.ts   # Markdown rendering composable
|   |-- stores/
|   |   |-- app.ts                   # App state (theme, viewMode, panels, activeFile)
|   |   |-- editor.ts                # Editor state (content, cursor, stats, auto-save)
|   |   |-- files.ts                 # File tree state (projects, folders, search)
|   |   |-- notes.ts                 # Notes state (CRUD via Tauri IPC)
|   |-- services/
|   |   |-- markdown.ts              # Rendering pipeline (markdown-it, Shiki, KaTeX, Mermaid, DOMPurify)
|   |   |-- fileSystem.ts            # File read/write via Tauri plugin-fs
|   |   |-- tauri.ts                 # Tauri invoke wrapper
|   |-- styles/
|   |   |-- globals.css              # Global CSS variables and resets
|   |   |-- liquid-glass.css         # Glassmorphism utility styles
|   |   |-- typography.css           # Font and text styles
|   |-- types/
|   |   |-- app.ts                   # ViewMode, Theme type definitions
|   |   |-- file.ts                  # FileInfo, Project type definitions
|   |   |-- note.ts                  # Note type definition
|   |   |-- shims.d.ts              # Module shims (e.g., .vue)
|   |-- utils/
|       |-- debounce.ts              # Generic debounce utility
|       |-- dom.ts                   # DOM helpers (e.g., copyToClipboard)
```

---

## 4. Build Commands

| Command | Description |
|---------|-------------|
| `npm run dev` | Start Vite dev server only (no Tauri window). Serves at `http://localhost:1420`. |
| `npm run build` | Type-check (`vue-tsc --noEmit`) then build frontend to `dist/`. |
| `npm run tauri dev` | Start Vite dev server + Tauri native window. Hot reload for both frontend and Rust. |
| `npm run tauri build` | Production build: type-check, Vite build, Rust compile, create installer bundles. |
| `npm run preview` | Preview the production build locally via Vite. |
| `npx vue-tsc --noEmit` | Run TypeScript type-checking only (no build output). |

### Dev Server

- **URL:** `http://localhost:1420`
- **Port:** 1420 (strict — will error if port is already in use)
- **Hot reload:** Enabled for `src/` files; `src-tauri/` is ignored
- **Path alias:** `@` maps to `src/` (configured in `vite.config.ts`)

---

## 5. Coding Conventions

### Vue 3 Composition API

All components use `<script setup lang="ts">` syntax. No Options API.

```vue
<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import { useAppStore } from '@/stores/app'

const appStore = useAppStore()
const count = ref(0)
const double = computed(() => count.value * 2)

onMounted(() => {
  console.log('mounted')
})
</script>
```

### Pinia Stores

Stores use the setup syntax with `defineStore`:

```ts
import { defineStore } from 'pinia'
import { ref, computed } from 'vue'

export const useMyStore = defineStore('my', () => {
  const value = ref<string>('')
  const isReady = computed(() => value.value.length > 0)

  function setValue(v: string) {
    value.value = v
  }

  return { value, isReady, setValue }
})
```

State is accessed directly — no prop drilling. Components import and call store actions/computed properties.

### TypeScript Strict Mode

- All `.ts` and `.vue` files use TypeScript.
- The build script runs `vue-tsc --noEmit` before Vite build to catch type errors.
- Type definitions live in `src/types/`.

### File Naming

| Type | Convention | Example |
|------|-----------|---------|
| Components | PascalCase with `.vue` extension | `Drawer.vue`, `FileTreeItem.vue`, `NotesPanel.vue` |
| Composables | camelCase with `use` prefix + `.ts` | `useViewMode.ts`, `useNotes.ts` |
| Stores | camelCase | `app.ts`, `editor.ts`, `files.ts`, `notes.ts` |
| Services | camelCase | `markdown.ts`, `fileSystem.ts`, `tauri.ts` |
| Utilities | camelCase | `debounce.ts`, `dom.ts` |
| Types | camelCase | `app.ts`, `file.ts`, `note.ts` |

### CSS

- **Tailwind CSS v4** via `@tailwindcss/vite` plugin. Utilities are available in templates.
- **Custom CSS variables** for theming, defined in `src/styles/globals.css`:
  - Colors: `--bg-primary`, `--bg-elevated`, `--bg-surface`, `--glass-bg`, `--text-primary`, `--text-secondary`, `--text-tertiary`, `--accent`, `--accent-subtle`, `--border-subtle`, `--border-default`, `--code-bg`, `--shadow-sm`, `--shadow-md`
  - Dark mode: toggled via `.dark` class on `<html>`, using CSS variable overrides
- **Scoped styles** (`<style scoped>`) are the default for components.
- **Deep selectors** (`:deep()`) are used for targeting rendered markdown HTML and third-party component internals.

### Component Structure

Follow this order within `<script setup>`:

1. Imports
2. Props (`defineProps`)
3. Emits (`defineEmits`)
4. Store instances
5. Local refs and reactive state
6. Computed properties
7. Watchers
8. Lifecycle hooks (`onMounted`, `onUnmounted`)
9. Functions/methods
10. Return (if using non-setup defineStore)

Follow this order within the `<template>`:

1. Conditional wrappers (`v-if`)
2. Component hierarchy (parent before children)
3. Loop containers (`v-for`)

Follow this order within `<style scoped>`:

1. Container/layout styles
2. Header styles
3. Content/item styles
4. Button/interactive styles
5. State variants (`.active`, `.hover`, `.disabled`)
6. Animations (`@keyframes`)
7. Deep selectors (`:deep()`)

---

## 6. Architecture Patterns

### Tauri IPC (Rust <-> Frontend)

Rust commands are defined in `src-tauri/src/` and registered in the Tauri builder. The frontend invokes them through `src/services/tauri.ts`:

```ts
// src/services/tauri.ts
import { invoke } from '@tauri-apps/api/core'

export const tauri = {
  async invoke<T>(cmd: string, args?: Record<string, any>): Promise<T> {
    return invoke<T>(cmd, args)
  },
}
```

Usage in stores:

```ts
// src/stores/notes.ts
const note = await tauri.invoke<Note>('create_note', {
  filePath: currentFilePath.value,
  sectionId,
  content,
})
```

Tauri plugins used:

| Plugin | Cargo Feature | Frontend Package | Purpose |
|--------|--------------|-----------------|---------|
| `tauri-plugin-fs` | `tauri-plugin-fs = "2"` | `@tauri-apps/plugin-fs` | File system read/write |
| `tauri-plugin-sql` | `tauri-plugin-sql = { version = "2", features = ["sqlite"] }` | `@tauri-apps/plugin-sql` | SQLite database for notes |
| `tauri-plugin-dialog` | `tauri-plugin-dialog = "2"` | `@tauri-apps/plugin-dialog` | Native folder picker dialog |
| `tauri-plugin-shell` | `tauri-plugin-shell = "2"` | -- | Shell access |

### State Management (Pinia)

Four stores manage all application state. No prop drilling.

| Store | File | Responsibility |
|-------|------|---------------|
| `app` | `src/stores/app.ts` | Theme, view mode, active file, panel visibility |
| `editor` | `src/stores/editor.ts` | File content, original content, cursor position, word/line/char counts, auto-save, manual save |
| `files` | `src/stores/files.ts` | Projects list, active project, folder expand state, file tree, search query |
| `notes` | `src/stores/notes.ts` | Notes map keyed by file path, section-based CRUD via Tauri IPC |

Cross-store communication:

- `files.ts` imports `app.ts`, `editor.ts`, and `notes.ts` for cleanup during `removeProject()`.
- `editor.ts` imports `app.ts` to get `activeFile` for save/load operations.
- `useViewMode.ts` (composable) imports all four stores for keyboard shortcuts.

### Rendering Pipeline

The rendering pipeline in `src/services/markdown.ts`:

1. **Parse** -- `markdown-it` converts markdown to HTML (with plugins: footnote, task-lists, emoji, anchor, toc-done-right)
2. **Highlight** -- Shiki syntax-highlights code blocks (themes: `github-light` / `github-dark`)
3. **Math** -- KaTeX renders `$$ ... $$` (display) and `$ ... $` (inline)
4. **Diagrams** -- Mermaid code blocks are converted to placeholder `<div class="mermaid">` elements
5. **Sanitize** -- DOMPurify sanitizes the final HTML (XSS protection)
6. **Post-render** -- `renderMermaidDiagrams()` in `MarkdownRenderer.vue` / `PreviewPanel.vue` renders Mermaid SVGs after DOM mount

Plugin safety: The `safeUse()` function wraps each markdown-it plugin registration. It normalizes CJS/ESM interop, validates the plugin is callable, and catches errors with a `console.warn` instead of crashing.

### Auto-Save

The editor store implements auto-save with a 300ms debounce:

```ts
// src/stores/editor.ts
const debouncedSave = debounce(async () => {
  const appStore = useAppStore()
  if (!appStore.activeFile || !hasChanges.value) return
  await fileSystem.writeFile(appStore.activeFile, content.value)
  originalContent.value = content.value
  isDirty.value = false
}, 300)
```

Called from `setContent()`, which is triggered by Monaco's `onDidChangeModelContent` event.

### Layout System (CSS Grid)

The root layout in `App.vue` uses CSS Grid with three explicit columns:

```ts
const gridTemplateColumns = computed(() => {
  const drawer = appStore.drawerExpanded ? '280px' : '0px'
  const right = appStore.rightPanelExpanded ? '320px' : '0px'
  return `${drawer} 1fr ${right}`
})
```

Each panel has an explicit `grid-column` class to prevent auto-placement issues:

```css
.col-drawer { grid-column: 1; }
.col-middle { grid-column: 2; }
.col-right  { grid-column: 3; }
```

Collapsed panels are removed via `v-if` (not `v-show`), but their column slot remains reserved by the grid template.

---

## 7. Debugging

### Vue DevTools

Install the [Vue DevTools](https://devtools.vuejs.org/) browser extension. In Tauri dev mode, the WebView supports DevTools extensions on some platforms. Use it to:

- Inspect component hierarchy and props
- Monitor Pinia store state in real-time
- Track events and emitted values
- Profile component render performance

### Browser DevTools (Tauri Dev Window)

In Tauri dev mode, right-click anywhere in the app window and select **Inspect** to open Chromium DevTools. Available tabs:

- **Console:** View `console.log`, `console.warn`, `console.error` output including IPC errors
- **Elements:** Inspect the DOM and CSS
- **Network:** Monitor Tauri IPC invoke calls (appear as custom protocol requests)
- **Sources:** Set breakpoints in TypeScript source (via sourcemaps)

### Console Logging for IPC Errors

All Tauri IPC calls in stores include try/catch blocks with `console.error`:

```ts
try {
  const result = await tauri.invoke<Note[]>('get_notes', { filePath })
  notes.value.set(filePath, result)
} catch (e) {
  console.error('Failed to load notes:', e)
  notes.value.set(filePath, [])
}
```

### Type Checking

Run TypeScript type-checking without building:

```bash
npx vue-tsc --noEmit
```

This is also run automatically as part of `npm run build`.

---

## 8. Contributing

### Branch Naming

| Prefix | Purpose | Example |
|--------|---------|---------|
| `feat/` | New feature | `feat/live-preview-panel` |
| `fix/` | Bug fix | `fix/grid-column-shift` |
| `docs/` | Documentation changes | `docs/uat-test-plan` |
| `refactor/` | Code refactoring | `refactor/markdown-pipeline` |
| `chore/` | Maintenance tasks | `chore/update-dependencies` |

### Conventional Commits

Follow the [Conventional Commits](https://www.conventionalcommits.org/) specification:

```
<type>(<scope>): <description>

[optional body]

[optional footer]
```

Types:

- `feat`: New feature
- `fix`: Bug fix
- `docs`: Documentation
- `style`: Formatting, whitespace (no logic change)
- `refactor`: Code restructuring
- `perf`: Performance improvement
- `test`: Adding/updating tests
- `chore`: Build, CI, dependencies
- `ci`: CI/CD configuration

Examples:

```
feat(middleware): add collapsible panel keyboard shortcuts
fix(layout): pin grid columns to prevent auto-placement shift
docs: add UAT and regression test plans
```

### Pull Request Process

1. Create a feature branch from `main`.
2. Implement changes following the coding conventions above.
3. Run `npx vue-tsc --noEmit` to verify types.
4. Run `npm run tauri dev` to verify the app launches and the feature works.
5. Update relevant documentation if applicable.
6. Open a PR against `main` with a Conventional Commits title.
7. Address review feedback before merging.
