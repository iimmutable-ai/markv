import { invoke } from '@tauri-apps/api/core'

/**
 * Wrapper around Tauri's invoke for type-safe IPC calls.
 */
export const tauri = {
  invoke: async <T>(command: string, args?: Record<string, unknown>): Promise<T> => {
    return await invoke<T>(command, args)
  },
}
