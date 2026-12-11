import { useRef, useState, type ReactNode } from "react";
import { motion } from "motion/react";
import { BottomSheet } from "@/components/ui/BottomSheet";
import { Image } from "@/components/ui/Image";
import { cn } from "@/lib/cn";
import { enter, smooth, useReplayOnView } from "../components/enter";
import {
  ecosystemContent as c,
  type EcosystemNode,
  type EcosystemStep,
} from "../data/content";

/** Kotak logo/ikon putih kebiruan (pill) pada diagram. */
const pill =
  "border border-bpf-line/80 bg-linear-to-t from-white to-[#cae0ed] shadow-[0_0_25px_-5px_rgb(217_155_22/0.2)] text-shadow-none";
/** Kotak pembungkus satu tingkat (regulator, infrastruktur). */
const levelBox =
  "relative rounded-[15px] border border-bpf-line/80 bg-linear-to-t from-[#cef0f9] via-[#f0faff] via-50% to-[#bae2f3] text-shadow-none";

type Group = Extract<EcosystemStep, { kind: "group" }>;
type Brand = Extract<EcosystemStep, { kind: "brand" }>;
type Parties = Extract<EcosystemStep, { kind: "parties" }>;

function FlowArrow() {
  return (
    <Image
      src="/images/bpf/arrow-down.svg"
      alt=""
      aria-hidden
      width={18}
      height={24}
      className="mx-auto my-0.5 h-6 w-[18px]"
    />
  );
}

/** Label pill biru di tepi atas kotak tingkat. */
function LevelLabel({ children }: { children: ReactNode }) {
  return (
    <span className="absolute left-1/2 top-0 z-10 -translate-x-1/2 -translate-y-1/2 whitespace-nowrap rounded-full bg-linear-to-b from-[#96dbfd] via-[#29b4e6] via-45% to-[#1087c2] px-4 py-0.5 text-[11px] font-bold leading-[1.25] text-bpf-navy shadow-[inset_0_1px_1px_#fffbee] drop-shadow-[0_3px_1.65px_rgb(20_132_180/0.5)] tab:text-sm">
      {children}
    </span>
  );
}

/** Logo lembaga; diketuk untuk membuka penjelasan. */
function NodeCard({
  node,
  onSelect,
  className,
}: {
  node: EcosystemNode;
  onSelect: (node: EcosystemNode) => void;
  className?: string;
}) {
  return (
    <button
      type="button"
      onClick={() => onSelect(node)}
      aria-haspopup="dialog"
      aria-label={`${node.name}, buka penjelasan`}
      className={cn(
        "grid h-[43px] min-w-0 flex-1 cursor-pointer place-items-center rounded-xl p-1.5 text-center text-t13 font-bold leading-tight text-bpf-navy transition-transform active:scale-95 tab:h-14 tab:text-base",
        pill,
        className,
      )}
    >
      {node.logo ? (
        <Image
          src={node.logo}
          alt={node.name}
          className="max-h-[27px] max-w-full object-contain tab:max-h-9"
        />
      ) : (
        node.name
      )}
    </button>
  );
}

function GroupView({
  step,
  onSelect,
}: {
  step: Group;
  onSelect: (node: EcosystemNode) => void;
}) {
  // Grup 2 kartu lebih sempit dari grup 3 kartu, seperti di desain
  const narrow = step.nodes.length <= 2;
  return (
    <div
      className={cn(
        levelBox,
        "mx-auto mt-4 flex gap-[5px] px-2.5 pb-3 pt-4",
        narrow ? "w-[78%] gap-2.5" : "w-full",
      )}
    >
      <LevelLabel>{step.label}</LevelLabel>
      {step.nodes.map((node) => (
        <NodeCard key={node.name} node={node} onSelect={onSelect} />
      ))}
    </div>
  );
}

function BrandView({
  step,
  onSelect,
}: {
  step: Brand;
  onSelect: (node: EcosystemNode) => void;
}) {
  const node: EcosystemNode = {
    name: step.name,
    logo: step.image,
    title: step.title,
    description: step.description,
  };
  return (
    <button
      type="button"
      onClick={() => onSelect(node)}
      aria-haspopup="dialog"
      aria-label={`${step.name}, buka penjelasan`}
      className={cn(
        "mx-auto flex cursor-pointer items-center justify-center rounded-xl border border-bpf-line/80 bg-[#d5e9f1] px-[11px] py-1.5 shadow-[0_0_25px_-5px_rgb(217_155_22/0.2)] transition-transform active:scale-95 text-shadow-none",
      )}
    >
      <Image
        src={step.image}
        alt={step.name}
        width={700}
        height={143}
        className="h-auto w-[8.75rem] tab:w-48"
      />
    </button>
  );
}

/** Panah Nasabah menuju pialang (tebal) dan panah putus-putus dari pialang ke rekening terpisah. */
function SplitArrows() {
  return (
    <div aria-hidden className="relative mx-auto h-11 w-full max-w-[330px]">
      <div className="absolute left-[26%] top-1 flex h-[46px] w-[37px] -translate-x-1/2 items-center justify-center">
        <Image
          src="/images/bpf/arrow-diag.svg"
          alt=""
          width={18}
          height={42}
          className="h-[42px] w-[18px] max-w-none -rotate-[149.88deg]"
        />
      </div>
      <div className="absolute left-[72%] top-1 flex h-9 w-[30px] -translate-x-1/2 items-center justify-center">
        <Image
          src="/images/bpf/line-dashed.svg"
          alt=""
          width={48}
          height={12}
          className="h-[11.5px] w-[47px] max-w-none rotate-[50.19deg]"
        />
      </div>
    </div>
  );
}

function PartiesView({
  step,
  onSelect,
}: {
  step: Parties;
  onSelect: (node: EcosystemNode) => void;
}) {
  return (
    <div className="mx-auto flex w-[83%] max-w-[274px] items-center justify-between tab:max-w-md">
      {step.parties.map((party, i) => (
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
            // min-w (bukan w): di HP ukurannya sama seperti desain, di tablet/desktop kotak ikut melebar mengikuti teks yang lebih besar
            "flex cursor-pointer items-center justify-between gap-1.5 rounded-xl px-[11px] py-1.5 transition-transform active:scale-95",
            i === 0 ? "min-w-[105px]" : "min-w-[98px] p-1.5",
            pill,
          )}
        >
          {party.image && (
            <Image
              src={party.image}
              alt=""
              className="max-h-7 w-auto shrink-0 object-contain"
            />
          )}
          <span className="text-center text-[13px] font-bold leading-[12.5px] text-black tab:text-base tab:leading-tight">
            {party.name}
          </span>
        </button>
      ))}
    </div>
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

  const groups = c.steps.filter((s): s is Group => s.kind === "group");
  const brand = c.steps.find((s): s is Brand => s.kind === "brand");
  const parties = c.steps.find((s): s is Parties => s.kind === "parties");

  // Urutan muncul dari atas ke bawah; tiap blok masuk sedikit setelah sebelumnya
  const blocks: ReactNode[] = [
    ...groups.flatMap((g, i) => [
      i > 0 ? <FlowArrow key={`a${i}`} /> : null,
      <GroupView key={g.label} step={g} onSelect={setSelected} />,
    ]),
    groups.length > 0 && brand ? <FlowArrow key="a-brand" /> : null,
    brand ? <BrandView key="brand" step={brand} onSelect={setSelected} /> : null,
    parties ? <SplitArrows key="split" /> : null,
    parties ? (
      <PartiesView key="parties" step={parties} onSelect={setSelected} />
    ) : null,
  ].filter(Boolean);

  return (
    <motion.div
      ref={rootRef}
      initial="hidden"
      animate={shown ? "shown" : "hidden"}
      className="relative isolate min-h-[calc(100dvh-10rem-var(--safe-bottom))] pb-4 pt-5"
    >
      <h1 className="px-1 text-[clamp(1.7rem,8.7vw,2.125rem)] font-bold leading-[1.08] tracking-[-0.6px] text-bpf-navy text-shadow-none tab:text-5xl">
        <motion.span {...enter({ x: -80 }, 0.15)} className="inline-block">
          {c.titleLead}{" "}
        </motion.span>
        <motion.span
          {...enter({ x: 80 }, 0.25)}
          className="inline-block text-bpf-red"
        >
          {c.titleHighlight}
        </motion.span>
      </h1>

      <div className="mx-auto mt-5 w-full max-w-[330px] tab:max-w-md">
        {blocks.map((block, i) => (
          <motion.div
            key={i}
            {...enter({ y: 24 }, 0.4 + i * 0.3, { ...smooth, duration: 0.9 })}
          >
            {block}
          </motion.div>
        ))}
      </div>

      <BottomSheet
        open={selected !== null}
        onClose={() => setSelected(null)}
        title={detail?.title ?? ""}
      >
        {detail && (
          <>
            {detail.logo && (
              <div className="mb-4 grid place-items-center rounded-2xl border-2 border-bpf-line bg-linear-to-b from-white to-[#cae0ed] p-4">
                <Image
                  src={detail.logo}
                  alt=""
                  className="max-h-16 max-w-full object-contain tab:max-h-24"
                />
              </div>
            )}
            <p className="text-t15 leading-relaxed text-bpf-navy">
              {detail.description}
            </p>
          </>
        )}
      </BottomSheet>
    </motion.div>
  );
}
