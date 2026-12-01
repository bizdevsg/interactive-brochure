/**
 * Konfigurasi terpusat. Semua URL/kontak WAJIB diverifikasi (PRD §6 SL-11, §14).
 * Nilai `null` = belum diverifikasi → UI menampilkan tombol nonaktif, bukan data karangan.
 */
export const siteConfig = {
  name: "SGB Interactive Brochure",
  company: "PT Solid Gold Berjangka",
  description:
    "Brosur digital interaktif pengenalan Gold Mini dan Gold Mikro melalui aplikasi Solid Gold Berjangka. Materi edukasi, bukan ajakan bertransaksi.",
  /** Isi dengan domain produksi, mis. https://brosur.example.com */
  url: import.meta.env.PUBLIC_SITE_URL ?? "http://localhost:3000",
} as const;

export interface OfficialLink {
  id: string;
  title: string;
  subtitle: string;
  /** null = belum diverifikasi */
  href: string | null;
}

export const officialLinks: OfficialLink[] = [
  {
    id: "website",
    title: "Website Resmi",
    subtitle: "Baca informasi hukum lengkap",
    href: "https://sg-berjangka.com/id",
  },
  {
    id: "android",
    title: "Unduh untuk Android",
    subtitle: "Google Play",
    href: "https://play.google.com/store/apps/details?id=com.solidgoldberjangka.minimicro&pcampaignid=web_share",
  },
  {
    id: "ios",
    title: "Unduh untuk iOS",
    subtitle: "App Store",
    href: "https://apps.apple.com/id/app/solid/id6756168987?l=id",
  },
];

/** Halaman akun demo resmi. null = belum diverifikasi. */
export const demoAccountUrl: string | null = null;

/** Dokumen pemberitahuan risiko resmi. null = belum tersedia. */
export const riskDocumentUrl: string | null = null;
