import type { ReactNode } from "react";
import { cn } from "@/lib/cn";

export function Badge({
  children,
  tone = "gold",
  className,
}: {
  children: ReactNode;
  /**
   * soon: oranye penuh untuk label "Segera Hadir". Hanya membawa warna dan font;
   * ukuran, padding, sudut, dan border diatur pemakai lewat className.
   */
  tone?: "gold" | "danger" | "soon";
  className?: string;
}) {
  // cn() tidak menggabungkan class yang bentrok (bukan tailwind-merge), jadi kelas
  // bawaan tiap tone sengaja tidak tumpang tindih dengan yang biasa diatur pemakai.
  const outline =
    "rounded-full border px-2.5 py-1 text-t10 uppercase tracking-[0.14em]";
  return (
    <span
      className={cn(
        "inline-flex items-center font-bold",
        tone === "gold" && `${outline} border-gold/50 text-gold`,
        tone === "danger" && `${outline} border-danger/60 text-danger`,
        tone === "soon" &&
          "bg-[#ff9500] leading-[1.1] text-black text-shadow-none",
        className,
      )}
    >
      {children}
    </span>
  );
}
