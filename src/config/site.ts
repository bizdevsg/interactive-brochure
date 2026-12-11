/**
 * Konfigurasi terpusat. Semua URL/kontak WAJIB diverifikasi (PRD §6 SL-11, §14).
 * Nilai `null` = belum diverifikasi → UI menampilkan tombol nonaktif, bukan data karangan.
 */
export const siteConfig = {
  name: "BestProfit Interactive Brochure",
  company: "PT Bestprofit Futures",
  description:
    "Brosur digital interaktif pengenalan Gold Mini dan Gold Mikro melalui aplikasi BestProfit. Materi edukasi, bukan ajakan bertransaksi.",
  /** Isi dengan domain produksi, mis. https://brosur.example.com */
  url: import.meta.env.PUBLIC_SITE_URL ?? "http://localhost:3000",
} as const;

export interface OfficialLink {
  id: string;
  title: string;
  subtitle: string;
  /** null = belum diverifikasi (tombol membuka penjelasan "Tautan belum tersedia") */
  href: string | null;
}

export const officialLinks: OfficialLink[] = [
  {
    id: "website",
    title: "Website Resmi",
    subtitle: "Informasi dari kanal resmi",
    href: "https://www.bestprofit-futures.co.id/",
  },
  {
    id: "android",
    title: "Download Aplikasi untuk Android",
    subtitle: "Google Play",
    href: "https://play.google.com/store/apps/details?id=com.royalassetindo.protrader&pcampaignid=web_share",
  },
  {
    id: "ios",
    title: "Download Aplikasi untuk iOS",
    subtitle: "App Store",
    href: "https://apps.apple.com/id/app/pro-trader-royalassetindo/id6502900138",
  },
];

/** Website resmi BestProfit, tujuan tautan "Pelajari Dasar Trading" di slide kuis. */
export const ebookUrl = "https://www.bestprofit-futures.co.id/";

/** Halaman login akun demo (regol), tujuan tombol "Coba Demonya" di slide kuis. */
export const demoAccountUrl = "https://regol.bestprofit-futures.co.id/login";

/** Dokumen pemberitahuan risiko resmi. null = belum tersedia. */
export const riskDocumentUrl: string | null = null;
