import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import type { FileInfo, Project } from '@/types/file'
import { fileSystem } from '@/services/fileSystem'

export const useFileStore = defineStore('files', () => {
  // State
  const projects = ref<Project[]>([])
  const activeProject = ref<string | null>(null)
  const expandedFolders = ref<Set<string>>(new Set())
  const searchQuery = ref('')
  const currentFileTree = ref<FileInfo[]>([])
  const isLoading = ref(false)
  const error = ref<string | null>(null)

  // Computed
  const filteredTree = computed(() => {
    if (!searchQuery.value.trim()) return currentFileTree.value
    return filterTree(currentFileTree.value, searchQuery.value.toLowerCase())
  })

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
    } catch (e) {
      error.value = e instanceof Error ? e.message : 'Failed to load project'
      throw e
    } finally {
      isLoading.value = false
    }
  }

  function removeProject(path: string) {
    projects.value = projects.value.filter(p => p.path !== path)
    if (activeProject.value === path) {
      activeProject.value = projects.value[0]?.path || null
      currentFileTree.value = projects.value[0]?.files || []
    }
  }

  function setActiveProject(path: string) {
    activeProject.value = path
    const project = projects.value.find(p => p.path === path)
    currentFileTree.value = project?.files || []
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
    searchQuery,
    currentFileTree,
    isLoading,
    error,
    // Computed
    filteredTree,
    activeProjectFiles,
    // Actions
    addProject,
    removeProject,
    setActiveProject,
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
