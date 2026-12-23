import { Fragment, useRef, useState } from "react";
import { motion } from "motion/react";
import { BottomSheet } from "@/components/ui/BottomSheet";
import { ExternalLink, ShieldCheck } from "lucide-react";
import { Image } from "@/components/ui/Image";
import { cn } from "@/lib/cn";
import { ChapterIntro, ChapterNote } from "../components/ChapterIntro";
import { enter, smooth, useReplayOnView } from "../components/enter";
import {
  ecosystemContent as c,
  legalContent as legal,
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

/** Bagian kepala + sedikit batang dari arrow-2 (tanpa peregangan), supaya panah pendek dan tebal. */
const ARROW_CROP = 0.58;
function SolidArrow({
  length,
  rotate,
  className,
}: {
  /** Panjang panah dalam rem (searah ujung panah). */
  length: number;
  rotate: number;
  className: string;
}) {
  const imageWidth = length / ARROW_CROP;
  return (
    <div aria-hidden className={cn("relative shrink-0", className)}>
      <div
        className="absolute left-1/2 top-1/2 overflow-hidden drop-shadow-[0_0_6px_rgb(240_177_0/0.7)]"
        style={{
          width: `${length}rem`,
          height: `${(imageWidth * 81) / 271}rem`,
          transform: `translate(-50%, -50%) rotate(${rotate}deg)`,
        }}
      >
        <Image
          src="/images/slide-1/arrow-2.webp"
          alt=""
          className="block max-w-none"
          style={{
            width: `${imageWidth}rem`,
            marginLeft: `${length - imageWidth}rem`,
          }}
        />
      </div>
    </div>
  );
}

/** Panah tebal penghubung antar langkah (menghadap bawah). */
function FlowArrow() {
  return (
    <SolidArrow
      length={2.3}
      rotate={90}
      className="mx-auto my-0.5 h-[2.3rem] w-8"
    />
  );
}

/** Panah penuh dari Nasabah dan panah putus-putus menuju Rekening Terpisah. */
function SplitArrows() {
  return (
    <div className="relative h-14 w-full">
      <div className="absolute left-[32%] top-0 -translate-x-1/2">
        <SolidArrow length={2.8} rotate={-45} className="h-14 w-14" />
      </div>
      <div
        aria-hidden
        className="absolute left-[68%] top-0 flex h-14 w-14 -translate-x-1/2 items-center justify-center"
      >
        <Image
          src="/images/slide-1/arrow-1.webp"
          alt=""
          className="w-14 max-w-none rotate-45 drop-shadow-[0_0_6px_rgb(240_177_0/0.7)]"
        />
      </div>
    </div>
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
          "relative mx-auto mt-3 fit:mt-5 rounded-[1.4rem] px-2.5 pb-2.5 pt-4",
          narrow ? "w-[72%]" : "w-[88%]",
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

        <div className="flex gap-1.5">
          {step.nodes.map((node) => (
            <NodeCard
              key={node.name}
              node={node}
              onSelect={onSelect}
              className="min-h-[3.25rem] rounded-xl px-1.5 py-1.5"
              logoClassName={
                narrow ? "max-h-9 tab:max-h-11" : "max-h-8 tab:max-h-10"
              }
            />
          ))}
        </div>
      </div>
    );
  }
  if (step.kind === "parties") {
    return (
      <div className="flex items-center justify-center gap-[16%]">
        {step.parties.map((party) => (
          <button
            key={party.name}
            type="button"
            onClick={() =>
              onSelect({
                name: party.name,
                logo: party.image,
                title: party.title,
                description: party.description,
              })
            }
            aria-haspopup="dialog"
            aria-label={`${party.name}, buka penjelasan`}
            className={cn(
              "flex w-full cursor-pointer items-center justify-center gap-3 rounded-xl p-2 shadow-[0_0_14px_rgb(240_177_0/0.5)] transition-transform active:scale-95",
              lightCard,
            )}
          >
            {party.image && (
              <Image
                src={party.image}
                alt=""
                className="size-10 shrink-0 object-contain"
              />
            )}

            <span className="text-left text-t13 font-bold leading-tight tab:text-lg">
              {party.name}
            </span>
          </button>
        ))}
      </div>
    );
  }
  const node: EcosystemNode = {
    name: step.name,
    logo: step.image,
    title: step.title,
    description: step.description,
    logoOnDark: true,
    legal: true,
  };
  return (
    <button
      type="button"
      onClick={() => onSelect(node)}
      aria-haspopup="dialog"
      aria-label={`${step.name}, buka penjelasan dan legalitas`}
      className={cn(
        "mx-auto flex w-[44%] min-w-[9.5rem] cursor-pointer flex-col items-center justify-center gap-1 rounded-2xl px-3 pb-2 pt-3 transition-transform active:scale-95",
        darkCard,
      )}
    >
      {/* Logo lengkap (tanda SG + tulisan), jadi tidak perlu teks terpisah */}
      <Image
        src={step.image}
        alt={step.name}
        className="h-7 w-auto max-w-full shrink-0 tab:h-9"
      />
      <span
        aria-hidden
        className="flex items-center gap-1 text-[0.625rem] font-semibold text-gold tab:text-xs"
      >
        <ShieldCheck className="size-3 tab:size-3.5" />
        {legal.hint}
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
      className="relative isolate min-h-[calc(100dvh-10rem-var(--safe-bottom))] pb-4 pt-4"
    >
      {/* Latar dekoratif: menara di belakang diagram, dipudarkan agar teks tetap terbaca */}
      <Image
        src="/images/slide-1/bg-menara.webp"
        alt=""
        aria-hidden
        width={800}
        height={800}
        loading="eager"
        className="pointer-events-none absolute -bottom-25 -right-[12%] -z-10 w-[112%] max-w-none select-none opacity-35"
      />
      <ChapterIntro
        stacked
        label={slideMeta("ecosystem").category}
        lead={c.titleLead}
        highlight={c.titleHighlight}
        description={c.description}
      />

      <ol className="mt-6 flex w-full flex-col items-stretch">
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
                {step.kind === "parties" ? <SplitArrows /> : <FlowArrow />}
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
            {detail.legal && (
              <section aria-labelledby="legal-title" className="mt-5">
                <h3
                  id="legal-title"
                  className="flex items-center gap-2 text-base font-bold text-gold"
                >
                  <ShieldCheck aria-hidden className="size-5" />
                  {legal.title}
                </h3>
                <p className="mt-1 text-sm leading-snug text-muted">
                  {legal.summary}
                </p>
                <dl className="mt-2 divide-y divide-border">
                  {legal.items.map((item) => (
                    <div key={item.label} className="py-2.5">
                      <dt className="text-xs text-muted">{item.label}</dt>
                      <dd className="mt-0.5 break-all text-sm font-semibold text-white">
                        {item.number}
                      </dd>
                    </div>
                  ))}
                </dl>
                <a
                  href={legal.sourceUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mt-4 flex min-h-11 items-center justify-center gap-1.5 rounded-full border border-gold/60 text-sm font-semibold text-gold"
                >
                  {legal.sourceLabel}
                  <ExternalLink aria-hidden className="size-4" />
                </a>
              </section>
            )}
          </>
        )}
      </BottomSheet>
    </motion.div>
  );
}
