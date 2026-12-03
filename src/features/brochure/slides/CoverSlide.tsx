import { Image } from "@/components/ui/Image";
import { TriangleAlert } from "lucide-react";
import { useRef } from "react";
import { motion } from "motion/react";
import { chapterCardTitles, introContent as c } from "../data/content";
import { FIRST_CONTENT_INDEX, SLIDES } from "../data/slides";
import type { SlideId } from "../types/brochure";
import { useBrochure } from "../components/BrochureContext";
import { enter, useReplayOnView } from "../components/enter";

/** Ilustrasi 3D per bab. */
const chapterImages: Partial<Record<SlideId, string>> = {
  ecosystem: "/images/icon-bab/1.webp",
  products: "/images/icon-bab/2.webp",
  simulation: "/images/icon-bab/3.webp",
  video: "/images/icon-bab/4.webp",
  testimonial: "/images/icon-bab/5.webp",
  cost: "/images/icon-bab/6.webp",
  risk: "/images/icon-bab/7.webp",
  quiz: "/images/icon-bab/8.webp",
  closing: "/images/icon-bab/9.webp",
};

/** Geseran horizontal (px) per kartu agar susunannya zig-zag. */
const cardShiftX = [5, 4, -3, -3, 6, 5, -1, -1, 4];
/** Kolom kiri diturunkan sejauh ini (px) dibanding kolom kanan. */
const LEFT_COLUMN_DROP = 24;
const CHAPTERS = SLIDES.slice(FIRST_CONTENT_INDEX);

export function CoverSlide() {
  const { goTo, openRisk } = useBrochure();

  // Animasi diputar setiap kali section ini kembali ke layar.
  const sectionRef = useRef<HTMLElement>(null);
  const shown = useReplayOnView(sectionRef);

  return (
    <motion.section
      ref={sectionRef}
      aria-label="Sampul"
      initial="hidden"
      animate={shown ? "shown" : "hidden"}
      className="relative isolate mx-auto min-h-full w-full max-w-160 overflow-hidden pb-36 fit:pb-28 tab:pb-24"
    >
      {/* Hero berada di belakang header dan judul, memudar ke hitam di tepinya */}
      {/* overflow-hidden: foto yang diperbesar saat animasi tidak melewati gradien tepi */}
      <div className="absolute inset-x-0 top-[calc(4.5rem+var(--safe-top))] -z-10 h-80 overflow-hidden min-[640px]:[mask-image:linear-gradient(to_right,transparent,#000_14%,#000_86%,transparent)] tab:left-auto tab:right-0 tab:top-[calc(5rem+var(--safe-top))] tab:h-88 tab:w-[min(62%,40rem)] tab:[mask-image:linear-gradient(to_right,transparent,#000_30%)]">
        {/* Foto mengecil pelan ke ukuran asli; gradien tepinya tetap diam */}
        <motion.div
          {...enter({ scale: 1.15 }, 0.1, { duration: 1.6, ease: "easeOut" })}
          className="absolute inset-0"
        >
          <Image
            src="/images/banner-depan.webp"
            alt="Tampilan aplikasi Solid Gold Berjangka pada ponsel"
            fill
            priority
            className="object-cover object-[55%_50%]"
          />
        </motion.div>
        <div
          aria-hidden
          className="absolute inset-0 bg-linear-to-b from-ink via-transparent via-20% to-transparent"
        />
        <div
          aria-hidden
          className="absolute inset-x-0 bottom-0 h-2/5 bg-linear-to-t from-ink to-transparent"
        />
      </div>

      {/* Cahaya dan garis emas di pojok kanan atas */}
      <div
        aria-hidden
        className="pointer-events-none absolute inset-x-0 top-0 -z-10 h-40 min-[640px]:hidden bg-[radial-gradient(ellipse_60%_55%_at_90%_0%,rgb(240_177_0/0.3),transparent_75%)]"
      />
      <motion.span
        aria-hidden
        {...enter({ x: 120 }, 0.5, { duration: 1.2, ease: "easeOut" })}
        className="pointer-events-none absolute right-0 top-0 -z-10 h-0.5 w-48 min-[640px]:hidden origin-right -rotate-[23deg] bg-linear-to-r from-transparent to-[#ffe08a]/70"
      />

      <header className="flex items-center justify-between px-6 pt-3 tab:px-12 tab:pt-6">
        <motion.div
          {...enter({ x: -60 }, 0.25)}
          className="flex items-center gap-2"
        >
          <Image
            src="/images/Logo SG-WEB111.webp"
            alt="SGB"
            width={103}
            height={180}
            priority
            className="h-9 w-auto tab:h-12"
          />
          <span className="whitespace-nowrap text-[clamp(1rem,5vw,1.25rem)] font-bold tracking-wide tab:text-2xl">
            Solid Gold Berjangka
          </span>
        </motion.div>

        <motion.div {...enter({ x: 60 }, 0.35)}>
          <button
            type="button"
            onClick={openRisk}
            className="flex min-h-9 items-center gap-2 rounded-full border border-danger/30 bg-[#1c0f0d]/90 px-3.5 text-xs font-bold text-red-500 tab:min-h-11 tab:px-5 tab:text-sm"
          >
            <TriangleAlert className="size-4" aria-hidden />
            Risiko
          </button>
        </motion.div>
      </header>

      <div className="px-6 pt-64 fit:pt-52 tab:max-w-xl tab:px-12 tab:pt-24">
        {/* <motion.div
          {...enter({ x: -60 }, 0.5)}
          className="flex items-center gap-2.5 text-xs font-bold tracking-wide text-gold text-shadow-lg text-shadow-black"
        >
          - PANDUAN PEMULA
        </motion.div> */}

        <h1 className="mt-1 text-[clamp(1.7rem,8vw,2.15rem)] font-extrabold leading-[1.2] tracking-tight tab:text-5xl">
          <motion.span {...enter({ x: -120 }, 0.6)} className="block">
            {c.titleLead}
          </motion.span>
          <motion.span {...enter({ x: 120 }, 0.72)} className="block">
            {c.titleBreak} <span className="text-gold">{c.titleHighlight}</span>
          </motion.span>
        </h1>
        {/* <motion.p
          {...enter({ y: 24 }, 0.88)}
          className="mt-4 text-t15 leading-relaxed text-muted tab:mt-4 tab:max-w-2xl tab:text-lg"
        >
          {c.description}
        </motion.p> */}
      </div>

      <ul
        aria-label={c.chaptersLabel}
        className="mt-3 grid grid-cols-2 gap-x-3.5 gap-y-5 fit:gap-y-4 px-6 tab:mt-16 tab:grid-cols-3 tab:gap-x-6 tab:gap-y-5 tab:px-12"
      >
        {CHAPTERS.map((slide, offset) => {
          const image = chapterImages[slide.id];
          const isLeft = offset % 2 === 0;
          // Kartu ganjil terakhir diletakkan di tengah
          const isCentered = isLeft && offset === CHAPTERS.length - 1;
          const from = isCentered
            ? { y: 40, scale: 0.8 }
            : { x: isLeft ? -90 : 90, scale: 0.9 };
          return (
            <li
              key={slide.id}
              // Tablet: 3 kolom (9 bab = 3x3), jadi zig-zag dan penengahan kartu ganjil dimatikan
              className={`tab:transform-none! ${
                isCentered
                  ? "col-span-2 mx-auto w-[calc(50%-7px)] tab:col-span-1 tab:mx-0 tab:w-auto"
                  : ""
              }`}
              // Posisi zig-zag ada di <li>, animasi di dalamnya, agar transform tidak bertabrakan
              style={{
                transform: `translate(${cardShiftX[offset] ?? 0}px, ${isLeft ? LEFT_COLUMN_DROP : 0}px)`,
              }}
            >
              <motion.div
                {...enter(from, 1 + offset * 0.1, {
                  type: "spring",
                  stiffness: 200,
                  damping: 20,
                })}
                className="h-full"
              >
                {/* Melayang di wadah tersendiri agar tidak bertabrakan dengan transform animasi masuk dan efek tekan.
                    Durasi dan titik mulai dibuat berbeda supaya kartu tidak bergerak serempak. */}
                <div
                  className="float-slow h-full"
                  style={{
                    animationDuration: `${3.6 + (offset % 3) * 0.5}s`,
                    animationDelay: `-${(offset * 1.3) % 4}s`,
                  }}
                >
                  <button
                    type="button"
                    onClick={() => goTo(FIRST_CONTENT_INDEX + offset)}
                    className="relative flex h-full min-h-[5.25rem] w-full flex-col items-start justify-center overflow-hidden rounded-2xl border border-gold bg-linear-to-b from-[#1f1805] to-[#0c0a05] py-2.5 pl-3.5 pr-[38%] text-left transition-transform active:scale-95 tab:min-h-28 tab:rounded-3xl tab:pl-6"
                  >
                    <span className="rounded-full bg-gold px-2 text-t10 font-extrabold leading-4 text-black tab:px-3 tab:text-sm tab:leading-6">
                      {String(offset + 1).padStart(2, "0")}
                    </span>
                    <span className="mt-1 block text-xs font-bold leading-[1.15] text-white tab:mt-2 tab:text-xl">
                      {chapterCardTitles[slide.id] ?? slide.title}
                    </span>
                    {image && (
                      <Image
                        src={image}
                        alt=""
                        width={96}
                        height={96}
                        className="pointer-events-none absolute right-2 top-1/2 aspect-square w-[35%] -translate-y-1/2 object-contain"
                      />
                    )}
                  </button>
                </div>
              </motion.div>
            </li>
          );
        })}
      </ul>
    </motion.section>
  );
}
