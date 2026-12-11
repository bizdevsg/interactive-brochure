import { mkdirSync } from "node:fs";
import { randomUUID } from "node:crypto";
import path from "node:path";
import { DatabaseSync } from "node:sqlite";
import { testimonialContent, videoContent } from "../features/brochure/data/content";
import { env } from "./env";
import type { ResourceName, Status, Testimonial, Video } from "./types";

/** Folder data (database + unggahan). Di VPS, arahkan ke lokasi di luar folder kode. */
export const dataDir = path.resolve(env("DATA_DIR") ?? "./data");
export const uploadDir = path.join(dataDir, "uploads");

let db: DatabaseSync | null = null;

function open(): DatabaseSync {
  mkdirSync(uploadDir, { recursive: true });
  const conn = new DatabaseSync(path.join(dataDir, "brochure.db"));
  conn.exec(`
    PRAGMA journal_mode = WAL;
    CREATE TABLE IF NOT EXISTS testimonials (
      id TEXT PRIMARY KEY,
      name TEXT NOT NULL,
      role TEXT NOT NULL,
      quote TEXT NOT NULL,
      photo TEXT,
      status TEXT NOT NULL DEFAULT 'draft',
      sort INTEGER NOT NULL DEFAULT 0,
      updated_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
    );
    CREATE TABLE IF NOT EXISTS videos (
      id TEXT PRIMARY KEY,
      title TEXT NOT NULL,
      summary TEXT NOT NULL,
      src TEXT NOT NULL,
      status TEXT NOT NULL DEFAULT 'draft',
      sort INTEGER NOT NULL DEFAULT 0,
      updated_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
    );
  `);
  seed(conn);
  return conn;
}

/** Isi awal dari konten statis, hanya saat tabel masih kosong, sehingga brosur tidak kosong setelah migrasi. */
function seed(conn: DatabaseSync) {
  const count = (table: string) =>
    (conn.prepare(`SELECT COUNT(*) AS n FROM ${table}`).get() as { n: number }).n;
  if (count("testimonials") === 0) {
    const insert = conn.prepare(
      "INSERT INTO testimonials (id, name, role, quote, photo, status, sort) VALUES (?, ?, ?, ?, ?, 'published', ?)",
    );
    testimonialContent.items.forEach((t, i) =>
      insert.run(t.id, t.name, t.role, t.quote, t.photo, i),
    );
  }
  if (count("videos") === 0) {
    const insert = conn.prepare(
      "INSERT INTO videos (id, title, summary, src, status, sort) VALUES (?, ?, ?, ?, 'published', ?)",
    );
    videoContent.items.forEach((v, i) => insert.run(v.id, v.title, v.summary, v.src, i));
  }
}

export function getDb(): DatabaseSync {
  return (db ??= open());
}

// ---- Testimoni & video ------------------------------------------------------------------------

const lastSort = (table: ResourceName) =>
  (getDb().prepare(`SELECT COALESCE(MAX(sort), -1) AS n FROM ${table}`).get() as { n: number }).n;

export function listTestimonials(onlyPublished = false): Testimonial[] {
  const where = onlyPublished ? "WHERE status = 'published'" : "";
  return getDb()
    .prepare(`SELECT id, name, role, quote, photo, status, sort FROM testimonials ${where} ORDER BY sort, rowid`)
    .all() as unknown as Testimonial[];
}

export function listVideos(onlyPublished = false): Video[] {
  const where = onlyPublished ? "WHERE status = 'published'" : "";
  return getDb()
    .prepare(`SELECT id, title, summary, src, status, sort FROM videos ${where} ORDER BY sort, rowid`)
    .all() as unknown as Video[];
}

export type TestimonialInput = Omit<Testimonial, "id" | "sort">;
export type VideoInput = Omit<Video, "id" | "sort">;

export function createTestimonial(input: TestimonialInput): Testimonial {
  const id = randomUUID();
  const sort = lastSort("testimonials") + 1;
  getDb()
    .prepare("INSERT INTO testimonials (id, name, role, quote, photo, status, sort) VALUES (?, ?, ?, ?, ?, ?, ?)")
    .run(id, input.name, input.role, input.quote, input.photo, input.status, sort);
  return { id, sort, ...input };
}

export function updateTestimonial(id: string, input: TestimonialInput): boolean {
  const res = getDb()
    .prepare(
      "UPDATE testimonials SET name = ?, role = ?, quote = ?, photo = ?, status = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?",
    )
    .run(input.name, input.role, input.quote, input.photo, input.status, id);
  return res.changes > 0;
}

export function createVideo(input: VideoInput): Video {
  const id = randomUUID();
  const sort = lastSort("videos") + 1;
  getDb()
    .prepare("INSERT INTO videos (id, title, summary, src, status, sort) VALUES (?, ?, ?, ?, ?, ?)")
    .run(id, input.title, input.summary, input.src, input.status, sort);
  return { id, sort, ...input };
}

export function updateVideo(id: string, input: VideoInput): boolean {
  const res = getDb()
    .prepare(
      "UPDATE videos SET title = ?, summary = ?, src = ?, status = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?",
    )
    .run(input.title, input.summary, input.src, input.status, id);
  return res.changes > 0;
}

/** Mengembalikan baris yang dihapus (untuk membersihkan file terkait), atau null jika tidak ada. */
export function deleteRow(table: ResourceName, id: string): Testimonial | Video | null {
  const row = getDb().prepare(`SELECT * FROM ${table} WHERE id = ?`).get(id) as
    | Testimonial
    | Video
    | undefined;
  if (!row) return null;
  getDb().prepare(`DELETE FROM ${table} WHERE id = ?`).run(id);
  return row;
}

export function getRow(table: ResourceName, id: string): Testimonial | Video | null {
  return (
    (getDb().prepare(`SELECT * FROM ${table} WHERE id = ?`).get(id) as Testimonial | Video | undefined) ?? null
  );
}

/** Tukar urutan dengan item di atas (-1) atau di bawahnya (+1). */
export function move(table: ResourceName, id: string, direction: -1 | 1): boolean {
  const conn = getDb();
  const rows = conn.prepare(`SELECT id FROM ${table} ORDER BY sort, rowid`).all() as { id: string }[];
  const from = rows.findIndex((r) => r.id === id);
  const to = from + direction;
  if (from < 0 || to < 0 || to >= rows.length) return false;
  [rows[from], rows[to]] = [rows[to], rows[from]];
  const update = conn.prepare(`UPDATE ${table} SET sort = ? WHERE id = ?`);
  conn.exec("BEGIN");
  try {
    rows.forEach((r, i) => update.run(i, r.id));
    conn.exec("COMMIT");
  } catch (e) {
    conn.exec("ROLLBACK");
    throw e;
  }
  return true;
}

export const isStatus = (v: unknown): v is Status => v === "draft" || v === "published";

/** Apakah URL ini masih dipakai oleh testimoni atau video mana pun. */
export function isUploadReferenced(url: string): boolean {
  const conn = getDb();
  return (
    conn.prepare("SELECT 1 FROM testimonials WHERE photo = ?").get(url) !== undefined ||
    conn.prepare("SELECT 1 FROM videos WHERE src = ?").get(url) !== undefined
  );
}
