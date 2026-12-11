import { Image } from "@/components/ui/Image";
import { AnimatePresence, motion } from "motion/react";
import { useBrochure } from "./BrochureContext";
import { cn } from "@/lib/cn";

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
      // header (-z-10) agar tidak menimpa tombol Risiko. Memudar lewat mask.
      // px-[0.3em]: mask memotong isi di batas kotaknya, jadi kotak dilebarkan agar angka yang lebih lebar
      // (font cadangan di Android, miring) tidak terpotong. -right-5 (-20px) dikurangi padding 0,3em (48px)
      // = angka tetap 28px dari tepi kanan, sama seperti semula (dulu right-7).
      className={cn(
        "pointer-events-none absolute -top-[calc(3.25rem+var(--safe-top))] tab:-top-[calc(4rem+var(--safe-top))] -right-5 px-[0.3em] -z-10 isolate flex h-[10rem] select-none text-[10rem] tab:h-60 tab:text-[15rem] italic leading-none [mask-image:linear-gradient(to_bottom,#000_60%,transparent)]",
        "font-bold text-shadow-none text-[#1779d4]/[0.18]",
      )}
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

export function SlideHeader() {
  const { openRisk } = useBrochure();
  return (
      <header className="relative mx-auto w-full max-w-160 px-6 pt-[calc(3.25rem+var(--safe-top))]">
        <div className="relative flex items-center justify-between">
          <Image
            src="/images/bpf/logo-header.webp"
            alt="PT Bestprofit Futures"
            width={700}
            height={143}
            priority
            className="h-auto w-44 tab:w-56"
          />
          <button
            type="button"
            onClick={openRisk}
            className="flex items-center gap-[5px] rounded-full border border-[#eab9b1] bg-[#ffebe8]/80 px-3 py-[7px] text-xs font-bold leading-[1.4] text-[#ab261c] tab:text-sm"
          >
            <Image
              src="/images/bpf/icon-risiko.svg"
              alt=""
              width={21}
              height={21}
              className="size-[21px]"
            />
            <span>Risiko</span>
          </button>
        </div>
      </header>
  );
}
