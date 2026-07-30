# Implementation Plan: Modern Markdown Viewer (MarkV) — Vue 3 Edition

## Overview
Build a beautiful, cross-platform Markdown viewer/editor with liquid glass aesthetics using **Tauri v2 + Vue 3 + TypeScript + Pinia**.

## Tech Stack
- **Framework**: Tauri v2 (Rust backend)
- **Frontend**: Vue 3 + Composition API + TypeScript
- **State**: Pinia (Vue's official store)
- **Styling**: Tailwind CSS v4 + custom glassmorphism CSS
- **Markdown**: markdown-it + Shiki + KaTeX + Mermaid + DOMPurify
- **Editor**: Monaco Editor
- **Database**: SQLite (tauri-plugin-sql)
- **Icons**: Lucia Vue

## Architecture
Three-column liquid glass layout:
- **Left (Drawer)**: File tree, project management, search
- **Middle**: View mode = rendered MD / Edit mode = Monaco Editor
- **Right**: View mode = section-linked notes / Edit mode = live preview

## Key Files
- `src/App.vue` — Main shell with three-column CSS Grid
- `src/stores/` — Pinia stores (app, files, editor, notes)
- `src/composables/` — Vue 3 composables (useFileTree, useNotes, etc.)
- `src/components/Drawer/` — File tree, project list, search
- `src/components/MiddlePanel/` — Markdown renderer, Monaco editor, toolbar
- `src/components/RightPanel/` — Notes panel, preview panel
- `src-tauri/src/` — Rust backend (file commands, notes CRUD, file watcher)

## Implementation Phases

### Phase 1: Project Setup & Shell
- Init Tauri v2 + Vue 3 + TypeScript project
- Configure Tailwind CSS v4 + Pinia
- Three-column CSS Grid layout with glassmorphism
- App shell with collapsible panels, theme switching

### Phase 2: File System & Drawer
- Rust backend: file read/write/list/search commands
- Recursive FileTree.vue component
- Project management, fuzzy search
- File watching via Tauri events

### Phase 3: Markdown Rendering
- useMarkdownRenderer.ts composable
- markdown-it + Shiki + KaTeX + Mermaid pipeline
- DOMPurify sanitization
- Beautiful typography CSS for rendered output

### Phase 4: Editor & Hot Re-render
- MonacoEditor.vue wrapper
- Debounced auto-save (300ms)
- Real-time preview (16ms debounce, 60fps)
- Scroll sync between editor and preview

### Phase 5: Notes System
- SQLite database with tauri-plugin-sql
- Notes CRUD in Rust backend
- Section-linked notes UI with rich text editor
- Click-to-scroll section navigation

### Phase 6: Polish & Cross-Platform
- Status bar with file info
- Keyboard shortcuts (Cmd/Ctrl+E toggle mode, etc.)
- Window state persistence
- Export to HTML/PDF
- Cross-platform testing (Windows, macOS, Linux)
- Installer/package configuration

## Design
- Light: #F5F5F7 bg / Dark: #0A0A0F bg
- Glass: backdrop-filter blur(24px) saturate(180%)
- Typography: Inter/SF Pro (UI), JetBrains Mono (code)
- Accent: #007AFF (light) / #0A84FF (dark)