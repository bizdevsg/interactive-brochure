import { useRef, useState } from "react";
import { motion } from "motion/react";
import { TriangleAlert } from "lucide-react";
import { cn } from "@/lib/cn";
import { ChapterIntro } from "../components/ChapterIntro";
import { enter, useReplayOnView } from "../components/enter";
import {
  comparisonRows,
  products,
  productsContent as c,
} from "../data/products";
import { slideMeta } from "../data/slides";
import type { ProductId } from "../types/brochure";

export function ProductsSlide() {
  const [selected, setSelected] = useState<ProductId>("mini");

  // Animasi dikendalikan lewat state, sehingga tetap jalan di dalam AnimatePresence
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
        label={slideMeta("products").category}
        lead={c.titleLead}
        highlight={c.titleHighlight}
        description=""
        stacked
      />

      {/* Tiga kartu akun sejajar; mengetuk kartu menyorot kolomnya di tabel */}
      <div className="mt-5 fit:mt-4 grid grid-cols-3 gap-2.5">
        {products.map((product, i) => {
          const active = selected === product.id;
          return (
            <motion.div
              key={product.id}
              {...enter({ y: 40, scale: 0.9 }, 0.4 + i * 0.1, {
                type: "spring",
                stiffness: 200,
                damping: 20,
              })}
              className="min-w-0"
            >
              <button
                type="button"
                aria-pressed={active}
                onClick={() => setSelected(product.id)}
                className={cn(
                  "flex h-full w-full flex-col items-center rounded-[1.25rem] border border-gold/60 bg-linear-to-b from-[#1c1810] to-[#0d0b07] px-1.5 py-3 fit:py-2.5 text-center transition-[box-shadow,transform] active:scale-95",
                  active &&
                    "ring-1 ring-gold shadow-[0_0_20px_rgb(240_177_0/0.35)]",
                )}
              >
                <span className="text-t17 font-bold leading-tight text-white tab:text-2xl">
                  {product.card.name}
                </span>
                <span className="mt-1.5 text-t10 font-bold leading-tight text-muted tab:text-xs">
                  {c.minOpeningLabel}
                </span>
                <span className="mt-0.5 whitespace-nowrap space-x-5 text-[clamp(1.05rem,5.2vw,1.4rem)] font-bold leading-tight text-[#f2c94c] tab:text-3xl">
                  {product.card.opening}
                  <sup className="text-xs tab:text-base text-red-500">*</sup>
                </span>
                <span className="mt-1.5 text-t11 leading-tight text-white tab:text-base">
                  {product.card.unit}
                </span>
              </button>
            </motion.div>
          );
        })}
      </div>

      <motion.div
        {...enter({ y: 40 }, 0.7)}
        className="mt-5 fit:mt-4 overflow-hidden rounded-[1.25rem] border border-gold/60 bg-[#13100a]"
      >
        <table className="w-full table-fixed text-left">
          <thead>
            <tr className="bg-gold text-[#131313] text-shadow-none">
              <th
                scope="col"
                className="py-3.5 pl-3.5 pr-1 text-md font-bold uppercase tab:text-base"
              >
                {c.parameterLabel}
              </th>

              {products.map((product) => (
                <th
                  key={product.id}
                  scope="col"
                  className="px-0.5 py-3.5 text-center text-md font-bold uppercase tab:text-base"
                >
                  {product.shortName}
                </th>
              ))}
            </tr>
          </thead>

          <tbody>
            {comparisonRows.map((row, i) => (
              <motion.tr
                key={row.key}
                {...enter({}, 0.9 + i * 0.07, { duration: 0.4 })}
                className="border-t border-gold/15"
              >
                <th
                  scope="row"
                  className="py-3 fit:py-2 pl-3.5 pr-1 text-t13 font-normal leading-snug text-white tab:text-base"
                >
                  {row.label}
                </th>

                {products.map((product) => (
                  <td
                    key={product.id}
                    className={cn(
                      "px-0.5 py-3 fit:py-2 text-center text-t13 font-bold text-white transition-colors tab:text-lg",
                      selected === product.id && "bg-gold/10 text-[#f2c94c]",
                    )}
                  >
                    {product.rows[row.key]}
                  </td>
                ))}
              </motion.tr>
            ))}
          </tbody>
        </table>
      </motion.div>

      {/* Catatan emas penuh dengan ikon peringatan, teks gelap agar kontras terbaca */}
      <motion.div {...enter({ y: 30 }, 1.5)}>
        <div className="mt-4 flex items-start gap-1 rounded-2xl bg-gold/30 border border-yellow-500 backdrop-blur-2xl p-4 text-t13 font-medium leading-relaxed text-white tab:text-base">
          <span className="tab:text-lg">*</span>
          <p>{c.note}</p>
        </div>
      </motion.div>
    </motion.div>
  );
}
