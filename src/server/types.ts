export type Status = "draft" | "published";

export interface Testimonial {
  id: string;
  name: string;
  role: string;
  quote: string;
  /** URL foto (mis. /uploads/xxx.webp), null = pakai ikon pengganti */
  photo: string | null;
  status: Status;
  sort: number;
}

export interface Video {
  id: string;
  title: string;
  summary: string;
  /** URL video (mis. /uploads/xxx.mp4) */
  src: string;
  status: Status;
  sort: number;
}

export type ResourceName = "testimonials" | "videos";
