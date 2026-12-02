import type { ReactNode } from "react";
import { motion } from "motion/react";
import { TriangleAlert } from "lucide-react";
import { cn } from "@/lib/cn";
import { enter } from "./enter";

/**
 * Pembuka slide bab: label, judul, dan deskripsi.
 * Animasinya mengikuti state "hidden"/"shown" dari elemen motion di atasnya.
 */
export function ChapterIntro({
  label,
  lead,
  highlight,
  description,
  stacked = false,
  descriptionClassName,
  titleClassName,
}: {
  label: string;
  lead: string;
  highlight: string;
  description: string;
  /** true: bagian emas selalu di baris sendiri; false: mengalir mengikuti lebar */
  stacked?: boolean;
  descriptionClassName?: string;
  /** Kelas tambahan untuk judul, mis. padding kanan agar tidak menimpa gambar di sisi kanan */
  titleClassName?: string;
}) {
  return (
    <>
      {/* <motion.div
        {...enter({ x: -40 }, 0.05)}
        className="flex items-center gap-2.5 text-xs font-bold tracking-wide text-gold"
      >
        <span aria-hidden className="h-0.5 w-3 bg-gold" />
        {label}
      </motion.div> */}

      <h1
        className={cn(
          "mt-3 text-[clamp(1.7rem,8.4vw,2.15rem)] font-bold leading-[1.15] tab:mt-5 tab:text-5xl",
          titleClassName,
        )}
      >
        {stacked ? (
          <>
            <motion.span {...enter({ x: -80 }, 0.15)} className="block">
              {lead}
            </motion.span>
            <motion.span
              {...enter({ x: 80 }, 0.25)}
              className="block text-gold"
            >
              {highlight}
            </motion.span>
          </>
        ) : (
          <motion.span {...enter({ x: -80 }, 0.15)} className="block">
            {lead} <span className="text-gold">{highlight}</span>
          </motion.span>
        )}
      </h1>

      {/* <div className="my-2 w-15 h-0.5 bg-yellow-500 rounded-full" /> */}

      {/* <motion.p
        {...enter({ y: 20 }, 0.35)}
        className={cn(
          "text-base leading-relaxed text-muted",
          descriptionClassName,
        )}
      >
        {description}
      </motion.p> */}
    </>
  );
}

/** Kotak catatan dengan ikon peringatan di bawah slide. */
export function ChapterNote({
  delay,
  children,
}: {
  delay: number;
  children: ReactNode;
}) {
  return (
    <motion.div {...enter({ y: 30 }, delay)}>
      <div className="mt-4 flex gap-3 rounded-2xl border border-gold/30 bg-gold/5 p-4 text-t13 backdrop-blur-lg leading-relaxed tab:p-6 tab:text-base">
        <p className="text-white">{children}</p>
      </div>
    </motion.div>
  );
}
