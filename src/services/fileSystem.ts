import { tauri } from './tauri'
import type { FileInfo } from '@/types/file'

export const fileSystem = {
  async readFile(path: string): Promise<string> {
    return await tauri.invoke<string>('read_file', { path })
  },

  async writeFile(path: string, content: string): Promise<void> {
    await tauri.invoke('write_file', { path, content })
  },

  async listDirectory(path: string): Promise<FileInfo[]> {
    return await tauri.invoke<FileInfo[]>('list_directory', { path })
  },

  async listDirectoryRecursive(path: string): Promise<FileInfo[]> {
    return await tauri.invoke<FileInfo[]>('list_directory_recursive', { path })
  },

  async searchFiles(projectPath: string, query: string): Promise<FileInfo[]> {
    return await tauri.invoke<FileInfo[]>('search_files', { projectPath, query })
  },

  async getFileExtension(path: string): Promise<string> {
    const parts = path.split('.')
    return parts.length > 1 ? parts.pop()!.toLowerCase() : ''
  },

  isMarkdownFile(path: string): boolean {
    const ext = path.split('.').pop()?.toLowerCase() || ''
    return ['md', 'markdown', 'mdown', 'mkd', 'mkdn', 'mdwn', 'mdtxt', 'mdtext', 'text'].includes(ext)
  },

  getFileName(path: string): string {
    return path.split(/[/\\]/).pop() || path
  },

  getDirectoryName(path: string): string {
    const parts = path.split(/[/\\]/)
    return parts[parts.length - 2] || ''
  },
}
