<script setup lang="ts">
import { ref, computed, watch } from 'vue'
import { useAppStore } from '@/stores/app'
import { useEditorStore } from '@/stores/editor'
import { useNotes } from '@/composables/useNotes'
import { extractHeadings } from '@/services/markdown'
import { MessageSquare, Plus, Trash2, ChevronDown, ChevronRight } from 'lucide-vue-next'

const appStore = useAppStore()
const editorStore = useEditorStore()
const { notes, totalCount, addNote, updateNote, deleteNote, getNotesForSection } = useNotes()

const expandedSections = ref<Set<string>>(new Set())
const newNoteInputs = ref<Record<string, string>>({})
const editingNote = ref<string | null>(null)
const editContent = ref('')

// Extract headings from current document
const headings = computed(() => {
  if (!editorStore.content) return []
  return extractHeadings(editorStore.content)
})

// Expand all sections by default
watch(headings, (h) => {
  h.forEach(heading => expandedSections.value.add(heading.id))
}, { immediate: true })

function toggleSection(sectionId: string) {
  if (expandedSections.value.has(sectionId)) {
    expandedSections.value.delete(sectionId)
  } else {
    expandedSections.value.add(sectionId)
  }
}

function startAddingNote(sectionId: string) {
  newNoteInputs.value[sectionId] = ''
}

function cancelAddingNote(sectionId: string) {
  delete newNoteInputs.value[sectionId]
}

async function submitNote(sectionId: string) {
  const content = newNoteInputs.value[sectionId]?.trim()
  if (!content) return
  await addNote(sectionId, content)
  delete newNoteInputs.value[sectionId]
}

function startEditing(note: any) {
  editingNote.value = note.id
  editContent.value = note.content
}

async function saveEdit(noteId: string) {
  if (editContent.value.trim()) {
    await updateNote(noteId, editContent.value.trim())
  }
  editingNote.value = null
}

function cancelEdit() {
  editingNote.value = null
  editContent.value = ''
}
</script>

<template>
  <div class="notes-panel">
    <!-- Header -->
    <header class="panel-header">
      <div class="header-title">
        <MessageSquare :size="16" />
        <span>Notes</span>
        <span v-if="totalCount > 0" class="badge">{{ totalCount }}</span>
      </div>
    </header>

    <!-- Notes Content -->
    <div class="panel-content">
      <!-- No file -->
      <div v-if="!appStore.activeFile" class="empty-state">
        <p>Select a file to add notes</p>
      </div>

      <!-- No headings -->
      <div v-else-if="headings.length === 0" class="empty-state">
        <p>No sections found</p>
        <p class="hint">Add headings (# H1, ## H2) to create note sections</p>
      </div>

      <!-- Sections with notes -->
      <div v-else class="sections">
        <div
          v-for="heading in headings"
          :key="heading.id"
          class="section"
        >
          <!-- Section Header -->
          <div
            class="section-header"
            :style="{ paddingLeft: ((heading.level - 1) * 12) + 'px' }"
            @click="toggleSection(heading.id)"
          >
            <ChevronDown v-if="expandedSections.has(heading.id)" :size="12" class="chevron" />
            <ChevronRight v-else :size="12" class="chevron" />
            <span class="section-text">{{ heading.text }}</span>
            <span class="section-count">{{ getNotesForSection(heading.id).length }}</span>
          </div>

          <!-- Section Notes -->
          <div v-if="expandedSections.has(heading.id)" class="section-notes">
            <!-- Existing notes -->
            <div
              v-for="note in getNotesForSection(heading.id)"
              :key="note.id"
              class="note-item"
            >
              <!-- Editing state -->
              <div v-if="editingNote === note.id" class="note-edit">
                <textarea
                  v-model="editContent"
                  class="note-textarea"
                  rows="3"
                  @keydown.ctrl.enter="saveEdit(note.id)"
                  @keydown.meta.enter="saveEdit(note.id)"
                />
                <div class="note-actions">
                  <button class="btn-save" @click="saveEdit(note.id)">Save</button>
                  <button class="btn-cancel" @click="cancelEdit">Cancel</button>
                </div>
              </div>

              <!-- Display state -->
              <div v-else class="note-display">
                <p class="note-text">{{ note.content }}</p>
                <div class="note-meta">
                  <button class="btn-edit" @click="startEditing(note)">Edit</button>
                  <button class="btn-delete" @click="deleteNote(note.id)">
                    <Trash2 :size="12" />
                  </button>
                </div>
              </div>
            </div>

            <!-- New note input -->
            <div v-if="newNoteInputs[heading.id]" class="note-input">
              <textarea
                v-model="newNoteInputs[heading.id]"
                class="note-textarea"
                rows="2"
                placeholder="Write a note..."
                @keydown.ctrl.enter="submitNote(heading.id)"
                @keydown.meta.enter="submitNote(heading.id)"
              />
              <div class="note-actions">
                <button class="btn-save" @click="submitNote(heading.id)">Add</button>
                <button class="btn-cancel" @click="cancelAddingNote(heading.id)">Cancel</button>
              </div>
            </div>

            <!-- Add note button -->
            <button
              v-else
              class="btn-add-note"
              @click="startAddingNote(heading.id)"
            >
              <Plus :size="12" />
              <span>Add note</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<style scoped>
.notes-panel {
  display: flex;
  flex-direction: column;
  height: 100%;
  overflow: hidden;
}

.panel-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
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

.badge {
  display: flex;
  align-items: center;
  justify-content: center;
  min-width: 18px;
  height: 18px;
  padding: 0 5px;
  background: var(--accent-subtle);
  color: var(--accent);
  font-size: 11px;
  font-weight: 600;
  border-radius: 9px;
}

.panel-content {
  flex: 1;
  overflow-y: auto;
  padding: 8px 0;
}

.empty-state {
  padding: 32px 16px;
  text-align: center;
  color: var(--text-tertiary);
  font-size: 13px;
}

.empty-state .hint {
  margin-top: 4px;
  font-size: 12px;
  opacity: 0.7;
}

.sections {
  padding: 0 8px;
}

.section {
  margin-bottom: 2px;
}

.section-header {
  display: flex;
  align-items: center;
  gap: 4px;
  padding: 6px 8px;
  border-radius: 6px;
  cursor: pointer;
  transition: all 0.15s;
  font-size: 12px;
  color: var(--text-secondary);
}

.section-header:hover {
  background: var(--accent-subtle);
  color: var(--text-primary);
}

.chevron {
  flex-shrink: 0;
  opacity: 0.5;
}

.section-text {
  flex: 1;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  font-weight: 500;
}

.section-count {
  font-size: 10px;
  color: var(--text-tertiary);
  background: var(--code-bg);
  padding: 1px 6px;
  border-radius: 8px;
}

.section-notes {
  padding: 4px 0 4px 20px;
}

.note-item {
  margin-bottom: 6px;
}

.note-display {
  padding: 8px 10px;
  background: var(--code-bg);
  border: 1px solid var(--border-subtle);
  border-radius: 8px;
  transition: all 0.2s;
}

.note-display:hover {
  border-color: var(--border-default);
}

.note-text {
  font-size: 12px;
  line-height: 1.5;
  color: var(--text-primary);
  margin: 0 0 6px;
  white-space: pre-wrap;
  word-break: break-word;
}

.note-meta {
  display: flex;
  align-items: center;
  gap: 4px;
}

.btn-edit,
.btn-delete {
  padding: 2px 6px;
  border: none;
  background: transparent;
  color: var(--text-tertiary);
  font-size: 11px;
  border-radius: 4px;
  cursor: pointer;
  transition: all 0.2s;
}

.btn-edit:hover {
  color: var(--accent);
  background: var(--accent-subtle);
}

.btn-delete:hover {
  color: #ef4444;
  background: rgba(239, 68, 68, 0.1);
}

.note-input,
.note-edit {
  padding: 8px;
  background: var(--bg-surface);
  border: 1px solid var(--accent);
  border-radius: 8px;
}

.note-textarea {
  width: 100%;
  border: none;
  background: transparent;
  color: var(--text-primary);
  font-size: 12px;
  line-height: 1.5;
  resize: none;
  outline: none;
  font-family: inherit;
}

.note-textarea::placeholder {
  color: var(--text-tertiary);
}

.note-actions {
  display: flex;
  gap: 4px;
  margin-top: 6px;
}

.btn-save,
.btn-cancel {
  padding: 3px 10px;
  border: none;
  font-size: 11px;
  font-weight: 500;
  border-radius: 4px;
  cursor: pointer;
  transition: all 0.2s;
}

.btn-save {
  background: var(--accent);
  color: white;
}

.btn-save:hover {
  background: var(--accent-hover);
}

.btn-cancel {
  background: transparent;
  color: var(--text-tertiary);
}

.btn-cancel:hover {
  color: var(--text-primary);
}

.btn-add-note {
  display: flex;
  align-items: center;
  gap: 4px;
  width: 100%;
  padding: 6px 10px;
  border: 1px dashed var(--border-subtle);
  background: transparent;
  color: var(--text-tertiary);
  font-size: 12px;
  border-radius: 6px;
  cursor: pointer;
  transition: all 0.2s;
}

.btn-add-note:hover {
  border-color: var(--accent);
  color: var(--accent);
  background: var(--accent-subtle);
}
</style>
