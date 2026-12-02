import { useId, useRef, useState, type ReactNode } from "react";
import { motion } from "motion/react";
import { ArrowRight, ChevronRight } from "lucide-react";
import { BottomSheet } from "@/components/ui/BottomSheet";
import { Image } from "@/components/ui/Image";
import { OutlineButton } from "@/components/ui/OutlineButton";
import { officialLinks, siteConfig } from "@/config/site";
import { useBrochure } from "../components/BrochureContext";
import { enter, useReplayOnView } from "../components/enter";
import { FitHeight } from "../components/FitHeight";
import { closingContent as c } from "../data/content";

const iconClass = "size-10 shrink-0";

/** Globe dengan tulisan WWW; garis globe dipotong di bagian tengah tempat tulisan */
function WebsiteIcon() {
  const clip = useId();
  return (
    <svg aria-hidden viewBox="0 0 48 48" className={iconClass}>
      <clipPath id={clip}>
        <path d="M0 0h48v17H0zM0 31h48v17H0z" />
      </clipPath>
      <g
        clipPath={`url(#${clip})`}
        fill="none"
        stroke="currentColor"
        strokeWidth="2.5"
      >
        <circle cx="24" cy="24" r="22" />
        <ellipse cx="24" cy="24" rx="10.5" ry="22" />
        <path d="M24 2v44M6 12h36M6 36h36" />
      </g>
      <text
        x="24"
        y="29"
        textAnchor="middle"
        textLength="46"
        lengthAdjust="spacingAndGlyphs"
        fontSize="15"
        fontWeight="900"
        fill="currentColor"
      >
        WWW
      </text>
    </svg>
  );
}

function PlayIcon() {
  return (
    <svg aria-hidden viewBox="0 0 24 24" className={iconClass}>
      <path fill="#4285f4" d="M3 2.4v19.2L13.2 12z" />
      <path fill="#34a853" d="M3 2.4 13.2 12l3.3-3.2L5 2.2C4.2 1.8 3.4 1.9 3 2.4z" />
      <path fill="#ea4335" d="M3 21.6 13.2 12l3.3 3.2L5 21.8c-.8.4-1.6.3-2-.2z" />
      <path fill="#fbbc04" d="m16.5 8.8 4 2.3c.9.5.9 1.3 0 1.8l-4 2.3-3.3-3.2z" />
    </svg>
  );
}

function AppleIcon() {
  return (
    <svg aria-hidden viewBox="0 0 24 24" className={`${iconClass} fill-current`}>
      <path d="M16.365 1.43c0 1.14-.493 2.27-1.177 3.08-.744.9-1.99 1.57-2.987 1.57-.12 0-.23-.02-.3-.03-.01-.06-.04-.22-.04-.39 0-1.15.572-2.27 1.206-2.98.804-.94 2.142-1.64 3.248-1.68.03.13.05.28.05.43zm4.565 15.71c-.03.07-.463 1.58-1.518 3.12-.945 1.34-1.94 2.71-3.43 2.71-1.517 0-1.9-.88-3.63-.88-1.698 0-2.302.91-3.67.91-1.377 0-2.332-1.26-3.428-2.8-1.287-1.82-2.323-4.63-2.323-7.28 0-4.28 2.797-6.55 5.552-6.55 1.448 0 2.675.95 3.6.95.865 0 2.222-1.01 3.902-1.01.613 0 2.886.06 4.374 2.19-.13.09-2.383 1.37-2.383 4.19 0 3.26 2.854 4.42 2.955 4.45z" />
    </svg>
  );
}

/** Tampilan tombol per ID tautan di config/site.ts, urut sesuai daftar di sana */
const linkLooks: Record<string, { Icon: () => ReactNode; gradient: string }> = {
  website: {
    Icon: WebsiteIcon,
    gradient: "from-[#ffd90f] to-[#ffa305]",
  },
  android: {
    Icon: PlayIcon,
    gradient: "from-[#ff9f05] to-[#ffd90f]",
  },
  ios: {
    Icon: AppleIcon,
    gradient: "from-[#ffd20c] to-[#ff9d03]",
  },
};

const linkStyle =
  "flex min-h-22 w-full items-center gap-3.5 rounded-[1.25rem] border border-[#ff7a00] bg-linear-to-r py-4 pl-[clamp(1.1rem,7vw,1.75rem)] pr-[clamp(1rem,8vw,2.25rem)] text-left text-black transition-transform active:scale-[0.98]";

export function ClosingSlide() {
  const { goTo } = useBrochure();
  const [legalOpen, setLegalOpen] = useState(false);
  const [unavailableOpen, setUnavailableOpen] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);
  const shown = useReplayOnView(rootRef);

  return (
    // Tablet: diperkecil secukupnya agar muat tanpa digulir (di HP tidak aktif)
    <FitHeight reserve={8}>
    <motion.div
      ref={rootRef}
      initial="hidden"
      animate={shown ? "shown" : "hidden"}
      className="relative pb-4 tab:px-7 tab:pt-10"
    >
      {/* Tablet: banner di kiri, judul dan tautan di kanan */}
      <div className="tab:grid tab:grid-cols-[5fr_6fr] tab:items-center tab:gap-10">
      {/* -mx-5: gambar utama melebar sampai tepi layar. Bagian bawahnya sudah transparan. */}
      <motion.div
        {...enter({ y: 60, scale: 0.94 }, 0.35)}
        className="pointer-events-none -mx-5 pt-[var(--safe-top)] min-[480px]:mx-auto min-[480px]:max-w-sm tab:mx-0tab:[mask-image:radial-gradient(ellipse_closest-side_at_center,#000_62%,transparent_100%)]"
      >
        <Image
          src="/images/slide-9/banner.webp"
          alt="Tangan memegang ponsel yang menampilkan aplikasi Solid Gold Berjangka"
          width={446}
          height={479}
          className="h-auto w-full"
          priority
        />
      </motion.div>

      <div className="tab:min-w-0">
      <motion.h1
        {...enter({ y: 30 }, 0.45)}
        className="relative -mt-4 tab:mt-0 text-[clamp(1.75rem,7.5vw,2rem)] font-extrabold leading-[1.1] tracking-tight text-white tab:text-5xl"
      >
        {c.titleLead}
        <span className="block text-gold">{c.titleHighlight}</span>
      </motion.h1>
      <motion.p
        {...enter({ y: 30 }, 0.55)}
        className="mt-4 text-sm leading-relaxed text-muted tab:text-lg"
      >
        {c.description}
      </motion.p>

      <ul className="mt-7 space-y-5">
        {officialLinks.map((link, i) => {
          const look = linkLooks[link.id] ?? linkLooks.website;
          const classes = `${linkStyle} ${look.gradient}`;
          const contents = (
            <>
              <look.Icon />
              <span className="min-w-0 flex-1">
                <span className="block text-[clamp(15px,4.4vw,17px)] font-bold leading-tight tab:text-xl">
                  {link.title}
                </span>
                <span className="mt-1 block text-[clamp(12.5px,3.6vw,14px)] font-bold leading-tight tab:text-base">
                  {link.subtitle}
                </span>
              </span>
              <ChevronRight aria-hidden className="size-5 shrink-0" />
            </>
          );
          return (
            <motion.li key={link.id} {...enter({ y: 30 }, 0.65 + i * 0.1)}>
              {link.href ? (
                <a
                  href={link.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={classes}
                >
                  {contents}
                </a>
              ) : (
                // Tautan belum diverifikasi: tampilkan penjelasan, bukan tautan karangan
                <button
                  type="button"
                  aria-haspopup="dialog"
                  onClick={() => setUnavailableOpen(true)}
                  className={classes}
                >
                  {contents}
                </button>
              )}
            </motion.li>
          );
        })}
      </ul>

      <motion.div {...enter({ y: 30 }, 0.95)} className="mt-8">
        <button
          type="button"
          onClick={() => setLegalOpen(true)}
          aria-haspopup="dialog"
          className="flex w-full items-center justify-center gap-4 rounded-[1.25rem] border border-gold/50 bg-[radial-gradient(ellipse_at_top_left,#2b2008,#120e05_60%)] px-4 py-5 text-left transition-transform active:scale-[0.98]"
        >
          <Image
            src="/images/Logo SG-WEB111.webp"
            alt=""
            width={103}
            height={180}
            className="h-10 w-auto"
          />
          <span className="min-w-0">
            <span className="block text-sm font-bold text-white">
              {siteConfig.company}
            </span>
            <span className="mt-1 flex items-center gap-1.5 text-[13px] font-bold text-gold">
              {c.legal.cta}
              <ArrowRight aria-hidden className="size-4 shrink-0" />
            </span>
          </span>
        </button>
      </motion.div>

      <div className="mt-16 tab:mt-8">
        <OutlineButton className="!min-h-12 w-full !text-sm" onClick={() => goTo(0)}>
          {c.home}
        </OutlineButton>
      </div>

      </div>
      </div>

      <BottomSheet
        open={legalOpen}
        onClose={() => setLegalOpen(false)}
        title={c.legal.title}
      >
        <p className="text-sm leading-relaxed text-muted">{c.legal.body}</p>
      </BottomSheet>

      <BottomSheet
        open={unavailableOpen}
        onClose={() => setUnavailableOpen(false)}
        title={c.unavailable}
      >
        <p className="text-sm leading-relaxed text-muted">
          {c.unavailableBody}
        </p>
      </BottomSheet>
    </motion.div>
    </FitHeight>
  );
}
