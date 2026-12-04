import { useRef, useState } from "react";
import { motion } from "motion/react";
import { Check, Circle } from "lucide-react";
import { BottomSheet } from "@/components/ui/BottomSheet";
import { GoldButton } from "@/components/ui/GoldButton";
import { Image } from "@/components/ui/Image";
import { ebookUrl, officialLinks } from "@/config/site";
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
  const [qrOpen, setQrOpen] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);
  const shown = useReplayOnView(rootRef);

  const total = c.items.length;
  const done = c.items.filter((item) => checked.includes(item.id)).length;
  const allYes = done === total;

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
          className="pointer-events-none absolute -bottom-7.5 -right-3.5 z-10 w-36"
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
        className={`${cardStyle} mt-6 px-3.5 pb-3 pt-3`}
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

      <ul className="mt-4 space-y-3">
        {c.items.map((item, i) => {
          const yes = checked.includes(item.id);
          const no = notYet.includes(item.id);
          return (
            <motion.li key={item.id} {...enter({ y: 30 }, 0.62 + i * 0.12)}>
              <div
                role="group"
                aria-label={item.question}
                className={`${cardStyle} flex items-center gap-2.5 px-3 py-3`}
              >
                <span className="grid size-6 shrink-0 place-items-center rounded-md bg-gold text-xs font-extrabold text-black tab:text-base">
                  {i + 1}
                </span>
                <span
                  aria-hidden
                  className="min-h-full w-px shrink-0 self-stretch bg-gold/40"
                />
                <p className="min-w-0 flex-1 text-xs font-semibold leading-snug text-white tab:text-base">
                  {item.question}
                </p>
                <div className="flex shrink-0 gap-1.5">
                  <button
                    type="button"
                    aria-pressed={yes}
                    onClick={() => answer(item.id, true)}
                    className={`flex h-7 items-center gap-1 rounded-full border px-2 text-t11 font-bold transition-transform active:scale-95 tab:text-base ${
                      yes
                        ? "border-gold bg-gold text-black"
                        : "border-white/40 text-white/80"
                    }`}
                  >
                    <Check aria-hidden strokeWidth={4} className="size-3" />
                    {c.yes}
                  </button>
                  <button
                    type="button"
                    aria-pressed={no}
                    onClick={() => answer(item.id, false)}
                    className={`flex h-7 items-center gap-1 rounded-full border px-2 text-t11 font-bold transition-transform active:scale-95 tab:text-base ${
                      no
                        ? "border-gold bg-gold text-black"
                        : "border-white/40 text-white/80"
                    }`}
                  >
                    <Circle aria-hidden strokeWidth={4} className="size-3" />
                    {c.no}
                  </button>
                </div>
              </div>
            </motion.li>
          );
        })}
      </ul>

      <motion.div {...enter({ y: 30 }, 1)} className="mt-5">
        <GoldButton
          className="min-h-11! w-full text-sm! tab:text-xl!"
          aria-haspopup="dialog"
          disabled={!allYes}
          aria-describedby={allYes ? undefined : "demo-locked"}
          onClick={() => setQrOpen(true)}
        >
          {c.demoCta}
        </GoldButton>
        <a
          href={ebookUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="mx-auto mt-5 flex min-h-11 w-fit items-center text-xs text-white underline underline-offset-2 tab:text-base"
        >
          {c.learnFirst}
        </a>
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
