import { Image } from "@/components/ui/Image";
import { AnimatePresence, motion } from "motion/react";
import { SLIDES, CONTENT_SLIDE_COUNT, chapterNumber } from "../data/slides";
import { SlideProgress } from "./SlideProgress";
import { useBrochure } from "./BrochureContext";
import { TriangleExclamationPoint } from "lucide-react";

const pad = (n: number) => String(n).padStart(2, "0");

export function SlideNumber({
  index,
  direction,
}: {
  index: number;
  direction: number;
}) {
  return (
    <div
      aria-hidden
      // Dinaikkan ke pojok kanan atas (±3,25rem di atas batas bawah header) dan ditaruh di belakang
      // header (-z-10) agar tidak menimpa tombol Risiko. Memudar lewat mask, bukan overlay hitam,
      // supaya cahaya emas di pojok itu tidak tertutup.
      // px-[0.3em]: mask memotong isi di batas kotaknya, jadi kotak dilebarkan agar angka yang lebih lebar
      // (font cadangan di Android, miring) tidak terpotong. -right-5 (-20px) dikurangi padding 0,3em (48px)
      // = angka tetap 28px dari tepi kanan, sama seperti semula (dulu right-7).
      className="pointer-events-none absolute -top-[calc(3.25rem+var(--safe-top))] -right-5 px-[0.3em] -z-10 isolate flex h-[10rem] select-none text-[10rem] tab:-top-[calc(4rem+var(--safe-top))] tab:right-12 tab:h-60 tab:text-[15rem] font-black italic leading-none text-gold/[0.2] [mask-image:linear-gradient(to_bottom,#000_60%,transparent)]"
    >
      {pad(index)
        .split("")
        .map((digit, position) => (
          <span
            key={position}
            // Lebar mengikuti angka Calibri (±0,51em) agar kedua digit rapat
            className="relative block h-full w-[0.52em] [clip-path:inset(0_-0.18em)]"
          >
            <AnimatePresence initial={false} custom={direction}>
              <motion.span
                key={digit}
                custom={direction}
                variants={{
                  enter: (d: number) => ({ y: d > 0 ? "100%" : "-100%" }),
                  center: { y: 0 },
                  exit: (d: number) => ({ y: d > 0 ? "-100%" : "100%" }),
                }}
                initial="enter"
                animate="center"
                exit="exit"
                transition={{ duration: 0.3, ease: "easeOut" }}
                className="absolute inset-0 block text-center"
              >
                {digit}
              </motion.span>
            </AnimatePresence>
          </span>
        ))}
    </div>
  );
}

export function SlideHeader({ index }: { index: number }) {
  const { openRisk } = useBrochure();
  return (
    <header className="relative mx-auto w-full max-w-160 px-5 pt-[calc(1.25rem+var(--safe-top))] tab:px-12">
      <div className="relative flex items-center justify-between">
        <div className="flex items-center gap-3">
          <Image
            src="/images/Logo SG-WEB111.webp"
            alt=""
            width={103}
            height={180}
            className="h-9 w-auto tab:h-12"
            priority
          />
          <span className="whitespace-nowrap text-[clamp(1rem,5vw,1.25rem)] font-bold tracking-wide tab:text-2xl">
            Solid Gold Berjangka
          </span>
        </div>
        {/* <button
          type="button"
          onClick={openRisk}
          className="flex items-center gap-1 rounded-full border border-gold/40 bg-ink/60 px-3 py-3 text-xs font-bold text-red-500 tab:px-5 tab:py-3.5 tab:text-sm"
        >
          <TriangleExclamationPoint className="h-4 tab:h-5" />
          <span>Risiko</span>
        </button> */}
      </div>
      {/* <p className="relative mt-4 text-xs font-bold uppercase tracking-[0.2em] text-muted">
        {pad(chapterNumber(index))} / {CONTENT_SLIDE_COUNT} ·{" "}
        {SLIDES[index].category}
      </p>
      <div className="relative mt-3">
        <SlideProgress index={chapterNumber(index)} />
      </div> */}
    </header>
  );
}
