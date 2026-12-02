const usd = new Intl.NumberFormat("id-ID", {
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
});

/** Format angka USD gaya Indonesia, selalu berhingga. Nilai tidak valid → "—". */
export function formatUsd(value: number, withSign = false): string {
  if (!Number.isFinite(value)) return "—";
  const sign = withSign && value > 0 ? "+" : value < 0 ? "−" : "";
  return `${sign}$${usd.format(Math.abs(value))}`;
}

/** Harga dengan dua desimal, mis. 2350 → "2.350,00". */
export function formatPrice(value: number): string {
  return Number.isFinite(value) ? usd.format(value) : "—";
}

const usEn = new Intl.NumberFormat("en-US", {
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
});

/** Harga/nilai uang gaya US di simulasi, mis. 3631.29 → "3,631.29". Nilai tidak valid → "—". */
export function formatPriceEn(value: number): string {
  return Number.isFinite(value) ? usEn.format(value) : "—";
}

/** Angka gaya US tanpa desimal berlebih (maks. `digits`), mis. 3510 → "3,510". */
export function formatNumberEn(value: number, digits = 2): string {
  if (!Number.isFinite(value)) return "—";
  return new Intl.NumberFormat("en-US", {
    minimumFractionDigits: 0,
    maximumFractionDigits: digits,
  }).format(value);
}

/** Membaca harga gaya US: "3,631.29" atau "3631.29". Koma = pemisah ribuan. Teks tidak valid → NaN. */
export function parsePriceEn(value: string): number {
  const text = value.trim().replaceAll(",", "");
  if (text === "") return NaN;
  return /^-?(\d+(\.\d*)?|\.\d+)$/.test(text) ? Number(text) : NaN;
}

/**
 * Merapikan teks harga saat diketik (gaya US): koma ribuan ditambahkan otomatis, titik = desimal (maks. 2 digit).
 * "3500" → "3,500", "3500.5" → "3,500.5". Koma yang diketik di akhir (tanpa titik, mis. keypad Indonesia)
 * dianggap titik desimal. Hasilnya selalu bisa dibaca parsePriceEn. Teks kosong tetap kosong.
 */
export function formatPriceInputEn(raw: string): string {
  let text = raw.trim();
  if (text.endsWith(",") && !text.slice(0, -1).includes(".")) {
    text = `${text.slice(0, -1)}.`;
  }
  const [intPart, ...rest] = text.replaceAll(",", "").split(".");
  const digits = intPart.replace(/\D/g, "").replace(/^0+(?=\d)/, "");
  const grouped = digits.replace(/\B(?=(\d{3})+(?!\d))/g, ",");
  if (rest.length === 0) return grouped;
  const decimals = rest.join("").replace(/\D/g, "").slice(0, 2);
  return `${grouped || "0"}.${decimals}`;
}

/**
 * Membaca angka ketikan pengguna: "2.350,00", "2350,5", "2350.5", atau "2.350".
 * Titik dianggap pemisah ribuan bila ada koma, atau bila diikuti kelompok 3 digit.
 * Teks yang tidak valid → NaN.
 */
export function parseNumber(value: string): number {
  const text = value.trim();
  if (text === "") return NaN;
  const thousands = text.includes(",") || /^[1-9]\d{0,2}(\.\d{3})+$/.test(text);
  const normalized = (thousands ? text.replaceAll(".", "") : text).replace(
    ",",
    ".",
  );
  return /^-?(\d+(\.\d*)?|\.\d+)$/.test(normalized) ? Number(normalized) : NaN;
}

export function formatNumber(value: number, digits = 2): string {
  if (!Number.isFinite(value)) return "—";
  return new Intl.NumberFormat("id-ID", {
    minimumFractionDigits: 0,
    maximumFractionDigits: digits,
  }).format(value);
}
