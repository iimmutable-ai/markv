import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import type { FileInfo, Project } from '@/types/file'
import { fileSystem } from '@/services/fileSystem'
import { useAppStore } from './app'
import { useEditorStore } from './editor'
import { useNotesStore } from './notes'

export const useFileStore = defineStore('files', () => {
  // State
  const projects = ref<Project[]>([])
  const activeProject = ref<string | null>(null)
  const expandedFolders = ref<Set<string>>(new Set())
  const expandedProjects = ref<Set<string>>(new Set())
  const searchQuery = ref('')
  const currentFileTree = ref<FileInfo[]>([])
  const isLoading = ref(false)
  const error = ref<string | null>(null)

  // Computed — global filtered tree (for legacy / search across all)
  const filteredTree = computed(() => {
    if (!searchQuery.value.trim()) return currentFileTree.value
    return filterTree(currentFileTree.value, searchQuery.value.toLowerCase())
  })

  // Per-project filtered tree (used when each project shows its own files)
  function getFilteredTreeForProject(projectPath: string): FileInfo[] {
    const project = projects.value.find(p => p.path === projectPath)
    if (!project) return []
    if (!searchQuery.value.trim()) return project.files
    return filterTree(project.files, searchQuery.value.toLowerCase())
  }

  const activeProjectFiles = computed(() => {
    return projects.value.find(p => p.path === activeProject.value)?.files || []
  })

  // Actions
  async function addProject(path: string, name: string) {
    isLoading.value = true
    error.value = null
    try {
      const files = await fileSystem.listDirectoryRecursive(path)
      const project: Project = { name, path, files }
      projects.value.push(project)
      activeProject.value = path
      currentFileTree.value = files
      // Auto-expand new project so user sees files immediately
      expandedProjects.value.add(path)
    } catch (e) {
      error.value = e instanceof Error ? e.message : 'Failed to load project'
      throw e
    } finally {
      isLoading.value = false
    }
  }

  function removeProject(path: string) {
    const removedWasActive = activeProject.value === path
    projects.value = projects.value.filter(p => p.path !== path)

    // If we removed the active project, switch to another (or none) and clean up
    if (removedWasActive) {
      const next = projects.value[0]
      activeProject.value = next?.path || null
      currentFileTree.value = next?.files || []

      // Reset editor / notes / selection since the active file belonged to the
      // removed project. Falls back to the next project's files only if it
      // happens to contain the same path (rare), so clear to be safe.
      const appStore = useAppStore()
      const editorStore = useEditorStore()
      const notesStore = useNotesStore()
      editorStore.reset()
      notesStore.reset()
      appStore.setActiveFile(null)
    }

    // Drop any cached expand state for the removed project's folders
    for (const key of Array.from(expandedFolders.value)) {
      if (key === path || key.startsWith(path + '/') || key.startsWith(path + '\\')) {
        expandedFolders.value.delete(key)
      }
    }
    expandedProjects.value.delete(path)
  }

  function setActiveProject(path: string) {
    activeProject.value = path
    const project = projects.value.find(p => p.path === path)
    currentFileTree.value = project?.files || []
    // Expand the project row so its files are visible
    expandedProjects.value.add(path)
  }

  function toggleProjectExpand(path: string) {
    if (expandedProjects.value.has(path)) {
      expandedProjects.value.delete(path)
    } else {
      expandedProjects.value.add(path)
    }
  }

  function isProjectExpanded(path: string): boolean {
    return expandedProjects.value.has(path)
  }

  function expandFolder(path: string) {
    expandedFolders.value.add(path)
  }

  function collapseFolder(path: string) {
    expandedFolders.value.delete(path)
  }

  function toggleFolder(path: string) {
    if (expandedFolders.value.has(path)) {
      collapseFolder(path)
    } else {
      expandFolder(path)
    }
  }

  function isExpanded(path: string): boolean {
    return expandedFolders.value.has(path)
  }

  function setSearchQuery(query: string) {
    searchQuery.value = query
  }

  async function refreshTree() {
    if (activeProject.value) {
      await addProject(activeProject.value, projects.value.find(p => p.path === activeProject.value)?.name || 'Project')
    }
  }

  return {
    // State
    projects,
    activeProject,
    expandedFolders,
    expandedProjects,
    searchQuery,
    currentFileTree,
    isLoading,
    error,
    // Computed
    filteredTree,
    activeProjectFiles,
    // Getters
    getFilteredTreeForProject,
    // Actions
    addProject,
    removeProject,
    setActiveProject,
    toggleProjectExpand,
    isProjectExpanded,
    expandFolder,
    collapseFolder,
    toggleFolder,
    isExpanded,
    setSearchQuery,
    refreshTree,
  }
})

// Helper function
function filterTree(tree: FileInfo[], query: string): FileInfo[] {
  return tree.reduce<FileInfo[]>((acc, node) => {
    if (node.name.toLowerCase().includes(query)) {
      acc.push(node)
    } else if (node.children) {
      const filteredChildren = filterTree(node.children, query)
      if (filteredChildren.length > 0) {
        acc.push({ ...node, children: filteredChildren })
      }
    }
    return acc
  }, [])
}
