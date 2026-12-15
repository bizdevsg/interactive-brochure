import { useRef } from "react";
import { motion } from "motion/react";
import { Image } from "@/components/ui/Image";
import { enter, useReplayOnView } from "../components/enter";
import { riskContent as c } from "../data/content";

export function RiskSlide() {
  const rootRef = useRef<HTMLDivElement>(null);
  const shown = useReplayOnView(rootRef);

  return (
    <motion.div
      ref={rootRef}
      initial="hidden"
      animate={shown ? "shown" : "hidden"}
      className="relative pb-4 pt-5 text-rfb-navy text-shadow-none"
    >
      <h1 className="px-1 text-[clamp(1.7rem,8.7vw,2.125rem)] font-bold leading-[1.08] tracking-[-0.6px] text-black tab:text-5xl">
        <motion.span {...enter({ x: -80 }, 0.15)} className="block">
          {c.titleLead}
        </motion.span>
        <motion.span {...enter({ x: 80 }, 0.25)} className="block">
          {c.titleHighlight}
        </motion.span>
      </h1>
      {/* Timbangan menumpang di pojok kanan atas; tidak menghalangi ketukan */}
      <motion.div
        {...enter({ x: 60, scale: 0.8 }, 0.4)}
        className="pointer-events-none absolute right-2 top-[1.4rem] z-10 w-[clamp(3.8rem,21vw,6.2rem)]"
      >
        <Image
          src={c.image}
          alt=""
          width={380}
          height={377}
          className="h-auto w-full"
          priority
        />
      </motion.div>

      {/* Pernyataan risiko: tampil utuh, tanpa perlu diketuk */}
      <motion.section
        {...enter({ y: 30 }, 0.5)}
        aria-labelledby="risk-statement-title"
        className="mx-1 mt-5 flex items-center gap-2.5 rounded-[15px] border border-[#d29b93] bg-[linear-gradient(-46deg,#fff3f0_74%,#fce3de_101%)] px-3.5 py-3"
      >
        <Image
          src="/images/rfb/ico-attention.svg"
          alt=""
          aria-hidden
          width={24}
          height={24}
          className="size-6 shrink-0 tab:size-9"
        />
        <div className="min-w-0 flex-1 leading-[1.4]">
          <h2
            id="risk-statement-title"
            className="-mb-px text-xs font-bold tab:text-xl"
          >
            {c.statementTitle}
          </h2>
          <p className="text-[10px] tab:text-base">{c.statement}</p>
        </div>
      </motion.section>

      <ul className="mx-1 mt-5 space-y-[15px]">
        {c.items.map((item, i) => (
          <motion.li
            key={item.id}
            {...enter({ y: 30 }, 0.65 + i * 0.12)}
            className="flex items-start gap-2.5 rounded-[20px] border border-[#8bcdfd]/80 bg-[linear-gradient(128deg,#f7fbff_13.5%,#ddebf8_37%)] px-3.5 py-3"
          >
            <span className="grid size-[49px] shrink-0 place-items-center tab:size-16">
              <Image
                src={item.icon}
                alt=""
                className="size-[34px] object-contain tab:size-12"
              />
            </span>
            <div className="min-w-0 flex-1">
              <h2 className="text-[13px] font-bold leading-[1.4] tab:text-xl">
                {item.title}
              </h2>
              <p className="text-[13px] leading-none text-rfb-crimson tab:text-lg">
                {item.tagline}
              </p>
              <p className="mt-0.5 text-xs leading-[1.08] tab:text-lg">
                {item.body}
              </p>
            </div>
          </motion.li>
        ))}
      </ul>
    </motion.div>
  );
}
