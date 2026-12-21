/**
 * Konten bisnis terpusat, terpisah dari UI (PRD §9.7).
 * Item bertanda `verified: false` belum diverifikasi → UI menampilkan label "Perlu verifikasi".
 * Semua teks WAJIB melalui proses persetujuan sebelum publikasi (PRD §14.1).
 */

export const coverContent = {
  titleLead: "Sesuaikan Gaya Tradingmu",
  titleHighlight: ["Melalui Aplikasi", "Pro Trader"],
  description:
    "Kenali akun Mikro, Mini, dan Standard melalui aplikasi BestProfit. Pahami cara kerja, biaya, dan risikonya sebelum menentukan langkah Anda.",
  cta: "Mulai Presentasi",
};

export const introContent = {
  titleLead: "Kenapa Pilih",
  titleHighlight: "Aplikasi Pro Trader",
  description:
    "Gold Mini & Gold Mikro melalui BestProfit. Mulai dari cara kerja, bukan janji hasil.",
  readMore: "Baca pengantar",
  intro: {
    title: "Pengantar",
    paragraphs: [
      "Gold Mini dan Gold Mikro adalah dua jenis akun untuk berdagang emas yang dapat diakses melalui aplikasi BestProfit.",
      "Brosur ini menjelaskan cara kerjanya langkah demi langkah: siapa saja pihak yang terlibat, perbedaan kedua akun, pengaruh perubahan harga, biaya, dan risiko.",
      "Materi ini bersifat edukatif. Tidak ada janji keuntungan dan bukan ajakan untuk bertransaksi.",
    ],
  },
  imageHint: "Ketuk gambar untuk memperbesar",
  featuresLabel: "KEUNGGULAN BESTPROFIT",
};

/**
 * Kartu keunggulan di sampul. `image`: ilustrasi 3D di public/images/bpf.
 * Teks klaim wajib disetujui sebelum rilis (PRD §14.1).
 */
export interface CoverFeature {
  id: string;
  label: string;
  image: string;
}

export const coverFeatures: CoverFeature[] = [
  { id: "broker", label: "Wakil Pialang Profesional", image: "/images/bpf/card-1.webp" },
  { id: "demo", label: "Online Trading & Demo", image: "/images/bpf/card-2.webp" },
  { id: "report", label: "Laporan Transaksi Harian", image: "/images/bpf/card-3.webp" },
  { id: "segregated", label: "Rekening Terpisah", image: "/images/bpf/card-4.webp" },
  { id: "2fa", label: "Keamanan 2FA", image: "/images/bpf/card-5.webp" },
  { id: "sitna", label: "Transparansi SITNa", image: "/images/bpf/card-6.webp" },
  { id: "complaint", label: "Penyelesaian Pengaduan", image: "/images/bpf/card-7.webp" },
];

/** Judul pendek pada kartu daftar bab di sampul. */
export const chapterCardTitles: Record<string, string> = {
  ecosystem: "Siapa Saja di Balik Transaksi?",
  products: "Mulai Dengan Akun Standard",
  simulation: "Saat Harga Bergerak, Apa yang Terjadi?",
  video: "Video & Promo",
  testimonial: "Testimoni Nasabah",
  cost: "Bukan selisih harga saja",
  risk: "Peluang dan risiko",
  quiz: "Sudah siap belajar lanjut?",
  closing: "Lanjut lewat kanal kami",
};

/** Satu lembaga dalam diagram. logo: path gambar resmi di public/images; null = tampil nama teks. */
export interface EcosystemNode {
  name: string;
  logo: string | null;
  /** Nama lengkap, dipakai sebagai judul popup. */
  title: string;
  /** Penjelasan singkat di popup. Perlu diverifikasi sebelum rilis. */
  description: string;
  /** true bila logo berwarna terang (mis. tulisan putih), jadi di popup ditampilkan di kotak gelap. */
  logoOnDark?: boolean;
}

export type EcosystemStep =
  | { kind: "single"; node: EcosystemNode }
  | {
      kind: "group";
      label: string;
      labelImage: string;
      labelClassName: string;
      nodes: EcosystemNode[];
    }
  | { kind: "parties"; parties: EcosystemParty[] }
  | {
      kind: "brand";
      name: string;
      image: string;
      title: string;
      description: string;
    };

export interface EcosystemParty {
  name: string;
  image: string | null;
  title: string;
  description: string;
}

export const ecosystemContent = {
  titleLead: "Ekosistem Perdagangan",
  titleHighlight: "Berjangka",
  description:
    "Alur dari regulator hingga rekening terpisah nasabah dalam perdagangan berjangka.",
  /** Urutan = alur dari atas ke bawah; panah ditambahkan di antara langkah. Verifikasi nama lembaga sebelum rilis. */
  steps: [
    {
      kind: "group",
      label: "Regulator & Otoritas",
      labelImage: "/images/slide-1/label-regulator.webp",
      /** Lebar gambar diatur per label agar tinggi pill-nya sama (gambar punya proporsi berbeda). */
      labelClassName: "w-[46%]",
      nodes: [
        {
          name: "OJK",
          logo: "/images/slide-1/ojk.webp",
          title: "Otoritas Jasa Keuangan",
          description:
            "Lembaga independen yang mengatur dan mengawasi kegiatan jasa keuangan di Indonesia agar berjalan teratur, adil, transparan, dan akuntabel serta melindungi kepentingan konsumen.",
        },
        {
          name: "BAPPEBTI",
          logo: "/images/slide-1/bappebti.webp",
          title: "Badan Pengawas Perdagangan Berjangka Komoditi",
          description:
            "Badan di bawah Kementerian Perdagangan yang membina, mengatur, dan mengawasi kegiatan perdagangan berjangka komoditi, termasuk perizinan pialang berjangka dan penyelenggara perdagangan.",
        },
        {
          name: "Bank Indonesia",
          logo: "/images/slide-1/bank-indonesia.webp",
          title: "Bank Indonesia",
          description:
            "Bank sentral Republik Indonesia yang bertugas menjaga stabilitas nilai rupiah, sistem pembayaran, dan stabilitas sistem keuangan.",
        },
      ],
    },
    {
      kind: "group",
      label: "Infrastruktur Pasar",
      labelImage: "/images/slide-1/label-infrastruktur.webp",
      labelClassName: "w-[52%]",
      nodes: [
        {
          name: "JFX",
          logo: "/images/slide-1/jfx.webp",
          title: "Jakarta Futures Exchange (Bursa Berjangka Jakarta)",
          description:
            "Bursa berjangka tempat kontrak berjangka diperdagangkan. Bursa menyediakan sarana dan aturan agar transaksi berlangsung teratur, wajar, dan efisien.",
        },
        {
          name: "Kliring Berjangka Indonesia",
          logo: "/images/slide-1/kbi.webp",
          title: "PT Kliring Berjangka Indonesia (KBI)",
          description:
            "Lembaga kliring yang menyelesaikan dan menjamin transaksi kontrak berjangka yang dilakukan di bursa, sehingga hak dan kewajiban para pihak terpenuhi.",
        },
      ],
    },
    {
      kind: "brand",
      name: "BestProfit",
      image: "/images/bpf/logo-header.webp",
      title: "PT Bestprofit Futures",
      description:
        "Pialang berjangka yang menjadi perantara nasabah untuk bertransaksi kontrak berjangka di bursa, termasuk melalui aplikasi BestProfit.",
    },
    {
      kind: "parties",
      parties: [
        {
          name: "Nasabah",
          image: "/images/bpf/eko-nasabah.webp",
          title: "Nasabah",
          description:
            "Pihak yang membuka rekening dan bertransaksi melalui pialang berjangka. Nasabah perlu memahami karakteristik kontrak dan risikonya sebelum bertransaksi.",
        },
        {
          name: "Rekening Terpisah",
          image: "/images/bpf/eko-rekening.webp",
          title: "Rekening Terpisah",
          description:
            "Rekening khusus di bank yang terpisah dari dana milik perusahaan pialang, tempat dana nasabah disimpan agar tidak bercampur dengan dana operasional pialang.",
        },
      ],
    },
  ] as EcosystemStep[],
  note: "Ini merupakan gambaran umum ekosistem perdagangan berjangka. Periksa legalitas, izin, dan status rekening melalui kanal resmi perusahaan serta regulator terkait sebelum melakukan transaksi.",
};

export const videoContent = {
  titleLead: "Video &",
  titleHighlight: " Promo",
  description:
    "Lihat video pengenalan untuk memahami layanan dan fitur aplikasi.",
  banner: {
    lead: "Video & Promo,",
    highlight: "Lengkap untuk Kamu",
    body: "Tonton berbagai video edukasi, panduan fitur, dan dapatkan informasi promo terbaru.",
    image: "/images/bpf/clapper.webp",
  },
  carouselLabel: "Video tutorial",
  empty: "Video akan segera tersedia.",
  previous: "Sebelumnya",
  next: "Berikutnya",
  failed: "Video tidak dapat dimuat",
  play: "Putar video",
  /** src: path di public/videos; spasi pada nama file ditulis %20. Video vertikal 9:16. */
  items: [
    {
      id: "tutorial-1",
      title: "Mulai Registrasi Akun",
      summary: "Ikuti langkah-langkah pendaftaran akun dengan mudah.",
      src: "/videos/Konten%20Tutorial%20Uri%20Eps%201.1.webm",
    },
    // Judul dan ringkasan episode 2 dan 3 masih sementara, sesuaikan dengan isi videonya
    {
      id: "tutorial-2",
      title: "Panduan Deposit",
      summary:
        "Pelajari langkah-langkah pengisian dana ke akun melalui metode pembayaran yang tersedia.",
      src: "/videos/Konten%20Tutorial%20Uri%20Eps%202.webm",
    },
    {
      id: "tutorial-3",
      title: "Tutorial Aplikasi: Episode 3",
      summary: "Video tutorial aplikasi, episode 3.",
      src: "/videos/Konten%20Tutorial%20Uri%20Eps%203.webm",
    },
  ],
};

export const testimonialContent = {
  titleLead: "Cerita dari",
  titleMiddle: "Berbagai",
  titleHighlight: "Perspektif",
  description:
    "Kenali pengalaman belajar dan mengenal pasar dari berbagai sudut pandang.",
  closingLead: "Berbagai Perspektif,",
  closingHighlight: "Satu Tujuan",
  closingBody:
    "Belajar, memahami, dan mengelola peluang dengan lebih bijak bersama BPF.",
  closingImage: "/images/bpf/quote.webp",
  /** Nama, peran, dan kutipan sesuai desain Figma; urutan = urutan kartu (pertama tampil di depan) */
  items: [
    {
      id: "arief",
      name: "Arief",
      role: "Business Consultant",
      quote:
        "Di tengah kesibukan kerja, saya tetap bisa mengikuti perkembangan pasar dengan mudah.",
      photo: "/images/bpf/testi-2.webp" as string | null,
    },
    {
      id: "rendra",
      name: "Rendra",
      role: "Property Entrepreneur",
      quote:
        "Informasi yang disajikan membantu saya memahami dinamika pasar sebelum mengambil keputusan.",
      photo: "/images/bpf/testi-3.webp" as string | null,
    },
    {
      id: "michelle",
      name: "Michelle",
      role: "Business Owner",
      quote:
        "Praktis, informasi pasar dan fitur analisis bisa diakses dalam satu aplikasi.",
      photo: "/images/bpf/testi-1.webp" as string | null,
    },
  ],
  carouselLabel: "Testimoni",
  empty: "Cerita akan segera tersedia.",
  previous: "Sebelumnya",
  next: "Berikutnya",
  details: "Baca detail lengkap",
};

export const costContent = {
  titleLead: "Pahami Istilah",
  titleHighlight: "Sebelum Transaksi",
  description:
    "Pahami biaya dan ketentuan sebelum membuka posisi agar transaksi lebih terencana.",
  items: [
    {
      id: "spread",
      icon: "/images/bpf/cost-1.webp",
      title: "Spread",
      tagline: "Selisih harga beli dan jual",
      body: "Spread merupakan selisih antara harga Bid dan Ask. Besarannya bisa berubah mengikuti kondisi pasar dan jenis akun.\n\nJika harga eksekusi sudah menggunakan Bid/Ask, spread sudah tercermin di dalamnya. Jadi, jangan menghitungnya dua kali.",
    },
    {
      id: "komisi",
      icon: "/images/bpf/cost-2.webp",
      title: "Komisi Transaksi",
      tagline: "Biaya layanan transaksi.",
      body: "Komisi merupakan biaya yang dikenakan atas transaksi sesuai ketentuan yang berlaku. Cara perhitungannya dapat mengikuti jumlah sisi transaksi atau satu rangkaian buka-tutup posisi.",
    },
    {
      id: "pajak",
      icon: "/images/bpf/cost-3.webp",
      title: "Pajak",
      tagline: "Mengikuti ketentuan perpajakan.",
      body: "Pajak dikenakan sesuai ketentuan perpajakan yang berlaku. Besaran dan dasar perhitungannya mengikuti aturan yang berlaku untuk transaksi terkait.",
    },
    {
      id: "rollover",
      icon: "/images/bpf/cost-4.webp",
      title: "Biaya Rollover",
      tagline: "Biaya atau penyesuaian posisi menginap.",
      body: "Jika posisi masih terbuka melewati waktu tertentu, dapat timbul biaya atau penyesuaian rollover. Perhitungannya mengikuti jadwal dan ketentuan yang berlaku, termasuk hari libur dan akhir pekan.",
    },
    {
      id: "margin",
      icon: "/images/bpf/cost-5.webp",
      title: "Margin",
      tagline: "Dana jaminan untuk membuka posisi.",
      body: "Margin adalah syarat jaminan yang diperlukan untuk membuka dan mempertahankan posisi. Margin bukan biaya transaksi dan bukan batas maksimal kerugian.",
    },
  ],
  calculator: "/images/bpf/calc.webp",
  note: "Nominal komisi, tarif pajak efektif, dan cutoff rollover masih perlu pemeriksaan. Hasil bersih tetap dikunci sampai dikonfirmasi.",
};

export const riskContent = {
  titleLead: "Pahami Peluang,",
  titleHighlight: "Pahami Risikonya",
  description:
    "Setiap pergerakan harga punya peluang dan risiko. Pahami sebelum mulai bertransaksi.",
  image: "/images/bpf/scale.webp",
  statementTitle: "Pahami Risiko Sebelum Bertransaksi",
  // Dipakai juga oleh popup tombol "Risiko" di header
  statement:
    "Perdagangan berjangka memiliki risiko tinggi dan dapat menyebabkan kerugian. Pahami produk, mekanisme transaksi, margin, dan biaya sebelum bertransaksi. Tidak ada jaminan keuntungan.",
  items: [
    {
      id: "kerugian",
      icon: "/images/bpf/risk-1.webp",
      title: "Risiko Kerugian",
      tagline: "BUY maupun SELL sama-sama bisa rugi.",
      body: "Jika harga bergerak berlawanan dengan posisi, transaksi dapat menghasilkan kerugian.",
    },
    {
      id: "eksekusi",
      icon: "/images/bpf/risk-2.webp",
      title: "Eksekusi Pergerakan Harga",
      tagline: "Harga dan hasil transaksi bisa berbeda.",
      body: "Perubahan harga dan kondisi pasar dapat memengaruhi harga eksekusi disebabkan volatilitas dan likuiditas pasar.",
    },
    {
      id: "demo",
      icon: "/images/bpf/risk-3.webp",
      title: "Akun Demo Bukan Akun Riil",
      tagline: "Demo untuk belajar, bukan jaminan hasil.",
      body: "Akun demo membantu mempelajari transaksi tanpa dana riil. Hasil simulasi tidak menjamin hasil yang sama pada akun riil.",
    },
  ],
  docLabel: "Baca dokumen pemberitahuan risiko resmi",
  docMissing: "Dokumen pemberitahuan risiko resmi belum ditautkan",
};

export const quizContent = {
  titleLead: "Cek Kesiapan",
  titleHighlight: "Sebelum Trading",
  description:
    "Pastikan beberapa hal penting ini sudah dipahami sebelum melanjutkan.",
  image: "/images/bpf/clipboard.webp",
  progressLabel: "Kesiapan Bertransaksi",
  yes: "Sudah",
  no: "Belum",
  items: [
    {
      id: "peran",
      question:
        "Apakah Anda sudah mengetahui peran Bappebti, JFX, dan KBI dalam perdagangan berjangka?",
    },
    {
      id: "buy-sell",
      question:
        "Apakah Anda memahami cara membuka dan menutup posisi BUY dan SELL?",
    },
    {
      id: "biaya",
      question:
        "Apakah Anda sudah memahami komponen biaya transaksi, seperti spread, komisi, biaya inap, dan pajak?",
    },
    {
      id: "risiko",
      question:
        "Apakah Anda memahami bahwa perdagangan berjangka memiliki peluang keuntungan sekaligus risiko kerugian?",
    },
  ],
  learnFirst: "Pelajari Dasar Trading Terlebih Dahulu",
  demoCta: "Coba Demonya Yuk....!",
};

export const closingContent = {
  titleLead: "BestProfit",
  titleHighlight: "Hub",
  home: "Back to Home",
  unavailable: "Tautan belum tersedia",
  unavailableBody:
    "Tautan resmi ini akan diaktifkan setelah alamatnya diverifikasi.",
};

export const globalRiskSheet = {
  title: "Pernyataan risiko",
  goToRisk: "Buka bab risiko lengkap",
};
