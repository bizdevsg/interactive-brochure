import { ArrowLeft, ArrowRight } from "lucide-react";
import { GoldButton } from "@/components/ui/GoldButton";
import { OutlineButton } from "@/components/ui/OutlineButton";
import { SLIDES } from "../data/slides";
import { useBrochure } from "./BrochureContext";

/** Navigasi bawah untuk berpindah antarslide. */
export function SlideNavigation({
  prevLabel = "Kembali",
  nextLabel = "Lanjut",
  onPrev,
}: {
  prevLabel?: string;
  nextLabel?: string;
  /** Pengganti aksi tombol kiri; bila diisi, tombol tetap aktif di slide pertama */
  onPrev?: () => void;
}) {
  const { index, next, prev, goTo } = useBrochure();
  const isLast = index === SLIDES.length - 1;

  return (
    <nav
      aria-label="Navigasi slide"
      className="absolute inset-x-0 bottom-0 z-20 px-5 pb-3 pt-4 tab:px-12 tab:pb-4"
    >
      {/* max-w-150 = 600px = lebar kolom brosur (max-w-160) dikurangi padding kiri-kanan */}
      <div className="mx-auto grid max-w-150 grid-cols-2 gap-3 tab:gap-5">
        <OutlineButton
          className="!min-h-10 !px-4 !text-sm tab:!min-h-12 tab:!text-base"
          onClick={onPrev ?? prev}
          disabled={!onPrev && index === 0}
        >
          <ArrowLeft className="size-4" aria-hidden /> {prevLabel}
        </OutlineButton>
        <GoldButton
          className="!min-h-10 !px-4 !text-sm tab:!min-h-12 tab:!text-base"
          onClick={isLast ? () => goTo(0) : next}
          aria-label={isLast ? "Kembali ke awal" : undefined}
        >
          {nextLabel} <ArrowRight className="size-4" aria-hidden />
        </GoldButton>
      </div>
    </nav>
  );
}
