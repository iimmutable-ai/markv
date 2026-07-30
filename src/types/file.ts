export interface FileInfo {
  name: string
  path: string
  is_dir: boolean
  is_file: boolean
  size: number
  modified?: string
  children?: FileInfo[]
}

export interface Project {
  name: string
  path: string
  files: FileInfo[]
}

export interface SearchResult {
  path: string
  name: string
  line: number
  content: string
  score: number
}
