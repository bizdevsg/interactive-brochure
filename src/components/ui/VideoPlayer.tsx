import { useEffect, useRef, useState, type ReactNode } from "react";
import {
  Loader2,
  Maximize,
  Minimize,
  Pause,
  Play,
  RotateCcw,
  Volume2,
  VolumeX,
} from "lucide-react";
import { asset } from "@/lib/asset";
import { cn } from "@/lib/cn";
import { Image } from "./Image";

/** Lama kontrol tetap tampil saat video berjalan */
const HIDE_CONTROLS_MS = 2500;

type Status = "loading" | "playing" | "paused" | "ended";

type IosVideo = HTMLVideoElement & { webkitEnterFullscreen?: () => void };

function formatTime(seconds: number) {
  if (!Number.isFinite(seconds) || seconds < 0) return "0:00";
  const whole = Math.floor(seconds);
  return `${Math.floor(whole / 60)}:${String(whole % 60).padStart(2, "0")}`;
}

/** Logo di pojok kanan bawah. Hiasan di layar, tidak menyatu dengan file video. */
export function Watermark({ className }: { className?: string }) {
  return (
    // Logo BestProfit bertulisan gelap, jadi diberi alas putih agar terbaca di atas video
    <span
      className={cn(
        "pointer-events-none absolute right-3 select-none rounded-md bg-white/85 px-1.5 py-1",
        className,
      )}
    >
      <Image
        src="/images/bpf/logo-header.webp"
        alt=""
        width={700}
        height={143}
        className="h-5 w-auto"
      />
    </span>
  );
}

function ControlButton({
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
      className="grid size-11 shrink-0 place-items-center rounded-full text-white transition-transform active:scale-90"
    >
      {children}
    </button>
  );
}

/**
 * Pemutar video dengan kontrol sendiri: putar/jeda, geser posisi, bisukan, dan layar
 * penuh. Dipasang setelah pengguna menekan putar, jadi tidak ada suara tanpa diminta.
 */
export function VideoPlayer({
  src,
  title,
  onError,
}: {
  src: string;
  title: string;
  onError?: () => void;
}) {
  const rootRef = useRef<HTMLDivElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const hideTimer = useRef<number | undefined>(undefined);
  const [status, setStatus] = useState<Status>("loading");
  const [time, setTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [muted, setMuted] = useState(false);
  const [fullscreen, setFullscreen] = useState(false);
  const [awake, setAwake] = useState(true);

  const controlsVisible = awake || status === "paused" || status === "ended";
  const progress = duration ? (time / duration) * 100 : 0;

  const wake = () => {
    setAwake(true);
    window.clearTimeout(hideTimer.current);
    hideTimer.current = window.setTimeout(
      () => setAwake(false),
      HIDE_CONTROLS_MS,
    );
  };

  useEffect(() => {
    // Bila browser menolak putar otomatis, tampilkan tombol putar
    videoRef.current?.play().catch(() => setStatus("paused"));
    const onChange = () =>
      setFullscreen(document.fullscreenElement === rootRef.current);
    document.addEventListener("fullscreenchange", onChange);
    return () => {
      document.removeEventListener("fullscreenchange", onChange);
      window.clearTimeout(hideTimer.current);
    };
  }, []);

  const toggle = () => {
    const video = videoRef.current;
    if (!video) return;
    wake();
    if (video.paused) video.play().catch(() => setStatus("paused"));
    else video.pause();
  };

  const toggleFullscreen = () => {
    if (document.fullscreenElement) {
      void document.exitFullscreen();
    } else if (rootRef.current?.requestFullscreen) {
      // Seluruh pemutar dibuat penuh agar watermark dan kontrol ikut tampil
      void rootRef.current.requestFullscreen();
    } else {
      // iPhone hanya mendukung layar penuh bawaan video
      (videoRef.current as IosVideo | null)?.webkitEnterFullscreen?.();
    }
    wake();
  };

  const seek = (value: number) => {
    if (videoRef.current) videoRef.current.currentTime = value;
    setTime(value);
    wake();
  };

  const toggleLabel =
    status === "ended"
      ? "Putar ulang"
      : status === "playing"
        ? "Jeda"
        : "Putar";
  const CenterIcon =
    status === "ended" ? RotateCcw : status === "playing" ? Pause : Play;

  return (
    <div
      ref={rootRef}
      data-player
      onPointerMove={wake}
      onFocus={wake}
      onKeyDown={wake}
      className="relative size-full overflow-hidden bg-black"
    >
      <video
        ref={videoRef}
        src={asset(src)}
        autoPlay
        playsInline
        muted={muted}
        aria-label={title}
        // Tanpa menu unduh: nodownload untuk kontrol bawaan (mis. layar penuh iPhone),
        // klik kanan / tekan lama ("Simpan video") ditahan, dan PiP dimatikan
        controlsList="nodownload noremoteplayback"
        disablePictureInPicture
        onContextMenu={(e) => e.preventDefault()}
        // Tidak menerima sentuhan: tekan lama langsung pada <video> memunculkan menu "Download video".
        // Sentuhan ditangkap lapisan transparan di bawah.
        className="pointer-events-none size-full select-none object-contain [-webkit-touch-callout:none]"
        onPlaying={() => {
          setStatus("playing");
          wake();
        }}
        onWaiting={() => setStatus("loading")}
        onPause={() => setStatus("paused")}
        onEnded={() => setStatus("ended")}
        onLoadedMetadata={(e) => setDuration(e.currentTarget.duration)}
        onTimeUpdate={(e) => setTime(e.currentTarget.currentTime)}
        onError={onError}
      />

      {/* Lapisan sentuh di atas video. Sentuhan pertama saat kontrol tersembunyi hanya memunculkan kontrol */}
      <div
        aria-hidden
        className="absolute inset-0 select-none [-webkit-touch-callout:none]"
        onClick={() => (controlsVisible ? toggle() : wake())}
        onContextMenu={(e) => e.preventDefault()}
      />

      {status === "loading" ? (
        <span
          role="status"
          aria-label="Memuat video"
          className="pointer-events-none absolute inset-0 grid place-items-center"
        >
          <Loader2 className="size-10 animate-spin text-[#62beff]" aria-hidden />
        </span>
      ) : (
        <button
          type="button"
          onClick={toggle}
          aria-label={toggleLabel}
          className={cn(
            "absolute left-1/2 top-1/2 grid size-16 -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full border-2 border-white/80 bg-[#006fff]/85 text-white backdrop-blur-sm transition-opacity duration-300",
            !controlsVisible && "pointer-events-none opacity-0",
          )}
        >
          <CenterIcon
            className={cn(
              "size-7",
              status !== "ended" && "fill-current",
              status === "paused" && "ml-0.5",
            )}
            aria-hidden
          />
        </button>
      )}

      {/* Watermark naik saat kontrol tampil agar tidak tertutup */}
      <Watermark
        className={cn(
          "transition-[bottom] duration-300",
          // 68px: sedikit di atas bulatan garis durasi
          controlsVisible ? "bottom-17" : "bottom-3",
        )}
      />

      <div
        className={cn(
          "absolute inset-x-0 bottom-0 bg-linear-to-t from-black/90 via-black/60 to-transparent px-2 pb-1 pt-8 transition-opacity duration-300",
          !controlsVisible && "pointer-events-none opacity-0",
        )}
      >
        <input
          type="range"
          min={0}
          max={duration || 0}
          step={0.1}
          value={Math.min(time, duration || 0)}
          onChange={(e) => seek(Number(e.target.value))}
          aria-label="Posisi video"
          aria-valuetext={`${formatTime(time)} dari ${formatTime(duration)}`}
          style={{
            background: `linear-gradient(to right, #f0b100 ${progress}%, rgb(255 255 255 / 0.3) ${progress}%)`,
          }}
          className="mx-2 block h-1 w-[calc(100%-1rem)] cursor-pointer appearance-none rounded-full [&::-moz-range-thumb]:size-3.5 [&::-moz-range-thumb]:rounded-full [&::-moz-range-thumb]:border-0 [&::-moz-range-thumb]:bg-[#006fff] [&::-webkit-slider-thumb]:size-3.5 [&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:rounded-full [&::-webkit-slider-thumb]:bg-[#006fff]"
        />
        <div className="mt-1 flex items-center">
          <ControlButton label={toggleLabel} onClick={toggle}>
            {status === "playing" ? (
              <Pause className="size-5 fill-current" aria-hidden />
            ) : (
              <Play className="size-5 fill-current" aria-hidden />
            )}
          </ControlButton>
          <span className="min-w-0 flex-1 truncate text-xs tabular-nums text-white/90">
            {formatTime(time)} / {formatTime(duration)}
          </span>
          <ControlButton
            label={muted ? "Aktifkan suara" : "Bisukan"}
            onClick={() => {
              setMuted((m) => !m);
              wake();
            }}
          >
            {muted ? (
              <VolumeX className="size-5" aria-hidden />
            ) : (
              <Volume2 className="size-5" aria-hidden />
            )}
          </ControlButton>
          <ControlButton
            label={fullscreen ? "Keluar layar penuh" : "Layar penuh"}
            onClick={toggleFullscreen}
          >
            {fullscreen ? (
              <Minimize className="size-5" aria-hidden />
            ) : (
              <Maximize className="size-5" aria-hidden />
            )}
          </ControlButton>
        </div>
      </div>
    </div>
  );
}
