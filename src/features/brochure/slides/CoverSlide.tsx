import { Image } from "@/components/ui/Image";
import { useRef } from "react";
import { motion } from "motion/react";
import { coverFeatures, introContent as c } from "../data/content";
import { useBrochure } from "../components/BrochureContext";
import { enter, useReplayOnView } from "../components/enter";

/** Latar kartu keunggulan (gradien biru muda dari Figma). */
const CARD_BG =
  "linear-gradient(116deg,#f8fbff 0%,#f2f9ff 31%,#e1f0fa 63%,#f8fcff 97%)";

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
      className="relative isolate mx-auto min-h-full w-full max-w-160 overflow-hidden bg-[#f2f8fc] pb-36 text-shadow-none fit:pb-28"
    >
      {/* Foto gedung di belakang header dan judul; bagian bawahnya memudar ke putih */}
      <div className="absolute inset-x-0 top-0 -z-10 h-[475px] overflow-hidden">
        {/* Foto mengecil pelan ke ukuran asli */}
        <motion.div
          {...enter({ scale: 1.12 }, 0.1, { duration: 1.6, ease: "easeOut" })}
          className="absolute inset-0"
        >
          <Image
            src="/images/bpf/gedung.webp"
            alt="Gedung Equity Tower"
            width={1000}
            height={432}
            priority
            className="absolute -top-[72px] left-0 h-[547px] w-full max-w-none object-cover object-[32%_0%]"
          />
        </motion.div>
      </div>

      <header className="flex items-center justify-between px-6 pt-[calc(3.25rem+var(--safe-top))]">
        <motion.div {...enter({ x: -60 }, 0.25)}>
          <Image
            src="/images/bpf/logo-header.webp"
            alt="PT Bestprofit Futures"
            width={700}
            height={143}
            priority
            className="h-auto w-44 tab:w-56"
          />
        </motion.div>

        <motion.div {...enter({ x: 60 }, 0.35)}>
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
        </motion.div>
      </header>

      <div className="px-6 pt-64 fit:pt-52">
        <h1 className="max-w-[17rem] text-[clamp(1.5rem,8.7vw,2.125rem)] font-bold leading-[1.08] tracking-[-0.6px] text-bpf-navy tab:max-w-md tab:text-5xl">
          <motion.span {...enter({ x: -120 }, 0.6)} className="inline-block">
            {c.titleLead}{" "}
          </motion.span>
          <motion.span
            {...enter({ x: 120 }, 0.72)}
            className="inline-block text-bpf-red"
          >
            {c.titleHighlight}
          </motion.span>
        </h1>
      </div>

      <ul
        aria-label={c.featuresLabel}
        className="mt-5 grid grid-cols-2 gap-2.5 px-[15px] [&>li:last-child:nth-child(odd)]:col-span-2 [&>li:last-child:nth-child(odd)]:w-[calc(50%-0.3125rem)] [&>li:last-child:nth-child(odd)]:justify-self-center"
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
              style={{ backgroundImage: CARD_BG }}
              className="flex min-h-[4.25rem] items-center justify-center gap-1.5 rounded-[20px] border border-bpf-line/80 p-2 min-[380px]:gap-2 min-[380px]:p-2.5"
            >
              <span className="grid size-9 shrink-0 place-items-center min-[380px]:size-11 tab:size-20">
                <Image
                  src={feature.image}
                  alt=""
                  width={96}
                  height={96}
                  className="size-full object-contain"
                />
              </span>
              <span className="min-w-0 flex-1 text-[0.625rem] font-bold leading-none text-bpf-blue wrap-break-word min-[380px]:text-[clamp(0.8rem,3.85vw,0.9375rem)] tab:text-xl">
                {feature.label}
              </span>
            </motion.li>
          );
        })}
      </ul>
    </motion.section>
  );
}
