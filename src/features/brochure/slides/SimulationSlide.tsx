import { useEffect, useRef, useState, type ReactNode } from "react";
import { motion } from "motion/react";
import { BottomSheet } from "@/components/ui/BottomSheet";
import { Image } from "@/components/ui/Image";
import { track } from "@/lib/analytics";
import { cn } from "@/lib/cn";
import {
  formatNumber,
  formatPrice,
  formatPriceEn,
  formatPriceInputEn,
  parseNumber,
  parsePriceEn,
} from "@/lib/format";
import { simulate, type Position } from "@/lib/simulation";
import { enter, useReplayOnView } from "../components/enter";
import {
  simulationProducts as products,
  simulationContent as c,
} from "../data/products";

const MAX_NIGHTS = 30;
/** Akun tanpa batas lot (maxOpenLot "∞"): dropdown lot dibatasi sebanyak ini kelipatan lot minimum */
const UNLIMITED_LOT_STEPS = 10;

const fieldBox =
  "flex h-[41px] items-center justify-between rounded-xl border border-[#a4c2d8] bg-white px-2.5 focus-within:border-rfb-action focus-within:ring-1 focus-within:ring-rfb-action";
const labelClass = "text-xs leading-[1.4] text-rfb-navy tab:text-base";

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
      <label className="flex flex-col gap-1.5">
        <span className={labelClass}>{label}</span>
        <span className={fieldBox}>
          <input
            className="w-full min-w-0 flex-1 bg-transparent text-[0.8rem] font-bold leading-[1.4] text-rfb-navy outline-none min-[380px]:text-[15px] tab:text-lg"
            inputMode="decimal"
            value={value}
            onChange={(e) => onChange(formatPriceInputEn(e.target.value))}
            onBlur={() => {
              if (Number.isFinite(parsed)) onChange(formatPriceEn(parsed));
            }}
          />
          <span className="flex shrink-0 items-center">
            {[
              { delta: -1, icon: "/images/rfb/ico-minus.svg", name: "Kurangi" },
              { delta: 1, icon: "/images/rfb/ico-plus.svg", name: "Tambah" },
            ].map(({ delta, icon, name }) => (
              // Area sentuh lebih besar dari ikon 18px (margin negatif menjaga tata letak)
              <button
                key={delta}
                type="button"
                aria-label={`${name} ${label}`}
                disabled={!Number.isFinite(parsed)}
                onClick={() => step(delta)}
                className="-mx-0.5 grid size-6 place-items-center disabled:opacity-40 min-[380px]:size-8"
              >
                <Image
                  src={icon}
                  alt=""
                  width={18}
                  height={18}
                  className="size-[18px]"
                />
              </button>
            ))}
          </span>
        </span>
      </label>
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
    <div className="relative flex min-w-0 flex-col gap-1.5">
      <div className="flex items-center gap-1.5">
        <label htmlFor={id} className={labelClass}>
          {label}
        </label>
        {extra}
      </div>
      <div className={cn(fieldBox, "relative p-0")}>
        <select
          id={id}
          value={value}
          onChange={(e) => onChange(Number(e.target.value))}
          className="size-full appearance-none rounded-xl bg-transparent pl-3 pr-9 text-[15px] font-bold text-rfb-navy outline-none tab:text-lg"
        >
          {options.map((option) => (
            <option key={option} value={option}>
              {formatNumber(option)}
            </option>
          ))}
        </select>
        <Image
          src="/images/rfb/ico-caret.svg"
          alt=""
          aria-hidden
          width={24}
          height={24}
          className="pointer-events-none absolute right-2 size-6"
        />
      </div>
    </div>
  );
}

export function SimulationSlide() {
  const product = products.find((item) => item.id === c.accountId) ?? products[0];
  const minLot = product.spec.lots;

  const [position, setPosition] = useState<Position>("BUY");
  const [entry, setEntry] = useState(formatPriceEn(c.defaultOpen));
  const [exit, setExit] = useState(formatPriceEn(c.defaultClose));
  const [lots, setLots] = useState(minLot);
  const [nights, setNights] = useState(0);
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

  const parsedMax = parseNumber(product.rows.maxOpenLot);
  // Batas lot terbuka; "∞"/"> 1" (tak terbatas) tidak bisa dibaca, jadi dibatasi UNLIMITED_LOT_STEPS kelipatan
  const maxLot = Number.isFinite(parsedMax)
    ? parsedMax
    : minLot * UNLIMITED_LOT_STEPS;
  // Pilihan lot kelipatan minimum sampai batas lot terbuka, tanpa sisa pecahan float
  const lotOptions = Array.from(
    { length: Math.max(1, Math.round(maxLot / minLot)) },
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

  // Animasi dikendalikan lewat state, sehingga tetap jalan di dalam AnimatePresence
  const rootRef = useRef<HTMLDivElement>(null);
  const shown = useReplayOnView(rootRef);

  const interact = () => track("simulation_interact");

  const [from, to] =
    position === "BUY" ? [entryValue, exitValue] : [exitValue, entryValue];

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
        <motion.span
          {...enter({ x: 80 }, 0.25)}
          className="block"
        >
          {c.titleHighlight}
        </motion.span>
      </h1>

      <motion.div {...enter({ y: 30 }, 0.4)}>
        <p className="mx-1 mt-5 flex items-start gap-2.5 rounded-[14px] border border-[#91fd8b]/80 bg-linear-to-b from-[#f8fff9] to-[#e2f7dc] px-3.5 py-3 text-xs leading-none text-[#b40000] tab:text-base">
          <Image
            src="/images/rfb/ico-risk-note.svg"
            alt=""
            width={21}
            height={21}
            className="size-[21px] shrink-0"
          />
          <span className="min-w-0 flex-1">{c.practiceNotice}</span>
        </p>
      </motion.div>

      <motion.div
        {...enter({ y: 40 }, 0.6)}
        className="mx-1 mt-5 flex flex-col items-stretch gap-2 rounded-[22px] border border-rfb-line/80 bg-linear-to-b from-[#fffdf8] to-[#dcedf7] px-2.5 py-[15px]"
      >
        {/* Akun yang disimulasikan */}
        <div className="mx-auto flex h-[42px] w-[134px] flex-col items-center justify-center rounded-[14px] border border-rfb-line/80 bg-linear-to-b from-[#f0f9ff] to-[#e3f0fa] p-[5px] text-[#262016] tab:h-14 tab:w-44">
          <span className="flex items-center gap-0.5">
            <Image
              src="/images/rfb/sim-akun.webp"
              alt=""
              width={40}
              height={34}
              className="h-[17px] w-5 object-contain"
            />
            <span className="text-[13px] font-bold leading-[0.98] tab:text-base">
              {c.productNames[product.id]}
            </span>
          </span>
          <span className="text-xs leading-[1.2] tab:text-sm">
            {c.productRanges[product.id]}
          </span>
        </div>

        {/* BUY / SELL */}
        <div
          role="group"
          aria-label="Arah posisi"
          className="mx-auto flex w-full max-w-[300px] items-center justify-between rounded-full border border-rfb-line/80 bg-[#e5eff7] p-1"
        >
          {(["BUY", "SELL"] as const).map((choice) => {
            const active = position === choice;
            const buy = choice === "BUY";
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
                  "flex min-h-11 w-[calc(50%-2px)] cursor-pointer items-center justify-center gap-[3px] rounded-[28px] border px-2.5 py-[5px] text-center leading-tight transition-colors",
                  active
                    ? buy
                      ? "border-[#72ffda] bg-[#01ae81] text-white"
                      : "border-[#ff9d92] bg-[#ff383c] text-white"
                    : "border-[#a4c8d8] bg-[#d8ebf3] text-rfb-navy",
                )}
              >
                {buy && (
                  <Image
                    src={
                      active
                        ? "/images/rfb/ico-up-right-white.svg"
                        : "/images/rfb/ico-up-right-navy.svg"
                    }
                    alt=""
                    width={14}
                    height={14}
                    className="size-3.5"
                  />
                )}
                <span className="flex flex-col items-center gap-px">
                  <span className="text-[13px] font-bold leading-[1.24] tab:text-base">
                    {choice}
                  </span>
                  <span className="text-[10px] leading-none tab:text-xs">
                    {buy ? c.buyHint : c.sellHint}
                  </span>
                </span>
                {!buy && (
                  <Image
                    src={
                      active
                        ? "/images/rfb/ico-up-right-white.svg"
                        : "/images/rfb/ico-up-right-navy.svg"
                    }
                    alt=""
                    width={14}
                    height={14}
                    className="size-3.5 -scale-y-100"
                  />
                )}
              </button>
            );
          })}
        </div>

        {/* Input */}
        <div className="grid grid-cols-2 gap-x-3 gap-y-2">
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
                  className="-m-2 grid size-8 place-items-center"
                >
                  <Image
                    src="/images/rfb/ico-info-navy.svg"
                    alt=""
                    width={13}
                    height={13}
                    className="size-[13px] -scale-y-100"
                  />
                </button>
                {nightsHint && (
                  <span
                    id="sim-nights-tip"
                    role="tooltip"
                    data-tip
                    className="absolute right-0 top-7 z-20 w-56 rounded-xl border border-rfb-line bg-white px-3 py-2 text-xs font-normal leading-relaxed text-rfb-navy shadow-[0_10px_24px_rgb(0_51_118/0.2)] tab:text-sm"
                  >
                    {c.rolloverHint}
                  </span>
                )}
              </>
            }
          />
        </div>

        {/* Hasil */}
        <div
          className="flex flex-col items-start gap-1.5 rounded-2xl border border-[#1779d4]/50 bg-linear-to-b from-[#cef2ff] to-[#c2eaf8] p-4"
          aria-live="polite"
        >
          <p className="text-[11px] font-bold uppercase leading-[1.2] text-rfb-crimson tab:text-sm">
            {c.grossLabel}
          </p>
          {result ? (
            <>
              <p
                className={cn(
                  "text-[clamp(1.6rem,8.7vw,2.125rem)] font-bold leading-none tracking-[-1px] tab:text-5xl",
                  result.grossPnl < 0 ? "text-rfb-crimson" : "text-rfb-navy",
                )}
              >
                {result.grossPnl > 0 ? "+ " : result.grossPnl < 0 ? "− " : ""}
                USD {formatPrice(Math.abs(result.grossPnl))}
              </p>
              <p className="text-xs leading-[1.4] tab:text-base">
                ({formatNumber(to)} − {formatNumber(from)}) ×{" "}
                {product.spec.ouncesPerLot} oz × {formatNumber(lots)} lot
              </p>
            </>
          ) : (
            <p className="text-sm text-rfb-crimson tab:text-lg">{c.invalid}</p>
          )}
          <p className="flex items-center gap-2 text-xs leading-none text-rfb-crimson tab:text-base">
            <Image
              src="/images/rfb/ico-info-red.svg"
              alt=""
              width={13}
              height={13}
              className="size-[13px] shrink-0 -scale-y-100"
            />
            {c.locked}
          </p>
        </div>
      </motion.div>

      <motion.div {...enter({ y: 20 }, 0.85)} className="mt-3">
        <button
          type="button"
          onClick={() => setMethodOpen(true)}
          className="mx-auto flex min-h-11 items-center gap-1.5 px-3 text-xs leading-[1.4] text-rfb-action tab:text-base"
        >
          <Image
            src="/images/rfb/ico-info-blue.svg"
            alt=""
            width={13}
            height={13}
            className="size-[13px] -scale-y-100"
          />
          {c.methodLink}
        </button>
      </motion.div>

      <BottomSheet
        open={methodOpen}
        onClose={() => setMethodOpen(false)}
        title={c.methodLink}
      >
        {/* Kotak biru seperti panel "Cara Perhitungan" di desain */}
        <div className="rounded-2xl border border-[#1779d4]/50 bg-linear-to-b from-[#cef2ff] to-[#c2eaf8] p-4">
          <p className="text-t15 leading-relaxed text-rfb-navy">{c.methodGross}</p>
          <p className="mt-3 text-sm leading-relaxed text-[#b40000]">
            {c.methodNote}
          </p>
        </div>
      </BottomSheet>
    </motion.div>
  );
}
