import { useRef, useState, type ReactNode } from "react";
import { motion } from "motion/react";
import { Check, Circle } from "lucide-react";
import { BottomSheet } from "@/components/ui/BottomSheet";
import { Image } from "@/components/ui/Image";
import { demoAccountUrl, ebookUrl } from "@/config/site";
import { cn } from "@/lib/cn";
import { track } from "@/lib/analytics";
import { useBrochure } from "../components/BrochureContext";
import { enter, useReplayOnView } from "../components/enter";
import { closingContent, quizContent as c } from "../data/content";

export function QuizSlide() {
  const { checked, toggleChecked } = useBrochure();
  // "Belum" disimpan lokal; "Sudah" memakai state bersama (checked) yang juga menggerakkan progres
  const [notYet, setNotYet] = useState<string[]>([]);
  const answer = (id: string, yes: boolean) => {
    track("quiz_answer", { item: id, answer: yes ? "yes" : "no" });
    if (yes !== checked.includes(id)) toggleChecked(id);
    setNotYet((prev) =>
      yes
        ? prev.filter((x) => x !== id)
        : prev.includes(id)
          ? prev
          : [...prev, id],
    );
  };
  const [unavailableOpen, setUnavailableOpen] = useState(false);
  const openUnavailable = () => setUnavailableOpen(true);
  const rootRef = useRef<HTMLDivElement>(null);
  const shown = useReplayOnView(rootRef);

  return (
    <motion.div
      ref={rootRef}
      initial="hidden"
      animate={shown ? "shown" : "hidden"}
      className="relative pb-4 pt-5 text-rfb-navy text-shadow-none"
    >
      <h1 className="px-1 text-black text-[clamp(1.7rem,8.7vw,2.125rem)] font-bold leading-[1.08] tracking-[-0.6px] tab:text-5xl">
        <motion.span {...enter({ x: -80 }, 0.15)} className="block">
          {c.titleLead}
        </motion.span>
        <motion.span {...enter({ x: 80 }, 0.25)} className="block">
          {c.titleHighlight}
        </motion.span>
      </h1>
      {/* Clipboard menumpang di pojok kanan atas; tidak menghalangi ketukan */}
      <motion.div
        {...enter({ x: 60, scale: 0.8 }, 0.4)}
        className="pointer-events-none absolute right-0 top-3 z-10 w-[clamp(4.8rem,29vw,7.1rem)]"
      >
        <Image
          src={c.image}
          alt=""
          width={340}
          height={297}
          className="h-auto w-full"
          priority
        />
      </motion.div>

      <motion.div {...enter({ y: 30 }, 0.5)} className="mt-5">
        <QuizLink
          href={demoAccountUrl}
          onUnavailable={openUnavailable}
          className="flex min-h-[37px] w-full items-center justify-center rounded-full bg-[#006eff] px-5 py-2 text-base font-bold text-white transition-transform active:scale-[0.98] tab:text-xl"
        >
          {c.demoCta}
        </QuizLink>
      </motion.div>

      <ul className="mt-5 space-y-1.5">
        {c.items.map((item, i) => {
          const yes = checked.includes(item.id);
          const no = notYet.includes(item.id);
          const pill = (on: boolean) =>
            cn(
              "flex items-center justify-center gap-[5px] rounded-xl border px-2 py-0.5 text-[10px] font-bold leading-[1.4] transition-transform active:scale-95 tab:text-base",
              on
                ? "border-[#2d728f] bg-[#006eff] text-white"
                : "border-[#788eab] text-[#4a5463]",
            );
          return (
            <motion.li key={item.id} {...enter({ y: 30 }, 0.62 + i * 0.12)}>
              <div
                role="group"
                aria-label={item.question}
                className="flex items-center gap-2 rounded-[15px] border border-[#80b3cd] bg-[linear-gradient(138deg,#f7fcff_13.5%,#ddecf8_37%)] px-2.5 py-[5px]"
              >
                <span className="grid w-[18px] shrink-0 place-items-center rounded-[4px] bg-rfb-crimson text-[13px] font-bold leading-[1.4] text-white tab:w-6 tab:text-base">
                  {i + 1}
                </span>
                <span
                  aria-hidden
                  className="h-[50px] w-px shrink-0 bg-[#8fb9d3]"
                />
                <p className="min-w-0 flex-1 text-xs leading-[1.1] tab:text-base">
                  {item.question}
                </p>
                <div className="flex shrink-0 flex-col gap-1 min-[380px]:flex-row min-[380px]:gap-2">
                  <button
                    type="button"
                    aria-pressed={yes}
                    onClick={() => answer(item.id, true)}
                    className={pill(yes)}
                  >
                    <Check aria-hidden strokeWidth={4} className="size-2" />
                    {c.yes}
                  </button>
                  <button
                    type="button"
                    aria-pressed={no}
                    onClick={() => answer(item.id, false)}
                    className={pill(no)}
                  >
                    <Circle aria-hidden strokeWidth={3} className="size-[9px]" />
                    {c.no}
                  </button>
                </div>
              </div>
            </motion.li>
          );
        })}
      </ul>

      <motion.div {...enter({ y: 30 }, 1)} className="mt-3">
        <QuizLink
          href={ebookUrl}
          onUnavailable={openUnavailable}
          className="mx-auto flex min-h-11 w-fit items-center text-xs underline underline-offset-2 tab:text-base"
        >
          {c.learnFirst}
        </QuizLink>
      </motion.div>

      <BottomSheet
        open={unavailableOpen}
        onClose={() => setUnavailableOpen(false)}
        title={closingContent.unavailable}
      >
        <p className="text-sm leading-relaxed text-rfb-navy/75">
          {closingContent.unavailableBody}
        </p>
      </BottomSheet>
    </motion.div>
  );
}

/** Tautan luar; bila alamatnya belum ada, tombol yang membuka penjelasan */
function QuizLink({
  href,
  onUnavailable,
  className,
  children,
}: {
  href: string | null;
  onUnavailable: () => void;
  className: string;
  children: ReactNode;
}) {
  return href ? (
    <a href={href} target="_blank" rel="noopener noreferrer" className={className}>
      {children}
    </a>
  ) : (
    <button
      type="button"
      aria-haspopup="dialog"
      onClick={onUnavailable}
      className={className}
    >
      {children}
    </button>
  );
}
