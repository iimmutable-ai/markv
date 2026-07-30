import { computed, watch } from 'vue'
import { useAppStore } from '@/stores/app'
import { useNotesStore } from '@/stores/notes'
import type { Note } from '@/types/note'

export function useNotes() {
  const appStore = useAppStore()
  const notesStore = useNotesStore()

  // Load notes when active file changes
  watch(
    () => appStore.activeFile,
    async (filePath) => {
      if (filePath) {
        await notesStore.loadNotes(filePath)
      }
    },
    { immediate: true }
  )

  const notes = computed(() => notesStore.currentNotes)
  const totalCount = computed(() => notesStore.totalNotesCount)
  const isLoading = computed(() => notesStore.isLoading)

  function getNotesForSection(sectionId: string): Note[] {
    return notesStore.getNotesForSection(sectionId)
  }

  async function addNote(sectionId: string, content: string) {
    return await notesStore.addNote(sectionId, content)
  }

  async function updateNote(noteId: string, content: string) {
    await notesStore.updateNote(noteId, content)
  }

  async function deleteNote(noteId: string) {
    await notesStore.deleteNote(noteId)
  }

  return {
    notes,
    totalCount,
    isLoading,
    getNotesForSection,
    addNote,
    updateNote,
    deleteNote,
  }
}
