import { ref, watch } from 'vue'
import { useAppStore } from '@/stores/app'
import { useEditorStore } from '@/stores/editor'
import { renderMarkdown, renderMermaidDiagrams } from '@/services/markdown'
import { debounce } from '@/utils/debounce'

export function useMarkdownRenderer() {
  const appStore = useAppStore()
  const editorStore = useEditorStore()
  const renderedHtml = ref('')
  const isRendering = ref(false)

  // Debounced render for real-time preview (16ms = ~60fps)
  const debouncedRender = debounce(async (content: string) => {
    isRendering.value = true
    try {
      renderedHtml.value = await renderMarkdown(content, appStore.isDark)
      // Render mermaid diagrams after DOM update
      setTimeout(() => {
        const container = document.querySelector('.markdown-body')
        if (container) {
          renderMermaidDiagrams(container as HTMLElement)
        }
      }, 50)
    } catch (e) {
      console.error('Markdown rendering failed:', e)
    } finally {
      isRendering.value = false
    }
  }, 16)

  // Watch content changes
  watch(
    () => editorStore.content,
    (newContent) => {
      debouncedRender(newContent)
    }
  )

  // Re-render on theme change
  watch(
    () => appStore.isDark,
    () => {
      debouncedRender(editorStore.content)
    }
  )

  // Initial render
  async function renderFull(content: string) {
    renderedHtml.value = await renderMarkdown(content, appStore.isDark)
    setTimeout(() => {
      const container = document.querySelector('.markdown-body')
      if (container) {
        renderMermaidDiagrams(container as HTMLElement)
      }
    }, 50)
  }

  return {
    renderedHtml,
    isRendering,
    renderFull,
  }
}
