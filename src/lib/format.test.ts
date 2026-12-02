import { describe, expect, it } from "vitest";
import {
  formatNumberEn,
  formatPrice,
  formatPriceEn,
  formatPriceInputEn,
  parseNumber,
  parsePriceEn,
} from "./format";

describe("parseNumber", () => {
  it("membaca format Indonesia", () => {
    expect(parseNumber("2.350,00")).toBe(2350);
    expect(parseNumber("2.360,5")).toBe(2360.5);
    expect(parseNumber("2.350")).toBe(2350);
    expect(parseNumber("0,1")).toBe(0.1);
  });

  it("membaca titik sebagai desimal bila bukan pemisah ribuan", () => {
    expect(parseNumber("2350.5")).toBe(2350.5);
    expect(parseNumber("0.125")).toBe(0.125);
  });

  it("teks tidak valid menjadi NaN", () => {
    for (const text of ["", "  ", "abc", "1,2,3", "Infinity", "1e5", "0x10"]) {
      expect(parseNumber(text)).toBeNaN();
    }
  });

  it("hasil formatPrice bisa dibaca kembali", () => {
    for (const value of [0.01, 999.99, 2350, 1234567.8]) {
      expect(parseNumber(formatPrice(value))).toBe(value);
    }
  });
});

describe("formatPriceEn", () => {
  it("memakai koma ribuan dan titik desimal, selalu dua desimal", () => {
    expect(formatPriceEn(3631.29)).toBe("3,631.29");
    expect(formatPriceEn(3500)).toBe("3,500.00");
    expect(formatPriceEn(0)).toBe("0.00");
    expect(formatPriceEn(NaN)).toBe("—");
  });

  it("formatNumberEn tanpa desimal berlebih", () => {
    expect(formatNumberEn(3510)).toBe("3,510");
    expect(formatNumberEn(3510.5)).toBe("3,510.5");
    expect(formatNumberEn(Infinity)).toBe("—");
  });
});

describe("parsePriceEn", () => {
  it("membaca format US", () => {
    expect(parsePriceEn("3,631.29")).toBe(3631.29);
    expect(parsePriceEn("3631.29")).toBe(3631.29);
    expect(parsePriceEn("3,500")).toBe(3500);
    expect(parsePriceEn("0.5")).toBe(0.5);
  });

  it("teks tidak valid menjadi NaN", () => {
    for (const text of ["", "  ", "abc", "1.2.3", "Infinity", "1e5"]) {
      expect(parsePriceEn(text)).toBeNaN();
    }
  });

  it("hasil formatPriceEn bisa dibaca kembali", () => {
    for (const value of [0.01, 999.99, 3500, 3631.29, 1234567.8]) {
      expect(parsePriceEn(formatPriceEn(value))).toBe(value);
    }
  });
});

describe("formatPriceInputEn", () => {
  it("menambah koma ribuan saat mengetik", () => {
    expect(formatPriceInputEn("3")).toBe("3");
    expect(formatPriceInputEn("3500")).toBe("3,500");
    expect(formatPriceInputEn("35000")).toBe("35,000");
    expect(formatPriceInputEn("1234567")).toBe("1,234,567");
  });

  it("titik menjadi desimal, maksimal dua digit", () => {
    expect(formatPriceInputEn("3500.")).toBe("3,500.");
    expect(formatPriceInputEn("3500.5")).toBe("3,500.5");
    expect(formatPriceInputEn("3,631.294")).toBe("3,631.29");
    expect(formatPriceInputEn(".5")).toBe("0.5");
  });

  it("koma di akhir (keypad Indonesia) dianggap titik desimal", () => {
    expect(formatPriceInputEn("3,")).toBe("3.");
    expect(formatPriceInputEn("2350,")).toBe("2,350.");
  });

  it("menghapus angka di ujung ribuan tetap benar", () => {
    expect(formatPriceInputEn("3,50")).toBe("350");
    expect(formatPriceInputEn("3,5")).toBe("35");
  });

  it("membuang karakter bukan angka dan nol di depan", () => {
    expect(formatPriceInputEn("abc")).toBe("");
    expect(formatPriceInputEn("007")).toBe("7");
    expect(formatPriceInputEn("")).toBe("");
  });

  it("hasilnya bisa dibaca parsePriceEn", () => {
    for (const text of ["3500", "3500.5", "1234567.89", "12"]) {
      expect(parsePriceEn(formatPriceInputEn(text))).toBe(parsePriceEn(text));
    }
  });
});

describe("formatPrice", () => {
  it("selalu dua desimal dan tidak pernah menampilkan NaN", () => {
    expect(formatPrice(2350)).toBe("2.350,00");
    expect(formatPrice(NaN)).toBe("—");
  });
});
