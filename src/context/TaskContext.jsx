import { useEffect, useState } from 'react'
import { TaskContext } from '../hooks/useTasks'
import { createTask, getTasks, updateTask } from '../services/taskService'

/**
 * Menyediakan state daftar tugas beserta operasi API untuk seluruh halaman TugasKu.
 * Empat keadaan data ("memuat", "berhasil", "kosong", "gagal") dihitung dari state utama
 * agar tidak ada status yang saling bertentangan.
 *
 * @param {{ children: import('react').ReactNode }} props
 */
export function TaskProvider({ children }) {
  const [tasks, setTasks] = useState([])
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState('')
  const [reloadCount, setReloadCount] = useState(0)

  useEffect(() => {
    const controller = new AbortController()

    async function loadTasks() {
      try {
        const data = await getTasks(controller.signal)
        setTasks(data)
        setError('')
      } catch (err) {
        // Pembatalan permintaan saat unmount atau muat ulang bukan galat yang perlu ditampilkan.
        if (err.name === 'AbortError') return
        setError(err.message || 'Gagal memuat daftar tugas.')
      } finally {
        // Jangan matikan status memuat bila efek ini sudah dibatalkan dan diganti permintaan baru.
        if (!controller.signal.aborted) {
          setIsLoading(false)
        }
      }
    }

    loadTasks()

    return () => {
      controller.abort()
    }
  }, [reloadCount])

  /**
   * Memuat ulang daftar tugas dari API (dipakai tombol "Coba lagi").
   */
  function reload() {
    setIsLoading(true)
    setError('')
    setReloadCount((prev) => prev + 1)
  }

  /**
   * Mengirim tugas baru lewat POST lalu menambahkan hasil dari server ke state.
   *
   * @param {{ judul: string, matkul?: string, tenggat: string | Date }} data Data tugas dari form.
   * @returns {Promise<object>} Tugas baru yang dikembalikan server.
   */
  async function addTask(data) {
    const createdTask = await createTask(data)
    setTasks((prev) => [...prev, createdTask])
    return createdTask
  }

  /**
   * Menandai tugas sebagai selesai lewat PUT lalu memperbarui item terkait di state.
   *
   * @param {string} id ID tugas dari MockAPI.
   * @returns {Promise<object>} Tugas yang sudah diperbarui.
   */
  async function markDone(id) {
    const updatedTask = await updateTask(id, {
      selesai: true,
      selesaiPada: new Date().toISOString(),
    })

    // ID MockAPI berupa string, jadi perbandingan disamakan sebagai string.
    setTasks((prev) =>
      prev.map((task) => (String(task.id) === String(id) ? updatedTask : task)),
    )
    return updatedTask
  }

  /**
   * Mengembalikan tugas selesai ke daftar aktif lewat PUT lalu memperbarui state.
   *
   * @param {string} id ID tugas dari MockAPI.
   * @returns {Promise<object>} Tugas yang sudah dikembalikan.
   */
  async function restore(id) {
    const updatedTask = await updateTask(id, {
      selesai: false,
      selesaiPada: '',
    })

    setTasks((prev) =>
      prev.map((task) => (String(task.id) === String(id) ? updatedTask : task)),
    )
    return updatedTask
  }

  let status = 'berhasil'
  if (isLoading) {
    status = 'memuat'
  } else if (error) {
    status = 'gagal'
  } else if (tasks.length === 0) {
    status = 'kosong'
  }

  const value = {
    tasks,
    status,
    error,
    reload,
    addTask,
    markDone,
    restore,
  }

  return <TaskContext.Provider value={value}>{children}</TaskContext.Provider>
}
