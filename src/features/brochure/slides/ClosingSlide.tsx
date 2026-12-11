import { useRef, useState } from "react";
import { motion } from "motion/react";
import { ArrowLeft } from "lucide-react";
import { BottomSheet } from "@/components/ui/BottomSheet";
import { Image } from "@/components/ui/Image";
import { OutlineButton } from "@/components/ui/OutlineButton";
import { appGroups, officialLinks, type OfficialLink } from "@/config/site";
import { useBrochure } from "../components/BrochureContext";
import { enter, useReplayOnView } from "../components/enter";
import { closingContent as c } from "../data/content";

/** Ikon per ID tautan di config/site.ts */
const linkIcons: Record<string, string> = {
  website: "/images/bpf/link-web.webp",
  android: "/images/bpf/link-play.webp",
  ios: "/images/bpf/link-apple.webp",
};

const linkStyle =
  "flex min-h-[65px] items-center gap-2.5 rounded-[15px] border border-[#008cff] bg-[linear-gradient(110deg,#62beff_14%,#0077ff_172%)] px-[14px] py-3 text-left text-bpf-navy text-shadow-none transition-transform active:scale-[0.98]";

export function ClosingSlide() {
  const { goTo } = useBrochure();
  const [unavailableOpen, setUnavailableOpen] = useState(false);
  const openUnavailable = () => setUnavailableOpen(true);
  const rootRef = useRef<HTMLDivElement>(null);
  const shown = useReplayOnView(rootRef);

  return (
    <motion.div
      ref={rootRef}
      initial="hidden"
      animate={shown ? "shown" : "hidden"}
      // Setinggi layar (dikurangi safe-area) agar tombol Back to Home menempel di dasar (mt-auto)
      className="relative flex min-h-[calc(100dvh-var(--safe-bottom))] flex-col pb-5 text-bpf-navy text-shadow-none"
    >
      {/* -mx-5: gambar melebar sampai tepi layar; bagian atas dan bawahnya memudar ke putih. */}
      {/* -mb-[61px]: judul naik menimpa dasar gambar, seperti di Figma */}
      <motion.div
        {...enter({ y: 40, scale: 0.97 }, 0.2)}
        className="pointer-events-none relative -mx-5 -mb-[61px] pt-[var(--safe-top)] min-[480px]:mx-auto min-[480px]:max-w-md"
      >
        <Image
          src="/images/bpf/closing-hero.webp"
          alt="Gedung kantor BestProfit"
          width={780}
          height={838}
          className="h-auto w-full"
          priority
        />
      </motion.div>

      <motion.h1
        {...enter({ y: 30 }, 0.4)}
        className="relative mt-5 px-1 text-[clamp(1.7rem,8.7vw,2.125rem)] font-bold leading-[1.08] tracking-[-0.6px] tab:text-5xl"
      >
        {c.titleLead} <span className="text-bpf-red">{c.titleHighlight}</span>
      </motion.h1>

      <div className="mx-auto mt-5 flex w-full max-w-[342px] flex-col gap-[13px] tab:max-w-none">
        {officialLinks.map((link, i) => (
          <motion.div key={link.id} {...enter({ y: 30 }, 0.55 + i * 0.1)}>
            <LinkCard link={link} onUnavailable={openUnavailable} large />
          </motion.div>
        ))}
        {appGroups.map((group, i) => (
          <motion.section
            key={group.id}
            aria-label={group.title}
            {...enter({ y: 30 }, 0.65 + i * 0.1)}
            className="flex flex-col gap-[3px] rounded-[20px] bg-[#d3eeff] p-2.5"
          >
            <h2 className="text-base font-bold leading-[1.4]">{group.title}</h2>
            <div
              className={
                group.layout === "row"
                  ? "grid grid-cols-2 gap-2"
                  : "flex flex-col gap-1.5"
              }
            >
              {group.links.map((link) => (
                <LinkCard
                  key={link.id}
                  link={link}
                  onUnavailable={openUnavailable}
                  compact={group.layout === "row"}
                />
              ))}
            </div>
          </motion.section>
        ))}
      </div>

      {/* Menempel di dasar layar: root setinggi layar, mt-auto mendorongnya ke bawah */}
      <div className="mt-auto pt-8">
        <OutlineButton
          className="!min-h-[51px] w-full !border-[#98b6d9] !bg-[#fffdf8] !text-base !text-black"
          onClick={() => goTo(0)}
        >
          <ArrowLeft className="size-4" aria-hidden /> {c.home}
        </OutlineButton>
      </div>

      <BottomSheet
        open={unavailableOpen}
        onClose={() => setUnavailableOpen(false)}
        title={c.unavailable}
      >
        <p className="text-sm leading-relaxed text-bpf-navy/75">
          {c.unavailableBody}
        </p>
      </BottomSheet>
    </motion.div>
  );
}

function LinkCard({
  link,
  onUnavailable,
  large,
  compact,
}: {
  link: OfficialLink;
  onUnavailable: () => void;
  /** Kartu website: ikon 38px dan judul lebih besar */
  large?: boolean;
  /** Dua kartu berdampingan: lebih rapat */
  compact?: boolean;
}) {
  const icon = large ? 38 : 30;
  const contents = (
    <>
      <Image
        src={linkIcons[large ? "website" : link.id] ?? linkIcons.website}
        alt=""
        width={icon}
        height={icon}
        className={large ? "size-[38px] shrink-0" : "size-[30px] shrink-0"}
      />
      <span
        className={`min-w-0 flex-1 font-bold ${large ? "leading-[1.4]" : "leading-none"} ${compact ? "whitespace-nowrap" : ""}`}
      >
        <span
          className={
            compact
              ? "block text-[clamp(15px,4.2vw,17px)]"
              : "block text-[clamp(16px,4.6vw,18px)]"
          }
        >
          {link.title}
        </span>
        <span
          className={`mt-0.5 block leading-[1.4] ${compact ? "text-[clamp(12px,3.5vw,14px)]" : "text-[clamp(13px,3.8vw,15px)]"}`}
        >
          {link.subtitle}
        </span>
      </span>
      <Image
        src="/images/bpf/ico-ext-navy.svg"
        alt=""
        width={14}
        height={14}
        className="size-[14px] shrink-0"
      />
    </>
  );
  const cls = `${linkStyle} w-full ${compact ? "gap-1.5 !px-2" : ""}`;
  return link.href ? (
    <a
      href={link.href}
      target="_blank"
      rel="noopener noreferrer"
      className={cls}
    >
      {contents}
      <span className="sr-only">(buka di tab baru)</span>
    </a>
  ) : (
    // Tautan belum diverifikasi: tampilkan penjelasan, bukan tautan karangan
    <button
      type="button"
      aria-haspopup="dialog"
      onClick={onUnavailable}
      className={cls}
    >
      {contents}
    </button>
  );
}
