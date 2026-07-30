<div align="center">

# ✨ MarkV

**A modern, native Markdown viewer & editor — beautiful by design.**

[![Tauri v2](https://img.shields.io/badge/Tauri-v2-blue?logo=tauri&logoColor=white)](https://v2.tauri.app/)
[![Vue 3](https://img.shields.io/badge/Vue-3.5-42b883?logo=vue.js&logoColor=white)](https://vuejs.org/)
[![Rust](https://img.shields.io/badge/Rust-1.85+-dea584?logo=rust&logoColor=white)](https://www.rust-lang.org/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.6-3178c6?logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](LICENSE)

<br/>

<sup>Built with Tauri v2 · Vue 3 · Monaco Editor · Shiki · KaTeX · Mermaid</sup>

<!-- Replace with real screenshot: -->
<img src="docs/assets/screenshot.png" alt="MarkV Screenshot" width="800"/>

<em>Liquid glass UI · Three-column layout · Hot re-render · Cross-platform</em>

</div>

<br/>

## 🎯 Why MarkV?

MarkV isn't just another Markdown viewer. It's a **native desktop experience** that combines the rendering beauty of modern web tools with the performance of Rust and the elegance of Vue 3.

- 🪟 **Native performance** — lightweight Tauri v2 app, not an Electron wrapper
- 🎨 **Liquid glass design** — macOS-inspired frosted glass UI with smooth animations
- ⚡ **Hot re-render** — see changes instantly as you type in the Monaco editor
- 📝 **Section-linked notes** — annotate individual headings, persisted in SQLite
- 🌙 **Dark & Light themes** — eye-pleasing color schemes for any time of day

---

## ✨ Features

### 📖 Viewing Mode
| Feature | Description |
|---------|-------------|
| **Syntax Highlighting** | 25+ languages via Shiki (GitHub Light/Dark themes) |
| **Math Rendering** | LaTeX math via KaTeX (block `$$` and inline `$`) |
| **Diagram Support** | Mermaid diagrams rendered from fenced code blocks |
| **Table of Contents** | Auto-generated from headings (H1–H3) |
| **Task Lists** | GFM checkboxes with interactive labels |
| **Emoji Shortcodes** | `:smile:` → 😄 via markdown-it-emoji |
| **Footnotes** | Beautiful inline footnotes |
| **Anchor Links** | Permalink icons on heading hover |
| **Copy Code** | One-click copy buttons on every code block |

### ✏️ Editing Mode
| Feature | Description |
|---------|-------------|
| **Monaco Editor** | The same engine behind VS Code |
| **Live Preview** | Real-time rendered preview in the right panel |
| **Custom Themes** | Transparent editor themes that blend with the UI |
| **Font Ligatures** | JetBrains Mono / Fira Code ligature support |
| **Bracket Pair Colorization** | Visual bracket matching |
| **Auto Save** | Debounced auto-save (300ms) on every keystroke |

### 🗂️ Project Management
| Feature | Description |
|---------|-------------|
| **Multi-Project** | Open and switch between multiple project folders |
| **Nested File Tree** | Files listed directly under each project |
| **Fuzzy Search** | Find files instantly across all projects |
| **Recursive Browsing** | Full directory tree with expand/collapse |

### 📎 Notes System
| Feature | Description |
|---------|-------------|
| **Section-Linked** | Attach notes to specific markdown headings |
| **CRUD Operations** | Create, edit, delete notes per section |
| **Persistent Storage** | SQLite database, survives app restarts |
| **Section Navigation** | Indented heading hierarchy with note counts |

### ⌨️ Keyboard Shortcuts
| Shortcut | Action |
|----------|--------|
| `Ctrl`/`⌘` + `E` | Toggle View / Edit mode |
| `Ctrl`/`⌘` + `B` | Toggle drawer (file browser) |
| `Ctrl`/`⌘` + `⇧` + `P` | Toggle right panel (notes / preview) |
| `Ctrl`/`⌘` + `S` | Save current file |

---

## 🚀 Getting Started

### Prerequisites

- [Node.js](https://nodejs.org/) ≥ 18
- [Rust](https://rustup.rs/) ≥ 1.85
- Platform-specific: [WebView2](https://developer.microsoft.com/en-us/microsoft-edge/webview2/) (Windows, usually pre-installed)

### Install & Run

```bash
# Clone the repository
git clone https://github.com/iimmutable-ai/markv.git
cd markv

# Install frontend dependencies
npm install

# Launch in development mode
npm run tauri dev
```

The app window (1400×900) will open automatically.

### Build for Production

```bash
npm run tauri build
```

Output bundles are generated in `src-tauri/target/release/bundle/`.

---

## 🏗️ Architecture

```
┌─────────────────────────────────────────────────┐
│                  Tauri v2 Shell                  │
│  ┌───────────────────────────────────────────┐  │
│  │         WebView (Vue 3 Frontend)          │  │
│  │  ┌────────┬──────────────┬─────────────┐  │  │
│  │  │ Drawer │ Middle Panel │ Right Panel │  │  │
│  │  │ 280px  │    1fr       │   320px     │  │  │
│  │  │        │              │             │  │  │
│  │  │ Projects│ Renderer /  │  Notes /    │  │  │
│  │  │ Files   │ Monaco      │  Preview    │  │  │
│  │  │ Search  │  Editor     │             │  │  │
│  │  └────────┴──────────────┴─────────────┘  │  │
│  │           Pinia Stores · TypeScript         │  │
│  └───────────────────────────────────────────┘  │
│  ┌───────────────────────────────────────────┐  │
│  │           Rust Backend                    │  │
│  │  File I/O · SQLite Notes · Fuzzy Search   │  │
│  └───────────────────────────────────────────┘  │
└─────────────────────────────────────────────────┘
```

### Tech Stack

| Layer | Technology |
|-------|-----------|
| **Desktop Shell** | Tauri v2 (Rust) |
| **UI Framework** | Vue 3 · Composition API · `<script setup>` |
| **State Management** | Pinia (4 stores: app, editor, files, notes) |
| **Styling** | Tailwind CSS v4 · Custom glassmorphism system |
| **Markdown Engine** | markdown-it · Shiki · KaTeX · Mermaid · DOMPurify |
| **Code Editor** | Monaco Editor |
| **Database** | SQLite (rusqlite, bundled) |
| **Icons** | Lucide Vue |

---

## 🎨 Design System

MarkV uses a **liquid glass** design language inspired by macOS aesthetics:

- **Glassmorphism:** `backdrop-filter: blur(24px) saturate(180%)` across all panels
- **CSS Grid:** Three-column layout with explicit track pinning and smooth 350ms transitions
- **Color System:** 20+ CSS custom properties for light/dark themes
- **Typography:** Inter for UI, JetBrains Mono for code — 1.7 line-height for readability
- **Animations:** Cubic-bezier easing, hover lifts, shimmer effects, smooth cursor

<details>
<summary>🎨 <strong>Theme Colors</strong></summary>

| Token | Light | Dark |
|-------|-------|------|
| Background | `#F5F5F7` | `#0A0A0F` |
| Surface | `rgba(255,255,255,0.72)` | `rgba(20,20,25,0.72)` |
| Text Primary | `#1D1D1F` | `#F5F5F7` |
| Accent | `#007AFF` | `#0A84FF` |
| Borders | `rgba(0,0,0,0.06)` | `rgba(255,255,255,0.08)` |

</details>

---

## 📂 Project Structure

```
markv/
├── src/                          # Vue 3 frontend
│   ├── App.vue                   # Main shell (3-column CSS Grid)
│   ├── components/
│   │   ├── Drawer/               # File browser (projects, tree, search)
│   │   ├── MiddlePanel/          # Markdown renderer + Monaco editor
│   │   ├── RightPanel/           # Notes panel + live preview
│   │   └── StatusBar/            # File info, mode, word count
│   ├── composables/              # Vue composables (view mode, rendering, notes)
│   ├── services/                 # Markdown pipeline, file system, Tauri bridge
│   ├── stores/                   # Pinia stores (app, editor, files, notes)
│   ├── styles/                   # Glass effects, typography, global CSS
│   └── types/                    # TypeScript type definitions
├── src-tauri/                    # Rust backend
│   └── src/
│       ├── commands/             # Tauri IPC handlers (file, notes)
│       ├── models/               # Data models
│       └── services/             # Database initialization
└── docs/                         # Project documentation
```

---

## 📖 Documentation

| Document | Description |
|----------|-------------|
| [Design Document](docs/design-doc.md) | System requirements, design decisions, constraints |
| [Architecture & Data Model](docs/architecture-data-model.md) | Component diagram, data model, state management |
| [API Reference](docs/api-doc.md) | Tauri IPC commands, request/response contracts |
| [User Manual](docs/user-manual.md) | Installation, features, workflows, FAQ |
| [Development Guide](docs/development-guide.md) | Setup, build commands, coding conventions |
| [UAT Test Plan](docs/uat-test-plan.md) | User acceptance testing scenarios |
| [Regression Test Plan](docs/regression-test-plan.md) | Regression matrix for known fixes |

---

## 🤝 Contributing

Contributions are welcome! Please follow these steps:

1. Fork the repository
2. Create a feature branch: `git checkout -b feat/your-feature`
3. Make your changes
4. Verify: `npm run build` (type-check + Vite build)
5. Commit: [Conventional Commits](https://www.conventionalcommits.org/) format
6. Push and open a Pull Request

---

## 📄 License

This project is licensed under the MIT License — see the [LICENSE](LICENSE) file for details.

---

<div align="center">

**Built with ❤️ by [iimmutable.ai](https://github.com/iimmutable-ai)**

</div>
