<script setup lang="ts">
import { ref } from 'vue'
import { useFileStore } from '@/stores/files'
import { useAppStore } from '@/stores/app'
import { open } from '@tauri-apps/plugin-dialog'
import ProjectList from './ProjectList.vue'
import FileTree from './FileTree.vue'
import SearchBar from './SearchBar.vue'

const fileStore = useFileStore()
const appStore = useAppStore()
const isAddingProject = ref(false)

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
        @click="handleAddProject"
      >
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
          <line x1="12" y1="5" x2="12" y2="19" />
          <line x1="5" y1="12" x2="19" y2="12" />
        </svg>
      </button>
    </header>

    <!-- Search -->
    <SearchBar />

    <!-- Project List / File Tree -->
    <div class="drawer-content">
      <ProjectList />
      <FileTree />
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

.drawer-content {
  flex: 1;
  overflow-y: auto;
  padding: 8px 0;
}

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
