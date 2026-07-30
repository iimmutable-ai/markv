import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import { useAppStore } from './app'
import { fileSystem } from '@/services/fileSystem'
import { debounce } from '@/utils/debounce'

export const useEditorStore = defineStore('editor', () => {
  // State
  const content = ref('')
  const originalContent = ref('')
  const cursorPosition = ref({ line: 1, column: 1 })
  const isDirty = ref(false)
  const isSaving = ref(false)
  const wordCount = ref(0)
  const lineCount = ref(0)
  const charCount = ref(0)

  // Computed
  const hasChanges = computed(() => content.value !== originalContent.value)

  // Debounced save function
  const debouncedSave = debounce(async () => {
    const appStore = useAppStore()
    if (!appStore.activeFile || !hasChanges.value) return

    isSaving.value = true
    try {
      await fileSystem.writeFile(appStore.activeFile, content.value)
      originalContent.value = content.value
      isDirty.value = false
    } catch (e) {
      console.error('Failed to save:', e)
    } finally {
      isSaving.value = false
    }
  }, 300)

  // Actions
  function setContent(newContent: string) {
    content.value = newContent
    isDirty.value = newContent !== originalContent.value
    updateStats()
    debouncedSave()
  }

  function setOriginalContent(newContent: string) {
    originalContent.value = newContent
    content.value = newContent
    isDirty.value = false
    updateStats()
  }

  function setCursorPosition(line: number, column: number) {
    cursorPosition.value = { line, column }
  }

  function updateStats() {
    const text = content.value
    charCount.value = text.length
    lineCount.value = text.split('\n').length
    wordCount.value = text
      .replace(/[^\w\s]/g, ' ')
      .split(/\s+/)
      .filter(w => w.length > 0).length
  }

  async function saveFile() {
    const appStore = useAppStore()
    if (!appStore.activeFile) return

    isSaving.value = true
    try {
      await fileSystem.writeFile(appStore.activeFile, content.value)
      originalContent.value = content.value
      isDirty.value = false
    } catch (e) {
      console.error('Failed to save:', e)
      throw e
    } finally {
      isSaving.value = false
    }
  }

  async function loadFile(path: string) {
    try {
      const text = await fileSystem.readFile(path)
      setOriginalContent(text)
      updateStats()
    } catch (e) {
      console.error('Failed to load file:', e)
      throw e
    }
  }

  function reset() {
    content.value = ''
    originalContent.value = ''
    isDirty.value = false
    isSaving.value = false
    wordCount.value = 0
    lineCount.value = 0
    charCount.value = 0
  }

  return {
    // State
    content,
    originalContent,
    cursorPosition,
    isDirty,
    isSaving,
    wordCount,
    lineCount,
    charCount,
    // Computed
    hasChanges,
    // Actions
    setContent,
    setOriginalContent,
    setCursorPosition,
    updateStats,
    saveFile,
    loadFile,
    reset,
  }
})
