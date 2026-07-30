import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import type { ViewMode, Theme } from '@/types/app'

export const useAppStore = defineStore('app', () => {
  // State
  const viewMode = ref<ViewMode>('view')
  const activeFile = ref<string | null>(null)
  const rightPanelExpanded = ref(true)
  const drawerExpanded = ref(true)
  const theme = ref<Theme>('system')
  const isDark = ref(false)

  // Computed
  const isEditMode = computed(() => viewMode.value === 'edit')
  const isViewMode = computed(() => viewMode.value === 'view')

  // Actions
  function setViewMode(mode: ViewMode) {
    viewMode.value = mode
  }

  function toggleViewMode() {
    viewMode.value = viewMode.value === 'view' ? 'edit' : 'view'
  }

  function setActiveFile(path: string | null) {
    activeFile.value = path
  }

  function toggleRightPanel() {
    rightPanelExpanded.value = !rightPanelExpanded.value
  }

  function setRightPanelExpanded(expanded: boolean) {
    rightPanelExpanded.value = expanded
  }

  function toggleDrawer() {
    drawerExpanded.value = !drawerExpanded.value
  }

  function setDrawerExpanded(expanded: boolean) {
    drawerExpanded.value = expanded
  }

  function setTheme(newTheme: Theme) {
    theme.value = newTheme
    applyTheme()
  }

  function applyTheme() {
    const root = document.documentElement
    let dark = false

    if (theme.value === 'system') {
      dark = window.matchMedia('(prefers-color-scheme: dark)').matches
    } else {
      dark = theme.value === 'dark'
    }

    isDark.value = dark
    root.classList.toggle('dark', dark)
  }

  function initTheme() {
    applyTheme()
    window.matchMedia('(prefers-color-scheme: dark)').addEventListener('change', () => {
      if (theme.value === 'system') {
        applyTheme()
      }
    })
  }

  return {
    // State
    viewMode,
    activeFile,
    rightPanelExpanded,
    drawerExpanded,
    theme,
    isDark,
    // Computed
    isEditMode,
    isViewMode,
    // Actions
    setViewMode,
    toggleViewMode,
    setActiveFile,
    toggleRightPanel,
    setRightPanelExpanded,
    toggleDrawer,
    setDrawerExpanded,
    setTheme,
    initTheme,
  }
})
