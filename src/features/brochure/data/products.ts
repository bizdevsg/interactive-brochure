import type { ProductId } from "../types/brochure";
import type { ContractSpec } from "@/lib/simulation";

/**
 * Spesifikasi kontrak. SEMUA angka di bawah berstatus SEMENTARA dan belum diverifikasi
 * terhadap dokumen kontrak resmi (PRD §6 SL-03). Jangan dipublikasikan sebelum disetujui.
 */
export interface Product {
  id: ProductId;
  name: string;
  /** Judul kolom pada tabel perbandingan */
  shortName: string;
  minOpening: string;
  /** Setara rupiah pada kurs tetap; kartu menampilkannya dan memberi tanda * */
  minOpeningIdr?: string;
  /** Kosong: baris "Satuan" pada kartu disembunyikan */
  unitRange?: string;
  /** Teks kartu di slide Produk */
  card: { name: string; opening: string; unit: string };
  verified: boolean;
  /** true: di slide pilihan akun, semua nilainya diganti "Coming Soon" */
  comingSoon?: boolean;
  spec: ContractSpec;
  /** Nilai untuk tabel perbandingan */
  rows: {
    contractSize: string;
    minLot: string;
    maxOpenLot: string;
    margin: string;
    commission: string;
    rollover: string;
    tick: string;
  };
}

/** Urutan tampil: Micro, Mini, Standard (kartu dan kolom tabel mengikuti urutan ini) */
export const products: Product[] = [
  {
    id: "mikro",
    name: "Micro Account",
    shortName: "Mikro",
    card: { name: "Mikro", opening: "$ 50", unit: "Satuan 0,01 – 0,05 lot" },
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
      contractSize: "100 oz t",
      minLot: "0,01",
      maxOpenLot: "0,05",
      margin: "10",
      commission: "0,01",
      rollover: "0,5",
      tick: "0,01",
    },
  },
  {
    id: "mini",
    name: "Mini Account",
    shortName: "Mini",
    card: { name: "Mini", opening: "$ 500", unit: "Satuan 0,1 – 0,5 lot" },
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
      contractSize: "100 oz t",
      minLot: "0,1",
      maxOpenLot: "0,5",
      margin: "100",
      commission: "0,1",
      rollover: "0,5",
      tick: "0,01",
    },
  },
  {
    id: "reguler",
    name: "Standard Account",
    shortName: "Standard",
    card: { name: "Standard", opening: "$ 10,000", unit: "> 1 lot" },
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
      contractSize: "100 oz t",
      minLot: "1",
      maxOpenLot: "> 1",
      margin: "1000",
      commission: "15",
      rollover: "5",
      tick: "0,01",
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
  { key: "rollover", label: "Rollover BUY/SELL (USD/lot/malam)" },
  { key: "tick", label: "Tick harga (USD/oz)" },
];

export const productsContent = {
  titleLead: "Pahami Pilihan",
  titleHighlight: "Akun Solid",
  description:
    "Pahami kebutuhan pembukaan awal dan spesifikasi setiap jenis akun sebelum menentukan pilihan.",
  minOpeningLabel: "Minimal Pembukaan",
  unitLabel: "Satuan",
  parameterLabel: "Parameter",
  tempBadge: "SEMENTARA",
  comingSoon: "Coming Soon",
  selected: "Dipilih",
  note: "Konversi ke rupiah menggunakan kurs tetap (fixed rate): USD 1 = IDR 10.000.",
};

/** Data simulasi edukatif (bukan harga pasar nyata). */
export const simulationContent = {
  titleLead: "Harga Berubah.",
  titleHighlight: "Apa Dampaknya?",
  accountLabel: "Jenis akun",
  productNames: {
    mikro: "Gold Mikro",
    mini: "Gold Mini",
    reguler: "Gold Standard",
  } as Record<ProductId, string>,
  /** Rentang lot singkat di kartu pemilih akun */
  productRanges: {
    mikro: "0,01–0,05 lot",
    mini: "0,1–0,5 lot",
    reguler: ">1 lot",
  } as Record<ProductId, string>,
  /** Gambar kecil per akun di pemilih akun; akun tanpa gambar memakai ikon cadangan. */
  productImages: {
    mikro: "/images/akun-mikro.webp",
    mini: "/images/akun-mini.webp",
    reguler: "/images/akun-standard.webp",
  } as Partial<Record<ProductId, string>>,
  scenarioLabel: "Skenario hipotetis:",
  scenarios: [
    { move: 10, label: "Naik +10" },
    { move: -10, label: "Turun -10" },
  ],
  rolloverHint:
    "Jumlah malam yang dikenakan rollover menurut aturan cutoff, akhir pekan, dan libur yang terverifikasi, bukan jumlah tanggal kalender.",
  calculate: "Hitung Potensi",
  methodLink: "Cara Menghitung",
  description:
    "Geser perubahan harga dan lihat dampaknya pada posisi BUY atau SELL. Rugi dan untung sama-sama mungkin.",
  entryPrice: 2000,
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
    "Simulasi perhitungan menggunakan harga ilustrasi, bukan harga pasar aktual atau rekomendasi transaksi.",
  buyHint: "Entry",
  sellHint: "Entry",
  openLabel: "Harga buka/New (USD/oz)",
  closeLabel: "Harga tutup/Liquid (USD/oz)",
  lotLabel: "Lot",
  rolloverLabel: "Malam rollover",
  grossLabel: "Simulasi PERHITUNGAN",
  locked: "Belum termasuk komisi, rollover, pajak, dan biaya lainnya.",
  invalid:
    "Masukkan harga positif, lot dalam rentang produk, dan malam rollover berupa bilangan bulat nol atau lebih.",
  methodTitle: "CARA MENGHITUNG",
  methodGross:
    "Simulasi Perhitungan = Jika BUY (Harga Liquid − Harga New), Jika SELL (Harga New - Harga Liquid) × ukuran kontrak × lot.",
  methodNote:
    "Harga eksekusi sudah memuat spread, sehingga spread tidak dikurangi lagi. Margin hanya dana jaminan, bukan batas kerugian.",
};
