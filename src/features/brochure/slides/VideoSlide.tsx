import { useRef, useState } from "react";
import { motion } from "motion/react";
import { Play } from "lucide-react";
import { BottomSheet } from "@/components/ui/BottomSheet";
import { VideoPlayer, Watermark } from "@/components/ui/VideoPlayer";
import { track } from "@/lib/analytics";
import { asset } from "@/lib/asset";
import { ChapterIntro } from "../components/ChapterIntro";
import { DeckCarousel } from "../components/DeckCarousel";
import { useReplayOnView } from "../components/enter";
import { videoContent as c } from "../data/content";
import { slideMeta } from "../data/slides";

type VideoItem = (typeof c.items)[number];

/**
 * Isi kartu video di carousel. Hanya metadata yang dimuat; cuplikan detik pertama (#t=1)
 * menjadi thumbnail. Videonya sendiri diputar di popup.
 */
function VideoFace({ item }: { item: VideoItem }) {
  return (
    <>
      <video
        src={`${asset(item.src)}#t=1`}
        preload="metadata"
        muted
        playsInline
        tabIndex={-1}
        aria-hidden
        className="pointer-events-none absolute inset-0 size-full object-cover"
      />
      <span
        aria-hidden
        className="absolute left-1/2 top-[40%] grid size-12 -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full border border-gold bg-black/55 text-gold"
      >
        <Play className="ml-0.5 size-5 fill-current" />
      </span>
      <span className="absolute inset-x-0 bottom-0 block bg-black/65 px-2.5 py-2.5">
        <span className="line-clamp-3 text-left text-xs font-bold leading-snug text-gold">
          {item.title}
        </span>
      </span>
      {/* Di kartu kecil, logo dikecilkan dan dipindah ke atas agar tidak menimpa judul */}
      <Watermark className="top-2 h-8!" />
    </>
  );
}

/** Isi popup. Dilepas saat popup tertutup, sehingga suara video ikut berhenti. */
function PopupVideo({ item }: { item: VideoItem }) {
  const [failed, setFailed] = useState(false);

  return (
    <>
      {/* Lebar dihitung dari tinggi layar agar rasio 9:16 tetap utuh di dalam popup */}
      <div className="mx-auto aspect-9/16 w-[min(100%,calc(60dvh*9/16))] overflow-hidden rounded-2xl border border-gold bg-[#14100c]">
        {failed ? (
          <p className="grid size-full place-items-center px-4 text-center text-sm text-muted">
            {c.failed}
          </p>
        ) : (
          <VideoPlayer
            src={item.src}
            title={item.title}
            onError={() => setFailed(true)}
          />
        )}
      </div>
      <p className="mt-3 text-center text-[13px] leading-snug text-muted">
        {item.summary}
      </p>
    </>
  );
}

export function VideoSlide() {
  const [open, setOpen] = useState(false);
  // activeId tetap disimpan saat popup ditutup agar isinya ada selama animasi tutup
  const [activeId, setActiveId] = useState(c.items[0].id);
  const active = c.items.find((item) => item.id === activeId) ?? c.items[0];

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
        label={slideMeta("video").category}
        lead={c.titleLead}
        highlight={c.titleHighlight}
        description={c.description}
      />

      <DeckCarousel
        items={c.items}
        delay={0.5}
        label={c.carouselLabel}
        previousLabel={c.previous}
        nextLabel={c.next}
        cardLabel={(item) => `${c.play}: ${item.title}`}
        dotLabel={(item, i) => `${c.carouselLabel} ${i + 1}: ${item.title}`}
        live={(item) => item.title}
        renderFace={(item) => <VideoFace item={item} />}
        onOpen={(item) => {
          track("video_play", { video: item.id });
          setActiveId(item.id);
          setOpen(true);
        }}
        // Tinggi kartu = 100dvh dikurangi semua yang ada di atas dan bawahnya:
        // header ±62px + safe-top, judul ±50px, jarak carousel ±52px, jarak di atas navigasi 72px
        // (±252px) ditambah ±12px cadangan = 16.5rem. Tanpa cadangan ini slide bisa digulir.
        // Lebar dibatasi 78%; kartu samping tetap mengintip ±50px.
        // Sisa tinggi layar (100dvh dikurangi 16,5rem di luar kartu dan 30,25rem tinggi kartu = 47rem)
        // dibagi rata di atas dan di bawah carousel, supaya tampil di tengah dan bawahnya tidak kosong.
        className="my-[max(0px,calc((100dvh-47rem)/2.2))]"
        cardClassName="aspect-9/16 w-[min(78%,17rem,calc((100dvh-16.5rem-var(--safe-top))*9/16))] mt-5 tab:w-[min(46%,calc((100dvh-19.25rem-var(--safe-top))*9/16))]"
      />

      <BottomSheet
        open={open}
        onClose={() => setOpen(false)}
        title={active.title}
      >
        <PopupVideo key={active.id} item={active} />
      </BottomSheet>
    </motion.div>
  );
}
