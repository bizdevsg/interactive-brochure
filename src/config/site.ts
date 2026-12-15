/**
 * Konfigurasi terpusat. Semua URL/kontak WAJIB diverifikasi (PRD §6 SL-11, §14).
 * Nilai `null` = belum diverifikasi → UI menampilkan tombol nonaktif, bukan data karangan.
 */
export const siteConfig = {
  name: "Rifan Financindo Interactive Brochure",
  company: "PT Rifan Financindo Berjangka",
  description:
    "Brosur digital interaktif pengenalan Gold Mini dan Gold Mikro melalui aplikasi ProTrader. Materi edukasi, bukan ajakan bertransaksi.",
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
    href: "https://www.rf-berjangka.com/",
  },
];

export interface AppGroup {
  id: string;
  title: string;
  /** stack = tombol bertumpuk, row = berdampingan */
  layout: "stack" | "row";
  links: OfficialLink[];
}

/** Unduhan aplikasi, dikelompokkan per aplikasi. href null = URL belum tersedia. */
export const appGroups: AppGroup[] = [
  {
    id: "protrader",
    title: "Unduh Aplikasi Pro Trader",
    layout: "stack",
    links: [
      {
        id: "android",
        title: "Pro Trader RoyalAssetindo",
        subtitle: "Google Play",
        href: "https://play.google.com/store/apps/details?id=com.royalassetindo.protrader&pcampaignid=web_share",
      },
      {
        id: "ios",
        title: "Pro Trader RoyalAssetindo",
        subtitle: "App Store",
        href: "https://apps.apple.com/id/app/pro-trader-royalassetindo/id6502900138",
      },
    ],
  },
  {
    id: "rifan",
    title: "Unduh Aplikasi Rifan Financindo",
    layout: "stack",
    links: [
      { id: "android", title: "Rifan Financindo", subtitle: "Google Play", href: "https://play.google.com/store/apps/details?id=com.rfb.mobile.rfb_mobile&pcampaignid=web_share" },
      { id: "ios", title: "Rifan Financindo", subtitle: "App Store", href: "https://apps.apple.com/id/app/rifan-financindo/id6758288670" },
    ],
  },
];

/** Materi edukasi RFB, tujuan tautan "Pelajari Dasar Trading" di slide kuis. null = belum tersedia. */
export const ebookUrl: string | null = "https://www.rf-berjangka.com/";

/** Halaman akun demo (regol) RFB, tujuan tombol "Coba Demonya" di slide kuis. null = belum tersedia. */
export const demoAccountUrl: string | null =
  "https://regol.rifan-financindo-berjangka.co.id/";

/** Dokumen pemberitahuan risiko resmi. null = belum tersedia. */
export const riskDocumentUrl: string | null = null;
