import { useRef, useState, type ReactNode } from "react";
import {
  motion,
  useMotionValue,
  useTransform,
  type TargetAndTransition,
  type Transition,
} from "motion/react";
import { Image } from "@/components/ui/Image";
import { cn } from "@/lib/cn";
import { enter } from "./enter";

const SWITCH_SECONDS = 0.7;

type Slot = "front" | "right" | "left" | "hidden";

/** Posisi kartu: satu di depan, satu mengintip di kanan, satu di kiri (x relatif lebar kartu). */
const slotPose: Record<
  Slot,
  { x: string; y: number; scale: number; rotate: number; opacity: number }
> = {
  front: { x: "0%", y: 0, scale: 1, rotate: 0, opacity: 1 },
  right: { x: "54%", y: 10, scale: 0.86, rotate: 7, opacity: 1 },
  left: { x: "-54%", y: 10, scale: 0.86, rotate: -7, opacity: 1 },
  hidden: { x: "0%", y: 10, scale: 0.7, rotate: 0, opacity: 0 },
};

const slotOf = (depth: number, total: number): Slot =>
  depth === 0
    ? "front"
    : depth === 1
      ? "right"
      : depth === total - 1
        ? "left"
        : "hidden";

/** Jumlah titik lintasan; cukup rapat sehingga lengkungannya terlihat mulus */
const PATH_STEPS = 30;
const easeInOut = (t: number) => -(Math.cos(Math.PI * t) - 1) / 2;

/**
 * Animasi satu kartu sebagai satu lintasan lengkung tanpa titik berhenti.
 *
 * Kartu depan dan kartu samping yang bertukar saling menjauh dulu; ukuran keduanya
 * berpapasan tepat di tengah, saat tidak bersentuhan, dan di situlah lapisannya
 * bertukar (lihat DeckCard). Kartu yang pindah dari satu sisi ke sisi lain
 * (`wraps`) mengecil sehingga lewat di belakang.
 */
function cardMotion(
  fromSlot: Slot,
  slot: Slot,
): { animate: TargetAndTransition; transition: Transition } {
  const start = slotPose[fromSlot];
  const end = slotPose[slot];

  if (fromSlot === slot) {
    return {
      animate: end,
      transition: { duration: SWITCH_SECONDS, ease: "easeInOut" },
    };
  }

  const wraps =
    (fromSlot === "left" && slot === "right") ||
    (fromSlot === "right" && slot === "left");
  const toFront = slot === "front";
  const startX = parseFloat(start.x);
  const endX = parseFloat(end.x);
  // Arah lengkungan: menjauh ke sisi asal (masuk) atau ke sisi tujuan (keluar)
  const side = Math.sign(toFront ? startX : endX);

  // `null` = mulai dari posisi saat ini, jadi klik beruntun tidak membuat kartu melompat
  const path = <T,>(point: (e: number) => T): [null, ...T[]] => [
    null,
    ...Array.from({ length: PATH_STEPS }, (_, i) =>
      point(easeInOut((i + 1) / PATH_STEPS)),
    ),
  ];
  const mix = (a: number, b: number, e: number) => a + (b - a) * e;
  const arc = (e: number) => Math.sin(Math.PI * e);

  return {
    animate: {
      x: path(
        (e) => `${mix(startX, endX, e) + (wraps ? 0 : side * 24 * arc(e))}%`,
      ),
      y: path((e) => mix(start.y, end.y, e) - (wraps ? 30 * arc(e) : 0)),
      scale: path(
        (e) => mix(start.scale, end.scale, e) - (wraps ? 0.14 : 0.05) * arc(e),
      ),
      rotate: path((e) => mix(start.rotate, end.rotate, e)),
      opacity: end.opacity,
    },
    transition: { duration: SWITCH_SECONDS, ease: "linear" },
  };
}

/**
 * Lapisan kartu dihitung dari ukurannya di setiap frame: makin besar, makin depan.
 * Motion tidak bisa menjadwalkan zIndex (nilainya langsung melompat ke akhir),
 * yang membuat kartu yang maju terlihat memotong kartu yang mundur.
 */
function DeckCard({
  fromSlot,
  slot,
  className,
  children,
}: {
  fromSlot: Slot;
  slot: Slot;
  className: string;
  children: ReactNode;
}) {
  const scale = useMotionValue(slotPose[slot].scale);
  const zIndex = useTransform(scale, (value) => Math.round(value * 100));
  const { animate, transition } = cardMotion(fromSlot, slot);

  return (
    <motion.article
      style={{ scale, zIndex }}
      initial={false}
      animate={animate}
      transition={transition}
      className={className}
    >
      {children}
    </motion.article>
  );
}

/** Panah carousel: lingkaran biru dari Figma (ikon sudah termasuk lingkaran). */
function ArrowButton({
  label,
  onClick,
  className,
  flip,
}: {
  label: string;
  onClick: () => void;
  className: string;
  /** Cerminkan ikon (untuk panah kiri) */
  flip?: boolean;
}) {
  return (
    <button
      type="button"
      aria-label={label}
      onClick={onClick}
      className={cn(
        "absolute top-1/2 z-[200] grid size-11 -translate-y-1/2 place-items-center rounded-full transition-transform active:scale-90",
        className,
      )}
    >
      <Image
        src="/images/bpf/chev-right.svg"
        alt=""
        aria-hidden
        width={34}
        height={34}
        className={cn("size-[34px]", flip && "-scale-x-100")}
      />
    </button>
  );
}

/**
 * Carousel kartu bertumpuk: satu kartu di depan, dua mengintip di sisi.
 * Dipakai bersama oleh slide Testimoni dan Video. Ukuran dan rasio kartu ditentukan
 * pemakainya lewat `cardClassName`; isi kartu lewat `renderFace`.
 */
export function DeckCarousel<T extends { id: string }>({
  items,
  delay = 0.5,
  label,
  previousLabel,
  nextLabel,
  cardLabel,
  dotLabel,
  live,
  renderFace,
  onOpen,
  cardClassName,
  className,
}: {
  items: readonly T[];
  /** Jeda animasi masuk (detik) */
  delay?: number;
  /** Nama carousel untuk pembaca layar */
  label: string;
  previousLabel: string;
  nextLabel: string;
  /** Label tombol kartu depan (membuka detail) */
  cardLabel: (item: T) => string;
  /** Label titik navigasi */
  dotLabel: (item: T, index: number) => string;
  /** Teks yang dibacakan pembaca layar saat kartu depan berganti */
  live: (item: T) => string;
  renderFace: (item: T) => ReactNode;
  /** Kartu depan diketuk */
  onOpen: (item: T) => void;
  /** Rasio dan lebar kartu, mis. "aspect-2/3 w-[min(43%,19.5dvh)]" */
  cardClassName: string;
  /** Kelas tambahan untuk pembungkus carousel, mis. margin atas-bawah untuk menengahkannya */
  className?: string;
}) {
  const [{ index, previous }, setDeck] = useState<{
    index: number;
    previous: number | null;
  }>({ index: 0, previous: null });
  const total = items.length;
  const item = items[index];

  // Berputar: dari kartu terakhir kembali ke yang pertama, dan sebaliknya
  const goTo = (target: number) =>
    setDeck((deck) => {
      const next = (target + total) % total;
      return next === deck.index ? deck : { index: next, previous: deck.index };
    });
  const move = (dir: 1 | -1) => goTo(index + dir);

  const slotAt = (card: number, active: number) =>
    slotOf((card - active + total) % total, total);

  // Usap kiri/kanan di tumpukan menukar kartu, bukan pindah bab
  const touch = useRef<{ x: number; y: number } | null>(null);

  return (
    <>
      {/* Semua kartu menempati sel grid yang sama; posisinya diatur oleh animasi.
          Hanya tiga yang terlihat, sisanya tersembunyi di belakang kartu depan. */}
      <motion.div
        {...enter({ y: 40, scale: 0.95 }, delay)}
        className={className}
        data-no-swipe
        role="group"
        aria-roledescription="carousel"
        aria-label={label}
        onKeyDown={(e) => {
          if (e.key === "ArrowRight") move(1);
          if (e.key === "ArrowLeft") move(-1);
        }}
      >
        <div
          className="relative isolate -mx-2 grid"
          onTouchStart={(e) => {
            touch.current = {
              x: e.touches[0].clientX,
              y: e.touches[0].clientY,
            };
          }}
          onTouchEnd={(e) => {
            const start = touch.current;
            touch.current = null;
            if (!start) return;
            const dx = e.changedTouches[0].clientX - start.x;
            const dy = e.changedTouches[0].clientY - start.y;
            if (Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(dy) * 1.5) {
              move(dx < 0 ? 1 : -1);
            }
          }}
        >
          {items.map((entry, i) => {
            const slot = slotAt(i, index);
            const front = slot === "front";
            const before = previous === null ? slot : slotAt(i, previous);

            return (
              <DeckCard
                key={entry.id}
                fromSlot={before}
                slot={slot}
                className={cn(
                  "relative justify-self-center overflow-hidden rounded-[1.25rem] border bg-[#14100a] transition-[box-shadow,border-color] duration-700 will-change-transform [grid-area:1/1]",
                  cardClassName,
                  "rounded-[22px] border-[#006fff]",
                  front
                    ? "shadow-[0_3px_7px_rgb(4_32_67/0.75)]"
                    : "shadow-none",
                )}
              >
                {/* Kartu depan membuka detail; kartu samping maju ke depan */}
                <button
                  type="button"
                  onClick={() => (front ? onOpen(entry) : goTo(i))}
                  tabIndex={front ? 0 : -1}
                  aria-hidden={!front}
                  aria-label={cardLabel(entry)}
                  // Tekan lama pada kartu tidak boleh memunculkan menu simpan/unduh bawaan browser
                  onContextMenu={(e) => e.preventDefault()}
                  className="absolute inset-0 select-none focus-visible:-outline-offset-4 [-webkit-touch-callout:none]"
                >
                  {renderFace(entry)}
                </button>
                {/* Kartu samping sedikit digelapkan */}
                <span
                  aria-hidden
                  className={cn(
                    "pointer-events-none absolute inset-0 bg-black transition-opacity duration-700",
                    front ? "opacity-0" : "opacity-20",
                  )}
                />
              </DeckCard>
            );
          })}
          <ArrowButton
            label={previousLabel}
            onClick={() => move(-1)}
            className="left-0"
            flip
          />
          <ArrowButton
            label={nextLabel}
            onClick={() => move(1)}
            className="right-0"
          />
        </div>

        {(
          <div className="mt-4 flex items-center justify-center gap-1.5">
            {items.map((entry, i) => (
              <button
                key={entry.id}
                type="button"
                aria-label={dotLabel(entry, i)}
                aria-current={i === index}
                onClick={() => goTo(i)}
                // Area sentuh lebih besar dari titiknya
                className="grid h-9 min-w-6 place-items-center"
              >
                <span
                  className={cn(
                    "block h-[7px] rounded-full transition-all",
                    i === index ? "w-[22px] bg-bpf-navy" : "w-[7px] bg-[#97b7cb]",
                  )}
                />
              </button>
            ))}
          </div>
        )}
      </motion.div>

      <p className="sr-only" aria-live="polite">
        {live(item)}
      </p>
    </>
  );
}
