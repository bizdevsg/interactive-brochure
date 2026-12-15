import { useRef } from "react";
import { motion } from "motion/react";
import { enter, useReplayOnView } from "../components/enter";
import {
  comparisonRows,
  products,
  productsContent as c,
} from "../data/products";

/** Akun yang ditampilkan: desain hanya memuat akun Standard. */
const product = products.find((p) => p.id === c.featuredId) ?? products[0];

export function ProductsSlide() {
  // Animasi dikendalikan lewat state, sehingga tetap jalan di dalam AnimatePresence
  const rootRef = useRef<HTMLDivElement>(null);
  const shown = useReplayOnView(rootRef);

  return (
    <motion.div
      ref={rootRef}
      initial="hidden"
      animate={shown ? "shown" : "hidden"}
      className="relative pb-4 pt-5 text-black text-shadow-none"
    >
      <h1 className="px-1 text-[clamp(1.7rem,8.7vw,2.125rem)] font-bold leading-[1.08] tracking-[-0.6px] tab:text-5xl">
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

      {/* Kartu akun */}
      <motion.div
        {...enter({ y: 40, scale: 0.9 }, 0.4, {
          type: "spring",
          stiffness: 200,
          damping: 20,
        })}
        className="mt-5 flex justify-center"
      >
        <div className="flex w-[174px] flex-col items-center rounded-2xl border border-[#91fd8b]/80 bg-linear-to-b from-[#f8fff9] to-[#e2f7dc] px-2 py-[5px] text-center tab:w-60">
          <span className="text-[15px] font-bold leading-[1.24] tab:text-xl">
            {product.card.name}
          </span>
          <span className="-mt-px text-[9px] font-bold leading-[1.2] text-[#b40000] tab:text-xs">
            {c.minOpeningLabel}
          </span>
          <span className="-mt-px text-xl font-bold leading-[1.18] tracking-[-0.3px] tab:text-3xl">
            {product.card.opening}*
          </span>
          <span className="text-[10px] leading-[1.4] tab:text-sm">
            {c.lotNote}
          </span>
        </div>
      </motion.div>

      {/* Tabel parameter */}
      <motion.div
        {...enter({ y: 40 }, 0.7)}
        className="mx-1 mt-5 overflow-hidden rounded-[18px] border border-[#91fd8b]/80 bg-linear-to-b from-[#f8fff9] to-[#dff7dc]"
      >
        <table className="w-full table-fixed text-left">
          <thead>
            <tr className="border-b border-[#c9ebc9] bg-[#caf9c4]">
              <th
                scope="col"
                className="px-4 py-[11px] text-sm font-bold uppercase leading-[1.2] tab:text-base"
              >
                {c.parameterLabel}
              </th>
              <th
                scope="col"
                className="w-[42%] py-[11px] text-sm font-bold uppercase leading-[1.2] tab:text-base"
              >
                <span className="block w-[65px] text-center tab:w-24">
                  {product.shortName}
                </span>
              </th>
            </tr>
          </thead>

          <tbody>
            {comparisonRows.map((row, i) => (
              <motion.tr
                key={row.key}
                {...enter({}, 0.9 + i * 0.07, { duration: 0.4 })}
                className="border-b border-[#c9ebc9] last:border-b-0"
              >
                <th
                  scope="row"
                  className="h-10 px-4 py-2 text-[13px] font-normal leading-[1.4] tab:text-base"
                >
                  {row.label}
                </th>
                <td className="py-2 text-[13px] font-bold leading-[1.4] tab:text-lg">
                  <span className="block w-[54px] text-center tab:w-24">
                    {product.rows[row.key]}
                  </span>
                </td>
              </motion.tr>
            ))}
          </tbody>
        </table>
      </motion.div>

      <motion.div {...enter({ y: 30 }, 1.5)}>
        <p className="mx-1 mt-5 whitespace-pre-line rounded-[14px] border border-[#91fd8b]/80 bg-[#20d417]/[0.07] px-3.5 py-3 text-xs leading-none tab:text-base tab:leading-snug">
          {c.note}
        </p>
      </motion.div>
    </motion.div>
  );
}
