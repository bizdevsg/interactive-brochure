import { useRef, useState } from "react";
import { motion, useReducedMotion } from "motion/react";
import { ChevronDown, ChevronRight } from "lucide-react";
import { BottomSheet } from "@/components/ui/BottomSheet";
import { Image } from "@/components/ui/Image";
import { cn } from "@/lib/cn";
import { ChapterIntro } from "../components/ChapterIntro";
import { enter, useReplayOnView } from "../components/enter";
import { costContent as c } from "../data/content";
import { slideMeta } from "../data/slides";

/** Daftar pertanyaan umum; jawabannya dibuka lewat popup bawah. */
function FaqList() {
  const [activeId, setActiveId] = useState<string | null>(null);
  const [lastId, setLastId] = useState(c.faqs[0].id);
  // lastId menjaga isi popup tetap ada selama animasi tutup
  const faq = c.faqs.find((item) => item.id === lastId) ?? c.faqs[0];
  const ref = useRef<HTMLElement>(null);
  const shown = useReplayOnView(ref);

  return (
    <motion.section
      ref={ref}
      initial="hidden"
      animate={shown ? "shown" : "hidden"}
      aria-labelledby="cost-faq-title"
      className="mt-8"
    >
      <motion.div {...enter({ y: 30 }, 0.1)}>
        {/* Label menumpang di garis atas kotak */}
        <h2
          id="cost-faq-title"
          className="relative z-10 ml-3 inline-flex items-center gap-2 rounded-full border border-gold/40 bg-[#1f1905] py-1 pl-2.5 pr-3 text-xs font-bold text-gold"
        >
          <Image src="/images/slide-6/faq.webp" alt="" className="h-5 w-auto" />
          {c.faqTitle}
        </h2>

        <ul className="-mt-2.5 rounded-2xl border border-gold/30 bg-[#17130a] px-1.5 pb-2 pt-4">
          {c.faqs.map((item) => (
            <li key={item.id}>
              <button
                type="button"
                aria-haspopup="dialog"
                onClick={() => {
                  setLastId(item.id);
                  setActiveId(item.id);
                }}
                // 28px: serapat desain, masih di atas batas minimum target sentuh WCAG 2.2 AA (24px)
                className="flex min-h-7 w-full items-center gap-3 rounded-lg px-2 py-1 text-left text-xs leading-snug text-white active:bg-gold/10"
              >
                <span className="min-w-0 flex-1">{item.question}</span>
                <ChevronRight
                  aria-hidden
                  className="size-4 shrink-0 text-gold"
                />
              </button>
            </li>
          ))}
        </ul>
      </motion.div>

      <BottomSheet
        open={activeId !== null}
        onClose={() => setActiveId(null)}
        title={faq.question}
      >
        <p className="text-t15 leading-relaxed text-muted">{faq.answer}</p>
      </BottomSheet>
    </motion.section>
  );
}

export function CostSlide() {
  const [openId, setOpenId] = useState<string | null>(null);
  const reduceMotion = useReducedMotion();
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
          label={slideMeta("cost").category}
          lead={c.titleLead}
          highlight={c.titleHighlight}
          description={c.description}
          // Ruang kanan disisakan untuk gambar kalkulator
          descriptionClassName="pr-20"
        />
        {/* Menumpang di tepi atas kartu pertama; tidak menghalangi ketukan */}
        <motion.div
          {...enter({ x: 60, scale: 0.8 }, 0.4)}
          className="pointer-events-none absolute -bottom-9 -right-1 z-10 w-36 tab:-bottom-16 tab:w-60"
        >
          <Image
            src="/images/slide-6/calculator.webp"
            alt=""
            width={512}
            height={343}
            className="h-auto w-full"
            priority
          />
        </motion.div>
      </div>

      <ul className="mt-6 space-y-4 tab:mt-10 tab:grid tab:grid-cols-2 tab:items-start tab:gap-6 tab:space-y-0">
        {c.items.map((item, i) => {
          const open = openId === item.id;
          const panelId = `cost-panel-${item.id}`;
          return (
            <motion.li
              key={item.id}
              {...enter({ y: 30 }, 0.5 + i * 0.12)}
              className={cn(
                "overflow-hidden rounded-[1.25rem] border bg-[radial-gradient(ellipse_at_top_left,#2b2008,#120e05_60%)] transition-[border-color,box-shadow] tab:last:odd:col-span-2",
                open
                  ? "border-gold shadow-[0_0_14px_rgb(240_177_0/0.35)]"
                  : "border-gold/40",
              )}
            >
              <h2>
                <button
                  type="button"
                  aria-expanded={open}
                  aria-controls={panelId}
                  onClick={() => setOpenId(open ? null : item.id)}
                  className="flex w-full items-center gap-3 px-3.5 py-3 fit:py-3.5 text-left tab:gap-5 tab:px-8 tab:py-10"
                >
                  <span className="grid size-12 shrink-0 place-items-center rounded-full border border-gold tab:size-16">
                    <Image
                      src={item.icon}
                      alt=""
                      className="size-10 tab:size-10"
                    />
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block text-t13 fit:text-lg font-bold leading-tight text-white tab:text-xl">
                      {item.title}
                    </span>
                    <span className="mt-0.5 block text-t13 fit:text-base leading-tight text-gold tab:mt-1 tab:text-lg">
                      {item.tagline}
                    </span>
                  </span>
                  <ChevronDown
                    aria-hidden
                    className={cn(
                      "mr-1 size-5 shrink-0 text-gold transition-transform duration-300 motion-reduce:transition-none",
                      open && "rotate-180",
                    )}
                  />
                </button>
              </h2>
              {/* pl-18.5: sejajar dengan judul (padding + lingkaran ikon + jarak) */}
              {/* Panel selalu ada di DOM agar tingginya bisa dianimasikan; inert saat tertutup */}
              <motion.div
                id={panelId}
                inert={!open}
                initial={false}
                animate={{ height: open ? "auto" : 0, opacity: open ? 1 : 0 }}
                transition={{
                  duration: reduceMotion ? 0 : 0.3,
                  ease: [0.22, 1, 0.36, 1],
                }}
                className="overflow-hidden"
              >
                <p className="whitespace-pre-line pb-4 pl-18.5 pr-4 text-t13 fit:text-base leading-snug text-muted tab:pb-8 tab:pl-29 tab:pr-8 tab:text-lg">
                  {item.body}
                </p>
              </motion.div>
            </motion.li>
          );
        })}
      </ul>

      {/* <FaqList /> */}
    </motion.div>
  );
}
