import { watch, onMounted, onUnmounted } from 'vue'
import { useAppStore } from '@/stores/app'
import { useEditorStore } from '@/stores/editor'
import { useNotesStore } from '@/stores/notes'

export function useViewMode() {
  const appStore = useAppStore()
  const editorStore = useEditorStore()
  const notesStore = useNotesStore()

  // Keyboard shortcut: Cmd/Ctrl+E to toggle view mode
  function handleKeyboard(e: KeyboardEvent) {
    if ((e.metaKey || e.ctrlKey) && e.key === 'e') {
      e.preventDefault()
      toggleMode()
    }
    if ((e.metaKey || e.ctrlKey) && e.key === 'b') {
      e.preventDefault()
      appStore.toggleDrawer()
    }
    if ((e.metaKey || e.ctrlKey) && e.shiftKey && e.key === 'p') {
      e.preventDefault()
      appStore.toggleRightPanel()
    }
    if ((e.metaKey || e.ctrlKey) && e.key === 's') {
      e.preventDefault()
      if (appStore.isEditMode) {
        editorStore.saveFile()
      }
    }
  }

  function toggleMode() {
    if (appStore.isEditMode) {
      // Switching to view mode: save first if dirty
      if (editorStore.hasChanges) {
        editorStore.saveFile()
      }
    }
    appStore.toggleViewMode()
  }

  onMounted(() => {
    window.addEventListener('keydown', handleKeyboard)
  })

  onUnmounted(() => {
    window.removeEventListener('keydown', handleKeyboard)
  })

  return {
    toggleMode,
  }
}
