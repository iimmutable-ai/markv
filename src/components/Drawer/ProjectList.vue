<script setup lang="ts">
import { useFileStore } from '@/stores/files'
import { useAppStore } from '@/stores/app'
import { Folder, ChevronDown, ChevronRight } from 'lucide-vue-next'

const fileStore = useFileStore()
const appStore = useAppStore()

function selectProject(path: string) {
  fileStore.setActiveProject(path)
}
</script>

<template>
  <div v-if="fileStore.projects.length > 0" class="project-list">
    <div
      v-for="project in fileStore.projects"
      :key="project.path"
      class="project-item"
      :class="{ active: fileStore.activeProject === project.path }"
      @click="selectProject(project.path)"
    >
      <Folder :size="14" class="project-icon" />
      <span class="project-name">{{ project.name }}</span>
    </div>
  </div>
  <div v-else class="empty-projects">
    <p>No projects yet</p>
    <p class="hint">Click + to add a folder</p>
  </div>
</template>

<style scoped>
.project-list {
  padding: 4px 8px;
}

.project-item {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 6px 10px;
  border-radius: 8px;
  cursor: pointer;
  transition: all 0.2s;
  color: var(--text-secondary);
  font-size: 13px;
  font-weight: 500;
}

.project-item:hover {
  background: var(--accent-subtle);
  color: var(--text-primary);
}

.project-item.active {
  background: var(--accent-subtle);
  color: var(--accent);
}

.project-icon {
  flex-shrink: 0;
}

.project-name {
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.empty-projects {
  padding: 24px 16px;
  text-align: center;
  color: var(--text-tertiary);
  font-size: 13px;
}

.empty-projects .hint {
  margin-top: 4px;
  font-size: 12px;
  opacity: 0.7;
}
</style>
