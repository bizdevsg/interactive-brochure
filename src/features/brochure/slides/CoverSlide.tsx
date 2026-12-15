import { Image } from "@/components/ui/Image";
import { useRef } from "react";
import { motion } from "motion/react";
import { cn } from "@/lib/cn";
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
      className="relative isolate mx-auto min-h-full w-full max-w-160 overflow-hidden bg-white pb-[5.5rem] text-shadow-none"
    >
      {/* Sambungan gradasi hijau dari Intro */}
      <div
        aria-hidden
        className="pointer-events-none absolute inset-x-0 -top-[154px] -z-10 h-[248px] bg-[linear-gradient(to_bottom,rgb(52_163_68/0),rgb(52_163_68/0.6)_45%,rgb(52_163_68/0)_87%)]"
      />

      {/* Foto gedung di belakang header dan judul; bagian bawahnya memudar ke putih */}
      <div className="absolute inset-x-0 top-0 -z-20 h-[475px] overflow-hidden">
        {/* Foto mengecil pelan ke ukuran asli */}
        <motion.div
          {...enter({ scale: 1.12 }, 0.1, { duration: 1.6, ease: "easeOut" })}
          className="absolute inset-0"
        >
          <Image
            src="/images/rfb/gedung.webp"
            alt="Gedung DBS Bank Tower"
            width={1800}
            height={777}
            priority
            className="absolute -top-[72px] left-0 h-[547px] w-full max-w-none object-cover object-[45%_0%]"
          />
        </motion.div>
      </div>

      <header className="flex items-center justify-between px-6 pt-[calc(3.25rem+var(--safe-top))]">
        <motion.div {...enter({ x: -60 }, 0.25)}>
          <Image
            src="/images/rfb/logo-header.webp"
            alt="PT Rifan Financindo Berjangka"
            width={700}
            height={155}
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
              src="/images/rfb/icon-risiko.svg"
              alt=""
              width={21}
              height={21}
              className="size-[21px]"
            />
            <span>Risiko</span>
          </button>
        </motion.div>
      </header>

      <div className="px-6 pt-67 fit:pt-52">
        <h1 className="max-w-[17rem] text-[clamp(1.5rem,8.7vw,2.125rem)] font-bold leading-[1.08] tracking-[-0.6px] text-black tab:max-w-md tab:text-5xl">
          <motion.span {...enter({ x: -120 }, 0.6)} className="inline-block">
            {c.titleLead}{" "}
          </motion.span>
          <motion.span
            {...enter({ x: 120 }, 0.72)}
            className="inline-block"
          >
            {c.titleHighlight}
          </motion.span>
        </h1>
      </div>

      <ul
        aria-label={c.featuresLabel}
        className="mt-[22px] grid grid-cols-2 gap-2.5 px-[15px] [&>li:last-child:nth-child(odd)]:col-span-2 [&>li:last-child:nth-child(odd)]:w-[calc(50%-0.3125rem)] [&>li:last-child:nth-child(odd)]:justify-self-center"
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
              className="flex min-h-[4.25rem] items-center justify-center gap-1.5 rounded-[20px] border border-[#a6fd8b]/80 bg-[#f4fcf2] p-2 min-[380px]:gap-2 min-[380px]:p-2.5"
            >
              <span className="grid size-9 shrink-0 place-items-center min-[380px]:size-[41px] tab:size-20">
                <Image
                  src={feature.image}
                  alt=""
                  width={96}
                  height={96}
                  className="size-full object-contain"
                />
              </span>
              <span className={cn(
                  "min-w-0 text-[0.75rem] font-bold leading-none text-black wrap-break-word min-[380px]:text-[0.9375rem] tab:max-w-none tab:text-xl",
                  // Lebar teks mengikuti Figma agar pemenggalan barisnya sama
                  feature.id === "sitna" ? "max-w-[5.625rem]" : "max-w-[5.25rem]",
                  feature.id === "broker" && "max-w-[4.75rem]",
                )}>
                {feature.label}
              </span>
            </motion.li>
          );
        })}
      </ul>
    </motion.section>
  );
}
