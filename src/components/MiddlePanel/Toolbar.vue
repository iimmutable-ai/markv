<script setup lang="ts">
import { computed } from 'vue'
import { useAppStore } from '@/stores/app'
import { useEditorStore } from '@/stores/editor'
import { useFileStore } from '@/stores/files'
import { fileSystem } from '@/services/fileSystem'
import {
  Eye, Edit3, PanelLeftClose, PanelLeftOpen,
  PanelRightClose, PanelRightOpen, Save, Check
} from 'lucide-vue-next'

const appStore = useAppStore()
const editorStore = useEditorStore()
const fileStore = useFileStore()

const fileName = computed(() => {
  if (!appStore.activeFile) return ''
  return fileSystem.getFileName(appStore.activeFile)
})

const filePath = computed(() => {
  if (!appStore.activeFile) return ''
  return appStore.activeFile
})
</script>

<template>
  <div class="toolbar">
    <!-- Left: Drawer toggle + file info -->
    <div class="toolbar-left">
      <button
        class="toolbar-btn"
        title="Toggle Drawer (⌘B)"
        @click="appStore.toggleDrawer()"
      >
        <PanelLeftClose v-if="appStore.drawerExpanded" :size="16" />
        <PanelLeftOpen v-else :size="16" />
      </button>

      <div v-if="appStore.activeFile" class="file-info">
        <span class="file-name">{{ fileName }}</span>
        <span v-if="editorStore.isDirty" class="dirty-indicator" title="Unsaved changes">●</span>
        <span v-if="editorStore.isSaving" class="saving-indicator">
          <Save :size="12" class="saving-icon" /> Saving...
        </span>
      </div>
    </div>

    <!-- Center: Mode toggle -->
    <div v-if="appStore.activeFile" class="toolbar-center">
      <div class="mode-toggle">
        <button
          class="mode-btn"
          :class="{ active: appStore.isViewMode }"
          title="View Mode (⌘E)"
          @click="appStore.setViewMode('view')"
        >
          <Eye :size="14" />
          <span>View</span>
        </button>
        <button
          class="mode-btn"
          :class="{ active: appStore.isEditMode }"
          title="Edit Mode (⌘E)"
          @click="appStore.setViewMode('edit')"
        >
          <Edit3 :size="14" />
          <span>Edit</span>
        </button>
      </div>
    </div>

    <!-- Right: Actions -->
    <div class="toolbar-right">
      <button
        v-if="appStore.isEditMode"
        class="toolbar-btn save-btn"
        title="Save (⌘S)"
        :disabled="!editorStore.hasChanges"
        @click="editorStore.saveFile()"
      >
        <Check :size="14" />
        <span>Save</span>
      </button>

      <button
        class="toolbar-btn"
        title="Toggle Right Panel (⌘⇧P)"
        @click="appStore.toggleRightPanel()"
      >
        <PanelRightClose v-if="appStore.rightPanelExpanded" :size="16" />
        <PanelRightOpen v-else :size="16" />
      </button>
    </div>
  </div>
</template>

<style scoped>
.toolbar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 8px 12px;
  border-bottom: 1px solid var(--border-subtle);
  background: var(--bg-elevated);
  backdrop-filter: blur(20px);
  -webkit-backdrop-filter: blur(20px);
  min-height: 44px;
  gap: 8px;
}

.toolbar-left,
.toolbar-right {
  display: flex;
  align-items: center;
  gap: 6px;
}

.toolbar-center {
  flex-shrink: 0;
}

.toolbar-btn {
  display: flex;
  align-items: center;
  gap: 4px;
  padding: 5px 8px;
  border: 1px solid transparent;
  background: transparent;
  color: var(--text-secondary);
  border-radius: 6px;
  cursor: pointer;
  font-size: 12px;
  transition: all 0.2s;
}

.toolbar-btn:hover:not(:disabled) {
  background: var(--accent-subtle);
  color: var(--accent);
}

.toolbar-btn:disabled {
  opacity: 0.4;
  cursor: not-allowed;
}

.save-btn {
  border-color: var(--border-subtle);
  background: var(--accent-subtle);
  color: var(--accent);
  font-weight: 500;
}

.save-btn:hover:not(:disabled) {
  background: var(--accent);
  color: white;
}

.file-info {
  display: flex;
  align-items: center;
  gap: 6px;
  margin-left: 4px;
}

.file-name {
  font-size: 13px;
  font-weight: 500;
  color: var(--text-primary);
}

.dirty-indicator {
  color: #f59e0b;
  font-size: 10px;
}

.saving-indicator {
  display: flex;
  align-items: center;
  gap: 4px;
  font-size: 11px;
  color: var(--text-tertiary);
}

.saving-icon {
  animation: pulse 1s ease-in-out infinite;
}

@keyframes pulse {
  0%, 100% { opacity: 1; }
  50% { opacity: 0.4; }
}

.mode-toggle {
  display: flex;
  background: var(--code-bg);
  border: 1px solid var(--border-subtle);
  border-radius: 8px;
  padding: 2px;
}

.mode-btn {
  display: flex;
  align-items: center;
  gap: 4px;
  padding: 4px 12px;
  border: none;
  background: transparent;
  color: var(--text-secondary);
  border-radius: 6px;
  cursor: pointer;
  font-size: 12px;
  font-weight: 500;
  transition: all 0.2s;
}

.mode-btn.active {
  background: var(--bg-elevated);
  color: var(--accent);
  box-shadow: var(--shadow-sm);
}

.mode-btn:hover:not(.active) {
  color: var(--text-primary);
}
</style>
