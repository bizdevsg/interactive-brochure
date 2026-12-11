import { createContext, useContext } from "react";
import type { Testimonial, Video } from "../../../server/types";

/** Konten yang bisa diubah admin (dibaca dari database di server, lalu dikirim ke island). */
export interface DynamicContent {
  testimonials: Testimonial[];
  videos: Video[];
}

const empty: DynamicContent = { testimonials: [], videos: [] };

export const DynamicContentContext = createContext<DynamicContent>(empty);

export const useDynamicContent = () => useContext(DynamicContentContext);
