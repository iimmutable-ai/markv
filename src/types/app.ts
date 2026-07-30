export type ViewMode = 'view' | 'edit'
export type Theme = 'light' | 'dark' | 'system'

export interface AppState {
  viewMode: ViewMode
  activeFile: string | null
  rightPanelExpanded: boolean
  theme: Theme
  drawerExpanded: boolean
}

export interface EditorState {
  content: string
  cursorPosition: { line: number; column: number }
  isDirty: boolean
  isSaving: boolean
}
