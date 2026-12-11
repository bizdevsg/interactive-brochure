import { useRef, useState } from "react";
import { motion } from "motion/react";
import { Play } from "lucide-react";
import { BottomSheet } from "@/components/ui/BottomSheet";
import { Image } from "@/components/ui/Image";
import { VideoPlayer } from "@/components/ui/VideoPlayer";
import { track } from "@/lib/analytics";
import { asset } from "@/lib/asset";
import { DeckCarousel } from "../components/DeckCarousel";
import { useDynamicContent } from "../components/DynamicContent";
import { enter, useReplayOnView } from "../components/enter";
import { videoContent as c } from "../data/content";

type VideoItem = ReturnType<typeof useDynamicContent>["videos"][number];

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
        controlsList="nodownload noremoteplayback"
        disablePictureInPicture
        onContextMenu={(e) => e.preventDefault()}
        className="pointer-events-none absolute inset-0 size-full select-none object-cover [-webkit-touch-callout:none]"
      />
      <span
        aria-hidden
        className="absolute left-1/2 top-[40%] grid size-12 -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full border-2 border-white/80 bg-[#006fff]/85 text-white"
      >
        <Play className="ml-0.5 size-5 fill-current" />
      </span>
      {/* Judul dan ringkasan di atas gradien gelap, seperti di Figma */}
      <span className="absolute inset-x-0 bottom-0 flex flex-col gap-2.5 bg-[linear-gradient(152deg,rgb(11_11_11/0.8)_57%,rgb(87_87_87/0.8)_123%)] px-2.5 py-[15px] text-left text-white">
        <span className="line-clamp-2 text-lg font-bold leading-[1.24]">
          {item.title}
        </span>
        <span className="line-clamp-3 text-[15px] leading-none">
          {item.summary}
        </span>
      </span>
    </>
  );
}

/** Isi popup. Dilepas saat popup tertutup, sehingga suara video ikut berhenti. */
function PopupVideo({ item }: { item: VideoItem }) {
  const [failed, setFailed] = useState(false);

  return (
    <>
      {/* Lebar dihitung dari tinggi layar agar rasio 9:16 tetap utuh di dalam popup */}
      <div className="mx-auto aspect-9/16 w-[min(100%,calc(60dvh*9/16))] overflow-hidden rounded-2xl border border-[#006fff] bg-black">
        {failed ? (
          <p className="grid size-full place-items-center px-4 text-center text-sm text-white/80">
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
      <p className="mt-3 text-center text-t13 leading-snug text-bpf-navy/80">
        {item.summary}
      </p>
    </>
  );
}

export function VideoSlide() {
  const { videos } = useDynamicContent();
  const [open, setOpen] = useState(false);
  // activeId tetap disimpan saat popup ditutup agar isinya ada selama animasi tutup
  const [activeId, setActiveId] = useState<string | null>(null);
  const active = videos.find((item) => item.id === activeId) ?? null;

  const rootRef = useRef<HTMLDivElement>(null);
  const shown = useReplayOnView(rootRef);

  return (
    <motion.div
      ref={rootRef}
      initial="hidden"
      animate={shown ? "shown" : "hidden"}
      className="relative pb-4 pt-5"
    >
      <h1 className="px-1 text-[clamp(1.7rem,8.7vw,2.125rem)] font-bold leading-[1.08] tracking-[-0.6px] text-bpf-navy text-shadow-none tab:text-5xl">
        <motion.span {...enter({ x: -80 }, 0.15)} className="inline-block">
          {c.titleLead}
        </motion.span>
        <motion.span
          {...enter({ x: 80 }, 0.25)}
          className="inline-block whitespace-pre text-bpf-red"
        >
          {c.titleHighlight}
        </motion.span>
      </h1>

      {videos.length === 0 ? (
        <p className="mt-10 text-center text-sm text-bpf-navy/70">{c.empty}</p>
      ) : (
      <DeckCarousel
        items={videos}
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
        className="mt-5"
        // Tinggi kartu = 100dvh dikurangi semua yang ada di atas dan bawahnya (header, judul,
        // titik navigasi, banner, dan jarak di atas navigasi) = ±27,5rem. Lebar dibatasi
        // 227px seperti di Figma; kartu samping tetap mengintip.
        cardClassName="aspect-9/16 w-[min(70%,14.2rem,calc((100dvh-27.5rem-var(--safe-top))*9/16))]"
      />
      )}

      {/* Blok penutup di bawah carousel */}
      <div className="mt-3 flex items-center justify-between gap-2 text-bpf-navy text-shadow-none">
        <motion.div {...enter({ x: -60 }, 0.75)} className="min-w-0 flex-1">
          <h2 className="text-2xl font-bold leading-[1.08] tracking-[-0.6px] tab:text-3xl">
            {c.banner.lead}{" "}
            <span className="text-bpf-red">{c.banner.highlight}</span>
          </h2>
          <p className="mt-[5px] text-[15px] leading-[1.06] tab:text-lg">
            {c.banner.body}
          </p>
        </motion.div>
        <motion.div
          {...enter({ x: 60, scale: 0.7 }, 0.85)}
          className="shrink-0"
        >
          <Image
            src={c.banner.image}
            alt=""
            width={232}
            height={236}
            className="h-auto w-[clamp(5.5rem,30vw,7.3rem)] rotate-[4deg] tab:w-40"
          />
        </motion.div>
      </div>

      <BottomSheet
        open={open}
        onClose={() => setOpen(false)}
        title={active?.title ?? ""}
      >
        {active && <PopupVideo key={active.id} item={active} />}
      </BottomSheet>
    </motion.div>
  );
}
