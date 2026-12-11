import { useEffect, useRef, useState, type ReactNode } from "react";
import { motion, useAnimationControls } from "motion/react";
import {
  ArrowDownRight,
  ArrowUpRight,
  Calculator,
  Check,
  ChevronDown,
  Gem,
  ChevronRight,
  Info,
  Minus,
  Plus,
} from "lucide-react";
import { Badge } from "@/components/ui/Badge";
import { BottomSheet } from "@/components/ui/BottomSheet";
import { Image } from "@/components/ui/Image";
import { track } from "@/lib/analytics";
import { cn } from "@/lib/cn";
import {
  formatNumber,
  formatNumberEn,
  formatPriceEn,
  formatPriceInputEn,
  parseNumber,
  parsePriceEn,
} from "@/lib/format";
import { simulate, type Position } from "@/lib/simulation";
import { ChapterIntro, ChapterNote } from "../components/ChapterIntro";
import { enter, useReplayOnView } from "../components/enter";
import {
  simulationProducts as products,
  simulationContent as c,
  productsContent,
} from "../data/products";
import { slideMeta } from "../data/slides";
import type { ProductId } from "../types/brochure";

const DEFAULT_ENTRY = 0;
const DEFAULT_EXIT = 0;
const MAX_NIGHTS = 30;
/** Akun tanpa batas lot (maxOpenLot "∞"): dropdown lot dibatasi sebanyak ini kelipatan lot minimum */
const UNLIMITED_LOT_STEPS = 10;

const fieldClass =
  "mt-2 flex h-11 items-center rounded-2xl border border-gold/25 bg-black/60 focus-within:border-gold";

/** Kolom harga: bisa diketik, atau digeser 1 USD dengan tombol − dan +. */
function PriceField({
  label,
  value,
  onChange,
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
}) {
  const parsed = parsePriceEn(value);
  const step = (delta: number) => {
    const nextValue = Math.round((parsed + delta) * 100) / 100;
    if (nextValue > 0) onChange(formatPriceEn(nextValue));
  };

  return (
    <div className="min-w-0">
      <label className="block text-t13 text-white tab:text-base">
        {label}
        <span className={cn(fieldClass, "pl-3 pr-1")}>
          <input
            className="w-full min-w-0 flex-1 bg-transparent text-sm font-bold text-white outline-none tab:text-lg"
            inputMode="decimal"
            value={value}
            onChange={(e) => onChange(formatPriceInputEn(e.target.value))}
            onBlur={() => {
              if (Number.isFinite(parsed)) onChange(formatPriceEn(parsed));
            }}
          />
          {[
            { delta: -1, Icon: Minus, name: "Kurangi" },
            { delta: 1, Icon: Plus, name: "Tambah" },
          ].map(({ delta, Icon, name }) => (
            // Area sentuh setinggi kolom; lingkaran yang terlihat lebih kecil
            <button
              key={delta}
              type="button"
              aria-label={`${name} ${label}`}
              disabled={!Number.isFinite(parsed)}
              onClick={() => step(delta)}
              className="grid h-11 w-8 shrink-0 place-items-center disabled:opacity-40"
            >
              <span className="grid size-5 place-items-center rounded-full bg-gold text-black tab:size-7">
                <Icon
                  aria-hidden
                  className="size-3.5 tab:size-5"
                  strokeWidth={3}
                />
              </span>
            </button>
          ))}
        </span>
      </label>
    </div>
  );
}

/**
 * Pilihan jenis akun: tiga kartu sejajar (Mikro, Mini, Standard). Kartu terpilih bergaris emas
 * dengan tanda centang, sehingga pilihan tidak hanya dibedakan lewat warna.
 */
function AccountSelect({
  value,
  onChange,
}: {
  value: ProductId;
  onChange: (id: ProductId) => void;
}) {
  return (
    <div className="min-w-0">
      <span
        id="sim-account-label"
        className="block text-t13 text-white tab:text-base"
      >
        {c.accountLabel}
      </span>
      <div
        role="group"
        aria-labelledby="sim-account-label"
        className="mt-2 grid grid-cols-3 gap-2"
      >
        {products.map((item) => {
          const active = item.id === value;
          const image = c.productImages[item.id];
          return (
            <button
              key={item.id}
              type="button"
              aria-pressed={active}
              onClick={() => onChange(item.id)}
              className={cn(
                "relative flex min-h-11 min-w-0 items-center justify-center gap-1.5 rounded-xl border bg-linear-to-b from-[#2a1f08] to-[#0d0a04] px-1.5 py-2 text-left transition-[border-color,box-shadow,transform] active:scale-[0.97]",
                active
                  ? "border-gold shadow-[0_0_10px_rgb(240_177_0/0.35)]"
                  : "border-gold/25",
              )}
            >
              {item.comingSoon && (
                <Badge
                  tone="soon"
                  // Dua baris ("Segera / Hadir") menumpang di sudut kanan atas, sesuai desain
                  className="absolute -right-2 -top-4 z-10 w-min justify-center whitespace-normal rounded-full border border-black px-4 py-1 text-center text-t10 tab:text-xs"
                >
                  {productsContent.comingSoon}
                </Badge>
              )}
              <div className="flex items-center justify-between w-full">
                <div className="flex items-center gap-2">
                  {image ? (
                    <Image
                      src={image}
                      alt=""
                      className="size-6 shrink-0 object-contain tab:size-8"
                    />
                  ) : (
                    <Gem
                      aria-hidden
                      className="size-5 shrink-0 text-gold tab:size-7"
                    />
                  )}
                  <span className="min-w-0 leading-tight">
                    <span className="flex items-center gap-1 text-t11 font-bold text-white tab:text-sm">
                      <span className="truncate">
                        {c.productNames[item.id]}
                      </span>
                    </span>
                    <span className="block whitespace-nowrap text-t10 text-white/90 tab:text-xs">
                      {c.productRanges[item.id]}
                    </span>
                  </span>
                </div>

                {active && (
                  <span className="grid size-3.5 shrink-0 place-items-center rounded-full bg-gold text-black">
                    <Check aria-hidden className="size-2.5" strokeWidth={4} />
                  </span>
                )}
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
}

function SelectField({
  id,
  label,
  extra,
  value,
  options,
  onChange,
}: {
  id: string;
  label: string;
  extra?: ReactNode;
  value: number;
  options: number[];
  onChange: (value: number) => void;
}) {
  return (
    <div className="relative min-w-0">
      <div className="flex items-center gap-1.5">
        <label htmlFor={id} className="text-t13 text-white tab:text-base">
          {label}
        </label>
        {extra}
      </div>
      <div className={cn(fieldClass, "relative")}>
        <select
          id={id}
          value={value}
          onChange={(e) => onChange(Number(e.target.value))}
          className="size-full appearance-none rounded-2xl bg-transparent pl-3 pr-9 text-sm font-bold text-white outline-none tab:text-lg"
        >
          {options.map((option) => (
            <option key={option} value={option} className="bg-surface">
              {formatNumber(option)}
            </option>
          ))}
        </select>
        <ChevronDown
          aria-hidden
          className="pointer-events-none absolute right-3 size-4 text-white tab:size-5"
        />
      </div>
    </div>
  );
}

export function SimulationSlide() {
  const [productId, setProductId] = useState<ProductId>("mini");
  const [position, setPosition] = useState<Position>("BUY");
  const [entry, setEntry] = useState(formatPriceEn(DEFAULT_ENTRY));
  const [exit, setExit] = useState(formatPriceEn(DEFAULT_EXIT));
  const [lots, setLots] = useState(
    () => products.find((item) => item.id === "mini")!.spec.lots,
  );
  const [nights, setNights] = useState(1);
  const [nightsHint, setNightsHint] = useState(false);
  const [methodOpen, setMethodOpen] = useState(false);

  // Tooltip rollover: tutup dengan ketuk di luar atau Esc
  useEffect(() => {
    if (!nightsHint) return;
    const close = (e: PointerEvent) => {
      if (!(e.target as Element).closest("[data-tip]")) setNightsHint(false);
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setNightsHint(false);
    };
    document.addEventListener("pointerdown", close);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("pointerdown", close);
      document.removeEventListener("keydown", onKey);
    };
  }, [nightsHint]);

  const product = products.find((item) => item.id === productId)!;
  const minLot = product.spec.lots;
  const parsedMax = parseNumber(product.rows.maxOpenLot);
  // Batas lot terbuka; "∞" (tak terbatas) tidak bisa dibaca, jadi dibatasi UNLIMITED_LOT_STEPS kelipatan
  const maxLot = Number.isFinite(parsedMax)
    ? parsedMax
    : minLot * UNLIMITED_LOT_STEPS;
  // Pilihan lot kelipatan minimum sampai batas lot terbuka, tanpa sisa pecahan float
  const lotOptions = Array.from(
    { length: Math.round(maxLot / minLot) },
    (_, i) => Math.round((i + 1) * minLot * 100) / 100,
  );

  const entryValue = parsePriceEn(entry);
  const exitValue = parsePriceEn(exit);
  const result = simulate({
    spec: { ...product.spec, lots },
    position,
    entryPrice: entryValue,
    priceMove: exitValue - entryValue,
  });

  const rootRef = useRef<HTMLDivElement>(null);
  const shown = useReplayOnView(rootRef);
  const resultRef = useRef<HTMLDivElement>(null);
  const resultPulse = useAnimationControls();

  const interact = () => track("simulation_interact");

  // Hasil selalu diperbarui langsung; tombol ini merapikan angka dan menyorot hasil
  const showResult = () => {
    interact();
    if (Number.isFinite(entryValue)) setEntry(formatPriceEn(entryValue));
    if (Number.isFinite(exitValue)) setExit(formatPriceEn(exitValue));
    resultRef.current?.scrollIntoView({ block: "center", behavior: "smooth" });
    resultPulse.start({
      scale: [1, 1.04, 1],
      transition: { duration: 0.5, delay: 0.2 },
    });
  };

  const applyScenario = (move: number) => {
    interact();
    if (Number.isFinite(entryValue) && entryValue + move > 0) {
      setExit(formatPriceEn(entryValue + move));
    }
  };

  const [from, to] =
    position === "BUY" ? [entryValue, exitValue] : [exitValue, entryValue];

  return (
    <motion.div
      ref={rootRef}
      initial="hidden"
      animate={shown ? "shown" : "hidden"}
      className="relative pb-4 pt-4"
    >
      <ChapterIntro
        label={slideMeta("simulation").category}
        lead={c.titleLead}
        highlight={c.titleHighlight}
        description={c.practiceDescription}
      />

      <ChapterNote delay={0.5}>{c.practiceNotice}</ChapterNote>

      <motion.div
        {...enter({ y: 40 }, 0.65)}
        className="mt-5 rounded-[1.5rem] border border-gold bg-linear-to-b from-[#1b1710] to-[#0b0906] p-4"
      >
        {/* Tablet: kiri = pengaturan, kanan = hasil (dua kolom agar tidak terlalu tinggi) */}
        <div>
          {/* Pilihan akun (dropdown) */}
          <AccountSelect
            value={productId}
            onChange={(id) => {
              interact();
              track("product_select", { product: id });
              setProductId(id);
              setLots(products.find((item) => item.id === id)!.spec.lots);
            }}
          />

          {/* BUY / SELL */}
          <div className="mt-3.5 grid grid-cols-2 gap-2 rounded-full border border-gold bg-[#131313] p-1">
            {(["BUY", "SELL"] as const).map((choice) => {
              const active = position === choice;
              const Arrow = choice === "BUY" ? ArrowUpRight : ArrowDownRight;
              return (
                <button
                  key={choice}
                  type="button"
                  aria-pressed={active}
                  onClick={() => {
                    interact();
                    setPosition(choice);
                  }}
                  className={cn(
                    "flex min-h-11 min-w-0 items-center gap-2 rounded-full border p-2 text-center text-white leading-tight transition-colors cursor-pointer",
                    active
                      ? choice === "BUY"
                        ? "border-emerald-700 bg-[#153529]"
                        : "border-red-800 bg-[#351919]"
                      : "border-[#333333] bg-black/10",
                  )}
                >
                  <div
                    className={cn(
                      "rounded-full p-1",
                      active
                        ? choice === "BUY"
                          ? "border-emerald-700 bg-emerald-500"
                          : "border-red-800 bg-red-500"
                        : "border-[#333333] bg-black/50",
                    )}
                  >
                    {(choice === "SELL" || choice === "BUY") && (
                      <Arrow
                        aria-hidden
                        className="size-5 shrink-0 tab:size-6"
                        strokeWidth={3}
                      />
                    )}
                  </div>

                  <div className="flex flex-col items-start gap-0">
                    <p className="m-0 p-0 text-sm font-bold leading-none tab:text-lg tab:leading-none">
                      {choice}
                    </p>
                    <p className="m-0 mt-0.5 p-0 text-t11 leading-none tab:text-xs tab:leading-none">
                      {choice === "BUY" ? c.buyHint : c.sellHint}
                    </p>
                  </div>
                </button>
              );
            })}
          </div>

          {/* Input */}
          <div className="mt-3.5 grid grid-cols-2 gap-3">
            <PriceField label={c.openLabel} value={entry} onChange={setEntry} />
            <PriceField label={c.closeLabel} value={exit} onChange={setExit} />
            <SelectField
              id="sim-lot"
              label={c.lotLabel}
              value={lots}
              options={lotOptions}
              onChange={(value) => {
                interact();
                setLots(value);
              }}
            />
            <SelectField
              id="sim-nights"
              label={c.rolloverLabel}
              value={nights}
              options={Array.from({ length: MAX_NIGHTS + 1 }, (_, i) => i)}
              onChange={setNights}
              extra={
                <>
                  <button
                    type="button"
                    data-tip
                    aria-expanded={nightsHint}
                    aria-describedby={nightsHint ? "sim-nights-tip" : undefined}
                    aria-label={`Penjelasan ${c.rolloverLabel}`}
                    onClick={() => setNightsHint((open) => !open)}
                    // Margin negatif: area sentuh lebih besar tanpa menggeser tata letak
                    className="-m-2 grid size-8 place-items-center text-muted"
                  >
                    <Info aria-hidden className="size-3.5" />
                  </button>
                  {nightsHint && (
                    <span
                      id="sim-nights-tip"
                      role="tooltip"
                      data-tip
                      className="absolute right-0 top-7 z-20 w-56 rounded-xl border border-gold/50 bg-[#1b1409] px-3 py-2 text-xs font-normal leading-relaxed text-white shadow-[0_10px_24px_rgb(0_0_0/0.7)] tab:text-sm"
                    >
                      {c.rolloverHint}
                    </span>
                  )}
                </>
              }
            />
          </div>
        </div>

        {/* Skenario cepat: harga tutup dihitung dari harga buka */}
        {/* <div className="mt-3.5 flex flex-wrap items-center gap-2">
          <span className="text-t13 font-bold text-white">
            {c.scenarioLabel}
          </span>
          {c.scenarios.map(({ move, label }) => (
            <button
              key={move}
              type="button"
              aria-pressed={Math.abs(exitValue - entryValue - move) < 0.001}
              onClick={() => applyScenario(move)}
              className={cn(
                "min-h-9 rounded-full border px-3.5 text-t13 font-bold text-white transition-transform active:scale-95 aria-pressed:ring-1",
                move > 0
                  ? "border-emerald-500 bg-emerald-950/70 ring-emerald-400"
                  : "border-red-400 bg-red-950/60 ring-red-300",
              )}
            >
              {label}
            </button>
          ))}
        </div> */}

        {/* Hasil */}
        <motion.div
          ref={resultRef}
          animate={resultPulse}
          className="mt-3.5 rounded-2xl border border-gold/50 bg-linear-to-b from-[#2a1f08] to-[#14100a] p-4"
          aria-live="polite"
        >
          <p className="text-lg font-bold tracking-wide text-gold tab:text-sm uppercase">
            {c.grossLabel}
          </p>
          {result ? (
            <>
              <p
                className={cn(
                  "mt-1 text-[clamp(1.6rem,8vw,2rem)] font-bold leading-tight tab:text-5xl",
                  result.grossPnl < 0 ? "text-red-400" : "text-[#f2c94c]",
                )}
              >
                {result.grossPnl > 0 ? "+ " : result.grossPnl < 0 ? "− " : ""}
                USD {formatPriceEn(Math.abs(result.grossPnl))}
              </p>
              <p className="mt-1 text-xs text-muted tab:text-base">
                ({formatNumberEn(to)} − {formatNumberEn(from)}) ×{" "}
                {product.spec.ouncesPerLot} oz × {formatNumber(lots)} lot
              </p>
            </>
          ) : (
            <p className="mt-2 text-sm text-red-300 tab:text-lg">{c.invalid}</p>
          )}
          <p className="mt-3 flex items-center gap-2.5 text-t13 leading-snug text-white tab:text-base">
            <Info
              aria-hidden
              className="size-4 shrink-0 text-gold tab:size-5"
            />
            {c.locked}
          </p>
        </motion.div>
      </motion.div>

      <motion.div {...enter({ y: 20 }, 0.85)} className="mt-5">
        {/* <button
          type="button"
          onClick={showResult}
          className="flex min-h-12 w-full items-center justify-center gap-3 rounded-full bg-linear-to-b from-[#ffe680] to-[#fbbc1f] text-t15 font-bold text-black transition-transform active:scale-95"
        >
          <Calculator aria-hidden className="size-5" />
          {c.calculate}
          <ChevronRight aria-hidden className="size-4" strokeWidth={3} />
        </button> */}
        <button
          type="button"
          onClick={() => setMethodOpen(true)}
          className="mx-auto mt-1 flex min-h-11 items-center gap-1.5 px-3 text-t13 text-gold tab:text-base"
        >
          <Info aria-hidden className="size-4" />
          {c.methodLink}
        </button>
      </motion.div>

      <BottomSheet
        open={methodOpen}
        onClose={() => setMethodOpen(false)}
        title={c.methodLink}
      >
        <p className="text-t15 leading-relaxed text-white">{c.methodGross}</p>
        <p className="mt-3 text-sm leading-relaxed text-muted">
          {c.methodNote}
        </p>
      </BottomSheet>
    </motion.div>
  );
}
