import { useRef, useState, type ReactNode } from "react";
import { AnimatePresence, motion } from "motion/react";
import { ChevronLeft, ChevronRight, Play } from "lucide-react";
import { VideoPlayer, Watermark } from "@/components/ui/VideoPlayer";
import { track } from "@/lib/analytics";
import { asset } from "@/lib/asset";
import { cn } from "@/lib/cn";
import { ChapterIntro } from "../components/ChapterIntro";
import { enter, useReplayOnView } from "../components/enter";
import { videoContent as c } from "../data/content";
import { slideMeta } from "../data/slides";

type VideoItem = (typeof c.items)[number];

const slideVariants = {
  enter: (d: number) => ({ opacity: 0, x: d * 60 }),
  center: { opacity: 1, x: 0 },
  exit: (d: number) => ({ opacity: 0, x: d * -60 }),
};

/**
 * Kartu video vertikal. Sebelum diputar hanya metadata yang dimuat; cuplikan detik
 * pertama (#t=1) menjadi thumbnail. Pemutar penuh baru muncul setelah ditekan.
 */
function VideoCard({
  item,
  playing,
  onPlay,
}: {
  item: VideoItem;
  playing: boolean;
  onPlay: () => void;
}) {
  const [failed, setFailed] = useState(false);

  if (playing && !failed) {
    return (
      <VideoPlayer
        src={item.src}
        title={item.title}
        onError={() => setFailed(true)}
      />
    );
  }

  return (
    <button
      type="button"
      onClick={onPlay}
      disabled={failed}
      aria-label={`${c.play}: ${item.title}`}
      className="relative block size-full text-left focus-visible:-outline-offset-4"
    >
      <video
        src={`${asset(item.src)}#t=1`}
        preload="metadata"
        muted
        playsInline
        tabIndex={-1}
        aria-hidden
        onError={() => setFailed(true)}
        className="pointer-events-none absolute inset-0 size-full object-cover"
      />
      <span
        aria-hidden
        className="absolute left-1/2 top-[40%] grid size-14 -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full border border-gold bg-black/55 text-gold"
      >
        <Play className="ml-0.5 size-6 fill-current" />
      </span>
      {/* Ruang kanan disisakan untuk watermark */}
      <span className="absolute inset-x-0 bottom-0 block bg-black/65 pb-5 pl-2.5 pr-14 pt-3.5">
        <span className="block text-[clamp(0.9rem,4.4vw,1.05rem)] font-bold leading-snug text-gold">
          {item.title}
        </span>
        <span className="mt-1.5 block text-[clamp(0.75rem,3.5vw,0.85rem)] leading-tight text-white">
          {failed ? c.failed : item.summary}
        </span>
      </span>
      <Watermark className="bottom-3" />
    </button>
  );
}

function ArrowButton({
  label,
  onClick,
  children,
}: {
  label: string;
  onClick: () => void;
  children: ReactNode;
}) {
  return (
    <button
      type="button"
      aria-label={label}
      onClick={onClick}
      className="grid size-11 place-items-center rounded-full border-2 border-gold/80 bg-black text-white transition-transform active:scale-90"
    >
      {children}
    </button>
  );
}

export function VideoSlide() {
  const [[index, direction], setPage] = useState([0, 1]);
  const [playing, setPlaying] = useState(false);
  const item = c.items[index];

  const rootRef = useRef<HTMLDivElement>(null);
  const shown = useReplayOnView(rootRef);

  // Berputar: dari item terakhir kembali ke yang pertama, dan sebaliknya
  const goToItem = (target: number, dir: number) => {
    setPlaying(false);
    setPage([(target + c.items.length) % c.items.length, dir]);
  };
  const move = (dir: number) => goToItem(index + dir, dir);

  // Usap kiri/kanan di kartu mengganti video, bukan pindah bab
  const touch = useRef<{ x: number; y: number } | null>(null);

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

      <motion.div
        {...enter({ y: 50, scale: 0.95 }, 0.5)}
        data-no-swipe
        role="group"
        aria-roledescription="carousel"
        aria-label={c.carouselLabel}
        onKeyDown={(e) => {
          // Di dalam pemutar, tombol panah dipakai untuk menggeser posisi video
          if ((e.target as HTMLElement).closest("[data-player]")) return;
          if (e.key === "ArrowRight") move(1);
          if (e.key === "ArrowLeft") move(-1);
        }}
      >
        {/* Selebar konten dengan rasio asli 9:16; slide digulir untuk mencapai tombol */}
        <div
          className="mt-5 aspect-9/16 w-full overflow-hidden rounded-[1.4rem] border border-gold bg-[#14100c]"
          onTouchStart={(e) => {
            touch.current = playing
              ? null
              : { x: e.touches[0].clientX, y: e.touches[0].clientY };
          }}
          onTouchEnd={(e) => {
            const from = touch.current;
            touch.current = null;
            if (!from) return;
            const dx = e.changedTouches[0].clientX - from.x;
            const dy = e.changedTouches[0].clientY - from.y;
            if (Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(dy) * 1.5) {
              move(dx < 0 ? 1 : -1);
            }
          }}
        >
          <AnimatePresence mode="wait" initial={false} custom={direction}>
            <motion.article
              key={item.id}
              custom={direction}
              variants={slideVariants}
              initial="enter"
              animate="center"
              exit="exit"
              transition={{ duration: 0.22, ease: "easeOut" }}
              className="size-full"
            >
              <VideoCard
                item={item}
                playing={playing}
                onPlay={() => {
                  track("video_play", { video: item.id });
                  setPlaying(true);
                }}
              />
            </motion.article>
          </AnimatePresence>
        </div>

        <div className="mt-4 flex items-center justify-center gap-10">
          <ArrowButton label={c.previous} onClick={() => move(-1)}>
            <ChevronLeft className="size-5" strokeWidth={3} aria-hidden />
          </ArrowButton>
          <div className="flex items-center">
            {c.items.map((entry, i) => (
              <button
                key={entry.id}
                type="button"
                aria-label={`${c.carouselLabel} ${i + 1}: ${entry.title}`}
                aria-current={i === index}
                onClick={() => goToItem(i, i > index ? 1 : -1)}
                className="grid h-11 min-w-4 place-items-center px-1"
              >
                <span
                  className={cn(
                    "block h-2 rounded-full transition-all",
                    i === index ? "w-6 bg-gold" : "w-2 bg-gold/40",
                  )}
                />
              </button>
            ))}
          </div>
          <ArrowButton label={c.next} onClick={() => move(1)}>
            <ChevronRight className="size-5" strokeWidth={3} aria-hidden />
          </ArrowButton>
        </div>
      </motion.div>
    </motion.div>
  );
}
