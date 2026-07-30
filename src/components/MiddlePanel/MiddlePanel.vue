<script setup lang="ts">
import { computed } from 'vue'
import { useAppStore } from '@/stores/app'
import { useEditorStore } from '@/stores/editor'
import MarkdownRenderer from './MarkdownRenderer.vue'
import MonacoEditor from './MonacoEditor.vue'
import Toolbar from './Toolbar.vue'

const appStore = useAppStore()
const editorStore = useEditorStore()

const hasFile = computed(() => !!appStore.activeFile)
</script>

<template>
  <div class="middle-panel">
    <!-- Toolbar -->
    <Toolbar />

    <!-- Content Area -->
    <div class="panel-content">
      <!-- No file selected -->
      <div v-if="!hasFile" class="empty-state">
        <div class="empty-icon">
          <svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5">
            <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
            <polyline points="14 2 14 8 20 8" />
            <line x1="16" y1="13" x2="8" y2="13" />
            <line x1="16" y1="17" x2="8" y2="17" />
            <polyline points="10 9 9 9 8 9" />
          </svg>
        </div>
        <h2>No File Selected</h2>
        <p>Select a markdown file from the drawer to view or edit it.</p>
      </div>

      <!-- View Mode: Rendered Markdown -->
      <MarkdownRenderer
        v-else-if="appStore.isViewMode"
        :content="editorStore.content"
      />

      <!-- Edit Mode: Monaco Editor -->
      <MonacoEditor
        v-else
        :content="editorStore.content"
        @update:content="editorStore.setContent"
      />
    </div>
  </div>
</template>

<style scoped>
.middle-panel {
  display: flex;
  flex-direction: column;
  height: 100%;
  overflow: hidden;
}

.panel-content {
  flex: 1;
  overflow: hidden;
  display: flex;
  flex-direction: column;
}

.empty-state {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  height: 100%;
  gap: 12px;
  color: var(--text-tertiary);
}

.empty-icon {
  opacity: 0.4;
  margin-bottom: 8px;
}

.empty-state h2 {
  font-size: 18px;
  font-weight: 600;
  color: var(--text-secondary);
  margin: 0;
}

.empty-state p {
  font-size: 14px;
  margin: 0;
}
</style>
