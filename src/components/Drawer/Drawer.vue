<script setup lang="ts">
import { ref, computed } from 'vue'
import { useFileStore } from '@/stores/files'
import { useAppStore } from '@/stores/app'
import { useEditorStore } from '@/stores/editor'
import { open } from '@tauri-apps/plugin-dialog'
import SearchBar from './SearchBar.vue'
import FileTreeItem from './FileTreeItem.vue'
import { fileSystem } from '@/services/fileSystem'
import {
  Folder, FolderOpen, X, ChevronRight, ChevronDown,
  Plus,
} from 'lucide-vue-next'

const fileStore = useFileStore()
const appStore = useAppStore()
const editorStore = useEditorStore()
const isAddingProject = ref(false)
const confirmingClose = ref<string | null>(null)

async function handleAddProject() {
  isAddingProject.value = true
  try {
    const selected = await open({
      directory: true,
      multiple: false,
      title: 'Select Project Folder',
    })
    if (selected && typeof selected === 'string') {
      const name = selected.split(/[/\\]/).pop() || 'Project'
      await fileStore.addProject(selected, name)
    }
  } catch (e) {
    console.error('Failed to add project:', e)
  } finally {
    isAddingProject.value = false
  }
}

function selectProject(path: string) {
  fileStore.setActiveProject(path)
}

function toggleProject(path: string) {
  fileStore.toggleProjectExpand(path)
}

function requestClose(path: string) {
  confirmingClose.value = path
}

function confirmClose(path: string) {
  fileStore.removeProject(path)
  confirmingClose.value = null
}

function cancelClose() {
  confirmingClose.value = null
}

async function handleFileClick(path: string) {
  if (fileSystem.isMarkdownFile(path)) {
    appStore.setActiveFile(path)
    await editorStore.loadFile(path)
    appStore.setViewMode('view')
  }
}

// Per-project computed filtered trees — keyed by project path
const projectTrees = computed(() => {
  const trees: Record<string, ReturnType<typeof fileStore.getFilteredTreeForProject>> = {}
  for (const project of fileStore.projects) {
    trees[project.path] = fileStore.getFilteredTreeForProject(project.path)
  }
  return trees
})
</script>

<template>
  <aside class="drawer">
    <!-- Drawer Header -->
    <header class="drawer-header">
      <div class="drawer-title">
        <span class="logo">M</span>
        <span class="app-name">MarkV</span>
      </div>
      <button
        class="btn-add-project"
        title="Add Project"
        :disabled="isAddingProject"
        @click="handleAddProject"
      >
        <Plus :size="16" />
      </button>
    </header>

    <!-- Search -->
    <SearchBar />

    <!-- Project List with inline file trees -->
    <div class="drawer-content">
      <div v-if="fileStore.projects.length > 0" class="project-list">
        <div
          v-for="project in fileStore.projects"
          :key="project.path"
          class="project-row"
        >
          <!-- Project header row -->
          <div
            class="project-header"
            :class="{ active: fileStore.activeProject === project.path }"
            :title="project.path"
          >
            <!-- Expand/collapse chevron -->
            <span class="expand-icon" @click.stop="toggleProject(project.path)">
              <ChevronDown v-if="fileStore.isProjectExpanded(project.path)" :size="12" />
              <ChevronRight v-else :size="12" />
            </span>

            <!-- Project folder icon + name (click to activate + toggle) -->
            <div class="project-label" @click="selectProject(project.path)">
              <FolderOpen v-if="fileStore.isProjectExpanded(project.path)" :size="14" class="project-icon" />
              <Folder v-else :size="14" class="project-icon" />
              <span class="project-name">{{ project.name }}</span>
            </div>

            <!-- Close button: appears on hover -->
            <button
              v-if="confirmingClose !== project.path"
              class="btn-close"
              :title="'Close ' + project.name"
              @click.stop="requestClose(project.path)"
            >
              <X :size="12" />
            </button>
          </div>

          <!-- Close confirmation bar -->
          <div v-if="confirmingClose === project.path" class="confirm-bar">
            <span class="confirm-text">Close project?</span>
            <button class="btn-confirm" @click.stop="confirmClose(project.path)">Close</button>
            <button class="btn-cancel" @click.stop="cancelClose">Cancel</button>
          </div>

          <!-- File tree for this project (nested under the project row) -->
          <div v-if="fileStore.isProjectExpanded(project.path)" class="project-files">
            <FileTreeItem
              v-for="item in projectTrees[project.path]"
              :key="item.path"
              :item="item"
              :depth="1"
              :active-file="appStore.activeFile"
              @file-click="handleFileClick"
            />
            <div v-if="projectTrees[project.path].length === 0" class="empty-tree">
              No files found
            </div>
          </div>
        </div>
      </div>

    </div>

    <!-- Drawer Footer -->
    <footer class="drawer-footer">
      <button
        class="btn-icon"
        title="Toggle Theme"
        @click="appStore.setTheme(appStore.isDark ? 'light' : 'dark')"
      >
        <svg v-if="!appStore.isDark" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
          <path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z" />
        </svg>
        <svg v-else width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
          <circle cx="12" cy="12" r="5" />
          <line x1="12" y1="1" x2="12" y2="3" />
          <line x1="12" y1="21" x2="12" y2="23" />
          <line x1="4.22" y1="4.22" x2="5.64" y2="5.64" />
          <line x1="18.36" y1="18.36" x2="19.78" y2="19.78" />
          <line x1="1" y1="12" x2="3" y2="12" />
          <line x1="21" y1="12" x2="23" y2="12" />
          <line x1="4.22" y1="19.78" x2="5.64" y2="18.36" />
          <line x1="18.36" y1="5.64" x2="19.78" y2="4.22" />
        </svg>
      </button>
      <span class="footer-text">v0.1.0</span>
    </footer>
  </aside>
</template>

<style scoped>
.drawer {
  display: flex;
  flex-direction: column;
  height: 100%;
  background: var(--glass-bg);
  backdrop-filter: blur(32px) saturate(180%);
  -webkit-backdrop-filter: blur(32px) saturate(180%);
  border-right: 1px solid var(--border-subtle);
  overflow: hidden;
}

.drawer-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 16px 16px 12px;
  border-bottom: 1px solid var(--border-subtle);
}

.drawer-title {
  display: flex;
  align-items: center;
  gap: 8px;
}

.logo {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 28px;
  height: 28px;
  background: var(--accent);
  color: white;
  font-weight: 700;
  font-size: 14px;
  border-radius: 8px;
}

.app-name {
  font-size: 16px;
  font-weight: 600;
  color: var(--text-primary);
  letter-spacing: -0.02em;
}

.btn-add-project {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 28px;
  height: 28px;
  border: none;
  background: var(--accent-subtle);
  color: var(--accent);
  border-radius: 8px;
  cursor: pointer;
  transition: all 0.2s;
}

.btn-add-project:hover {
  background: var(--accent);
  color: white;
}

.btn-add-project:disabled {
  opacity: 0.5;
  cursor: not-allowed;
}

.drawer-content {
  flex: 1;
  overflow-y: auto;
  padding: 8px 0;
}

/* Project list */
.project-list {
  padding: 4px 8px;
}

.project-row {
  margin-bottom: 2px;
}

.project-header {
  display: flex;
  align-items: center;
  gap: 0;
  padding: 6px 8px;
  border-radius: 8px;
  cursor: pointer;
  transition: all 0.2s;
  color: var(--text-secondary);
  font-size: 13px;
  font-weight: 500;
}

.project-header:hover {
  background: var(--accent-subtle);
  color: var(--text-primary);
}

.project-header.active {
  background: var(--accent-subtle);
  color: var(--accent);
}

.project-header.active .project-icon {
  color: var(--accent);
}

/* Expand/collapse chevron */
.project-header .expand-icon {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 18px;
  height: 18px;
  flex-shrink: 0;
  color: var(--text-tertiary);
  cursor: pointer;
  margin-right: 2px;
}

.project-label {
  display: flex;
  align-items: center;
  gap: 8px;
  flex: 1;
  overflow: hidden;
  min-width: 0;
}

.project-icon {
  flex-shrink: 0;
}

.project-name {
  flex: 1;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

/* Close button */
.btn-close {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 20px;
  height: 20px;
  border: none;
  background: transparent;
  color: var(--text-tertiary);
  border-radius: 5px;
  cursor: pointer;
  flex-shrink: 0;
  opacity: 0;
  transition: all 0.2s;
}

.project-header:hover .btn-close {
  opacity: 1;
}

.btn-close:hover {
  background: rgba(239, 68, 68, 0.12);
  color: #ef4444;
}

/* Close confirmation bar */
.confirm-bar {
  display: flex;
  align-items: center;
  gap: 6px;
  padding: 6px 10px;
  margin: 2px 8px;
  background: var(--bg-elevated);
  border: 1px solid var(--border-default);
  border-radius: 8px;
  box-shadow: var(--shadow-sm);
}

.confirm-text {
  flex: 1;
  font-size: 12px;
  color: var(--text-secondary);
}

.btn-confirm,
.btn-cancel {
  padding: 3px 10px;
  border: none;
  font-size: 11px;
  font-weight: 500;
  border-radius: 5px;
  cursor: pointer;
  transition: all 0.2s;
}

.btn-confirm {
  background: #ef4444;
  color: white;
}

.btn-confirm:hover {
  background: #dc2626;
}

.btn-cancel {
  background: transparent;
  color: var(--text-tertiary);
}

.btn-cancel:hover {
  color: var(--text-primary);
  background: var(--code-bg);
}

/* File tree nested under project */
.project-files {
  overflow: hidden;
}

.empty-tree {
  padding: 8px 24px 8px;
  color: var(--text-tertiary);
  font-size: 12px;
  font-style: italic;
}

/* Drawer Footer */
.drawer-footer {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 10px 16px;
  border-top: 1px solid var(--border-subtle);
}

.btn-icon {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 28px;
  height: 28px;
  border: none;
  background: transparent;
  color: var(--text-secondary);
  border-radius: 6px;
  cursor: pointer;
  transition: all 0.2s;
}

.btn-icon:hover {
  background: var(--accent-subtle);
  color: var(--accent);
}

.footer-text {
  font-size: 11px;
  color: var(--text-tertiary);
}
</style>
