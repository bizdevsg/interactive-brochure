import type { ProductId } from "../types/brochure";
import type { ContractSpec } from "@/lib/simulation";

/**
 * Spesifikasi kontrak. SEMUA angka di bawah berstatus SEMENTARA dan belum diverifikasi
 * terhadap dokumen kontrak resmi (PRD §6 SL-03). Jangan dipublikasikan sebelum disetujui.
 */
export interface Product {
  id: ProductId;
  name: string;
  shortName: string;
  minOpening: string;
  minOpeningIdr?: string;
  unitRange?: string;
  card: { name: string; opening: string };
  verified: boolean;
  comingSoon?: boolean;
  spec: ContractSpec;
  rows: {
    contractSize: string;
    minLot: string;
    maxOpenLot: string;
    margin: string;
    commission: string;
    spread: string;
  };
}

/** Urutan tampil: Micro, Mini, Standard (kartu dan kolom tabel mengikuti urutan ini) */
export const products: Product[] = [
  {
    id: "mikro",
    name: "Micro Account",
    shortName: "Mikro",
    card: { name: "Mikro", opening: "$ 50" },
    comingSoon: false,
    minOpening: "USD 50,00",
    unitRange: "0,01 - 0,05 lot",
    verified: false,
    spec: {
      ouncesPerLot: 100,
      lots: 0.01,
      marginPerLot: 10,
      commissionPerLot: null,
    },
    rows: {
      contractSize: "100",
      minLot: "0,01",
      maxOpenLot: "0,05",
      margin: "10",
      commission: "0,01",
      spread: "0,02",
    },
  },
  {
    id: "mini",
    name: "Mini Account",
    shortName: "Mini",
    card: { name: "Mini", opening: "$ 500" },
    comingSoon: false,
    minOpening: "USD 500,00",
    unitRange: "0,1 - 0,5 lot",
    verified: false,
    spec: {
      ouncesPerLot: 100,
      lots: 0.1,
      marginPerLot: 100,
      commissionPerLot: null,
    },
    rows: {
      contractSize: "100",
      minLot: "0,1",
      maxOpenLot: "0,5",
      margin: "100",
      commission: "0,1",
      spread: "0,2",
    },
  },
  {
    id: "reguler",
    name: "Standard Account",
    shortName: "Standard",
    card: { name: "Standard", opening: "$ 10,000" },
    comingSoon: false,
    minOpening: "USD 10.000,00",
    unitRange: "1 lot - ∞ lot",
    verified: false,
    spec: {
      ouncesPerLot: 100,
      lots: 1,
      marginPerLot: 1000,
      commissionPerLot: 15,
    },
    rows: {
      contractSize: "100",
      minLot: "1",
      maxOpenLot: "> 1",
      margin: "1000",
      commission: "15",
      spread: "0,4",
    },
  },
];

/** Akun yang bisa dipilih di simulasi harga: semua akun, urut sama dengan slide Produk */
export const simulationProducts = products;

export const comparisonRows: { key: keyof Product["rows"]; label: string }[] = [
  { key: "contractSize", label: "Ukuran kontrak (oz/lot)" },
  { key: "minLot", label: "Minimum lot" },
  { key: "maxOpenLot", label: "Batas lot terbuka" },
  { key: "margin", label: "Margin (USD/lot)" },
  { key: "commission", label: "Komisi (USD/lot)" },
  { key: "spread", label: "Spread (USD/lot/side)" },
];

export const productsContent = {
  titleLead: "Mulai Dengan",
  titleHighlight: "Akun Standard",
  description:
    "Pahami kebutuhan pembukaan awal dan spesifikasi setiap jenis akun sebelum menentukan pilihan.",
  minOpeningLabel: "Minimal Pembukaan",
  unitLabel: "Satuan",
  parameterLabel: "Parameter",
  tempBadge: "SEMENTARA",
  comingSoon: "Coming Soon",
  selected: "Dipilih",
  note: "*Konversi ke rupiah menggunakan kurs tetap (fixed rate)\nUSD 1 = IDR 10.000,00",
  /** Akun yang ditampilkan di slide ini (desain BestProfit hanya memuat akun Standard) */
  featuredId: "reguler" as ProductId,
  /** Keterangan lot di kartu akun */
  lotNote: "> 1 lot",
};

/** Data simulasi edukatif (bukan harga pasar nyata). */
export const simulationContent = {
  titleLead: "Harga Berubah,",
  titleHighlight: "Apa Dampaknya?",
  accountLabel: "Jenis akun",
  productNames: {
    mikro: "Mikro",
    mini: "Mini",
    reguler: "Standard",
  } as Record<ProductId, string>,
  /** Rentang lot singkat di kartu pemilih akun */
  productRanges: {
    mikro: "0,01–0,05 lot",
    mini: "0,1–0,5 lot",
    reguler: ">1 lot",
  } as Record<ProductId, string>,
  scenarioLabel: "Skenario hipotetis:",
  scenarios: [
    { move: 10, label: "Naik +10" },
    { move: -10, label: "Turun -10" },
  ],
  rolloverHint:
    "Jumlah malam yang dikenakan rollover menurut aturan cutoff, akhir pekan, dan libur yang terverifikasi, bukan jumlah tanggal kalender.",
  calculate: "Hitung Potensi",
  methodLink: "Cara Perhitungan",
  description:
    "Geser perubahan harga dan lihat dampaknya pada posisi BUY atau SELL. Rugi dan untung sama-sama mungkin.",
  entryPrice: 2000,
  /** Harga contoh awal di kolom simulasi (hipotetis, bukan harga pasar) */
  defaultOpen: 4500,
  defaultClose: 4550,
  /** Akun yang disimulasikan (desain BestProfit hanya memuat akun Standard) */
  accountId: "reguler" as ProductId,
  moveMin: -20,
  moveMax: 20,
  moveStep: 1,
  assumptions: [
    "Harga masuk 2.000,00 USD/oz adalah angka contoh, bukan harga pasar.",
    "Hasil = (harga keluar − harga masuk) × oz/lot × lot, dibalik untuk SELL.",
    "Tanpa spread, swap, pajak, dan biaya lain. Komisi belum dikonfirmasi, jadi dihitung 0.",
    "Spesifikasi kontrak masih sementara dan belum diverifikasi.",
  ],
  disclaimer: "Simulasi edukatif, bukan janji atau prediksi hasil nyata.",
  practiceDescription:
    "Simulasikan posisi BUY dan SELL untuk memahami bagaimana perubahan harga memengaruhi hasil transaksi.",
  practiceNotice:
    "Latihan hitung. Harga contoh bersifat hipotetis, bukan saran dan bukan harga pasar. Tidak ada order sungguhan yang dikirim.",
  buyHint: "Entry",
  sellHint: "Entry",
  openLabel: "Harga buka/New (USD/oz)",
  closeLabel: "Harga tutup/Liquid (USD/oz)",
  lotLabel: "Lot",
  rolloverLabel: "Malam rollover",
  grossLabel: "Simulasi PERHITUNGAN",
  locked: "Belum termasuk komisi, rollover, dan pajak.",
  invalid:
    "Masukkan harga positif, lot dalam rentang produk, dan malam rollover berupa bilangan bulat nol atau lebih.",
  methodTitle: "CARA MENGHITUNG",
  methodGross:
    "Simulasi Perhitungan = Jika BUY (Harga Liquid − Harga New), Jika SELL (Harga New - Harga Liquid) × ukuran kontrak × lot.",
  methodNote:
    "Harga eksekusi sudah memuat spread, sehingga spread tidak dikurangi lagi. Margin hanya dana jaminan, bukan batas kerugian.",
};
