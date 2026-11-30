import { createContext, useContext } from "react";

export interface BrochureContextValue {
  index: number;
  goTo: (i: number) => void;
  next: () => void;
  prev: () => void;
  openRisk: () => void;
  /** true setelah pengguna berpindah slide (untuk memindah fokus secara terkontrol) */
  navigated: boolean;
  /** true bila section Sampul di halaman pembuka sudah dimunculkan */
  coverRevealed: boolean;
  revealCover: () => void;
  /** ID butir cek kesiapan yang sudah dicentang (bertahan saat pindah slide) */
  checked: string[];
  toggleChecked: (id: string) => void;
}

export const BrochureContext = createContext<BrochureContextValue | null>(null);

export function useBrochure(): BrochureContextValue {
  const ctx = useContext(BrochureContext);
  if (!ctx) throw new Error("useBrochure harus dipakai di dalam BrochureShell");
  return ctx;
}
