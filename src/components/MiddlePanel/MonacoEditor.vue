<script setup lang="ts">
import { ref, onMounted, onUnmounted, watch, nextTick } from 'vue'
import * as monaco from 'monaco-editor/esm/vs/editor/editor.api'
import { useAppStore } from '@/stores/app'

const props = defineProps<{
  content: string
}>()

const emit = defineEmits<{
  'update:content': [content: string]
}>()

const appStore = useAppStore()
const editorContainer = ref<HTMLElement | null>(null)
let editor: any = null

const editorOptions: monaco.editor.IStandaloneEditorConstructionOptions = {
  value: props.content,
  language: 'markdown',
  theme: appStore.isDark ? 'vs-dark' : 'vs',
  fontSize: 14,
  fontFamily: "'JetBrains Mono', 'SF Mono', 'Fira Code', Menlo, monospace",
  fontLigatures: true,
  lineHeight: 1.7,
  minimap: { enabled: false },
  wordWrap: 'on',
  lineNumbers: 'on',
  renderLineHighlight: 'line',
  scrollBeyondLastLine: false,
  smoothScrolling: true,
  cursorBlinking: 'smooth',
  cursorSmoothCaretAnimation: 'on',
  padding: { top: 24, bottom: 24 },
  bracketPairColorization: { enabled: true },
  guides: { bracketPairs: true, indentation: true },
  overviewRulerLanes: 0,
  hideCursorInOverviewRuler: true,
  scrollbar: {
    verticalScrollbarSize: 6,
    horizontalScrollbarSize: 6,
  },
  automaticLayout: true,
  tabSize: 2,
  roundedSelection: true,
}

onMounted(async () => {
  await nextTick()
  if (!editorContainer.value) return

  // Define custom markdown theme
  monaco.editor.defineTheme('markv-light', {
    base: 'vs',
    inherit: true,
    rules: [
      { token: 'keyword', foreground: '007AFF' },
      { token: 'string', foreground: '34C759' },
      { token: 'comment', foreground: '8E8E93' },
      { token: 'number', foreground: 'FF9500' },
      { token: 'type', foreground: 'AF52DE' },
    ],
    colors: {
      'editor.background': '#00000000',
      'editor.foreground': '#1D1D1F',
      'editor.lineHighlightBackground': '#007AFF08',
      'editor.selectionBackground': '#007AFF20',
      'editorCursor.foreground': '#007AFF',
    },
  })

  monaco.editor.defineTheme('markv-dark', {
    base: 'vs-dark',
    inherit: true,
    rules: [
      { token: 'keyword', foreground: '0A84FF' },
      { token: 'string', foreground: '30D158' },
      { token: 'comment', foreground: '636366' },
      { token: 'number', foreground: 'FF9F0A' },
      { token: 'type', foreground: 'BF5AF2' },
    ],
    colors: {
      'editor.background': '#00000000',
      'editor.foreground': '#F5F5F7',
      'editor.lineHighlightBackground': '#0A84FF10',
      'editor.selectionBackground': '#0A84FF25',
      'editorCursor.foreground': '#0A84FF',
    },
  })

  editor = monaco.editor.create(editorContainer.value, {
    ...editorOptions,
    theme: appStore.isDark ? 'markv-dark' : 'markv-light',
  })

  // Listen for content changes
  editor.onDidChangeModelContent(() => {
    if (editor) {
      emit('update:content', editor.getValue())
    }
  })
})

// Watch for content changes from outside (e.g., file load)
watch(
  () => props.content,
  (newContent) => {
    if (editor && newContent !== editor.getValue()) {
      editor.setValue(newContent)
    }
  }
)

// Watch for theme changes
watch(
  () => appStore.isDark,
  (isDark) => {
    if (editor) {
      monaco.editor.setTheme(isDark ? 'markv-dark' : 'markv-light')
    }
  }
)

onUnmounted(() => {
  if (editor) {
    editor.dispose()
    editor = null
  }
})
</script>

<template>
  <div ref="editorContainer" class="monaco-container" />
</template>

<style scoped>
.monaco-container {
  flex: 1;
  overflow: hidden;
}
</style>
