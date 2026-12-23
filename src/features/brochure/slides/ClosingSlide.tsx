import {
  Fragment,
  useEffect,
  useId,
  useRef,
  useState,
  type ReactNode,
} from "react";
import { motion } from "motion/react";
import {
  ChevronRight,
  ExternalLink,
  Moon,
  Power,
  Radio,
  Sun,
  Sunrise,
} from "lucide-react";
import { BottomSheet } from "@/components/ui/BottomSheet";
import { Image } from "@/components/ui/Image";
import { OutlineButton } from "@/components/ui/OutlineButton";
import { officialLinks, socialLinks, tiktokLiveUrl } from "@/config/site";
import { asset } from "@/lib/asset";
import { isInstalledApp } from "@/lib/installed";
import { useBrochure } from "../components/BrochureContext";
import { enter, useReplayOnView } from "../components/enter";
import { closingContent as c } from "../data/content";

const iconClass = "size-8 shrink-0";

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
      <path
        fill="#34a853"
        d="M3 2.4 13.2 12l3.3-3.2L5 2.2C4.2 1.8 3.4 1.9 3 2.4z"
      />
      <path
        fill="#ea4335"
        d="M3 21.6 13.2 12l3.3 3.2L5 21.8c-.8.4-1.6.3-2-.2z"
      />
      <path
        fill="#fbbc04"
        d="m16.5 8.8 4 2.3c.9.5.9 1.3 0 1.8l-4 2.3-3.3-3.2z"
      />
    </svg>
  );
}

function AppleIcon() {
  return (
    <svg
      aria-hidden
      viewBox="0 0 24 24"
      className={`${iconClass} fill-current`}
    >
      <path d="M16.365 1.43c0 1.14-.493 2.27-1.177 3.08-.744.9-1.99 1.57-2.987 1.57-.12 0-.23-.02-.3-.03-.01-.06-.04-.22-.04-.39 0-1.15.572-2.27 1.206-2.98.804-.94 2.142-1.64 3.248-1.68.03.13.05.28.05.43zm4.565 15.71c-.03.07-.463 1.58-1.518 3.12-.945 1.34-1.94 2.71-3.43 2.71-1.517 0-1.9-.88-3.63-.88-1.698 0-2.302.91-3.67.91-1.377 0-2.332-1.26-3.428-2.8-1.287-1.82-2.323-4.63-2.323-7.28 0-4.28 2.797-6.55 5.552-6.55 1.448 0 2.675.95 3.6.95.865 0 2.222-1.01 3.902-1.01.613 0 2.886.06 4.374 2.19-.13.09-2.383 1.37-2.383 4.19 0 3.26 2.854 4.42 2.955 4.45z" />
    </svg>
  );
}

function TikTokIcon() {
  return (
    <svg aria-hidden viewBox="0 0 24 24" className="size-6 fill-current">
      <path d="M19.59 6.69a4.83 4.83 0 0 1-3.77-4.25V2h-3.45v13.67a2.89 2.89 0 0 1-5.2 1.74 2.89 2.89 0 0 1 2.31-4.64 2.93 2.93 0 0 1 .88.13V9.4a6.84 6.84 0 0 0-1-.05A6.33 6.33 0 0 0 5 20.1a6.34 6.34 0 0 0 10.86-4.43v-7a8.16 8.16 0 0 0 4.77 1.52v-3.4a4.85 4.85 0 0 1-1-.1z" />
    </svg>
  );
}

function InstagramIcon() {
  return (
    <svg
      aria-hidden
      viewBox="0 0 24 24"
      className="size-6"
      fill="none"
      stroke="currentColor"
      strokeWidth="2.2"
    >
      <rect x="3" y="3" width="18" height="18" rx="5.5" />
      <circle cx="12" cy="12" r="4.2" />
      <circle cx="17.5" cy="6.5" r="1" fill="currentColor" stroke="none" />
    </svg>
  );
}

function YouTubeIcon() {
  return (
    <svg aria-hidden viewBox="0 0 24 24" className="size-7">
      <rect x="2" y="5.5" width="20" height="13" rx="4" fill="currentColor" />
      <path d="M10 9.2v5.6l4.8-2.8z" fill="#f0b100" />
    </svg>
  );
}

/** Ikon sosial media per ID di config/site.ts (socialLinks) */
const socialIcons: Record<string, () => ReactNode> = {
  tiktok: TikTokIcon,
  instagram: InstagramIcon,
  youtube: YouTubeIcon,
};

/** Tampilan tombol per ID tautan di config/site.ts, urut sesuai daftar di sana */
const linkLooks: Record<string, { Icon: () => ReactNode; gradient: string }> = {
  website: {
    Icon: WebsiteIcon,
    gradient: "from-[#FED057] to-[#FFCC00]",
  },
  android: {
    Icon: PlayIcon,
    gradient: "from-[#FED057] to-[#FFCC00]",
  },
  ios: {
    Icon: AppleIcon,
    gradient: "from-[#FED057] to-[#FFCC00]",
  },
};

const liveIcons: Record<string, typeof Sun> = {
  pagi: Sunrise,
  siang: Sun,
  malam: Moon,
};

/** Kartu jadwal live TikTok (dibuat dengan kode, jadi jam dan teks bisa diubah di data/content.ts). */
function LiveSchedule() {
  const live = c.live;
  return (
    <motion.section
      {...enter({ y: 30 }, 0.95)}
      aria-label={`${live.titleLead} ${live.titleHighlight}`}
      className="relative mt-5 mx-auto overflow-hidden rounded-[1.6rem] border border-gold/50 bg-black bg-bottom bg-cover px-[4.5%] pb-[5%] pt-[5.5%] text-shadow-none"
      style={{
        backgroundImage: `url('${asset("/images/slide-9/live-bg.webp")}')`,
      }}
    >
      <Image
        src="/images/slide-9/live-phone.webp"
        alt=""
        className="pointer-events-none absolute right-[2%] max-w-30 top-5"
      />

      <div className="relative">
        <h2 className="text-2xl sm:text-4xl font-extrabold leading-[1.15] text-white">
          {live.titleLead}
          <span className="block text-gold">{live.titleHighlight}</span>
        </h2>

        <ul className="mt-[7%] flex items-center gap-3">
          {live.times.map((slot, i) => {
            return (
              <Fragment key={slot.id}>
                {i > 0 && (
                  <li
                    aria-hidden
                    className="h-15 w-2 rounded-full bg-gold/70"
                  />
                )}

                <li className="grid w-full place-items-center gap-0.5 rounded-2xl border border-gold/50 bg-linear-to-b from-[#3d2c12]/90 to-[#17110a]/90 px-1 pb-3 pt-2.5 text-center">
                  <Image src={slot.image} alt="" className="h-7 mb-1" />
                  <span className="text-xl sm:text-2xl font-extrabold leading-none text-white">
                    <span className="sr-only">{slot.label}, pukul </span>
                    {slot.time}
                  </span>
                  <span className="text-sm sm:text-base font-extrabold leading-none text-gold">
                    {live.unit}
                  </span>
                </li>
              </Fragment>
            );
          })}
        </ul>

        <p className="mx-auto mt-[5%] max-w-[15rem] text-center text-xs sm:text-sm leading-snug text-white">
          {live.description}
        </p>

        <a
          href={tiktokLiveUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="mx-auto mt-[4%] flex max-w-xs items-center overflow-hidden rounded-full border border-gold/50 bg-black/60 transition-transform active:scale-[0.98]"
        >
          <span className="grid h-9 w-14 shrink-0 place-items-center rounded-full bg-linear-to-r from-[#ff2d2d] to-[#c4121a] text-white">
            <Radio aria-hidden className="size-5" />
          </span>
          <span className="flex-1 text-center text-sm md:text-base font-bold text-white">
            {live.ctaLead} <span className="text-gold">{live.handle}</span>
          </span>
          <ChevronRight aria-hidden className="mr-2 size-5 text-gold" />
          <span className="sr-only">(buka TikTok di tab baru)</span>
        </a>
      </div>
    </motion.section>
  );
}

const linkStyle =
  "flex min-h-16 w-full items-center gap-3.5 rounded-[1.25rem] border border-[#ff7a00] bg-linear-to-r py-3 pl-[clamp(1.1rem,7vw,1.75rem)] pr-[clamp(1rem,8vw,2.25rem)] text-left text-black transition-transform active:scale-[0.98]";

export function ClosingSlide() {
  const { goTo } = useBrochure();
  const [unavailableOpen, setUnavailableOpen] = useState(false);
  const [closeHintOpen, setCloseHintOpen] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);
  const shown = useReplayOnView(rootRef);

  // Tombol tutup hanya untuk aplikasi terpasang. Di tab browser biasa, script tidak
  // boleh menutup tab, jadi tombolnya disembunyikan. Dicek setelah mount agar SSR cocok.
  const [installed, setInstalled] = useState(false);
  useEffect(() => setInstalled(isInstalledApp()), []);

  const closeApp = () => {
    window.close();
    // Browser sering menolak window.close() untuk halaman yang tidak dibuka lewat script
    // (termasuk PWA). Bila halaman masih terbuka, beri petunjuk manual.
    setTimeout(() => setCloseHintOpen(true), 400);
  };

  return (
    // Ukuran asli di semua layar; bila isi lebih tinggi dari layar, slide digulir
    <>
      <motion.div
        ref={rootRef}
        initial="hidden"
        animate={shown ? "shown" : "hidden"}
        // Setinggi layar (dikurangi safe-area) agar tombol Back to Home bisa menempel di dasar (mt-auto)
        className="relative flex min-h-[calc(100dvh-1rem-var(--safe-bottom))] flex-col pb-4"
      >
        {/* Tablet: banner di kiri, judul dan tautan di kanan */}
        <div>
          {/* -mx-5: gambar utama melebar sampai tepi layar. Bagian bawahnya sudah transparan. */}
          {/* <motion.div
            {...enter({ y: 60, scale: 0.94 }, 0.35)}
            className="pointer-events-none -mx-5 pt-[var(--safe-top)] min-[480px]:mx-auto min-[480px]:max-w-md min-[480px]:[mask-image:radial-gradient(ellipse_closest-side_at_center,#000_62%,transparent_100%)]"
          >
            <Image
              src="/images/slide-9/banner.webp"
              alt="Tangan memegang ponsel yang menampilkan aplikasi Solid Gold Berjangka"
              width={446}
              height={479}
              className="h-auto w-full"
              priority
            />
          </motion.div> */}

          <LiveSchedule />

          <div>
            <motion.h1
              {...enter({ y: 30 }, 0.45)}
              className="relative mt-4 text-[clamp(1.75rem,7.5vw,2rem)] text-center font-extrabold leading-[1.1] tracking-tight text-white tab:text-5xl"
            >
              {c.titleLead}{" "}
              <span className="text-gold text-center">{c.titleHighlight}</span>
            </motion.h1>

            <ul className="mt-5 space-y-3">
              {officialLinks.map((link, i) => {
                const look = linkLooks[link.id] ?? linkLooks.website;
                const classes = `${linkStyle} ${look.gradient}`;
                const contents = (
                  <>
                    <look.Icon />
                    <span className="min-w-0 flex-1">
                      <span className="block text-[clamp(15px,4.4vw,17px)] fit:text-xl font-bold leading-tight tab:text-xl">
                        {link.title}
                      </span>
                      <span className="block text-[clamp(12.5px,3.6vw,14px)] fit:text-base font-bold leading-tight tab:text-base">
                        {link.subtitle}
                      </span>
                    </span>
                    <ExternalLink aria-hidden className="size-4 shrink-0" />
                  </>
                );
                return (
                  <motion.li
                    key={link.id}
                    {...enter({ y: 30 }, 0.65 + i * 0.1)}
                  >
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

            {/* Media sosial resmi. Alamat diisi di config/site.ts (socialLinks); null = belum diverifikasi. */}
            {/* <ul
              aria-label={c.socialLabel}
              className="mt-6 flex items-center justify-center gap-4"
            >
              {socialLinks.map((link, i) => {
                const Icon = socialIcons[link.id];
                const classes =
                  "grid size-12 place-items-center rounded-full bg-linear-to-b from-[#ffd90f] to-[#ffa305] text-black transition-transform active:scale-95";
                return (
                  <motion.li
                    key={link.id}
                    {...enter({ y: 20, scale: 0.8 }, 1 + i * 0.08)}
                  >
                    {link.href ? (
                      <a
                        href={link.href}
                        target="_blank"
                        rel="noopener noreferrer"
                        aria-label={link.title}
                        className={classes}
                      >
                        <Icon />
                      </a>
                    ) : (
                      <button
                        type="button"
                        aria-haspopup="dialog"
                        aria-label={link.title}
                        onClick={() => setUnavailableOpen(true)}
                        className={classes}
                      >
                        <Icon />
                      </button>
                    )}
                  </motion.li>
                );
              })}
            </ul> */}
          </div>
        </div>

        {/* Menempel di dasar layar: root setinggi layar, mt-auto mendorongnya ke bawah */}
        <div className="mt-auto pt-6">
          <OutlineButton
            className="!min-h-12 w-full !text-sm"
            onClick={() => goTo(0)}
          >
            {c.home}
          </OutlineButton>
          {installed && (
            <OutlineButton
              className="mt-3 !min-h-12 w-full !text-sm"
              onClick={closeApp}
            >
              <Power aria-hidden className="size-4" />
              {c.closeApp}
            </OutlineButton>
          )}
          {/* Disclaimer: fine print di dasar halaman, di bawah tombol */}
          <p className="mt-4 text-center text-[0.625rem] leading-snug text-white/50 tab:text-xs">
            <strong className="font-semibold uppercase tracking-wider text-gold/80">
              {c.disclaimer.title}:
            </strong>{" "}
            {c.disclaimer.text}
          </p>
        </div>

        <BottomSheet
          open={closeHintOpen}
          onClose={() => setCloseHintOpen(false)}
          title={c.closeApp}
        >
          <p className="text-sm leading-relaxed text-muted">
            {c.closeAppHint}
          </p>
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
    </>
  );
}
