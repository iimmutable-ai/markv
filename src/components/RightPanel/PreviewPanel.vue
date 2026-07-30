<script setup lang="ts">
import { ref, watch, onMounted, nextTick } from 'vue'
import { useAppStore } from '@/stores/app'
import { useEditorStore } from '@/stores/editor'
import { renderMarkdown, renderMermaidDiagrams } from '@/services/markdown'

const appStore = useAppStore()
const editorStore = useEditorStore()
const renderedHtml = ref('')
const containerRef = ref<HTMLElement | null>(null)
const isRendering = ref(false)

async function renderPreview() {
  if (!editorStore.content) {
    renderedHtml.value = ''
    return
  }
  isRendering.value = true
  try {
    renderedHtml.value = await renderMarkdown(editorStore.content, appStore.isDark)
    await nextTick()
    if (containerRef.value) {
      await renderMermaidDiagrams(containerRef.value)
    }
  } catch (e) {
    console.error('Preview render failed:', e)
  } finally {
    isRendering.value = false
  }
}

// Watch for content changes (hot re-render)
watch(
  () => editorStore.content,
  () => {
    renderPreview()
  }
)

// Watch for theme changes
watch(
  () => appStore.isDark,
  () => {
    renderPreview()
  }
)

onMounted(renderPreview)
</script>

<template>
  <div class="preview-panel">
    <!-- Header -->
    <header class="panel-header">
      <div class="header-title">
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
          <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" />
          <circle cx="12" cy="12" r="3" />
        </svg>
        <span>Preview</span>
        <span v-if="isRendering" class="rendering-dot" />
      </div>
    </header>

    <!-- Preview Content -->
    <div ref="containerRef" class="preview-content">
      <div class="markdown-body" v-html="renderedHtml" />
    </div>
  </div>
</template>

<style scoped>
.preview-panel {
  display: flex;
  flex-direction: column;
  height: 100%;
  overflow: hidden;
}

.panel-header {
  display: flex;
  align-items: center;
  padding: 14px 16px;
  border-bottom: 1px solid var(--border-subtle);
}

.header-title {
  display: flex;
  align-items: center;
  gap: 8px;
  font-size: 14px;
  font-weight: 600;
  color: var(--text-primary);
}

.rendering-dot {
  width: 6px;
  height: 6px;
  background: var(--accent);
  border-radius: 50%;
  animation: pulse 1s ease-in-out infinite;
}

@keyframes pulse {
  0%, 100% { opacity: 1; transform: scale(1); }
  50% { opacity: 0.5; transform: scale(0.8); }
}

.preview-content {
  flex: 1;
  overflow-y: auto;
  padding: 24px 32px;
}

.markdown-body {
  max-width: 100%;
}

/* Shiki code block overrides */
:deep(pre) {
  position: relative;
  margin: 1em 0;
  padding: 1em 1.25em;
  background: var(--code-bg) !important;
  border: 1px solid var(--border-subtle);
  border-radius: 12px;
  overflow-x: auto;
}

:deep(pre code) {
  background: none !important;
  padding: 0 !important;
  border: none !important;
  font-family: 'JetBrains Mono', 'SF Mono', 'Fira Code', Menlo, monospace !important;
  font-size: 0.82em !important;
  line-height: 1.6 !important;
}
</style>
