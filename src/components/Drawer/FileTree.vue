<script setup lang="ts">
import { computed } from 'vue'
import { useFileStore } from '@/stores/files'
import { useAppStore } from '@/stores/app'
import { useEditorStore } from '@/stores/editor'
import FileTreeItem from './FileTreeItem.vue'
import { fileSystem } from '@/services/fileSystem'

const fileStore = useFileStore()
const appStore = useAppStore()
const editorStore = useEditorStore()

const visibleTree = computed(() => {
  return fileStore.filteredTree
})

async function handleFileClick(path: string) {
  if (fileSystem.isMarkdownFile(path)) {
    appStore.setActiveFile(path)
    await editorStore.loadFile(path)
    appStore.setViewMode('view')
  }
}
</script>

<template>
  <div class="file-tree">
    <FileTreeItem
      v-for="item in visibleTree"
      :key="item.path"
      :item="item"
      :depth="0"
      :active-file="appStore.activeFile"
      @file-click="handleFileClick"
    />
    <div v-if="visibleTree.length === 0 && fileStore.projects.length > 0" class="empty-tree">
      <p>No files found</p>
    </div>
  </div>
</template>

<style scoped>
.file-tree {
  padding: 4px 0;
}

.empty-tree {
  padding: 16px;
  text-align: center;
  color: var(--text-tertiary);
  font-size: 13px;
}
</style>
