<script setup lang="ts">
import { useAppStore } from '@/stores/app'
import NotesPanel from './NotesPanel.vue'
import PreviewPanel from './PreviewPanel.vue'

const appStore = useAppStore()
</script>

<template>
  <div class="right-panel">
    <!-- View Mode: Notes -->
    <NotesPanel v-if="appStore.isViewMode" />
    <!-- Edit Mode: Preview -->
    <PreviewPanel v-else />
  </div>
</template>

<style scoped>
.right-panel {
  display: flex;
  flex-direction: column;
  height: 100%;
  background: var(--glass-bg);
  backdrop-filter: blur(32px) saturate(180%);
  -webkit-backdrop-filter: blur(32px) saturate(180%);
  border-left: 1px solid var(--border-subtle);
  overflow: hidden;
}
</style>
