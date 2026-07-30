<script setup lang="ts">
import { computed } from 'vue'
import { useFileStore } from '@/stores/files'
import type { FileInfo } from '@/types/file'
import { Folder, FolderOpen, FileText, File, ChevronRight, ChevronDown } from 'lucide-vue-next'

const props = defineProps<{
  item: FileInfo
  depth: number
  activeFile?: string | null
}>()

const emit = defineEmits<{
  fileClick: [path: string]
}>()

const fileStore = useFileStore()

const isExpanded = computed(() => fileStore.isExpanded(props.item.path))
const isActive = computed(() => props.activeFile === props.item.path)
const isDir = computed(() => props.item.is_dir)
const children = computed(() => props.item.children || [])

const iconComponent = computed(() => {
  if (isDir.value) {
    return isExpanded.value ? FolderOpen : Folder
  }
  if (isMarkdownFile(props.item.name)) {
    return FileText
  }
  return File
})

const itemPaddingLeft = computed(() => `${props.depth * 16 + 8}px`)

function isMarkdownFile(name: string): boolean {
  const ext = name.split('.').pop()?.toLowerCase() || ''
  return ['md', 'markdown', 'mdown', 'mkd'].includes(ext)
}

function handleClick() {
  if (isDir.value) {
    fileStore.toggleFolder(props.item.path)
  } else {
    emit('fileClick', props.item.path)
  }
}
</script>

<template>
  <div class="tree-item-wrapper">
    <div
      class="tree-item"
      :class="{ active: isActive, 'is-dir': isDir }"
      :style="{ paddingLeft: itemPaddingLeft }"
      @click="handleClick"
    >
      <!-- Expand/collapse icon for directories -->
      <span v-if="isDir" class="expand-icon">
        <ChevronDown v-if="isExpanded" :size="12" />
        <ChevronRight v-else :size="12" />
      </span>
      <span v-else class="expand-icon placeholder" />

      <!-- File/folder icon -->
      <component :is="iconComponent" :size="14" class="item-icon" />

      <!-- Name -->
      <span class="item-name">{{ item.name }}</span>
    </div>

    <!-- Children (recursive) -->
    <div v-if="isDir && isExpanded" class="children">
      <FileTreeItem
        v-for="child in children"
        :key="child.path"
        :item="child"
        :depth="depth + 1"
        :active-file="activeFile"
        @file-click="emit('fileClick', $event)"
      />
    </div>
  </div>
</template>

<style scoped>
.tree-item-wrapper {
  user-select: none;
}

.tree-item {
  display: flex;
  align-items: center;
  gap: 4px;
  padding: 4px 8px;
  margin: 0 4px;
  border-radius: 6px;
  cursor: pointer;
  transition: all 0.15s;
  font-size: 13px;
  color: var(--text-secondary);
}

.tree-item:hover {
  background: var(--accent-subtle);
  color: var(--text-primary);
}

.tree-item.active {
  background: var(--accent-subtle);
  color: var(--accent);
  font-weight: 500;
}

.expand-icon {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 14px;
  height: 14px;
  color: var(--text-tertiary);
  flex-shrink: 0;
}

.expand-icon.placeholder {
  visibility: hidden;
}

.item-icon {
  flex-shrink: 0;
  opacity: 0.7;
}

.item-name {
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.children {
  overflow: hidden;
}
</style>
