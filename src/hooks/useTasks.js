import { createContext, useContext } from 'react'

// Context diletakkan di berkas non-komponen agar aturan Vite Fast Refresh di TaskContext.jsx terpenuhi.
export const TaskContext = createContext(null)

/**
 * Mengakses state dan aksi tugas dari TaskContext.
 *
 * @returns {{
 *   tasks: Array<object>,
 *   status: 'memuat' | 'berhasil' | 'kosong' | 'gagal',
 *   error: string,
 *   reload: () => void,
 *   addTask: (data: { judul: string, matkul?: string, tenggat: string | Date }) => Promise<object>,
 *   markDone: (id: string) => Promise<object>,
 *   restore: (id: string) => Promise<object>
 * }}
 */
export function useTasks() {
  const context = useContext(TaskContext)

  // Melempar galat jelas agar langsung ketahuan jika komponen lupa dibungkus TaskProvider.
  if (!context) {
    throw new Error('useTasks harus digunakan di dalam TaskProvider.')
  }

  return context
}
