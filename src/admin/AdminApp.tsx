import { useCallback, useEffect, useRef, useState, type ReactNode } from "react";
import type { Status, Testimonial, Video } from "../server/types";
import { api, discardUpload, uploadFile } from "./api";

type Resource = "testimonials" | "videos";

const input =
  "mt-1 w-full rounded-lg border border-neutral-700 bg-neutral-900 px-3 py-2 text-base outline-none focus:border-blue-500";
const btn = "min-h-10 rounded-lg px-3 py-2 text-sm font-semibold disabled:opacity-50";
const btnPrimary = `${btn} bg-blue-600 text-white hover:bg-blue-500`;
const btnGhost = `${btn} border border-neutral-700 hover:bg-neutral-800`;

function Field({ label, hint, children }: { label: string; hint?: string; children: ReactNode }) {
  return (
    <label className="block text-sm">
      {label}
      {children}
      {hint && <span className="mt-1 block text-xs text-neutral-500">{hint}</span>}
    </label>
  );
}

function StatusBadge({ status }: { status: Status }) {
  const live = status === "published";
  return (
    <span
      className={`rounded-full px-2 py-0.5 text-xs font-semibold ${live ? "bg-green-900/60 text-green-300" : "bg-neutral-800 text-neutral-300"}`}
    >
      {live ? "Tayang" : "Draft"}
    </span>
  );
}

/** Daftar item + operasi umum (muat, urut, hapus). */
function useList<T extends { id: string }>(resource: Resource) {
  const [items, setItems] = useState<T[] | null>(null);
  const [error, setError] = useState<string | null>(null);
  const reload = useCallback(async () => {
    try {
      setItems(await api<T[]>(`/api/admin/${resource}`));
      setError(null);
    } catch (e) {
      setError((e as Error).message);
    }
  }, [resource]);
  useEffect(() => {
    void reload();
  }, [reload]);

  const move = async (id: string, dir: -1 | 1) => {
    try {
      await api(`/api/admin/${resource}/${id}`, { method: "PATCH", body: JSON.stringify({ move: dir }) });
      await reload();
    } catch (e) {
      setError((e as Error).message);
    }
  };
  const remove = async (id: string) => {
    try {
      await api(`/api/admin/${resource}/${id}`, { method: "DELETE" });
      await reload();
    } catch (e) {
      setError((e as Error).message);
    }
  };
  return { items, error, setError, reload, move, remove };
}

/** Unggah satu file; file lama yang baru diunggah (belum disimpan) dibuang saat diganti. */
function MediaField({
  kind,
  label,
  accept,
  value,
  onChange,
  onUploaded,
  preview,
  hint,
}: {
  kind: "image" | "video";
  label: string;
  accept: string;
  value: string | null;
  onChange: (url: string | null) => void;
  /** Dicatat oleh form agar unggahan yang batal dipakai bisa dibersihkan */
  onUploaded: (url: string) => void;
  preview: (url: string) => ReactNode;
  hint: string;
}) {
  const [progress, setProgress] = useState<number | null>(null);
  const [error, setError] = useState<string | null>(null);
  const fileRef = useRef<HTMLInputElement>(null);

  const pick = async (file: File | undefined) => {
    if (!file) return;
    setError(null);
    setProgress(0);
    try {
      const url = await uploadFile(kind, file, setProgress);
      onUploaded(url);
      onChange(url);
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setProgress(null);
      if (fileRef.current) fileRef.current.value = "";
    }
  };

  return (
    <div className="text-sm">
      <span>{label}</span>
      <div className="mt-1 flex items-start gap-3">
        {value && <div className="shrink-0">{preview(value)}</div>}
        <div className="min-w-0 flex-1 space-y-2">
          <input
            ref={fileRef}
            type="file"
            accept={accept}
            disabled={progress !== null}
            onChange={(e) => void pick(e.target.files?.[0])}
            className="block w-full text-sm file:mr-3 file:rounded-lg file:border-0 file:bg-neutral-800 file:px-3 file:py-2 file:text-neutral-100"
          />
          {progress !== null && (
            <div role="progressbar" aria-valuenow={progress} className="h-2 overflow-hidden rounded bg-neutral-800">
              <div className="h-full bg-blue-500 transition-[width]" style={{ width: `${progress}%` }} />
            </div>
          )}
          {kind === "image" && value && (
            <button type="button" onClick={() => onChange(null)} className="text-xs text-neutral-400 underline">
              Hapus foto
            </button>
          )}
          <p className="text-xs text-neutral-500">{hint}</p>
          {error && (
            <p role="alert" className="text-xs text-red-400">
              {error}
            </p>
          )}
        </div>
      </div>
    </div>
  );
}

/** Kerangka form tambah/ubah. Mengelola status, simpan, batal, dan pembersihan unggahan yatim. */
function EditorShell<T>({
  title,
  initial,
  resource,
  id,
  toBody,
  onDone,
  children,
}: {
  title: string;
  initial: T;
  resource: Resource;
  id: string | null;
  toBody: (v: T) => unknown;
  onDone: (saved: boolean) => void;
  children: (state: {
    value: T;
    set: (patch: Partial<T>) => void;
    track: (url: string) => void;
  }) => ReactNode;
}) {
  const [value, setValue] = useState<T>(initial);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const uploaded = useRef<string[]>([]);

  const save = async () => {
    setSaving(true);
    setError(null);
    try {
      await api(id ? `/api/admin/${resource}/${id}` : `/api/admin/${resource}`, {
        method: id ? "PUT" : "POST",
        body: JSON.stringify(toBody(value)),
      });
      // File yang diunggah lalu diganti lagi sebelum disimpan tidak dipakai item mana pun
      await Promise.all(uploaded.current.map(discardUpload));
      onDone(true);
    } catch (e) {
      setError((e as Error).message);
      setSaving(false);
    }
  };
  const cancel = async () => {
    await Promise.all(uploaded.current.map(discardUpload));
    onDone(false);
  };

  return (
    <section aria-label={title} className="rounded-2xl border border-neutral-700 bg-neutral-900 p-4">
      <h2 className="text-lg font-bold">{title}</h2>
      <div className="mt-3 space-y-4">
        {children({
          value,
          set: (patch) => setValue((v) => ({ ...v, ...patch })),
          track: (url) => uploaded.current.push(url),
        })}
      </div>
      {error && (
        <p role="alert" className="mt-3 text-sm text-red-400">
          {error}
        </p>
      )}
      <div className="mt-4 flex gap-2">
        <button type="button" onClick={() => void save()} disabled={saving} className={btnPrimary}>
          {saving ? "Menyimpan…" : "Simpan"}
        </button>
        <button type="button" onClick={() => void cancel()} disabled={saving} className={btnGhost}>
          Batal
        </button>
      </div>
    </section>
  );
}

function StatusField({ value, onChange }: { value: Status; onChange: (s: Status) => void }) {
  return (
    <Field label="Status" hint="Hanya yang berstatus Tayang yang muncul di brosur. Gunakan Draft sampai konten disetujui.">
      <select value={value} onChange={(e) => onChange(e.target.value as Status)} className={input}>
        <option value="draft">Draft (disembunyikan)</option>
        <option value="published">Tayang</option>
      </select>
    </Field>
  );
}

// ---- Testimoni --------------------------------------------------------------------------------

type TestimonialForm = Pick<Testimonial, "name" | "role" | "quote" | "photo" | "status">;
const blankTestimonial: TestimonialForm = { name: "", role: "", quote: "", photo: null, status: "draft" };

function TestimonialsPanel() {
  const { items, error, reload, move, remove } = useList<Testimonial>("testimonials");
  const [editing, setEditing] = useState<{ id: string | null; form: TestimonialForm } | null>(null);

  return (
    <>
      {editing ? (
        <EditorShell<TestimonialForm>
          title={editing.id ? "Ubah testimoni" : "Tambah testimoni"}
          initial={editing.form}
          resource="testimonials"
          id={editing.id}
          toBody={(v) => v}
          onDone={(saved) => {
            setEditing(null);
            if (saved) void reload();
          }}
        >
          {({ value, set, track }) => (
            <>
              <Field label="Nama">
                <input value={value.name} maxLength={60} onChange={(e) => set({ name: e.target.value })} className={input} />
              </Field>
              <Field label="Jabatan / peran">
                <input value={value.role} maxLength={80} onChange={(e) => set({ role: e.target.value })} className={input} />
              </Field>
              <Field label="Kutipan" hint={`${value.quote.length}/300 karakter`}>
                <textarea
                  value={value.quote}
                  maxLength={300}
                  rows={4}
                  onChange={(e) => set({ quote: e.target.value })}
                  className={input}
                />
              </Field>
              <MediaField
                kind="image"
                label="Foto"
                accept="image/jpeg,image/png,image/webp"
                value={value.photo}
                onChange={(photo) => set({ photo })}
                onUploaded={track}
                preview={(url) => <img src={url} alt="" className="h-28 w-[4.5rem] rounded-lg object-cover" />}
                hint="JPG, PNG, atau WebP. Rasio tegak 2:3 paling pas. Otomatis dikecilkan dan diubah ke WebP."
              />
              <StatusField value={value.status} onChange={(status) => set({ status })} />
            </>
          )}
        </EditorShell>
      ) : (
        <>
          <button type="button" onClick={() => setEditing({ id: null, form: blankTestimonial })} className={btnPrimary}>
            + Tambah testimoni
          </button>
          <List
            items={items}
            error={error}
            empty="Belum ada testimoni."
            onMove={move}
            onDelete={remove}
            confirmText={(t) => `Hapus testimoni "${t.name}"?`}
            onEdit={(t) =>
              setEditing({ id: t.id, form: { name: t.name, role: t.role, quote: t.quote, photo: t.photo, status: t.status } })
            }
            thumb={(t) =>
              t.photo ? <img src={t.photo} alt="" className="h-16 w-11 rounded object-cover" /> : <Placeholder />
            }
            title={(t) => t.name}
            subtitle={(t) => `${t.role} · “${t.quote}”`}
          />
        </>
      )}
    </>
  );
}

// ---- Video ------------------------------------------------------------------------------------

type VideoForm = Pick<Video, "title" | "summary" | "src" | "status">;
const blankVideo: VideoForm = { title: "", summary: "", src: "", status: "draft" };

function VideosPanel() {
  const { items, error, reload, move, remove } = useList<Video>("videos");
  const [editing, setEditing] = useState<{ id: string | null; form: VideoForm } | null>(null);

  return (
    <>
      {editing ? (
        <EditorShell<VideoForm>
          title={editing.id ? "Ubah video" : "Tambah video"}
          initial={editing.form}
          resource="videos"
          id={editing.id}
          toBody={(v) => v}
          onDone={(saved) => {
            setEditing(null);
            if (saved) void reload();
          }}
        >
          {({ value, set, track }) => (
            <>
              <Field label="Judul">
                <input value={value.title} maxLength={80} onChange={(e) => set({ title: e.target.value })} className={input} />
              </Field>
              <Field label="Ringkasan" hint={`${value.summary.length}/200 karakter`}>
                <textarea
                  value={value.summary}
                  maxLength={200}
                  rows={3}
                  onChange={(e) => set({ summary: e.target.value })}
                  className={input}
                />
              </Field>
              <MediaField
                kind="video"
                label="File video"
                accept="video/webm,video/mp4"
                value={value.src || null}
                onChange={(src) => set({ src: src ?? "" })}
                onUploaded={track}
                preview={(url) => (
                  <video src={url} muted playsInline preload="metadata" className="h-28 w-16 rounded-lg bg-black object-cover" />
                )}
                hint="WebM atau MP4, rasio tegak 9:16. Kompres dulu (720p cukup) agar ringan di server dan HP."
              />
              <StatusField value={value.status} onChange={(status) => set({ status })} />
            </>
          )}
        </EditorShell>
      ) : (
        <>
          <button type="button" onClick={() => setEditing({ id: null, form: blankVideo })} className={btnPrimary}>
            + Tambah video
          </button>
          <List
            items={items}
            error={error}
            empty="Belum ada video."
            onMove={move}
            onDelete={remove}
            confirmText={(v) => `Hapus video "${v.title}"? File videonya ikut dihapus dari server.`}
            onEdit={(v) => setEditing({ id: v.id, form: { title: v.title, summary: v.summary, src: v.src, status: v.status } })}
            thumb={(v) => <video src={`${v.src}#t=1`} muted playsInline preload="metadata" className="h-16 w-9 rounded bg-black object-cover" />}
            title={(v) => v.title}
            subtitle={(v) => v.summary}
          />
        </>
      )}
    </>
  );
}

// ---- Daftar bersama ---------------------------------------------------------------------------

function Placeholder() {
  return <div aria-hidden className="h-16 w-11 rounded bg-neutral-800" />;
}

function List<T extends { id: string; status: Status }>({
  items,
  error,
  empty,
  onMove,
  onDelete,
  onEdit,
  confirmText,
  thumb,
  title,
  subtitle,
}: {
  items: T[] | null;
  error: string | null;
  empty: string;
  onMove: (id: string, dir: -1 | 1) => void;
  onDelete: (id: string) => void;
  onEdit: (item: T) => void;
  confirmText: (item: T) => string;
  thumb: (item: T) => ReactNode;
  title: (item: T) => string;
  subtitle: (item: T) => string;
}) {
  return (
    <div className="mt-4">
      {error && (
        <p role="alert" className="mb-3 text-sm text-red-400">
          {error}
        </p>
      )}
      {items === null && !error && <p className="text-sm text-neutral-400">Memuat…</p>}
      {items?.length === 0 && <p className="text-sm text-neutral-400">{empty}</p>}
      <ul className="space-y-2">
        {items?.map((item, i) => (
          <li key={item.id} className="flex items-center gap-3 rounded-xl border border-neutral-800 bg-neutral-900 p-3">
            <div className="shrink-0">{thumb(item)}</div>
            <div className="min-w-0 flex-1">
              <div className="flex items-center gap-2">
                <p className="truncate font-semibold">{title(item)}</p>
                <StatusBadge status={item.status} />
              </div>
              <p className="line-clamp-2 text-xs text-neutral-400">{subtitle(item)}</p>
            </div>
            <div className="flex shrink-0 flex-col gap-1 sm:flex-row">
              <button
                type="button"
                aria-label={`Naikkan urutan ${title(item)}`}
                disabled={i === 0}
                onClick={() => onMove(item.id, -1)}
                className={btnGhost}
              >
                ↑
              </button>
              <button
                type="button"
                aria-label={`Turunkan urutan ${title(item)}`}
                disabled={i === items.length - 1}
                onClick={() => onMove(item.id, 1)}
                className={btnGhost}
              >
                ↓
              </button>
              <button type="button" onClick={() => onEdit(item)} className={btnGhost}>
                Ubah
              </button>
              <button
                type="button"
                onClick={() => window.confirm(confirmText(item)) && onDelete(item.id)}
                className={`${btn} border border-red-900 text-red-400 hover:bg-red-950`}
              >
                Hapus
              </button>
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}

// ---- Aplikasi ---------------------------------------------------------------------------------

export function AdminApp() {
  const [tab, setTab] = useState<Resource>("testimonials");
  const tabs: { id: Resource; label: string }[] = [
    { id: "testimonials", label: "Testimoni" },
    { id: "videos", label: "Video" },
  ];
  return (
    <div className="mx-auto max-w-3xl px-4 py-6">
      <header className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-xl font-bold">Dashboard Admin</h1>
        <div className="flex gap-2">
          <a href="/" target="_blank" rel="noopener" className={btnGhost}>
            Lihat brosur
          </a>
          <form method="post" action="/api/admin/logout">
            <button type="submit" className={btnGhost}>
              Keluar
            </button>
          </form>
        </div>
      </header>

      <div role="tablist" aria-label="Jenis konten" className="mt-5 flex gap-2 border-b border-neutral-800">
        {tabs.map((t) => (
          <button
            key={t.id}
            role="tab"
            type="button"
            aria-selected={tab === t.id}
            onClick={() => setTab(t.id)}
            className={`min-h-11 border-b-2 px-4 text-sm font-semibold ${tab === t.id ? "border-blue-500 text-white" : "border-transparent text-neutral-400"}`}
          >
            {t.label}
          </button>
        ))}
      </div>

      <div className="mt-5" role="tabpanel">
        {/* key: pindah tab memuat ulang panel dan membatalkan form yang terbuka */}
        {tab === "testimonials" ? <TestimonialsPanel key="t" /> : <VideosPanel key="v" />}
      </div>
    </div>
  );
}
