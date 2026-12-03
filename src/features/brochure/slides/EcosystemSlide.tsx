import { Fragment, useRef, useState } from "react";
import { motion } from "motion/react";
import { BottomSheet } from "@/components/ui/BottomSheet";
import { Image } from "@/components/ui/Image";
import { cn } from "@/lib/cn";
import { ChapterIntro, ChapterNote } from "../components/ChapterIntro";
import { enter, smooth, useReplayOnView } from "../components/enter";
import {
  ecosystemContent as c,
  type EcosystemNode,
  type EcosystemStep,
} from "../data/content";
import { slideMeta } from "../data/slides";

const lightCard = cn(
  "border-2 border-[#f5d97a] bg-linear-to-b from-white to-[#f3ead8] text-[#131313] text-shadow-none",
);
const darkCard = cn(
  "border-2 border-[#b8892a] bg-linear-to-b from-[#6b5230] to-[#3a2d1a] text-white text-shadow-none",
);

/** Panah emas tebal penghubung antar langkah. */
function FlowArrow() {
  return (
    <svg
      aria-hidden
      viewBox="0 0 32 40"
      className="mx-auto mb-1 h-7 w-7 drop-shadow-[0_0_5px_rgb(240_177_0/0.7)] tab:h-10 tab:w-9"
    >
      <defs>
        <linearGradient id="eco-arrow" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#f5c43a" />
          <stop offset="1" stopColor="#ffd400" />
        </linearGradient>
      </defs>
      <path d="M11 0h10v20h9L16 40 2 20h9z" fill="url(#eco-arrow)" />
    </svg>
  );
}

/** Logo lembaga; bila gambar belum tersedia, tampil nama teks. Diketuk untuk membuka penjelasan. */
function NodeCard({
  node,
  onSelect,
  className,
  logoClassName,
}: {
  node: EcosystemNode;
  onSelect: (node: EcosystemNode) => void;
  className?: string;
  logoClassName?: string;
}) {
  return (
    <button
      type="button"
      onClick={() => onSelect(node)}
      aria-haspopup="dialog"
      aria-label={`${node.name}, buka penjelasan`}
      className={cn(
        "grid flex-1 cursor-pointer place-items-center px-2 py-2 text-center text-t13 font-bold leading-tight transition-transform active:scale-95 tab:text-base",
        lightCard,
        className,
      )}
    >
      {node.logo ? (
        <Image
          src={node.logo}
          alt={node.name}
          className={cn("max-w-full object-contain", logoClassName)}
        />
      ) : (
        node.name
      )}
    </button>
  );
}

function StepView({
  step,
  onSelect,
}: {
  step: EcosystemStep;
  onSelect: (node: EcosystemNode) => void;
}) {
  if (step.kind === "single") {
    return (
      <NodeCard
        node={step.node}
        onSelect={onSelect}
        className="mx-auto w-[46%] flex-none rounded-[1.4rem] px-3 py-3"
        logoClassName="max-h-12 tab:max-h-16"
      />
    );
  }
  if (step.kind === "group") {
    // Grup 2 kartu lebih sempit dari grup 4 kartu, seperti di desain
    const narrow = step.nodes.length <= 2;
    return (
      <div
        className={cn(
          "relative mx-auto mt-4 rounded-[1.8rem] px-4 pb-4 pt-4",
          narrow ? "w-[78%]" : "w-full",
          darkCard,
        )}
      >
        {/* Label berupa gambar (pill emas + bayangannya); gambar lebih lebar dari pill-nya */}
        <Image
          src={step.labelImage}
          alt={step.label}
          className={cn(
            "pointer-events-none absolute left-1/2 top-0 z-10 max-w-none -translate-x-1/2 -translate-y-1/2",
            step.labelClassName,
          )}
        />

        <div className="flex gap-2">
          {step.nodes.map((node) => (
            <NodeCard
              key={node.name}
              node={node}
              onSelect={onSelect}
              className="min-h-16 rounded-2xl tab:min-h-20"
              logoClassName={narrow ? "max-h-11" : "max-h-10 tab:max-h-14"}
            />
          ))}
        </div>
      </div>
    );
  }
  const node: EcosystemNode = {
    name: step.name,
    logo: step.image,
    title: step.title,
    description: step.description,
    logoOnDark: step.kind === "brand",
  };
  const tappable =
    "mx-auto cursor-pointer transition-transform active:scale-95";
  if (step.kind === "brand") {
    return (
      <button
        type="button"
        onClick={() => onSelect(node)}
        aria-haspopup="dialog"
        aria-label={`${step.name}, buka penjelasan`}
        className={cn(
          tappable,
          "flex w-fit items-center justify-center gap-2 rounded-2xl px-6 py-5",
          darkCard,
        )}
      >
        {/* Logo lengkap (tanda SG + tulisan), jadi tidak perlu teks terpisah */}
        <Image
          src={step.image}
          alt={step.name}
          className="h-9 w-auto shrink-0 tab:h-12"
        />
      </button>
    );
  }
  return (
    <button
      type="button"
      onClick={() => onSelect(node)}
      aria-haspopup="dialog"
      aria-label={`${step.name}, buka penjelasan`}
      className={cn(
        tappable,
        "flex w-fit items-center justify-center gap-3 rounded-2xl px-6 py-3.5",
        lightCard,
      )}
    >
      {step.image && (
        <Image
          src={step.image}
          alt=""
          className="-my-2 size-11 shrink-0 object-contain"
        />
      )}
      <span className="whitespace-nowrap text-lg font-bold tab:text-2xl">
        {step.name}
      </span>
    </button>
  );
}

export function EcosystemSlide() {
  // Animasi dikendalikan lewat state, sehingga tetap jalan di dalam AnimatePresence
  const rootRef = useRef<HTMLDivElement>(null);
  const shown = useReplayOnView(rootRef);
  const [selected, setSelected] = useState<EcosystemNode | null>(null);
  // Isi tetap ada selama animasi tutup, jadi simpan lembaga terakhir yang dibuka
  const lastSelected = useRef<EcosystemNode | null>(null);
  if (selected) lastSelected.current = selected;
  const detail = selected ?? lastSelected.current;

  return (
    <motion.div
      ref={rootRef}
      initial="hidden"
      animate={shown ? "shown" : "hidden"}
      className="relative pb-4 pt-4"
    >
      <ChapterIntro
        stacked
        label={slideMeta("ecosystem").category}
        lead={c.titleLead}
        highlight={c.titleHighlight}
        description={c.description}
      />

      <ol className="mt-8 flex w-full flex-col items-stretch tab:mt-12">
        {/* Urutan muncul: kotak, panah, kotak, panah, ... (panah punya animasi sendiri) */}
        {c.steps.map((step, i) => (
          <Fragment key={i}>
            {i > 0 && (
              <motion.li
                aria-hidden
                {...enter({ y: -14, scale: 0.6 }, 0.5 + (2 * i - 1) * 0.35, {
                  ...smooth,
                  duration: 0.6,
                })}
              >
                <FlowArrow />
              </motion.li>
            )}
            <motion.li
              {...enter({ y: 24 }, 0.5 + 2 * i * 0.35, {
                ...smooth,
                duration: 1.1,
              })}
            >
              <StepView step={step} onSelect={setSelected} />
            </motion.li>
          </Fragment>
        ))}
      </ol>

      <BottomSheet
        open={selected !== null}
        onClose={() => setSelected(null)}
        title={detail?.title ?? ""}
      >
        {detail && (
          <>
            {detail.logo && (
              <div
                className={cn(
                  "mb-4 grid place-items-center rounded-2xl border-2 p-4",
                  detail.logoOnDark
                    ? "border-[#b8892a] bg-linear-to-b from-[#6b5230] to-[#3a2d1a]"
                    : "border-[#f5d97a] bg-linear-to-b from-white to-[#f3ead8]",
                )}
              >
                <Image
                  src={detail.logo}
                  alt=""
                  className="max-h-16 max-w-full object-contain tab:max-h-24"
                />
              </div>
            )}
            <p className="text-t15 leading-relaxed text-white">
              {detail.description}
            </p>
          </>
        )}
      </BottomSheet>
    </motion.div>
  );
}
