export interface Note {
  id: string
  file_path: string
  section_id: string
  content: string
  created_at: string
  updated_at: string
}

export interface SectionInfo {
  id: string
  level: number
  text: string
  element: HTMLElement | null
}
