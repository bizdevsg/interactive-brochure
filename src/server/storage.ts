import { randomUUID } from "node:crypto";
import { createReadStream } from "node:fs";
import { mkdir, rm, stat, writeFile } from "node:fs/promises";
import path from "node:path";
import { env } from "./env";
import { uploadDir } from "./db";

const mb = (name: string, fallback: number) => Number(env(name) ?? fallback) * 1024 * 1024;
export const MAX_VIDEO_BYTES = mb("MAX_VIDEO_MB", 60);
export const MAX_IMAGE_BYTES = mb("MAX_IMAGE_MB", 8);

export const UPLOAD_URL_PREFIX = "/uploads/";

/** Tipe video dikenali dari isi file (bukan nama atau Content-Type kiriman klien). */
export function sniffVideo(buf: Uint8Array): "webm" | "mp4" | null {
  if (buf.length >= 4 && buf[0] === 0x1a && buf[1] === 0x45 && buf[2] === 0xdf && buf[3] === 0xa3) return "webm";
  if (buf.length >= 12 && String.fromCharCode(buf[4], buf[5], buf[6], buf[7]) === "ftyp") return "mp4";
  return null;
}

/** Foto diperkecil dan diubah ke WebP; sharp menolak file yang bukan gambar. */
export async function saveImage(data: Buffer): Promise<string> {
  const { default: sharp } = await import("sharp");
  const out = await sharp(data, { limitInputPixels: 50_000_000 })
    .rotate()
    .resize({ width: 900, height: 1350, fit: "inside", withoutEnlargement: true })
    .webp({ quality: 82 })
    .toBuffer();
  return writeUpload(out, "webp");
}

export async function saveVideo(data: Buffer, ext: "webm" | "mp4"): Promise<string> {
  return writeUpload(data, ext);
}

async function writeUpload(data: Buffer, ext: string): Promise<string> {
  await mkdir(uploadDir, { recursive: true });
  const name = `${randomUUID()}.${ext}`;
  await writeFile(path.join(uploadDir, name), data);
  return `${UPLOAD_URL_PREFIX}${name}`;
}

/** Path file di disk untuk URL /uploads/..., atau null bila bukan unggahan atau mencoba keluar folder. */
export function uploadPathFromUrl(url: string | null | undefined): string | null {
  if (!url?.startsWith(UPLOAD_URL_PREFIX)) return null;
  const name = url.slice(UPLOAD_URL_PREFIX.length);
  if (!/^[\w.-]+$/.test(name) || name.includes("..")) return null;
  return path.join(uploadDir, name);
}

/** Hapus file unggahan; URL lain (aset bawaan di public/) tidak disentuh. */
export async function removeUpload(url: string | null | undefined) {
  const file = uploadPathFromUrl(url);
  if (file) await rm(file, { force: true });
}

const MIME: Record<string, string> = {
  ".webp": "image/webp",
  ".webm": "video/webm",
  ".mp4": "video/mp4",
};

/** Header Range ("bytes=a-b") untuk file sepanjang `size`. null = tidak valid. */
export function parseRange(header: string, size: number): { start: number; end: number } | null {
  const m = /^bytes=(\d*)-(\d*)$/.exec(header.trim());
  if (!m || (m[1] === "" && m[2] === "")) return null;
  let start: number;
  let end: number;
  if (m[1] === "") {
    const suffix = Number(m[2]);
    if (suffix === 0) return null;
    start = Math.max(size - suffix, 0);
    end = size - 1;
  } else {
    start = Number(m[1]);
    end = m[2] === "" ? size - 1 : Math.min(Number(m[2]), size - 1);
  }
  if (start > end || start >= size) return null;
  return { start, end };
}

/** Response untuk file unggahan, dengan dukungan Range (perlu agar video bisa di-seek, terutama di Safari). */
export async function serveUpload(request: Request, file: string): Promise<Response> {
  let info;
  try {
    info = await stat(file);
    if (!info.isFile()) throw new Error("bukan file");
  } catch {
    return new Response("Not found", { status: 404 });
  }
  const type = MIME[path.extname(file).toLowerCase()] ?? "application/octet-stream";
  const headers: Record<string, string> = {
    "Content-Type": type,
    "Accept-Ranges": "bytes",
    // Nama file berupa UUID dan tidak pernah diubah isinya, jadi aman di-cache lama
    "Cache-Control": "public, max-age=31536000, immutable",
    "X-Content-Type-Options": "nosniff",
  };
  const rangeHeader = request.headers.get("range");
  const toWeb = (start: number, end: number) => {
    const stream = createReadStream(file, { start, end });
    return new ReadableStream({
      start(controller) {
        stream.on("data", (chunk) => controller.enqueue(new Uint8Array(chunk as Buffer)));
        stream.on("end", () => controller.close());
        stream.on("error", (err) => controller.error(err));
      },
      // Penonton menutup video di tengah jalan: hentikan pembacaan file
      cancel() {
        stream.destroy();
      },
    });
  };

  if (rangeHeader) {
    const range = parseRange(rangeHeader, info.size);
    if (!range) {
      return new Response(null, { status: 416, headers: { "Content-Range": `bytes */${info.size}` } });
    }
    return new Response(toWeb(range.start, range.end), {
      status: 206,
      headers: {
        ...headers,
        "Content-Range": `bytes ${range.start}-${range.end}/${info.size}`,
        "Content-Length": String(range.end - range.start + 1),
      },
    });
  }
  return new Response(toWeb(0, info.size - 1), {
    headers: { ...headers, "Content-Length": String(info.size) },
  });
}
