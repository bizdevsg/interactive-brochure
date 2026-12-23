/**
 * Konten bisnis terpusat, terpisah dari UI (PRD §9.7).
 * Item bertanda `verified: false` belum diverifikasi → UI menampilkan label "Perlu verifikasi".
 * Semua teks WAJIB melalui proses persetujuan sebelum publikasi (PRD §14.1).
 */

import type { SlideId } from "../types/brochure";

/** Tanggal penerbitan brosur. Ganti di sini saat terbit edisi baru. */
const PUBLISHED_AT = "2026-12-23";
const PUBLISHED_DATE = "23 Desember 2026";

export const coverContent = {
  titleLead: "Sesuaikan Gaya Tradingmu",
  titleHighlight: "Melalui Aplikasi Solid",
  description:
    "Kenali akun Mikro, Mini, dan Standard melalui aplikasi Solid Gold Berjangka. Pahami cara kerja, biaya, dan risikonya sebelum menentukan langkah Anda.",
  cta: "Swipe Up",
  // Khusus iOS: diganti ajakan klik
  ctaIOS: "Klik disini",
  footnote: "Kenali lebih dekat dengan Solid Gold Berjangka",
  // Tanggal penerbitan brosur (ISO untuk <time>, label untuk tampilan)
  publishedAt: PUBLISHED_AT,
  publishedLabel: `Diterbitkan ${PUBLISHED_DATE}`,
};

export const introContent = {
  titleLead: "Kenapa Pilih",
  titleBreak: "Aplikasi",
  titleHighlight: "Solid?",
  description:
    "Gold Mini & Gold Mikro melalui Solid Gold Berjangka. Mulai dari cara kerja, bukan janji hasil.",
  readMore: "Baca pengantar",
  intro: {
    title: "Pengantar",
    paragraphs: [
      "Gold Mini dan Gold Mikro adalah dua jenis akun untuk berdagang emas yang dapat diakses melalui aplikasi Solid Gold Berjangka.",
      "Brosur ini menjelaskan cara kerjanya langkah demi langkah: siapa saja pihak yang terlibat, perbedaan kedua akun, pengaruh perubahan harga, biaya, dan risiko.",
      "Materi ini bersifat edukatif. Tidak ada janji keuntungan dan bukan ajakan untuk bertransaksi.",
    ],
  },
  imageHint: "Ketuk gambar untuk memperbesar",
  featuresLabel: "KEUNGGULAN SOLID",
};

/**
 * Kartu fitur di sampul. `parts` = potongan teks berurutan; gold: true berwarna emas.
 * `image`: ilustrasi 3D di public/images/opening. Teks klaim wajib disetujui sebelum rilis.
 */
export interface CoverFeature {
  id: string;
  parts: { text: string; gold?: boolean }[];
  image: string;
  /** Slide tujuan saat kartu diketuk. */
  slide: SlideId;
}

export const coverFeatures: CoverFeature[] = [
  {
    id: "market",
    slide: "simulation",
    image: "/images/opening/01.webp",
    parts: [{ text: "Realtime Market " }, { text: "Overview", gold: true }],
  },
  {
    id: "education",
    slide: "quiz",
    image: "/images/opening/02.webp",
    parts: [{ text: "Edukasi & " }, { text: "Insight Lengkap", gold: true }],
  },
  {
    id: "mini",
    slide: "products",
    image: "/images/opening/03.webp",
    parts: [{ text: "Akun Mini " }, { text: "Lebih Fleksibel", gold: true }],
  },
  {
    id: "swap",
    slide: "cost",
    image: "/images/opening/04.webp",
    parts: [{ text: "Tanpa Swap,", gold: true }, { text: " Biaya Inap Flat" }],
  },
  {
    id: "vibes",
    slide: "video",
    image: "/images/opening/05.webp",
    parts: [{ text: "Trading Vibes " }, { text: "Real", gold: true }],
  },
  {
    id: "cost",
    slide: "cost",
    image: "/images/opening/06.webp",
    parts: [{ text: "Biaya Trading " }, { text: "Lebih Terukur", gold: true }],
  },
  {
    id: "funds",
    slide: "ecosystem",
    image: "/images/opening/07.webp",
    parts: [{ text: "Dana " }, { text: "Terproteksi", gold: true }],
  },
  {
    id: "withdraw",
    slide: "closing",
    image: "/images/opening/08.webp",
    parts: [{ text: "Tarik Dana " }, { text: "Transparan", gold: true }],
  },
  {
    id: "experience",
    slide: "testimonial",
    image: "/images/opening/09.webp",
    parts: [{ text: "Berpengalaman " }, { text: "& Terpercaya", gold: true }],
  },
  {
    id: "legal",
    slide: "ecosystem",
    image: "/images/opening/10.webp",
    parts: [{ text: "Legal & " }, { text: "Teregulasi", gold: true }],
  },
];

/** Judul pendek pada kartu daftar bab di sampul. */
export const chapterCardTitles: Record<string, string> = {
  ecosystem: "Siapa Saja di Balik Transaksi?",
  products: "Kenali Akun Mikro, Mini, dan Standard",
  simulation: "Saat Harga Bergerak, Apa yang Terjadi?",
  video: "Video & Promo",
  testimonial: "Testimoni Nasabah",
  cost: "Bukan selisih harga saja",
  risk: "Peluang dan risiko",
  complaint: "Mekanisme pengaduan nasabah",
  quiz: "Sudah siap belajar lanjut?",
  closing: "Lanjut lewat kanal kami",
};

/** Satu lembaga dalam diagram. logo: path gambar resmi di public/images; null = tampil nama teks. */
export interface EcosystemNode {
  name: string;
  logo: string | null;
  /** true: popup juga menampilkan legalitas bisnis (legalContent). */
  legal?: boolean;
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
      name: "Solid Gold Berjangka",
      image: "/images/slide-1/logo-sgb.webp",
      title: "PT Solid Gold Berjangka",
      description:
        "Pialang berjangka yang menjadi perantara nasabah untuk bertransaksi kontrak berjangka di bursa, termasuk melalui aplikasi Solid Gold Berjangka.",
    },
    {
      kind: "parties",
      parties: [
        {
          name: "Nasabah",
          image: "/images/icon-user.webp",
          title: "Nasabah",
          description:
            "Pihak yang membuka rekening dan bertransaksi melalui pialang berjangka. Nasabah perlu memahami karakteristik kontrak dan risikonya sebelum bertransaksi.",
        },
        {
          name: "Rekening Terpisah",
          image: "/images/icon-sheild-law.webp",
          title: "Rekening Terpisah",
          description:
            "Rekening khusus di bank yang terpisah dari dana milik perusahaan pialang, tempat dana nasabah disimpan agar tidak bercampur dengan dana operasional pialang.",
        },
      ],
    },
  ] as EcosystemStep[],
  note: "Ini merupakan gambaran umum ekosistem perdagangan berjangka. Periksa legalitas, izin, dan status rekening melalui kanal resmi perusahaan serta regulator terkait sebelum melakukan transaksi.",
};

/**
 * Legalitas bisnis (wajib pada materi promosi), tampil di popup Solid Gold Berjangka
 * pada slide Ekosistem. Sumber: https://www.sg-berjangka.com/id/about/legalitas-bisnis
 * (disalin apa adanya, diakses 23 Desember 2026).
 */
export const legalContent = {
  hint: "Ketuk untuk lihat legalitas",
  title: "Legalitas Bisnis",
  summary:
    "PT Solid Gold Berjangka. Pialang berjangka terdaftar BAPPEBTI sejak 2002, anggota BBJ dan KBI.",
  sourceLabel: "Lihat di website resmi",
  sourceUrl: "https://www.sg-berjangka.com/id/about/legalitas-bisnis",
  items: [
    { label: "Kemenkumham", number: "C-05612 HT.01.01.TH.2002" },
    { label: "SPAB", number: "SPAB-047/BBJ/07/02" },
    { label: "Izin Pialang Berjangka", number: "161/BAPPEBTI/SI/IX/2002" },
    { label: "Keanggotaan KBI", number: "15/AK-KBI/V/2003" },
    { label: "PKS PT Royal Assetindo", number: "262/CO-BOD/SGB/VI/2005" },
    { label: "SK BAPPEBTI", number: "1156/BAPPEBTI/SI/3/2007" },
    { label: "Penerimaan Nasabah Online", number: "27/BAPPEBTI/KEP-PBK/09/2014" },
    { label: "Perantara PEDK (OJK)", number: "S-373/PM.02/2025" },
    { label: "Peserta SPA PUVA (BI)", number: "27/663/DPPK/Srt/B" },
    { label: "CDD Sederhana", number: "004/BAPPEBTI/KEP-PBK/CDDS/007/2026" },
  ],
};

export const videoContent = {
  titleLead: "Video &",
  titleHighlight: "Promo",
  description:
    "Lihat video pengenalan untuk memahami layanan dan fitur Solid Gold Berjangka.",
  banner: {
    lead: "Video & Promo,",
    highlight: "Lengkap untuk Kamu",
    body: "Tonton berbagai video edukasi, panduan fitur, dan dapatkan informasi promo terbaru.",
    image: "/images/slide-4/clapperboard.webp",
  },
  carouselLabel: "Video tutorial",
  previous: "Sebelumnya",
  next: "Berikutnya",
  failed: "Video tidak dapat dimuat",
  play: "Putar video",
  /** src: path di public/videos; spasi pada nama file ditulis %20. Video vertikal 9:16. */
  items: [
    {
      id: "tutorial-1",
      title: "Mulai Registrasi Akun Solid",
      desc: "Ikuti langkah-langkah pendaftaran akun Solid dengan mudah.",
      summary:
        "Ikuti langkah-langkah pendaftaran akun Solid Gold Berjangka dengan mudah.",
      src: "/videos/Konten%20Tutorial%20Uri%20Eps%201.1.webm",
    },
    // Judul dan ringkasan episode 2 dan 3 masih sementara, sesuaikan dengan isi videonya
    {
      id: "tutorial-2",
      title: "Panduan Deposit SG Solid",
      desc: "Pelajari langkah-langkah pengisian dana ke akun Solid melalui metode pembayaran yang tersedia.",
      summary: "Video tutorial Solid Gold Berjangka, episode 2.",
      src: "/videos/Konten%20Tutorial%20Uri%20Eps%202.webm",
    },
    {
      id: "tutorial-3",
      title: "Panduan Penarikan Dana",
      desc: "Ikuti langkah-langkah penarikan dana dari akun Solid.",
      summary: "Video tutorial Solid Gold Berjangka, episode 3.",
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
    "Belajar, memahami, dan mengelola peluang dengan lebih bijak bersama Solid Gold Berjangka.",
  /** Nama, peran, dan kutipan fiktif; isi `photo` dengan path gambar bila sudah ada */
  items: [
    {
      id: "canka",
      name: "Canka M",
      role: "Freelancer",
      quote:
        "Cocok buat aku yang sibuk. Mulai dari Akun Mikro, prosesnya praktis dan fleksibel.",
      photo: "/images/people/testi-nadia.webp" as string | null,
    },
    {
      id: "dimas",
      name: "Vava",
      role: "Pemilik UMKM",
      quote:
        "Dengan Akun Mini, aku bisa atur modal lebih rapi sesuai budget usaha.",
      photo: "/images/people/testi-dimas.webp" as string | null,
    },
    {
      id: "kevin",
      name: "Farid",
      role: "Barista",
      quote:
        "Dulu lihat grafik cuma angka naik turun. Sekarang mulai ngerti apa yang perlu diperhatikan.",
      photo: "/images/people/testi-kevin.webp" as string | null,
    },
    {
      id: "maya",
      name: "Ellin",
      role: "Desainer Grafis",
      quote:
        "Suka karena informasinya ringkas. Jadi lebih gampang memahami fitur dan informasi market.",
      photo: "/images/people/testi-maya.webp" as string | null,
    },
    {
      id: "rizky",
      name: "Amel",
      role: "Supervisor",
      quote:
        "Bisa mulai trading dengan modal terjangkau, jadi tetap aman sambil belajar.",
      photo: "/images/people/testi-rizky.webp" as string | null,
    },
  ],
  carouselLabel: "Testimoni",
  previous: "Sebelumnya",
  next: "Berikutnya",
  details: "Baca detail lengkap",
};

export const costContent = {
  titleLead: "Pahami Istilah",
  titleHighlight: "Dalam Transaksi",
  description:
    "Pahami biaya dan ketentuan sebelum membuka posisi agar transaksi lebih terencana.",
  items: [
    {
      id: "spread",
      icon: "/images/slide-6/Frame%201984078674.webp",
      title: "Spread",
      tagline: "Selisih harga beli dan jual",
      body: "Spread merupakan selisih antara harga Bid dan Ask. Besarannya bisa berubah mengikuti kondisi pasar dan jenis akun.\n\nJika harga eksekusi sudah menggunakan Bid/Ask, spread sudah tercermin di dalamnya. Jadi, jangan menghitungnya dua kali.",
    },
    {
      id: "komisi",
      icon: "/images/slide-6/Frame%201984078675.webp",
      title: "Komisi Transaksi",
      tagline: "Biaya layanan transaksi.",
      body: "Komisi merupakan biaya yang dikenakan atas transaksi sesuai ketentuan yang berlaku. Cara perhitungannya dapat mengikuti jumlah sisi transaksi atau satu rangkaian buka-tutup posisi.",
    },
    {
      id: "pajak",
      icon: "/images/slide-6/Frame%201984078676.webp",
      title: "Pajak",
      tagline: "Mengikuti ketentuan perpajakan.",
      body: "Pajak dikenakan sesuai ketentuan perpajakan yang berlaku. Besaran dan dasar perhitungannya mengikuti aturan yang berlaku untuk transaksi terkait.",
    },
    {
      id: "rollover",
      icon: "/images/slide-6/Frame%201984078677.webp",
      title: "Biaya Rollover",
      tagline: "Biaya atau penyesuaian posisi menginap.",
      body: "Jika posisi masih terbuka melewati waktu tertentu, dapat timbul biaya atau penyesuaian rollover. Perhitungannya mengikuti jadwal dan ketentuan yang berlaku, termasuk hari libur dan akhir pekan.",
    },
    {
      id: "margin",
      icon: "/images/slide-6/Frame%201984078678.webp",
      title: "Margin",
      tagline: "Dana jaminan untuk membuka posisi.",
      body: "Margin adalah syarat jaminan yang diperlukan untuk membuka dan mempertahankan posisi. Margin bukan biaya transaksi dan bukan batas maksimal kerugian.",
    },
  ],
  faqTitle: "PERTANYAAN UMUM",
  // DRAF: jawaban perlu persetujuan materi/compliance sebelum rilis
  faqs: [
    {
      id: "beda",
      question:
        "Apa perbedaan Solid Gold Berjangka Mini dan aplikasi Solid Gold Berjangka?",
      answer:
        "Solid Gold Berjangka adalah aplikasinya, sedangkan Solid Gold Berjangka Mini merujuk pada pilihan akun yang diperkenalkan brosur ini. Periksa rincian terbaru melalui kanal resmi.",
    },
    {
      id: "dana-awal",
      question: "Berapa dana awal untuk membuka akun?",
      answer:
        "Nominal dana awal belum dikonfirmasi pada brosur ini. Cek ketentuan terbaru melalui kanal resmi.",
    },
    {
      id: "jaminan",
      question: "Apakah keuntungan dijamin?",
      answer:
        "Tidak. Tidak ada jaminan keuntungan. Perdagangan berjangka memiliki risiko tinggi dan dapat menimbulkan kerugian.",
    },
    {
      id: "demo-live",
      question: "Apakah akun demo sama dengan akun live?",
      answer:
        "Jangan menganggap keduanya sama. Hasil demo dan simulasi bukan rekam jejak atau prediksi hasil riil. Rincian perbedaannya perlu dicek melalui kanal resmi.",
    },
    {
      id: "daftar",
      question: "Apakah saya bisa mendaftar melalui brosur ini?",
      answer:
        "Brosur ini adalah media edukasi, bukan tempat bertransaksi atau mengelola dana. Untuk informasi pendaftaran, gunakan kanal resmi.",
    },
  ],
  note: "Nominal komisi, tarif pajak efektif, dan cutoff rollover masih perlu pemeriksaan. Hasil bersih tetap dikunci sampai dikonfirmasi.",
};

export const riskContent = {
  titleLead: "Kenali Peluang,",
  titleHighlight: "Pahami Risikonya",
  description:
    "Setiap pergerakan harga punya peluang dan risiko. Pahami sebelum mulai bertransaksi.",
  statementTitle: "Pahami Risiko Sebelum Bertransaksi",
  // Dipakai juga oleh popup tombol "Risiko" di header
  statement:
    "Perdagangan berjangka memiliki risiko tinggi dan dapat menyebabkan kerugian. Pahami produk, mekanisme transaksi, margin, dan biaya sebelum bertransaksi. Tidak ada jaminan keuntungan.",
  items: [
    {
      id: "kerugian",
      icon: "/images/slide-7/down-trend.webp",
      title: "Risiko Kerugian",
      tagline: "BUY maupun SELL sama-sama bisa rugi.",
      body: "Jika harga bergerak berlawanan dengan posisi, transaksi dapat menghasilkan kerugian. Biaya juga memengaruhi hasil akhir.",
    },
    {
      id: "eksekusi",
      icon: "/images/slide-7/candle.webp",
      title: "Pergerakan Harga & Eksekusi",
      tagline: "Harga dan hasil transaksi bisa berbeda.",
      body: "Perubahan harga dan kondisi pasar dapat memengaruhi eksekusi.",
    },
    {
      id: "demo",
      icon: "/images/slide-7/laptop-device.webp",
      title: "Akun Demo Bukan Akun Riil",
      tagline: "Demo untuk belajar, bukan jaminan hasil.",
      body: "Akun demo membantu mempelajari transaksi tanpa dana riil. Hasil simulasi dan akun demo tidak menjamin hasil transaksi maupun keuntungan di akun riil.",
    },
  ],
  docLabel: "Baca dokumen pemberitahuan risiko resmi",
  docMissing: "Dokumen pemberitahuan risiko resmi belum ditautkan",
};

export const complaintContent = {
  titleLead: "Mekanisme",
  titleHighlight: "Pengaduan Nasabah",
  description:
    "Berdasarkan Perba Nomor 7 Tahun 2026, penanganan perselisihan nasabah dilakukan secara berjenjang, yakni:",
  steps: [
    { id: "pialang", letter: "a", title: "Pialang Berjangka" },
    { id: "bursa", letter: "b", title: "Bursa Berjangka" },
    {
      id: "arbitrase",
      letter: "c",
      title: "Lembaga Arbitrase atau Pengadilan Negeri",
    },
  ],
};

export const quizContent = {
  titleLead: "Cek Kesiapan",
  titleHighlight: "Sebelum Trading",
  description:
    "Pastikan beberapa hal penting ini sudah dipahami sebelum melanjutkan.",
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
  qrTitle: "Download Aplikasi Solid Gold Berjangka",
  qrAlt: "Kode QR untuk mengunduh aplikasi Solid Gold Berjangka",
  qrDescription:
    "Untuk login atau registrasi akun, silakan download aplikasi Solid Gold Berjangka terlebih dahulu melalui store pilihan Anda.",
};

export const closingContent = {
  titleLead: "Solid Gold",
  titleHighlight: "Hub",
  description:
    "Pastikan informasi dan akses layanan diperoleh melalui kanal resmi Solid Gold Berjangka.",
  socialLabel: "Media sosial resmi",
  /** Jadwal live TikTok. Verifikasi jam dan akun sebelum rilis. */
  live: {
    titleLead: "Jadwal",
    titleHighlight: "Live TikTok",
    unit: "WIB",
    times: [
      {
        id: "pagi",
        image: "/images/slide-9/ep_sunrise.webp",
        time: "08.30",
        label: "Sesi pagi",
      },
      {
        id: "siang",
        image: "/images/slide-9/fontisto_day-sunny.webp",
        time: "13.30",
        label: "Sesi siang",
      },
      {
        id: "malam",
        image: "/images/slide-9/material-symbols-light_bedtime.webp",
        time: "19.00",
        label: "Sesi malam",
      },
    ],
    description:
      "Update pasar, analisis, dan peluang trading bareng Analis Solid.",
    ctaLead: "Live di",
    handle: "@solidgold_news",
    badge: "LIVE",
  },
  /** Disclaimer penutup (wajib disetujui compliance sebelum rilis). */
  disclaimer: {
    title: "Disclaimer",
    text: `Data dan informasi dalam brosur ini sepenuhnya menjadi tanggung jawab PT Solid Gold Berjangka sesuai kondisi per ${PUBLISHED_DATE}. Informasi bersifat edukatif, dapat berubah sewaktu-waktu, serta bukan ajakan, rekomendasi, maupun jaminan keuntungan. Ketentuan yang mengikat mengacu pada dokumen resmi, antara lain Perjanjian Pemberian Amanat dan Dokumen Pemberitahuan Adanya Risiko. Keputusan dan risiko transaksi sepenuhnya berada pada nasabah.`,
  },
  home: "Back to Home",
  /** Tombol keluar, hanya tampil saat brosur dibuka sebagai aplikasi terpasang (PWA). */
  closeApp: "Tutup Aplikasi",
  closeAppHint:
    "Perangkat ini tidak mengizinkan aplikasi menutup dirinya sendiri. Tutup dengan gestur beranda atau tombol aplikasi terbaru di perangkat Anda.",
  unavailable: "Tautan belum tersedia",
  unavailableBody:
    "Tautan resmi ini akan diaktifkan setelah alamatnya diverifikasi.",
};

export const globalRiskSheet = {
  title: "Pernyataan risiko",
  goToRisk: "Buka bab risiko lengkap",
};
