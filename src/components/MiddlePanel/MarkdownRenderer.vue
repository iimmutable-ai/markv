<script setup lang="ts">
import { ref, watch, onMounted, nextTick } from 'vue'
import { renderMarkdown, renderMermaidDiagrams } from '@/services/markdown'
import { useAppStore } from '@/stores/app'
import { useNotesStore } from '@/stores/notes'
import { copyToClipboard } from '@/utils/dom'

const props = defineProps<{
  content: string
}>()

const appStore = useAppStore()
const notesStore = useNotesStore()
const renderedHtml = ref('')
const containerRef = ref<HTMLElement | null>(null)
const isRendering = ref(false)

async function renderContent() {
  if (!props.content) {
    renderedHtml.value = ''
    return
  }
  isRendering.value = true
  try {
    renderedHtml.value = await renderMarkdown(props.content, appStore.isDark)
    await nextTick()
    if (containerRef.value) {
      await renderMermaidDiagrams(containerRef.value)
      setupCodeCopyButtons()
    }
  } catch (e) {
    console.error('Render failed:', e)
  } finally {
    isRendering.value = false
  }
}

function setupCodeCopyButtons() {
  if (!containerRef.value) return
  const preElements = containerRef.value.querySelectorAll('pre')
  preElements.forEach(pre => {
    if (pre.querySelector('.copy-btn')) return // Already has button
    const code = pre.querySelector('code')
    if (!code) return

    const btn = document.createElement('button')
    btn.className = 'copy-btn'
    btn.innerHTML = `<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="9" y="9" width="13" height="13" rx="2" ry="2"/><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/></svg>`
    btn.title = 'Copy code'
    btn.addEventListener('click', async () => {
      const text = code.textContent || ''
      await copyToClipboard(text)
      btn.classList.add('copied')
      btn.innerHTML = `<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="20 6 9 17 4 12"/></svg>`
      setTimeout(() => {
        btn.classList.remove('copied')
        btn.innerHTML = `<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="9" y="9" width="13" height="13" rx="2" ry="2"/><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/></svg>`
      }, 2000)
    })
    pre.style.position = 'relative'
    pre.appendChild(btn)
  })
}

// Watch for content and theme changes
watch(() => props.content, renderContent)
watch(() => appStore.isDark, renderContent)

onMounted(renderContent)
</script>

<template>
  <div ref="containerRef" class="markdown-container">
    <div class="markdown-body" v-html="renderedHtml" />
  </div>
</template>

<style scoped>
.markdown-container {
  flex: 1;
  overflow-y: auto;
  padding: 32px 48px;
  display: flex;
  justify-content: center;
}

.markdown-body {
  max-width: 780px;
  width: 100%;
}

/* Code copy button styles */
:deep(.copy-btn) {
  position: absolute;
  top: 8px;
  right: 8px;
  display: flex;
  align-items: center;
  justify-content: center;
  width: 28px;
  height: 28px;
  border: 1px solid var(--border-subtle);
  background: var(--bg-surface);
  color: var(--text-tertiary);
  border-radius: 6px;
  cursor: pointer;
  opacity: 0;
  transition: all 0.2s;
}

:deep(.copy-btn:hover) {
  background: var(--accent);
  color: white;
  border-color: var(--accent);
}

:deep(.copy-btn.copied) {
  background: #10b981;
  color: white;
  border-color: #10b981;
}

:deep(pre:hover .copy-btn) {
  opacity: 1;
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
  font-size: 0.85em !important;
  line-height: 1.6 !important;
}
</style>
