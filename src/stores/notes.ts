import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import type { Note } from '@/types/note'
import { tauri } from '@/services/tauri'

export const useNotesStore = defineStore('notes', () => {
  // State
  const notes = ref<Map<string, Note[]>>(new Map())
  const activeNoteSection = ref<string | null>(null)
  const isLoading = ref(false)
  const currentFilePath = ref<string | null>(null)

  // Computed
  const currentNotes = computed(() => {
    if (!currentFilePath.value) return []
    return notes.value.get(currentFilePath.value) || []
  })

  const notesBySection = computed(() => {
    const map = new Map<string, Note[]>()
    currentNotes.value.forEach(note => {
      const sectionNotes = map.get(note.section_id) || []
      sectionNotes.push(note)
      map.set(note.section_id, sectionNotes)
    })
    return map
  })

  const totalNotesCount = computed(() => currentNotes.value.length)

  // Actions
  async function loadNotes(filePath: string) {
    isLoading.value = true
    currentFilePath.value = filePath
    try {
      const result = await tauri.invoke<Note[]>('get_notes', { filePath })
      notes.value.set(filePath, result)
    } catch (e) {
      console.error('Failed to load notes:', e)
      // Fallback: start with empty notes
      notes.value.set(filePath, [])
    } finally {
      isLoading.value = false
    }
  }

  async function addNote(sectionId: string, content: string) {
    if (!currentFilePath.value) return

    try {
      const note = await tauri.invoke<Note>('create_note', {
        filePath: currentFilePath.value,
        sectionId,
        content,
      })
      const fileNotes = notes.value.get(currentFilePath.value) || []
      fileNotes.push(note)
      notes.value.set(currentFilePath.value, fileNotes)
      return note
    } catch (e) {
      console.error('Failed to add note:', e)
      // Fallback: create local note
      const note: Note = {
        id: crypto.randomUUID(),
        file_path: currentFilePath.value,
        section_id: sectionId,
        content,
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
      }
      const fileNotes = notes.value.get(currentFilePath.value) || []
      fileNotes.push(note)
      notes.value.set(currentFilePath.value, fileNotes)
      return note
    }
  }

  async function updateNote(noteId: string, content: string) {
    if (!currentFilePath.value) return

    try {
      await tauri.invoke('update_note', { noteId, content })
      const fileNotes = notes.value.get(currentFilePath.value) || []
      const note = fileNotes.find(n => n.id === noteId)
      if (note) {
        note.content = content
        note.updated_at = new Date().toISOString()
      }
    } catch (e) {
      console.error('Failed to update note:', e)
      // Fallback: update locally
      const fileNotes = notes.value.get(currentFilePath.value) || []
      const note = fileNotes.find(n => n.id === noteId)
      if (note) {
        note.content = content
        note.updated_at = new Date().toISOString()
      }
    }
  }

  async function deleteNote(noteId: string) {
    if (!currentFilePath.value) return

    try {
      await tauri.invoke('delete_note', { noteId })
      const fileNotes = notes.value.get(currentFilePath.value) || []
      notes.value.set(
        currentFilePath.value,
        fileNotes.filter(n => n.id !== noteId)
      )
    } catch (e) {
      console.error('Failed to delete note:', e)
      // Fallback: delete locally
      const fileNotes = notes.value.get(currentFilePath.value) || []
      notes.value.set(
        currentFilePath.value,
        fileNotes.filter(n => n.id !== noteId)
      )
    }
  }

  function setActiveSection(sectionId: string | null) {
    activeNoteSection.value = sectionId
  }

  function getNotesForSection(sectionId: string): Note[] {
    return currentNotes.value.filter(n => n.section_id === sectionId)
  }

  function reset() {
    notes.value.clear()
    activeNoteSection.value = null
    currentFilePath.value = null
  }

  return {
    // State
    notes,
    activeNoteSection,
    isLoading,
    currentFilePath,
    // Computed
    currentNotes,
    notesBySection,
    totalNotesCount,
    // Actions
    loadNotes,
    addNote,
    updateNote,
    deleteNote,
    setActiveSection,
    getNotesForSection,
    reset,
  }
})
