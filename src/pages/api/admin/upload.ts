import type { APIRoute } from "astro";
import { isUploadReferenced } from "../../../server/db";
import { MAX_IMAGE_BYTES, MAX_VIDEO_BYTES, removeUpload, saveImage, saveVideo, sniffVideo } from "../../../server/storage";

export const prerender = false;

const fail = (error: string, status = 400) => Response.json({ error }, { status });

/** multipart: field `kind` ("image" | "video") dan `file`. Mengembalikan {url}. */
export const POST: APIRoute = async ({ request }) => {
  const declared = Number(request.headers.get("content-length") ?? 0);
  if (declared > MAX_VIDEO_BYTES + 1024 * 1024) return fail("File terlalu besar", 413);

  const form = await request.formData().catch(() => null);
  const file = form?.get("file");
  const kind = form?.get("kind");
  if (!(file instanceof File) || file.size === 0) return fail("File belum dipilih");

  const data = Buffer.from(await file.arrayBuffer());
  try {
    if (kind === "image") {
      if (data.length > MAX_IMAGE_BYTES) return fail(`Foto maksimal ${MAX_IMAGE_BYTES / 1024 / 1024} MB`, 413);
      return Response.json({ url: await saveImage(data) });
    }
    if (kind === "video") {
      if (data.length > MAX_VIDEO_BYTES) return fail(`Video maksimal ${MAX_VIDEO_BYTES / 1024 / 1024} MB`, 413);
      const type = sniffVideo(data);
      if (!type) return fail("Format video harus WebM atau MP4");
      return Response.json({ url: await saveVideo(data, type) });
    }
  } catch {
    return fail("File tidak dapat diproses. Pastikan formatnya benar.");
  }
  return fail("Jenis unggahan tidak valid");
};

/** Hapus unggahan yang batal dipakai (form dibatalkan atau file diganti sebelum disimpan). File yang masih dipakai item tidak dihapus. */
export const DELETE: APIRoute = async ({ url }) => {
  const target = url.searchParams.get("url");
  if (!target || isUploadReferenced(target)) return Response.json({ ok: false });
  await removeUpload(target);
  return Response.json({ ok: true });
};
