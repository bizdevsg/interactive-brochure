import { beforeAll, describe, expect, it } from "vitest";
import {
  clearLoginFailures,
  createSessionToken,
  hashPassword,
  loginBlocked,
  recordLoginFailure,
  verifyPassword,
  verifySessionToken,
} from "./auth";

beforeAll(() => {
  process.env.SESSION_SECRET = "x".repeat(40);
});

describe("kata sandi", () => {
  it("menerima kata sandi yang benar dan menolak yang salah", () => {
    const stored = hashPassword("rahasia-panjang");
    expect(verifyPassword("rahasia-panjang", stored)).toBe(true);
    expect(verifyPassword("salah", stored)).toBe(false);
  });
  it("menolak hash kosong atau rusak", () => {
    expect(verifyPassword("apa-saja", undefined)).toBe(false);
    expect(verifyPassword("apa-saja", "bukan-hash")).toBe(false);
  });
});

describe("sesi", () => {
  it("valid sebelum kedaluwarsa, tidak valid sesudahnya", () => {
    const now = 1_000_000;
    const token = createSessionToken(now);
    expect(verifySessionToken(token, now + 1000)).toBe(true);
    expect(verifySessionToken(token, now + 13 * 3_600_000)).toBe(false);
  });
  it("menolak token yang diubah atau kosong", () => {
    const token = createSessionToken();
    const [payload, sig] = token.split(".");
    const forged = Buffer.from(JSON.stringify({ exp: Date.now() + 9e12 })).toString("base64url");
    expect(verifySessionToken(`${forged}.${sig}`)).toBe(false);
    expect(verifySessionToken(`${payload}.salah`)).toBe(false);
    expect(verifySessionToken(undefined)).toBe(false);
    expect(verifySessionToken("abc")).toBe(false);
  });
});

describe("batas percobaan login", () => {
  it("memblokir setelah 5 kali gagal dan bisa dipulihkan", () => {
    const ip = "203.0.113.9";
    for (let i = 0; i < 4; i++) recordLoginFailure(ip);
    expect(loginBlocked(ip)).toBe(false);
    recordLoginFailure(ip);
    expect(loginBlocked(ip)).toBe(true);
    clearLoginFailures(ip);
    expect(loginBlocked(ip)).toBe(false);
  });
});
