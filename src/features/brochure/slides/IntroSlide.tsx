import { useRef } from "react";
import { motion } from "motion/react";
import { ChevronRight } from "lucide-react";
import { enter, smooth, useReplayOnView } from "../components/enter";
import { Image } from "@/components/ui/Image";
import { track } from "@/lib/analytics";
import { cn } from "@/lib/cn";
import { coverContent as c } from "../data/content";

/** Hiasan 3D yang diburamkan di tepi layar (posisi mengikuti Figma), masing-masing masuk dari sisinya. */
const decorations = [
  {
    src: "/images/bpf/deco-1.webp",
    position: "-left-16 top-[47%] size-[151px] tab:size-56",
    style: "opacity-70 blur-[5px] rotate-[8deg]",
    fromX: -80,
    delay: 0.5,
  },
  {
    src: "/images/bpf/deco-2.webp",
    position: "-right-12 top-4 size-[125px] tab:size-52",
    style: "opacity-30 blur-[4px] -rotate-26",
    fromX: 80,
    delay: 0.7,
  },
  {
    src: "/images/bpf/deco-3.webp",
    position: "-right-14 top-[73%] size-[124px] tab:size-52",
    style: "blur-[1.5px] -rotate-14",
    fromX: 80,
    delay: 0.9,
  },
];

/** Layar pembuka, tampil sebelum sampul. */
export function IntroSlide({ onOpen }: { onOpen: () => void }) {
  // Animasi diputar saat halaman dibuka dan setiap kali intro kembali ke layar.
  const sectionRef = useRef<HTMLElement>(null);
  const shown = useReplayOnView(sectionRef);

  // Satu gerakan (terutama roda mouse) mengirim banyak event, jadi dibatasi
  // agar brosur dan analytics tidak terpicu berulang.
  const lastOpen = useRef(0);
  const open = () => {
    if (Date.now() - lastOpen.current < 1000) return;
    lastOpen.current = Date.now();
    track("brochure_start");
    onOpen();
  };

  // Usap/seret ke atas membuka brosur.
  const start = useRef<{ x: number; y: number } | null>(null);
  const begin = (x: number, y: number) => {
    start.current = { x, y };
  };
  const finish = (x: number, y: number) => {
    const from = start.current;
    start.current = null;
    if (!from) return;
    const up = from.y - y;
    if (up > 50 && up > Math.abs(x - from.x) * 1.2) open();
  };

  // Label "hidden"/"shown" diturunkan ke semua elemen motion di dalamnya.
  return (
    <motion.section
      ref={sectionRef}
      aria-label="Pembuka"
      initial="hidden"
      animate={shown ? "shown" : "hidden"}
      onTouchStart={(e) => begin(e.touches[0].clientX, e.touches[0].clientY)}
      onTouchEnd={(e) =>
        finish(e.changedTouches[0].clientX, e.changedTouches[0].clientY)
      }
      onPointerDown={(e) => {
        if (e.pointerType === "mouse") begin(e.clientX, e.clientY);
      }}
      onPointerUp={(e) => {
        if (e.pointerType === "mouse") finish(e.clientX, e.clientY);
      }}
      onWheel={(e) => {
        if (e.deltaY > 20) open();
      }}
      // touch-none: browser tidak mengambil alih gerakan usap (mis. pull-to-refresh)
      className="relative isolate h-full touch-none select-none overflow-hidden bg-[#e8f3fd]"
    >
      <Image
        src="/images/bpf/bg-biru.webp"
        alt=""
        aria-hidden
        priority
        className="pointer-events-none absolute inset-0 -z-10 size-full object-cover object-top"
      />
      {decorations.map((item) => (
        <motion.div
          key={item.src}
          aria-hidden
          {...enter({ x: item.fromX }, item.delay, { duration: 1.2 })}
          className={cn("pointer-events-none absolute -z-10", item.position)}
        >
          <Image
            src={item.src}
            alt=""
            loading="eager"
            className={cn("size-full object-contain", item.style)}
          />
        </motion.div>
      ))}

      {/* overflow-clip: isi intro tidak bisa tergeser, sehingga jarak atas tetap utuh */}
      <div className="mx-auto flex h-full w-full max-w-160 flex-col overflow-clip px-6 pb-[calc(1.5rem+var(--safe-bottom))] pt-[calc(clamp(2.5rem,10vh,5.25rem)+var(--safe-top))] text-center">
        {/* 1. Logo turun dari atas */}
        <motion.div
          {...enter({ y: -40, scale: 0.6 }, 0.1)}
          className="flex justify-center"
        >
          <Image
            src="/images/bpf/logo-intro.webp"
            alt="PT Bestprofit Futures"
            width={700}
            height={519}
            priority
            className="h-auto w-[clamp(6rem,34vw,8.25rem)] tab:w-44"
          />
        </motion.div>

        {/* Dua ponsel selebar wadah; di layar pendek mengecil mengikuti tinggi sisa
            (cqw/cqh) sehingga tidak menabrak logo maupun judul. */}
        <div className="relative my-2 min-h-0 flex-1 [container-type:size]">
          {/* 2. Ponsel naik dari bawah layar, lalu melayang pelan (mati saat reduced motion) */}
          <motion.div
            {...enter({ y: "60vh" }, 0.3, { ...smooth, duration: 1 })}
            className="absolute inset-0"
          >
            <Image
              src="/images/bpf/hp-apps.webp"
              alt="Tampilan aplikasi BestProfit pada dua ponsel"
              width={800}
              height={701}
              priority
              className="float-slow pointer-events-none absolute left-1/2 top-1/2 h-auto w-[min(100cqw,114cqh)] max-w-none -translate-x-1/2 -translate-y-1/2"
            />
          </motion.div>
        </div>

        {/* 3. Judul masuk dari kiri dan kanan */}
        <div>
          <h1 className="text-[clamp(1.4rem,8.1vw,2.125rem)] font-bold leading-[1.08] tracking-[-0.6px] text-bpf-navy text-shadow-none tab:text-5xl">
            <motion.span {...enter({ x: "-100%" }, 0.9)} className="block">
              {c.titleLead}
            </motion.span>
            {c.titleHighlight.map((line, i) => (
              <motion.span
                key={line}
                {...enter({ x: "100%" }, 1.05 + i * 0.12)}
                className="block text-bpf-red"
              >
                {line}
              </motion.span>
            ))}
          </h1>
        </div>

        {/* 4. Tombol mulai presentasi memantul masuk. Usap ke atas tetap membuka brosur. */}
        <motion.div
          {...enter({ y: 40, scale: 0.8 }, 1.5, {
            type: "spring",
            stiffness: 260,
            damping: 18,
          })}
          className="mt-[clamp(1rem,3vh,2.5rem)] shrink-0"
        >
          <button
            type="button"
            onClick={open}
            className="cta-shine group relative mx-auto flex min-h-14 min-w-64 items-center justify-center gap-3 overflow-hidden rounded-full border border-white/25 bg-linear-to-b from-[#1d4f8f] to-bpf-navy px-9 text-base font-bold tracking-wide text-white shadow-[0_10px_28px_-6px_rgb(0_45_105/0.55),inset_0_1px_0_rgb(255_255_255/0.35)] transition duration-200 hover:brightness-110 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-bpf-navy active:scale-95"
          >
            {c.cta}
            <span className="grid size-7 place-items-center rounded-full bg-white/20 ring-1 ring-white/30">
              <ChevronRight aria-hidden className="cta-nudge size-4" />
            </span>
          </button>
        </motion.div>
      </div>
    </motion.section>
  );
}
