import { useRef } from "react";
import { motion } from "motion/react";
import { ChapterIntro } from "../components/ChapterIntro";
import { enter, useReplayOnView } from "../components/enter";
import { complaintContent as c } from "../data/content";
import { slideMeta } from "../data/slides";

export function ComplaintSlide() {
  const rootRef = useRef<HTMLDivElement>(null);
  const shown = useReplayOnView(rootRef);

  return (
    <motion.div
      ref={rootRef}
      initial="hidden"
      animate={shown ? "shown" : "hidden"}
      className="relative pb-4 pt-4"
    >
      <ChapterIntro
        stacked
        label={slideMeta("complaint").category}
        lead={c.titleLead}
        highlight={c.titleHighlight}
        description={c.description}
      />

      {/* Dasar hukum: deskripsi ChapterIntro disembunyikan global, jadi ditampilkan di sini */}
      <motion.p
        {...enter({ y: 20 }, 0.35)}
        className="mt-4 border-l-2 border-gold pl-3 text-sm leading-relaxed text-muted tab:text-lg"
      >
        {c.description}
      </motion.p>

      {/* Tahapan berjenjang: urutan dibaca dari atas ke bawah */}
      <ol className="mt-6">
        {c.steps.map((step, i) => (
          <motion.li
            key={step.id}
            {...enter({ y: 30 }, 0.5 + i * 0.15)}
            className="relative"
          >
            {/* Garis penghubung dari tahap sebelumnya, sejajar pusat lingkaran */}
            {i > 0 && (
              <span
                aria-hidden
                className="block h-5 w-0.5 bg-gold/60"
                style={{ marginLeft: "calc(0.875rem + 1.25rem - 1px)" }}
              />
            )}
            <div className="flex items-center gap-3.5 rounded-[1.25rem] border border-gold/50 bg-[radial-gradient(ellipse_at_top_left,#2b2008,#120e05_60%)] py-4 pl-3.5 pr-4">
              <span
                aria-hidden
                className="grid size-10 shrink-0 place-items-center rounded-full bg-gold text-lg font-bold uppercase text-[#131313] tab:size-12 tab:text-xl"
              >
                {step.letter}
              </span>
              <div className="min-w-0 flex-1">
                <p className="text-[0.6875rem] font-semibold uppercase tracking-wider text-gold tab:text-sm">
                  Tahap {i + 1}
                </p>
                <h2 className="mt-0.5 text-base font-bold leading-tight text-white tab:text-xl">
                  <span className="sr-only">{step.letter}. </span>
                  {step.title}
                </h2>
              </div>
            </div>
          </motion.li>
        ))}
      </ol>
    </motion.div>
  );
}
