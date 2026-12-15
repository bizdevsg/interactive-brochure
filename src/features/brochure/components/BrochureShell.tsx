import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ComponentType,
  type TouchEvent,
} from "react";
import { AnimatePresence, MotionConfig, motion } from "motion/react";
import { BottomSheet } from "@/components/ui/BottomSheet";
import { PrimaryButton } from "@/components/ui/Button";
import { Image } from "@/components/ui/Image";
import { track } from "@/lib/analytics";
import { SLIDES, chapterNumber } from "../data/slides";
import { globalRiskSheet, riskContent } from "../data/content";
import { useSlideNavigation } from "../hooks/useSlideNavigation";
import type { SlideId } from "../types/brochure";
import { OpeningSlide } from "../slides/OpeningSlide";
import { EcosystemSlide } from "../slides/EcosystemSlide";
import { ProductsSlide } from "../slides/ProductsSlide";
import { SimulationSlide } from "../slides/SimulationSlide";
import { VideoSlide } from "../slides/VideoSlide";
import { TestimonialSlide } from "../slides/TestimonialSlide";
import { CostSlide } from "../slides/CostSlide";
import { RiskSlide } from "../slides/RiskSlide";
import { QuizSlide } from "../slides/QuizSlide";
import { ClosingSlide } from "../slides/ClosingSlide";
import { BrochureContext } from "./BrochureContext";
import { DynamicContentContext, type DynamicContent } from "./DynamicContent";
import { FitHeight } from "./FitHeight";
import { SlideHeader, SlideNumber } from "./SlideHeader";
import { SlideNavigation } from "./SlideNavigation";

/** Registry slide. Slide yang belum dibuat memakai placeholder (dikerjakan satu per satu). */
const registry: Partial<Record<SlideId, ComponentType>> = {
  cover: OpeningSlide,
  ecosystem: EcosystemSlide,
  products: ProductsSlide,
  simulation: SimulationSlide,
  video: VideoSlide,
  testimonial: TestimonialSlide,
  cost: CostSlide,
  risk: RiskSlide,
  quiz: QuizSlide,
  closing: ClosingSlide,
};

function Placeholder({ title }: { title: string }) {
  return (
    <div className="mt-10 rounded-2xl border border-dashed border-rfb-line p-5 text-center text-rfb-navy">
      <p className="font-bold">{title}</p>
      <p className="mt-1 text-sm">Slide ini belum dibuat.</p>
    </div>
  );
}

const variants = {
  enter: (d: number) => ({ opacity: 0, x: d * 28 }),
  center: { opacity: 1, x: 0 },
  exit: (d: number) => ({ opacity: 0, x: d * -28 }),
};

type Page = "cover" | "content" | "closing";

interface PageMotion {
  d: number;
  /** true: halaman lama dan baru bergeser vertikal bersamaan, seperti Intro ke Sampul */
  vertical: boolean;
}

const slideEase = { duration: 0.28, ease: "easeOut" } as const;
const pushEase = { duration: 0.6, ease: [0.65, 0, 0.35, 1] } as const;

const pageVariants = {
  enter: ({ d, vertical }: PageMotion) =>
    vertical
      ? { opacity: 1, x: 0, y: `${d * 100}%` }
      : { opacity: 0, x: d * 28, y: "0%" },
  center: ({ vertical }: PageMotion) => ({
    opacity: 1,
    x: 0,
    y: "0%",
    transition: vertical ? pushEase : slideEase,
  }),
  exit: ({ d, vertical }: PageMotion) =>
    vertical
      ? { opacity: 1, x: 0, y: `${d * -100}%`, transition: pushEase }
      : { opacity: 0, x: d * -28, y: "0%", transition: slideEase },
};

export function BrochureShell({ content }: { content: DynamicContent }) {
  const nav = useSlideNavigation();
  const { index, dir, goTo, next, prev } = nav;
  const [navigated, setNavigated] = useState(false);
  const [riskOpen, setRiskOpen] = useState(false);
  const [checked, setChecked] = useState<string[]>([]);
  const contentRef = useRef<HTMLDivElement>(null);
  const [coverRevealed, setCoverRevealed] = useState(false);

  // Setelah masuk bab (lewat tombol, geser, atau deep link), kembali ke pembuka
  // langsung menampilkan Sampul. goTo(0) mengembalikannya ke Intro.
  useEffect(() => {
    if (index > 0) setCoverRevealed(true);
  }, [index]);

  const meta = SLIDES[index];
  const Slide = registry[meta.id];
  // Slide penutup tampil penuh: tanpa header, nomor, dan navigasi bawah (punya tombol sendiri)
  const bare = meta.id === "closing";

  // Halaman sebelumnya disimpan untuk menentukan arah transisi antarhalaman
  const page: Page =
    meta.id === "cover" || meta.id === "closing" ? meta.id : "content";
  const [pages, setPages] = useState<{ current: Page; previous: Page }>({
    current: page,
    previous: page,
  });
  if (pages.current !== page) {
    setPages({ current: page, previous: pages.current });
  }
  const pageMotion: PageMotion = {
    d: dir,
    // Hanya antara bab dan penutup (slide 8 <-> 9); dari/ke pembuka tetap menyamping
    vertical:
      pages.current !== pages.previous &&
      pages.current !== "cover" &&
      pages.previous !== "cover",
  };

  // Saat transisi vertikal ada dua area gulir sekaligus; ref selalu menunjuk yang terbaru
  // dan tidak dikosongkan ketika area lama dilepas
  const setContentEl = useCallback((node: HTMLDivElement | null) => {
    if (node) contentRef.current = node;
  }, []);

  const wrap = useCallback(
    (fn: () => void, event?: "slide_next" | "slide_previous") => () => {
      setNavigated(true);
      if (event) track(event, { from: index });
      fn();
    },
    [index],
  );

  const ctx = useMemo(
    () => ({
      index,
      goTo: (i: number) => {
        setNavigated(true);
        if (i === 0) setCoverRevealed(false);
        goTo(i);
      },
      next: wrap(next, "slide_next"),
      prev: wrap(prev, "slide_previous"),
      openRisk: () => setRiskOpen(true),
      navigated,
      coverRevealed,
      revealCover: () => setCoverRevealed(true),
      checked,
      toggleChecked: (id: string) =>
        setChecked((list) =>
          list.includes(id)
            ? list.filter((item) => item !== id)
            : [...list, id],
        ),
    }),
    [index, goTo, next, prev, wrap, navigated, coverRevealed, checked],
  );

  useEffect(() => {
    track("brochure_open");
  }, []);
  useEffect(() => {
    track("slide_view", { slide: index });
    if (index === SLIDES.length - 1) track("brochure_complete");
  }, [index]);
  useEffect(() => {
    if (contentRef.current) contentRef.current.scrollTop = 0;
  }, [index]);

  // Keyboard: panah kiri/kanan (diabaikan saat mengetik, slider, radio, atau dialog terbuka)
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (
        e.defaultPrevented ||
        e.altKey ||
        e.ctrlKey ||
        e.metaKey ||
        e.shiftKey
      )
        return;
      const t = e.target as HTMLElement | null;
      if (
        t?.closest(
          "input, textarea, select, [contenteditable='true'], [data-no-swipe]",
        )
      )
        return;
      if (document.querySelector("dialog[open]")) return;
      if (e.key === "ArrowRight") ctx.next();
      if (e.key === "ArrowLeft") ctx.prev();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [ctx]);

  // Swipe antarslide (diabaikan di dalam carousel / dialog)
  const [touch, setTouch] = useState<{ x: number; y: number } | null>(null);
  const onTouchStart = (e: TouchEvent) => {
    const t = e.target as HTMLElement;
    if (t.closest("[data-no-swipe], dialog")) return setTouch(null);
    setTouch({ x: e.touches[0].clientX, y: e.touches[0].clientY });
  };
  const onTouchEnd = (e: TouchEvent) => {
    if (!touch) return;
    const dx = e.changedTouches[0].clientX - touch.x;
    const dy = e.changedTouches[0].clientY - touch.y;
    setTouch(null);
    if (Math.abs(dx) < 70 || Math.abs(dx) < Math.abs(dy) * 1.5) return;
    if (dx < 0 && index < SLIDES.length - 1) ctx.next();
    if (dx > 0 && index > 0) ctx.prev();
  };

  return (
    <BrochureContext.Provider value={ctx}>
      <DynamicContentContext.Provider value={content}>
      <MotionConfig reducedMotion="user">
        {/* Pakai dvh agar navigasi bawah tidak tertutup bar browser di HP (PRD §3.3) */}
        <div className="flex min-h-dvh justify-center bg-white">
          {/* Latar (gambar) selebar layar; hanya isinya yang dibatasi max-w-160
              (header, slide, dan navigasi masing-masing memakai mx-auto + max-w-160). */}
          <main
            className="relative h-dvh w-full overflow-hidden bg-white"
            onTouchStart={onTouchStart}
            onTouchEnd={onTouchEnd}
          >
            {/* Latar utama semua halaman: diam di tempat saat isi digulir atau slide berganti */}
            {/* Latar Rifan: putih dengan tekstur tipis dan dua pendar hijau */}
            <div aria-hidden className="pointer-events-none absolute inset-0 overflow-hidden">
              <Image
                src="/images/rfb/bg-content.webp"
                alt=""
                className="absolute inset-0 size-full object-cover opacity-3"
              />
              <div className="relative mx-auto h-full w-full max-w-160">
                <Image
                  src="/images/rfb/glow-top.svg"
                  alt=""
                  width={511}
                  height={433}
                  className="absolute -right-[187px] -top-[246px] max-w-none"
                />
                <Image
                  src="/images/rfb/glow-bottom.svg"
                  alt=""
                  width={511}
                  height={433}
                  className="absolute -left-[261px] top-[362px] max-w-none"
                />
              </div>
            </div>
            <AnimatePresence
              mode={pageMotion.vertical ? "sync" : "wait"}
              initial={false}
              custom={pageMotion}
            >
              {meta.id === "cover" && Slide ? (
                <motion.div
                  key="cover"
                  custom={pageMotion}
                  variants={pageVariants}
                  initial="enter"
                  animate="center"
                  exit="exit"
                  className="absolute inset-0"
                >
                  <Slide />
                </motion.div>
              ) : (
                <motion.div
                  key={page}
                  custom={pageMotion}
                  variants={pageVariants}
                  initial="enter"
                  animate="center"
                  exit="exit"
                  className="absolute inset-0 flex min-h-0 flex-col"
                >
                  <div
                    ref={setContentEl}
                    // overflow-x-hidden: tanpa ini, elemen yang menonjol ke samping membuat layar bisa digeser
                    className={`${bare ? "" : "fade-under-nav "}relative isolate flex min-h-0 flex-1 flex-col overflow-y-auto overflow-x-hidden overscroll-contain scroll-hide`}
                  >
                    {!bare && <SlideHeader />}
                    {/* grow (bukan min-h-full): hanya mengisi sisa tinggi di bawah header,
                        sehingga slide pendek tidak bisa digulir ke ruang kosong */}
                    <div className="relative mx-auto w-full max-w-160 shrink-0 grow">
                      {!bare && (
                        <SlideNumber
                          index={chapterNumber(index)}
                          direction={dir}
                        />
                      )}
                      <AnimatePresence mode="wait" initial={false} custom={dir}>
                        <motion.div
                          key={meta.id}
                          custom={dir}
                          variants={variants}
                          initial="enter"
                          animate="center"
                          exit="exit"
                          transition={slideEase}
                          // pb-14 + pb-4 milik slide = 72px: isi berhenti ±20px di atas tombol navigasi
                          // (navigasi 68px, puncak tombol 52px dari dasar). Selaras dengan .fade-under-nav.
                          className={`relative px-5 ${bare ? "pb-[var(--safe-bottom)]" : "pb-14"}`}
                        >
                          {Slide ? (
                            bare ? (
                              <Slide />
                            ) : (
                              // Tablet: slide diperkecil secukupnya agar muat tanpa digulir.
                              // reserve 64 = di atas (jarak di atas navigasi).
                              <FitHeight reserve={64}>
                                <Slide />
                              </FitHeight>
                            )
                          ) : (
                            <Placeholder title={meta.title} />
                          )}
                        </motion.div>
                      </AnimatePresence>
                    </div>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>

            {/* Di luar halaman agar tombol tetap diam saat halaman bergeser.
                Halaman pembuka dan penutup punya tombolnya sendiri. */}
            <AnimatePresence initial={false}>
              {meta.id !== "cover" && !bare && (
                <motion.div
                  key="nav"
                  initial={{ opacity: 0 }}
                  // Menunggu halaman pembuka selesai keluar
                  animate={{ opacity: 1, transition: { delay: 0.28 } }}
                  exit={{ opacity: 0 }}
                  className="absolute inset-x-0 bottom-0 z-20"
                >
                  <SlideNavigation />
                </motion.div>
              )}
            </AnimatePresence>

            <BottomSheet
              open={riskOpen}
              onClose={() => setRiskOpen(false)}
              title={globalRiskSheet.title}
            >
              <p className="text-t15 leading-relaxed text-rfb-navy">
                {riskContent.statement}
              </p>
              <PrimaryButton
                className="mt-4 w-full"
                onClick={() => {
                  setRiskOpen(false);
                  ctx.goTo(SLIDES.findIndex((s) => s.id === "risk"));
                }}
              >
                {globalRiskSheet.goToRisk}
              </PrimaryButton>
            </BottomSheet>
          </main>
        </div>
      </MotionConfig>
      </DynamicContentContext.Provider>
    </BrochureContext.Provider>
  );
}
