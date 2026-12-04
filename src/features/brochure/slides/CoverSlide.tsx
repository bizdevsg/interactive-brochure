import { Image } from "@/components/ui/Image";
import { TriangleAlert } from "lucide-react";
import { useRef } from "react";
import { motion } from "motion/react";
import { coverFeatures, introContent as c } from "../data/content";
import { useBrochure } from "../components/BrochureContext";
import { enter, useReplayOnView } from "../components/enter";

export function CoverSlide() {
  const { openRisk } = useBrochure();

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
        aria-label={c.featuresLabel}
        className="mt-4 grid grid-cols-2 gap-x-3 gap-y-3.5 px-5 tab:mt-16 tab:grid-cols-3 tab:gap-x-6 tab:gap-y-5 tab:px-12"
      >
        {coverFeatures.map((feature, i) => {
          const isLeft = i % 2 === 0;
          return (
            <motion.li
              key={feature.id}
              {...enter({ x: isLeft ? -70 : 70, scale: 0.92 }, 0.9 + i * 0.08, {
                type: "spring",
                stiffness: 200,
                damping: 20,
              })}
              style={{
                background:
                  "linear-gradient(135deg,#3d2c12 0%,#1b1309 50%,#0a0805 100%) padding-box, linear-gradient(135deg,#f0b100 0%,#7a5614 35%,#3a2a10 60%,#d9a000 100%) border-box",
              }}
              className="flex min-h-[5.5rem] items-center gap-2 rounded-[1.6rem] border-[1.5px] border-transparent px-3 py-3 text-shadow-none tab:min-h-28 tab:gap-4 tab:px-5"
            >
              <span className="grid size-18 shrink-0 place-items-center tab:size-20">
                <Image
                  src={feature.image}
                  alt=""
                  width={96}
                  height={96}
                  className="size-full object-contain"
                />
              </span>
              <span className="min-w-0 text-lg font-bold leading-tight text-white tab:text-xl">
                {feature.parts.map((part) => (
                  <span
                    key={part.text}
                    className={part.gold ? "text-gold" : undefined}
                  >
                    {part.text}
                  </span>
                ))}
              </span>
            </motion.li>
          );
        })}
      </ul>
    </motion.section>
  );
}
