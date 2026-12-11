import { isStatus, type TestimonialInput, type VideoInput } from "./db";

export type Parsed<T> = { ok: true; value: T } | { ok: false; error: string };

const text = (v: unknown, label: string, max: number): Parsed<string> => {
  const s = typeof v === "string" ? v.trim() : "";
  if (!s) return { ok: false, error: `${label} wajib diisi` };
  if (s.length > max) return { ok: false, error: `${label} maksimal ${max} karakter` };
  return { ok: true, value: s };
};

/** Lokasi file yang boleh dipakai: unggahan, aset bawaan di public/, atau URL https. */
export function isAllowedMediaUrl(v: string): boolean {
  if (/^https:\/\/[^\s]+$/.test(v)) return true;
  return /^\/(uploads|images|videos)\/[^\s?#]+$/.test(v) && !v.includes("..");
}

export function parseTestimonial(body: unknown): Parsed<TestimonialInput> {
  const b = (body ?? {}) as Record<string, unknown>;
  const name = text(b.name, "Nama", 60);
  if (!name.ok) return name;
  const role = text(b.role, "Jabatan", 80);
  if (!role.ok) return role;
  const quote = text(b.quote, "Kutipan", 300);
  if (!quote.ok) return quote;
  const photo = typeof b.photo === "string" && b.photo ? b.photo : null;
  if (photo && !isAllowedMediaUrl(photo)) return { ok: false, error: "Alamat foto tidak valid" };
  if (!isStatus(b.status)) return { ok: false, error: "Status tidak valid" };
  return { ok: true, value: { name: name.value, role: role.value, quote: quote.value, photo, status: b.status } };
}

export function parseVideo(body: unknown): Parsed<VideoInput> {
  const b = (body ?? {}) as Record<string, unknown>;
  const title = text(b.title, "Judul", 80);
  if (!title.ok) return title;
  const summary = text(b.summary, "Ringkasan", 200);
  if (!summary.ok) return summary;
  const src = typeof b.src === "string" ? b.src.trim() : "";
  if (!src) return { ok: false, error: "Video wajib diunggah atau diisi alamatnya" };
  if (!isAllowedMediaUrl(src)) return { ok: false, error: "Alamat video tidak valid" };
  if (!isStatus(b.status)) return { ok: false, error: "Status tidak valid" };
  return { ok: true, value: { title: title.value, summary: summary.value, src, status: b.status } };
}
