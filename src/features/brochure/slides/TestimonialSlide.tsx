import { useRef, useState } from "react";
import { UserRound } from "lucide-react";
import { motion } from "motion/react";
import { BottomSheet } from "@/components/ui/BottomSheet";
import { Image } from "@/components/ui/Image";
import { DeckCarousel } from "../components/DeckCarousel";
import { useDynamicContent } from "../components/DynamicContent";
import { enter, useReplayOnView } from "../components/enter";
import { testimonialContent as c } from "../data/content";

type Testimonial = ReturnType<typeof useDynamicContent>["testimonials"][number];

function CardFace({ entry }: { entry: Testimonial }) {
  return (
    <>
      {entry.photo ? (
        <Image src={entry.photo} alt="" fill className="object-cover" />
      ) : (
        // Pengganti selama foto belum tersedia
        <span className="absolute inset-0 flex items-start justify-center bg-[radial-gradient(ellipse_at_50%_30%,#3b6fb0,#193d6c_55%,#0c1f2d)] pt-[22%]">
          <UserRound
            aria-hidden
            className="size-2/5 text-white/35"
            strokeWidth={1.25}
          />
        </span>
      )}
      {/* Gradasi biru tua di separuh bawah kartu, pengganti elips blur di Figma */}
      <span
        aria-hidden
        className="absolute inset-x-0 bottom-0 h-[62%] bg-linear-to-t from-[#0c1f2d]/95 via-[#14304f]/80 to-transparent"
      />
      <span className="absolute inset-x-0 bottom-0 flex flex-col items-center px-[13%] pb-[7%] text-[clamp(0.6rem,3.1vw,0.75rem)] tab:text-lg text-white text-shadow-none">
        {/* Tanda kutip hanya menjorokkan baris pertama, seperti di Figma */}
        <span className="block w-full text-left leading-[1.05] tracking-[0.1px]">
          <span
            aria-hidden
            className="float-left -mt-[0.04em] mr-[0.08em] h-[0.31em] font-serif text-[3.4em] font-bold leading-[0.8] text-[#006eff]"
          >
            “
          </span>
          <span>{entry.quote}”</span>
        </span>
        <span
          aria-hidden
          className="mt-[0.5em] h-px w-[70%] bg-linear-to-r from-transparent via-white/80 to-transparent"
        />
        <span className="mt-[0.35em] block text-center leading-tight">
          {entry.name}
        </span>
        <span className="block text-center text-[0.75em] leading-tight">
          {entry.role}
        </span>
      </span>
    </>
  );
}

export function TestimonialSlide() {
  const { testimonials } = useDynamicContent();
  const [opened, setOpened] = useState<Testimonial | null>(null);
  const [detailsOpen, setDetailsOpen] = useState(false);

  const rootRef = useRef<HTMLDivElement>(null);
  const shown = useReplayOnView(rootRef);

  return (
    <motion.div
      ref={rootRef}
      initial="hidden"
      animate={shown ? "shown" : "hidden"}
      className="relative pb-4 pt-5"
    >
      <h1 className="px-1 text-[clamp(1.7rem,8.7vw,2.125rem)] font-bold leading-[1.08] tracking-[-0.6px] text-black text-shadow-none tab:text-5xl">
        <motion.span {...enter({ x: -80 }, 0.15)} className="block">
          {c.titleLead}
        </motion.span>
        <motion.span {...enter({ x: 80 }, 0.25)} className="block">
          {c.titleMiddle} {c.titleHighlight}
        </motion.span>
      </h1>

      {testimonials.length === 0 ? (
        <p className="mt-10 text-center text-sm text-rfb-navy/70">{c.empty}</p>
      ) : (
      <DeckCarousel
        items={testimonials}
        delay={0.5}
        label={c.carouselLabel}
        previousLabel={c.previous}
        nextLabel={c.next}
        cardLabel={(entry) => `${c.details}: ${entry.name}`}
        dotLabel={(entry, i) => `${c.carouselLabel} ${i + 1}: ${entry.name}`}
        live={(entry) => `${entry.name}, ${entry.role}: ${entry.quote}`}
        renderFace={(entry) => <CardFace entry={entry} />}
        onOpen={(entry) => {
          setOpened(entry);
          setDetailsOpen(true);
        }}
        className="mt-6"
        // Kartu depan 155 x 229 di Figma (±46% lebar, rasio 2:3). Tinggi dibatasi sisa layar:
        // header + judul ±210px, titik navigasi dan blok penutup ±200px, jarak di atas navigasi ±72px.
        cardClassName="aspect-2/3 w-[min(46%,9.7rem,calc((100dvh-30rem-var(--safe-top))*2/3))] tab:w-[min(46%,18rem,calc((100dvh-32rem-var(--safe-top))*2/3))]"
      />
      )}

      <div className="mt-2 flex items-center justify-between gap-2 text-rfb-navy text-shadow-none">
        <motion.div {...enter({ x: -60 }, 0.75)} className="min-w-0 flex-1">
          <h2 className="text-2xl font-bold leading-[1.08] tracking-[-0.6px] tab:text-3xl">
            {c.closingLead}
            <span className="block text-[#b40000]">{c.closingHighlight}</span>
          </h2>
          <p className="mt-[5px] text-[15px] leading-[1.06] tab:text-lg">
            {c.closingBody}
          </p>
        </motion.div>
        <motion.div
          {...enter({ x: 60, scale: 0.7 }, 0.85)}
          className="shrink-0"
        >
          <Image
            src={c.closingImage}
            alt=""
            width={480}
            height={331}
            className="h-auto w-[clamp(6.5rem,36vw,9rem)] rotate-[7.8deg] tab:w-48"
          />
        </motion.div>
      </div>

      <BottomSheet
        open={detailsOpen}
        onClose={() => setDetailsOpen(false)}
        title={opened?.name ?? ""}
      >
        {opened && (
          <>
            <p className="text-sm font-bold italic leading-relaxed text-rfb-navy">
              “{opened.quote}”
            </p>
            <p className="mt-2 text-xs text-rfb-navy/70">
              {opened.name} · {opened.role}
            </p>
          </>
        )}
      </BottomSheet>
    </motion.div>
  );
}
