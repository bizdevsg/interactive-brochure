/** Panggil API admin; melempar Error dengan pesan dari server bila gagal. */
export async function api<T>(path: string, init?: RequestInit): Promise<T> {
  const res = await fetch(path, {
    ...init,
    headers: { "Content-Type": "application/json", ...init?.headers },
  });
  if (res.status === 401) {
    window.location.href = "/admin/login";
    throw new Error("Sesi berakhir, silakan masuk lagi");
  }
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error((data as { error?: string }).error ?? "Terjadi kesalahan");
  return data as T;
}

/** Unggah file dengan indikator progres (fetch belum mendukung progres unggah). */
export function uploadFile(
  kind: "image" | "video",
  file: File,
  onProgress: (percent: number) => void,
): Promise<string> {
  return new Promise((resolve, reject) => {
    const form = new FormData();
    form.append("kind", kind);
    form.append("file", file);
    const xhr = new XMLHttpRequest();
    xhr.open("POST", "/api/admin/upload");
    xhr.upload.onprogress = (e) => e.lengthComputable && onProgress(Math.round((e.loaded / e.total) * 100));
    xhr.onload = () => {
      let data: { url?: string; error?: string } = {};
      try {
        data = JSON.parse(xhr.responseText);
      } catch {
        /* respons bukan JSON (mis. ditolak nginx karena terlalu besar) */
      }
      if (xhr.status === 413) return reject(new Error("File terlalu besar"));
      if (xhr.status === 401) {
        window.location.href = "/admin/login";
        return reject(new Error("Sesi berakhir"));
      }
      if (xhr.status >= 200 && xhr.status < 300 && data.url) resolve(data.url);
      else reject(new Error(data.error ?? "Gagal mengunggah"));
    };
    xhr.onerror = () => reject(new Error("Koneksi terputus saat mengunggah"));
    xhr.send(form);
  });
}

/** Buang unggahan yang tidak jadi dipakai. Kegagalan diabaikan (hanya pembersihan). */
export const discardUpload = (url: string) =>
  fetch(`/api/admin/upload?url=${encodeURIComponent(url)}`, { method: "DELETE" }).catch(() => undefined);
