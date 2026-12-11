import { ArrowLeft, ArrowRight } from "lucide-react";
import { PrimaryButton } from "@/components/ui/Button";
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
      className="absolute inset-x-0 bottom-0 z-20 bg-linear-to-b from-[#f2f7fc]/0 via-[#f2f8fc]/95 via-40% to-[#f2f8fc] px-6 pb-[calc(1.375rem+var(--safe-bottom))] pt-9"
    >
      {/* max-w-150 = 600px = lebar kolom brosur (max-w-160) dikurangi padding kiri-kanan */}
      <div className="mx-auto flex max-w-150 items-center gap-3">
        <OutlineButton
          className="!min-h-[51px] flex-1 !px-4 !text-sm tab:!text-base"
          onClick={onPrev ?? prev}
          disabled={!onPrev && index === 0}
        >
          <ArrowLeft className="size-4" aria-hidden /> {prevLabel}
        </OutlineButton>
        <PrimaryButton
          className="!min-h-[51px] w-41 shrink-0 !px-4 !text-sm tab:!text-base"
          onClick={isLast ? () => goTo(0) : next}
          aria-label={isLast ? "Kembali ke awal" : undefined}
        >
          {nextLabel} <ArrowRight className="size-4" aria-hidden />
        </PrimaryButton>
      </div>
    </nav>
  );
}
