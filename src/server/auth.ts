import { createHmac, randomBytes, scryptSync, timingSafeEqual } from "node:crypto";
import { env } from "./env";

export const COOKIE_NAME = "bpf_admin";
const SESSION_HOURS = 12;

// ---- Kata sandi: scrypt:<salt base64>:<hash base64> ------------------------------------------

export function hashPassword(password: string): string {
  const salt = randomBytes(16);
  const hash = scryptSync(password, salt, 64);
  return `scrypt:${salt.toString("base64")}:${hash.toString("base64")}`;
}

export function verifyPassword(password: string, stored: string | undefined): boolean {
  const [scheme, saltB64, hashB64] = (stored ?? "").split(":");
  if (scheme !== "scrypt" || !saltB64 || !hashB64) return false;
  const expected = Buffer.from(hashB64, "base64");
  const actual = scryptSync(password, Buffer.from(saltB64, "base64"), expected.length);
  return timingSafeEqual(actual, expected);
}

/** Cocokkan username + kata sandi dengan konfigurasi env. Selalu menjalankan hash agar waktunya relatif sama. */
export function checkCredentials(username: string, password: string): boolean {
  const okUser = username === (env("ADMIN_USER") ?? "admin");
  const okPass = verifyPassword(password, env("ADMIN_PASSWORD_HASH"));
  return okUser && okPass;
}

// ---- Sesi: cookie bertanda tangan HMAC, tanpa penyimpanan di server --------------------------

function secret(): string {
  const value = env("SESSION_SECRET");
  if (!value || value.length < 32) {
    throw new Error("SESSION_SECRET belum diatur (minimal 32 karakter). Lihat .env.example.");
  }
  return value;
}

const sign = (payload: string) => createHmac("sha256", secret()).update(payload).digest("base64url");

export function createSessionToken(now = Date.now()): string {
  const payload = Buffer.from(JSON.stringify({ exp: now + SESSION_HOURS * 3_600_000 })).toString("base64url");
  return `${payload}.${sign(payload)}`;
}

export function verifySessionToken(token: string | undefined, now = Date.now()): boolean {
  if (!token) return false;
  const [payload, signature] = token.split(".");
  if (!payload || !signature) return false;
  const expected = Buffer.from(sign(payload));
  const given = Buffer.from(signature);
  if (expected.length !== given.length || !timingSafeEqual(expected, given)) return false;
  try {
    const { exp } = JSON.parse(Buffer.from(payload, "base64url").toString()) as { exp?: number };
    return typeof exp === "number" && exp > now;
  } catch {
    return false;
  }
}

export const sessionMaxAge = SESSION_HOURS * 3600;

// ---- Batas percobaan login (per IP, di memori) ------------------------------------------------

const MAX_ATTEMPTS = 5;
const WINDOW_MS = 15 * 60_000;
const attempts = new Map<string, { count: number; resetAt: number }>();

export function loginBlocked(ip: string, now = Date.now()): boolean {
  const entry = attempts.get(ip);
  if (!entry || entry.resetAt <= now) return false;
  return entry.count >= MAX_ATTEMPTS;
}

export function recordLoginFailure(ip: string, now = Date.now()) {
  const entry = attempts.get(ip);
  if (!entry || entry.resetAt <= now) attempts.set(ip, { count: 1, resetAt: now + WINDOW_MS });
  else entry.count += 1;
}

export function clearLoginFailures(ip: string) {
  attempts.delete(ip);
}
