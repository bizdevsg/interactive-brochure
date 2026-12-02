import { useRef, useState } from "react";
import { motion } from "motion/react";
import { Check, ChevronRight } from "lucide-react";
import { BottomSheet } from "@/components/ui/BottomSheet";
import { GoldButton } from "@/components/ui/GoldButton";
import { Image } from "@/components/ui/Image";
import { officialLinks } from "@/config/site";
import { track } from "@/lib/analytics";
import { useBrochure } from "../components/BrochureContext";
import { ChapterIntro } from "../components/ChapterIntro";
import { enter, useReplayOnView } from "../components/enter";
import { quizContent as c } from "../data/content";
import { slideMeta } from "../data/slides";

const cardStyle =
  "rounded-[1.25rem] border border-gold/50 bg-[radial-gradient(ellipse_at_top_left,#2b2008,#120e05_60%)]";

/** Tombol toko di popup QR; alamatnya mengikuti config/site.ts */
const stores = [
  {
    id: "android",
    alt: "Unduh di Google Play",
    image: "/images/gp-button.webp",
    height: 79,
  },
  {
    id: "ios",
    alt: "Unduh di App Store",
    image: "/images/as-button.webp",
    height: 78,
  },
].flatMap((store) => {
  const href = officialLinks.find((link) => link.id === store.id)?.href;
  return href ? [{ ...store, href }] : [];
});

export function QuizSlide() {
  const { checked, toggleChecked } = useBrochure();
  const [qrOpen, setQrOpen] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);
  const shown = useReplayOnView(rootRef);

  const total = c.items.length;
  const done = c.items.filter((item) => checked.includes(item.id)).length;

  return (
    <motion.div
      ref={rootRef}
      initial="hidden"
      animate={shown ? "shown" : "hidden"}
      className="relative pb-4 pt-4"
    >
      <div className="relative">
        <ChapterIntro
          label={slideMeta("quiz").category}
          lead={c.titleLead}
          highlight={c.titleHighlight}
          description={c.description}
          // Ruang kanan disisakan untuk gambar clipboard
          descriptionClassName="pr-32"
          // Di kolom lebar judul tidak boleh sampai ke area gambar (di HP sudah pecah dua baris)
          titleClassName="min-[480px]:pr-36"
        />
        <motion.div
          {...enter({ x: 60, scale: 0.8 }, 0.4)}
          className="pointer-events-none absolute -bottom-7.5 -right-3.5 z-10 w-36 tab:-bottom-8 tab:w-36"
        >
          <Image
            src="/images/slide-8/clipboard.webp"
            alt=""
            width={512}
            height={481}
            className="h-auto w-full"
            priority
          />
        </motion.div>
      </div>

      <motion.div
        {...enter({ y: 30 }, 0.5)}
        className={`${cardStyle} mt-6 px-3.5 pb-3 pt-3 tab:mt-8 tab:px-8 tab:pb-7 tab:pt-7`}
      >
        <div className="flex items-center justify-between gap-3 text-t13 font-bold tab:text-xl">
          <span id="readiness-label" className="text-white">
            {c.progressLabel}
          </span>
          <span className="text-gold" aria-live="polite">
            {done} / {total}
          </span>
        </div>
        <div
          role="progressbar"
          aria-labelledby="readiness-label"
          aria-valuemin={0}
          aria-valuemax={total}
          aria-valuenow={done}
          className="mt-2 h-2.5 overflow-hidden rounded-full bg-white/20"
        >
          <div
            className="h-full rounded-full bg-linear-to-r from-[#ffe000] to-[#ff9d00] transition-[width] duration-500 motion-reduce:transition-none"
            style={{ width: `${(done / total) * 100}%` }}
          />
        </div>
      </motion.div>

      <ul className="mt-5 space-y-4 tab:mt-6 tab:grid tab:grid-cols-2 tab:gap-5 tab:space-y-0">
        {c.items.map((item, i) => (
          <motion.li
            key={item.id}
            {...enter({ y: 30 }, 0.62 + i * 0.12)}
            className="tab:last:odd:col-span-2"
          >
            <label
              className={`${cardStyle} flex cursor-pointer h-full items-center gap-4 py-3 pl-6.5 pr-3 transition-transform active:scale-[0.98] tab:py-8 tab:pl-8 tab:pr-6`}
            >
              <input
                type="checkbox"
                checked={checked.includes(item.id)}
                onChange={() => {
                  track("quiz_answer", { item: item.id });
                  toggleChecked(item.id);
                }}
                className="peer sr-only"
              />
              {/* Kotak centang buatan; input aslinya tetap bisa dipakai lewat keyboard */}
              <span
                aria-hidden
                className="grid size-4.5 shrink-0 place-items-center rounded border tab:size-6 border-gold/60 peer-checked:border-gold peer-checked:bg-gold peer-checked:[&>svg]:opacity-100 peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-gold"
              >
                <Check
                  strokeWidth={4}
                  className="size-3.5 text-ink opacity-0 transition-opacity"
                />
              </span>
              <span className="min-w-0 flex-1">
                <span className="block text-t13 font-bold leading-tight text-white tab:text-xl">
                  {item.title}
                </span>
                <span className="mt-1 block text-xs leading-tight text-muted tab:mt-2 tab:text-lg">
                  {item.body}
                </span>
              </span>
            </label>
          </motion.li>
        ))}
      </ul>

      <motion.div {...enter({ y: 30 }, 1)} className="mt-5 tab:mx-auto tab:mt-8 tab:max-w-md">
        <GoldButton
          className="min-h-11! w-full text-sm! tab:min-h-16! tab:text-xl!"
          aria-haspopup="dialog"
          onClick={() => setQrOpen(true)}
        >
          <Image
            src="/images/slide-8/icon-button.webp"
            alt=""
            className="size-6"
          />
          {c.demoCta}
          <ChevronRight aria-hidden className="size-4" />
        </GoldButton>
      </motion.div>

      <BottomSheet
        open={qrOpen}
        onClose={() => setQrOpen(false)}
        title={c.qrTitle}
      >
        {/* Latar putih memberi tepi kosong yang dibutuhkan kamera untuk memindai */}
        <div className="mx-auto w-fit rounded-xl bg-white p-3.5">
          {/* pixelated: kotak QR tetap tajam saat diperbesar */}
          <Image
            src="/images/qr-code.webp"
            alt={c.qrAlt}
            width={220}
            height={220}
            className="size-55 [image-rendering:pixelated]"
          />
        </div>
        <p className="mt-4 text-center text-t13 leading-relaxed text-muted">
          {c.qrDescription}
        </p>
        {/* Di HP, QR di layar sendiri sulit dipindai: tombol toko jadi jalan utamanya */}
        <ul className="mx-auto mt-5 grid max-w-xs grid-cols-2 gap-3">
          {stores.map(({ id, alt, image, height, href }) => (
            <li key={id}>
              <a
                href={href}
                target="_blank"
                rel="noopener noreferrer"
                className="block transition-transform active:scale-95"
              >
                <Image
                  src={image}
                  alt={alt}
                  width={256}
                  height={height}
                  className="h-auto w-full"
                />
              </a>
            </li>
          ))}
        </ul>
      </BottomSheet>
    </motion.div>
  );
}
