import { useRef, useState } from "react";
import { motion } from "motion/react";
import { cn } from "@/lib/cn";
import { ChapterIntro, ChapterNote } from "../components/ChapterIntro";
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

  // Tabel hanya menampilkan produk yang sedang dipilih pada kartu di atasnya
  const selectedProduct = products.find((p) => p.id === selected)!;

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
        description={c.description}
      />

      {/* Tablet: kartu akun ditumpuk di kiri, tabel di kanan (lebih rendah, memakai lebar layar) */}
      <div className="tab:mt-8 tab:grid tab:grid-cols-[2fr_3fr] tab:items-start tab:gap-8">
        <div className="mt-5 fit:mt-4 grid grid-cols-2 gap-2.5 tab:mt-0 tab:grid-cols-1 tab:gap-4">
          {products.map((product, i) => {
            const active = selected === product.id;
            return (
              // Kartu baris atas masuk dari sisinya masing-masing; Standard (lebar penuh) naik dari bawah
              <motion.div
                key={product.id}
                {...enter(
                  product.id === "reguler"
                    ? { y: 40, scale: 0.9 }
                    : { x: i === 0 ? -80 : 80, scale: 0.9 },
                  0.5 + i * 0.1,
                  { type: "spring", stiffness: 200, damping: 20 },
                )}
                className={cn(
                  "min-w-0",
                  // Tablet: tiga kartu sejajar, jadi Standard tidak perlu selebar penuh
                  product.id === "reguler" && "col-span-2 tab:col-span-1",
                )}
              >
                <button
                  type="button"
                  aria-pressed={product.comingSoon ? undefined : active}
                  disabled={product.comingSoon}
                  onClick={() => setSelected(product.id)}
                  className={cn(
                    "flex h-full w-full flex-col items-start rounded-[1.25rem] border border-gold/50 px-3.5 py-3.5 fit:py-2.5 text-left transition-[box-shadow,transform] active:scale-95 tab:rounded-3xl tab:px-6 tab:py-5",
                    // Kartu terpilih dibedakan dengan bingkai tebal dan cahaya
                    active &&
                      "ring-1 ring-gold shadow-[0_0_20px_rgb(240_177_0/0.35)]",
                    // Belum tersedia: bingkai putus-putus dan tidak bereaksi saat diketuk
                    product.comingSoon &&
                      "border-dashed border-gold/50 active:scale-100",
                  )}
                >
                  <span
                    className={cn(
                      "text-t17 font-bold leading-tight tab:text-2xl",
                      product.comingSoon ? "text-muted" : "text-white",
                    )}
                  >
                    {product.name}
                  </span>
                  <span className="mt-2 text-t10 font-bold text-muted/70 tab:mt-4 tab:text-xs">
                    {c.minOpeningLabel}
                  </span>
                  <span className="mt-1 whitespace-nowrap text-[clamp(1.15rem,6vw,1.45rem)] font-bold leading-tight text-[#f2c94c] tab:text-3xl">
                    {product.comingSoon ? c.comingSoon : product.minOpening}
                    {!product.comingSoon && (
                      <sup className="ml-0.5 text-sm text-red-500">*</sup>
                    )}
                  </span>
                  {product.minOpeningIdr && (
                    <span className="mt-1 text-t13 font-bold text-muted tab:text-base">
                      {product.minOpeningIdr}
                    </span>
                  )}
                  {(product.comingSoon || product.unitRange) && (
                    <span className="mt-2 text-t13 text-muted tab:text-base">
                      {c.unitLabel}{" "}
                      {product.comingSoon ? c.comingSoon : product.unitRange}
                    </span>
                  )}
                  {/* {!product.verified && (
                  <span className="mt-2 rounded-full border border-gold/40 px-2 text-t9 font-bold leading-4 tracking-wider text-gold/80">
                    {c.tempBadge}
                  </span>
                )} */}
                </button>
              </motion.div>
            );
          })}
        </div>

        <motion.div
          {...enter({ y: 40 }, 0.75)}
          className="mt-5 fit:mt-4 overflow-hidden rounded-[1.25rem] border border-gold/40 bg-linear-to-b from-[#1c1810] to-[#0d0b07] tab:mt-0 tab:rounded-3xl"
        >
          <table className="w-full table-fixed text-left">
            {/* Judul emas tipis menggantikan bar kuning solid; nama akun yang dipilih */}
            <caption className="px-4 pb-2.5 pt-3.5 text-left fit:pt-3 tab:px-6 tab:pt-5">
              <motion.span
                key={selectedProduct.id}
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ duration: 0.2 }}
                className="block text-t13 font-bold uppercase tracking-[0.14em] text-gold tab:text-base"
              >
                {selectedProduct.name}
              </motion.span>
              <span
                aria-hidden
                className="mt-2.5 block h-px w-full bg-linear-to-r from-gold/70 via-gold/25 to-transparent"
              />
            </caption>
            {/* Header kolom tetap ada untuk pembaca layar, tidak ditampilkan */}
            <thead className="sr-only">
              <tr>
                <th scope="col">{c.parameterLabel}</th>
                <th scope="col">{selectedProduct.shortName}</th>
              </tr>
            </thead>
            <tbody>
              {comparisonRows.map((row, i) => (
                <motion.tr
                  key={row.key}
                  {...enter({}, 0.95 + i * 0.07, { duration: 0.4 })}
                  className="border-t border-gold/10 first:border-t-0"
                >
                  <th
                    scope="row"
                    className="py-3 fit:py-2 pl-4 pr-2 text-t13 font-normal leading-snug text-muted tab:py-4 tab:pl-6 tab:text-base"
                  >
                    {row.label}
                  </th>
                  <td
                    className={cn(
                      "py-3 fit:py-2 pr-4 text-right text-sm font-bold text-[#f2c94c] tab:py-4 tab:pr-6 tab:text-lg",
                      selectedProduct.comingSoon && "text-gold",
                    )}
                  >
                    {/* key mengganti elemen saat tab berubah, sehingga nilai baru memudar masuk */}
                    <motion.span
                      key={selectedProduct.id}
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      transition={{ duration: 0.2 }}
                      className="inline-block"
                    >
                      {selectedProduct.comingSoon
                        ? c.comingSoon
                        : selectedProduct.rows[row.key]}
                    </motion.span>
                  </td>
                </motion.tr>
              ))}
            </tbody>
          </table>
        </motion.div>
      </div>

      <ChapterNote delay={1.5}>
        <span aria-hidden className="mr-1 font-bold text-red-500">
          *
        </span>
        {c.note}
      </ChapterNote>
    </motion.div>
  );
}
