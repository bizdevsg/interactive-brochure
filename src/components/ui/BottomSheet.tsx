import { useEffect, useRef, useState, type ReactNode } from "react";
import { X } from "lucide-react";

/**
 * Bottom sheet berbasis <dialog> modal: fokus terkunci di dalam, Esc menutup,
 * dan fokus dikembalikan ke pemicu oleh browser (tidak ada keyboard trap).
 * Animasi buka/tutup diatur di globals.css (dialog.sheet).
 */
export function BottomSheet({
  open,
  onClose,
  title,
  children,
}: {
  open: boolean;
  onClose: () => void;
  title: string;
  children: ReactNode;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  // Isi tetap dirender sampai animasi tutup selesai
  const [rendered, setRendered] = useState(open);
  if (open && !rendered) setRendered(true);

  useEffect(() => {
    const d = ref.current;
    if (!d) return;
    if (open) {
      delete d.dataset.closing;
      if (!d.open) d.showModal();
      return;
    }
    if (!d.open) return setRendered(false);

    d.dataset.closing = "true";
    let cancelled = false;
    // Tanpa animasi (mis. tidak didukung), daftar ini kosong dan dialog langsung ditutup
    void Promise.allSettled(
      d.getAnimations().map((animation) => animation.finished),
    ).then(() => {
      if (cancelled) return;
      d.close();
      delete d.dataset.closing;
      setRendered(false);
    });
    return () => {
      cancelled = true;
    };
  }, [open]);

  return (
    <dialog
      ref={ref}
      className="sheet"
      aria-label={title}
      onClose={onClose}
      // Esc: tahan penutupan instan agar animasi tutup sempat diputar
      onCancel={(e) => {
        e.preventDefault();
        onClose();
      }}
      onClick={(e) => {
        if (e.target === ref.current) onClose();
      }}
    >
      <div className="max-h-[85dvh] overflow-y-auto rounded-t-[28px] border border-b-0 border-[#80b3cd] bg-linear-to-b from-[#f7fcff] to-[#e3eff9] p-5 pt-6 text-bpf-navy text-shadow-none shadow-[0_-8px_30px_-10px_rgb(0_51_118/0.35)]">
        <div className="mb-3 flex items-center justify-between gap-3">
          <h2 className="text-[22px] font-bold leading-[1.1] tracking-[-0.3px] tab:text-3xl">{title}</h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup"
            className="grid size-11 shrink-0 place-items-center rounded-full border border-[#98b6d9] bg-white/80 text-bpf-navy tab:size-14"
          >
            <X className="size-5 tab:size-6" aria-hidden />
          </button>
        </div>
        {/* Tablet: semua paragraf di popup dibesarkan sekaligus (selektor turunan menang atas class ukuran tiap paragraf) */}
        <div className="sheet-body">{rendered && children}</div>
      </div>
    </dialog>
  );
}
