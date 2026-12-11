import { describe, expect, it } from "vitest";
import { parseRange, sniffVideo, uploadPathFromUrl } from "./storage";
import { isAllowedMediaUrl, parseTestimonial, parseVideo } from "./validate";

describe("parseRange", () => {
  it("membaca rentang biasa, terbuka, dan akhiran", () => {
    expect(parseRange("bytes=0-99", 1000)).toEqual({ start: 0, end: 99 });
    expect(parseRange("bytes=500-", 1000)).toEqual({ start: 500, end: 999 });
    expect(parseRange("bytes=-100", 1000)).toEqual({ start: 900, end: 999 });
  });
  it("memotong akhir yang melewati ukuran file", () => {
    expect(parseRange("bytes=900-5000", 1000)).toEqual({ start: 900, end: 999 });
  });
  it("menolak rentang tidak valid", () => {
    expect(parseRange("bytes=1000-", 1000)).toBeNull();
    expect(parseRange("bytes=50-10", 1000)).toBeNull();
    expect(parseRange("bytes=-", 1000)).toBeNull();
    expect(parseRange("items=0-1", 1000)).toBeNull();
  });
});

describe("sniffVideo", () => {
  it("mengenali WebM dan MP4 dari isi file", () => {
    expect(sniffVideo(Uint8Array.from([0x1a, 0x45, 0xdf, 0xa3, 0, 0]))).toBe("webm");
    const mp4 = new Uint8Array(12);
    mp4.set([0x66, 0x74, 0x79, 0x70], 4);
    expect(sniffVideo(mp4)).toBe("mp4");
  });
  it("menolak file lain", () => {
    expect(sniffVideo(new TextEncoder().encode("<?php echo 1; ?>"))).toBeNull();
    expect(sniffVideo(new Uint8Array(0))).toBeNull();
  });
});

describe("uploadPathFromUrl", () => {
  it("hanya menerima nama file sederhana di /uploads/", () => {
    expect(uploadPathFromUrl("/uploads/abc-123.webp")).toMatch(/abc-123\.webp$/);
    expect(uploadPathFromUrl("/uploads/../.env")).toBeNull();
    expect(uploadPathFromUrl("/uploads/a/b.webp")).toBeNull();
    expect(uploadPathFromUrl("/videos/x.webm")).toBeNull();
    expect(uploadPathFromUrl(null)).toBeNull();
  });
});

describe("validasi input", () => {
  it("membatasi lokasi media", () => {
    expect(isAllowedMediaUrl("/uploads/a.webp")).toBe(true);
    expect(isAllowedMediaUrl("/images/bpf/x.webp")).toBe(true);
    expect(isAllowedMediaUrl("https://cdn.example.com/v.mp4")).toBe(true);
    expect(isAllowedMediaUrl("javascript:alert(1)")).toBe(false);
    expect(isAllowedMediaUrl("//evil.com/x")).toBe(false);
    expect(isAllowedMediaUrl("/uploads/../etc/passwd")).toBe(false);
  });
  it("testimoni: semua kolom wajib, status valid", () => {
    const ok = { name: "Ani", role: "Dokter", quote: "Bagus", photo: null, status: "draft" };
    expect(parseTestimonial(ok).ok).toBe(true);
    expect(parseTestimonial({ ...ok, name: "  " }).ok).toBe(false);
    expect(parseTestimonial({ ...ok, status: "x" }).ok).toBe(false);
    expect(parseTestimonial({ ...ok, quote: "a".repeat(301) }).ok).toBe(false);
  });
  it("video: wajib ada sumber", () => {
    const ok = { title: "T", summary: "S", src: "/uploads/a.mp4", status: "published" };
    expect(parseVideo(ok).ok).toBe(true);
    expect(parseVideo({ ...ok, src: "" }).ok).toBe(false);
  });
});
