/**
 * Mengembalikan URL endpoint `/tugas` dari variabel lingkungan Vite.
 * Dipisah ke fungsi helper agar pengecekan konfigurasi `.env` terpusat.
 *
 * @returns {string} Alamat lengkap endpoint `/tugas`.
 */
function getTasksEndpoint() {
  const baseUrl = import.meta.env.VITE_API_URL
  if (!baseUrl) {
    throw new Error('Alamat API (VITE_API_URL) belum diatur di berkas .env.')
  }

  // Hapus garis miring di akhir agar tidak terjadi `//tugas` bila user menuliskannya di .env.
  return `${baseUrl.replace(/\/+$/, '')}/tugas`
}

/**
 * Mengambil seluruh daftar tugas dari MockAPI.
 * Daftar kosong dari MockAPI mengembalikan HTTP 200 dengan array `[]`.
 *
 * @param {AbortSignal} [signal] Sinyal pembatalan dari AbortController agar permintaan lama bisa dibatalkan.
 * @returns {Promise<Array<object>>} Daftar objek tugas.
 */
export async function getTasks(signal) {
  const res = await fetch(getTasksEndpoint(), { signal })

  // fetch tidak otomatis melempar error pada status 4xx/5xx, jadi res.ok wajib diperiksa.
  if (!res.ok) {
    throw new Error(`Gagal memuat daftar tugas (status ${res.status}).`)
  }

  return res.json()
}

/**
 * Menambahkan tugas baru ke MockAPI.
 *
 * @param {{ judul: string, matkul?: string, tenggat: string | Date }} data Data tugas dari form.
 * @returns {Promise<object>} Objek tugas yang berhasil disimpan (beserta id dari server).
 */
export async function createTask(data) {
  const payload = {
    judul: data.judul,
    matkul: data.matkul ?? '',
    // Kirim tanggal dalam format ISO agar konsisten lintas zona waktu saat dibaca ulang.
    tenggat: new Date(data.tenggat).toISOString(),
    selesai: false,
    selesaiPada: '',
  }

  const res = await fetch(getTasksEndpoint(), {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(payload),
  })

  if (!res.ok) {
    throw new Error(`Gagal menambahkan tugas baru (status ${res.status}).`)
  }

  return res.json()
}

/**
 * Memperbarui data tugas berdasarkan id (misalnya menandai selesai atau mengembalikan ke daftar aktif).
 *
 * @param {string} id ID tugas dari MockAPI (berupa teks/string).
 * @param {{ selesai?: boolean, selesaiPada?: string | Date, judul?: string, matkul?: string, tenggat?: string | Date }} data Field yang ingin diubah.
 * @returns {Promise<object>} Objek tugas yang sudah diperbarui.
 */
export async function updateTask(id, data) {
  const payload = { ...data }

  if (payload.tenggat) {
    payload.tenggat = new Date(payload.tenggat).toISOString()
  }

  if (payload.selesaiPada) {
    payload.selesaiPada = new Date(payload.selesaiPada).toISOString()
  }

  const url = `${getTasksEndpoint()}/${encodeURIComponent(String(id))}`
  const res = await fetch(url, {
    method: 'PUT',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(payload),
  })

  if (!res.ok) {
    throw new Error(`Gagal memperbarui tugas (status ${res.status}).`)
  }

  return res.json()
}
