export type SlideId =
  | "cover"
  | "ecosystem"
  | "products"
  | "simulation"
  | "video"
  | "testimonial"
  | "cost"
  | "risk"
  | "complaint"
  | "quiz"
  | "closing";

export interface SlideMeta {
  id: SlideId;
  /** Judul slide (PRD §5.2) */
  title: string;
  /** Label kategori pada header, mis. "PANDUAN PEMULA" */
  category: string;
  /** Label tombol Lanjut jika berbeda dari default */
  nextLabel?: string;
}

export type ProductId = "reguler" | "mini" | "mikro";

export interface QuizQuestion {
  id: string;
  question: string;
  options: { id: string; label: string }[];
  correctId: string;
  explanation: string;
}
