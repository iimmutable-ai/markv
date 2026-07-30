<script setup lang="ts">
import { computed } from 'vue'
import { useAppStore } from '@/stores/app'
import { useEditorStore } from '@/stores/editor'
import { useFileStore } from '@/stores/files'

const appStore = useAppStore()
const editorStore = useEditorStore()
const fileStore = useFileStore()

const fileInfo = computed(() => {
  if (!appStore.activeFile) return null
  const parts = appStore.activeFile.split(/[/\\]/)
  return {
    name: parts[parts.length - 1],
    dir: parts.slice(0, -1).join('/'),
  }
})
</script>

<template>
  <footer class="status-bar">
    <!-- Left: File path -->
    <div class="status-left">
      <span v-if="fileInfo" class="file-path">
        <span class="file-dir">{{ fileInfo.dir }}/</span>
        <span class="file-name">{{ fileInfo.name }}</span>
      </span>
      <span v-else class="no-file">No file open</span>
    </div>

    <!-- Center: Mode + Stats -->
    <div class="status-center">
      <span v-if="appStore.activeFile" class="status-item mode">
        {{ appStore.viewMode === 'view' ? 'View' : 'Edit' }} Mode
      </span>
      <span v-if="appStore.isEditMode" class="status-item">
        Ln {{ editorStore.cursorPosition.line }}, Col {{ editorStore.cursorPosition.column }}
      </span>
      <span v-if="appStore.isEditMode && editorStore.isDirty" class="status-item dirty">
        ● Modified
      </span>
    </div>

    <!-- Right: Word count -->
    <div class="status-right">
      <span v-if="appStore.activeFile" class="status-item">
        {{ editorStore.wordCount }} words
      </span>
      <span v-if="appStore.activeFile" class="status-item">
        {{ editorStore.lineCount }} lines
      </span>
      <span class="status-item encoding">UTF-8</span>
    </div>
  </footer>
</template>

<style scoped>
.status-bar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 4px 12px;
  background: var(--bg-elevated);
  backdrop-filter: blur(20px) -webkit-backdrop-filter(blur(20px));
  border-top: 1px solid var(--border-subtle);
  font-size: 11px;
  color: var(--text-tertiary);
  min-height: 28px;
  gap: 12px;
}

.status-left,
.status-center,
.status-right {
  display: flex;
  align-items: center;
  gap: 8px;
}

.status-left {
  overflow: hidden;
  flex-shrink: 1;
  min-width: 0;
}

.status-center {
  flex-shrink: 0;
}

.status-right {
  flex-shrink: 0;
}

.file-path {
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.file-dir {
  color: var(--text-tertiary);
}

.file-name {
  color: var(--text-secondary);
  font-weight: 500;
}

.no-file {
  color: var(--text-tertiary);
}

.status-item {
  white-space: nowrap;
}

.status-item.mode {
  color: var(--accent);
  font-weight: 500;
}

.status-item.dirty {
  color: #f59e0b;
}

.encoding {
  opacity: 0.6;
}
</style>
