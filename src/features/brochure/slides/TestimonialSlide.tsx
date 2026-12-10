import { useRef, useState } from "react";
import { UserRound } from "lucide-react";
import { motion } from "motion/react";
import { BottomSheet } from "@/components/ui/BottomSheet";
import { Image } from "@/components/ui/Image";
import { DeckCarousel } from "../components/DeckCarousel";
import { enter, useReplayOnView } from "../components/enter";
import { testimonialContent as c } from "../data/content";
import { slideMeta } from "../data/slides";

type Testimonial = (typeof c.items)[number];

function CardFace({ entry }: { entry: Testimonial }) {
  return (
    <>
      {entry.photo ? (
        <Image src={entry.photo} alt="" fill className="object-cover" />
      ) : (
        // Pengganti selama foto belum tersedia
        <span className="absolute inset-0 flex items-start justify-center bg-[radial-gradient(ellipse_at_50%_30%,#7a5a24,#2c2010_55%,#0d0b07)] pt-[22%]">
          <UserRound
            aria-hidden
            className="size-2/5 text-white/35"
            strokeWidth={1.25}
          />
        </span>
      )}
      <span className="absolute inset-x-0 bottom-0 flex flex-col bg-linear-to-t from-yellow-900/90 via-[#2a1e07]/95 to-transparent px-2.5 sm:px-5 pb-2.5 pt-10">
        <span className="block text-center leading-snug text-xs text-white sm:text-lg">
          <span
            aria-hidden
            className="mr-1 inline-block align-[-0.25em] text-3xl font-bold leading-[0] text-gold"
          >
            “
          </span>
          {entry.quote}”
        </span>
        <span
          aria-hidden
          className="mx-auto mt-2 h-px w-2/4 bg-linear-to-r from-transparent via-[#ffd75e] to-transparent"
        />
        <span className="mt-1.5 block text-center text-xs font-bold text-white sm:text-2xl">
          {entry.name}
        </span>
        <span className="block text-center text-t10 text-white/80 sm:text-base">
          {entry.role}
        </span>
      </span>
    </>
  );
}

export function TestimonialSlide() {
  const [opened, setOpened] = useState<Testimonial>(c.items[0]);
  const [detailsOpen, setDetailsOpen] = useState(false);

  const rootRef = useRef<HTMLDivElement>(null);
  const shown = useReplayOnView(rootRef);

  return (
    <motion.div
      ref={rootRef}
      initial="hidden"
      animate={shown ? "shown" : "hidden"}
      className="relative pb-4 pt-4"
    >
      {/* <motion.div
        {...enter({ x: -40 }, 0.05)}
        className="flex items-center gap-2.5 text-xs font-bold tracking-wide text-gold"
      >
        <span aria-hidden className="h-0.5 w-3 rounded-full bg-gold" />
        {slideMeta("testimonial").category}
      </motion.div> */}
      <h1 className="mt-3 text-[clamp(1.7rem,8.4vw,2.15rem)] font-bold leading-[1.15] tab:text-5xl">
        <motion.span {...enter({ x: -80 }, 0.15)} className="block">
          {c.titleLead}
        </motion.span>
        <motion.span {...enter({ x: 80 }, 0.25)} className="block">
          {c.titleMiddle} <span className="text-gold">{c.titleHighlight}</span>
        </motion.span>
      </h1>
      {/* <motion.p
        {...enter({ y: 20 }, 0.35)}
        className="mt-3 text-base leading-relaxed text-muted"
      >
        {c.description}
      </motion.p> */}

      <DeckCarousel
        items={c.items}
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
        // Disamakan dengan slide Video: kartu diberi mt-5 agar tidak menempel ke judul,
        // dan margin bawah minimum 1,25rem agar tidak menempel ke blok penutup.
        // Tinggi kartu = 100dvh dikurangi semua yang ada di atas dan bawahnya:
        // header + judul ±330px, blok penutup ±123px, jarak di atas navigasi 72px,
        // jarak atas dan bawah kartu 2 x 1,25rem, dan cadangan = 24,75rem. Lebar dibatasi 70%;
        // kartu samping tetap mengintip ±50px. Di layar tinggi, batas lebar inilah yang menentukan.
        // Sisa tinggi layar (100dvh dikurangi 24,75rem di luar kartu dan 23,25rem tinggi kartu = 48rem)
        // dibagi rata di atas dan di bawah carousel, supaya tampil di tengah dan bawahnya tidak kosong.
        // Tablet (fit:): kartu diperbesar sampai 22rem (tinggi 33rem). Blok penutup di tablet
        // lebih tinggi, jadi cadangan 25,75rem; sisa tinggi layar = 100dvh - 25,75rem - 33rem = 58,75rem.
        className="mt-[max(0px,calc((100dvh-48rem)/2.2))] mb-[max(1.25rem,calc((100dvh-48rem)/2.2))] fit:mt-[max(0px,calc((100dvh-58.75rem)/2.2))] fit:mb-[max(1.25rem,calc((100dvh-58.75rem)/2.2))]"
        cardClassName="aspect-2/3 w-[min(70%,15.5rem,calc((100dvh-24.75rem-var(--safe-top))*2/3))] fit:w-[min(70%,22rem,calc((100dvh-25.75rem-var(--safe-top))*2/3))] mt-5"
      />

      <div className="mt-3 flex items-center gap-2 fit:gap-4">
        <motion.div {...enter({ x: -60 }, 0.75)} className="min-w-0 flex-1">
          <h2 className="text-[clamp(1.05rem,5vw,1.2rem)] font-bold leading-tight text-shadow-black text-shadow-lg text-white fit:text-[1.65rem] tab:text-3xl">
            {c.closingLead}
            <span className="block text-gold text-shadow-black text-shadow-lg">
              {c.closingHighlight}
            </span>
          </h2>
          <p className="mt-1 fit:mt-1.5 text-t13 fit:text-base leading-snug text-muted tab:text-lg">
            {c.closingBody}
          </p>
        </motion.div>
        {/* Gambar punya tepi kosong, jadi digeser sedikit ke kanan agar sejajar */}
        <motion.div
          {...enter({ x: 60, scale: 0.7 }, 0.85)}
          className="-mr-2 shrink-0"
        >
          <Image
            src="/images/quote-gold.webp"
            alt=""
            width={512}
            height={341}
            className="h-auto w-[clamp(6rem,32vw,8rem)] fit:w-40 tab:w-52 drop-shadow-[0_8px_18px_rgb(240_177_0/0.35)] rotate-12"
          />
        </motion.div>
      </div>

      <BottomSheet
        open={detailsOpen}
        onClose={() => setDetailsOpen(false)}
        title={opened.name}
      >
        <p className="text-sm font-bold italic leading-relaxed text-white">
          “{opened.quote}”
        </p>
        <p className="mt-2 text-xs text-muted">
          {opened.name} · {opened.role}
        </p>
      </BottomSheet>
    </motion.div>
  );
}
