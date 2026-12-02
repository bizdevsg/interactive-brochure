import { useRef } from "react";
import { motion } from "motion/react";
import { CircleAlert } from "lucide-react";
import { Image } from "@/components/ui/Image";
import { ChapterIntro } from "../components/ChapterIntro";
import { enter, useReplayOnView } from "../components/enter";
import { riskContent as c } from "../data/content";
import { slideMeta } from "../data/slides";

export function RiskSlide() {
  const rootRef = useRef<HTMLDivElement>(null);
  const shown = useReplayOnView(rootRef);

  return (
    <motion.div
      ref={rootRef}
      initial="hidden"
      animate={shown ? "shown" : "hidden"}
      className="relative pb-4 pt-4"
    >
      <div className="relative">
        <ChapterIntro
          stacked
          label={slideMeta("risk").category}
          lead={c.titleLead}
          highlight={c.titleHighlight}
          description={c.description}
          // Ruang kanan disisakan untuk gambar timbangan
          descriptionClassName="pr-34"
        />
        <motion.div
          {...enter({ x: 60, scale: 0.8 }, 0.4)}
          className="pointer-events-none absolute -bottom-9 -right-4 z-10 w-[min(10rem,42vw)] tab:-bottom-16 tab:w-60"
        >
          <Image
            src="/images/slide-7/timbangan.webp"
            alt=""
            width={512}
            height={481}
            className="h-auto w-full"
            priority
          />
        </motion.div>
      </div>

      {/* Pernyataan risiko: tampil utuh, tanpa perlu diketuk */}
      <motion.section
        {...enter({ y: 30 }, 0.5)}
        aria-labelledby="risk-statement-title"
        className="mt-6 flex items-center gap-3 rounded-2xl border border-red-600 bg-[radial-gradient(ellipse_at_top_left,#6e1509,#210603_55%)] py-4 pl-3.5 pr-4 tab:mt-10 tab:gap-5 tab:py-6 tab:pl-6 tab:pr-8"
      >
        <CircleAlert aria-hidden className="size-6 shrink-0 text-red-500 tab:size-9" />
        <div className="min-w-0 flex-1">
          <h2
            id="risk-statement-title"
            className="text-[13px] font-bold leading-tight text-white tab:text-xl"
          >
            {c.statementTitle}
          </h2>
          <p className="mt-1 text-xs leading-normal text-muted tab:mt-2 tab:text-base">
            {c.statement}
          </p>
        </div>
      </motion.section>

      <ul className="mt-5 space-y-4 tab:mt-6 tab:grid tab:grid-cols-2 tab:gap-5 tab:space-y-0">
        {c.items.map((item, i) => (
          <motion.li
            key={item.id}
            {...enter({ y: 30 }, 0.65 + i * 0.12)}
            className="flex items-start gap-2.5 rounded-[1.25rem] border border-gold/50 tab:last:odd:col-span-2 bg-[radial-gradient(ellipse_at_top_left,#2b2008,#120e05_60%)] py-3.5 pl-3.5 pr-4 tab:gap-5 tab:py-7 tab:pl-7 tab:pr-8"
          >
            <span className="grid w-13 shrink-0 place-items-center pt-1 tab:w-16">
              <Image src={item.icon} alt="" className="size-10 tab:size-14" />
            </span>
            <div className="min-w-0 flex-1">
              <h2 className="text-[13px] font-bold leading-tight text-white tab:text-xl">
                {item.title}
              </h2>
              <p className="mt-1 text-[13px] leading-tight text-gold tab:text-lg">
                {item.tagline}
              </p>
              <p className="mt-1 text-xs leading-snug text-muted tab:mt-2 tab:text-lg">
                {item.body}
              </p>
            </div>
          </motion.li>
        ))}
      </ul>

      {/* <p className="mt-5 text-xs leading-relaxed text-muted">{c.docMissing}</p> */}
    </motion.div>
  );
}
