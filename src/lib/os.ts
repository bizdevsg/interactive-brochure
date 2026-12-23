export type DeviceOS = "android" | "ios" | "windows" | "mac" | "linux" | "other";

/**
 * Deteksi OS perangkat dari user agent.
 * Hanya boleh dipanggil di browser (setelah mount), bukan saat SSR.
 * Bisa dipalsukan pengguna: pakai untuk kenyamanan UI saja.
 */
export function detectOS(): DeviceOS {
  if (typeof navigator === "undefined") return "other";

  const ua = navigator.userAgent;
  // iPadOS 13+ melaporkan diri sebagai Mac, bedakan lewat layar sentuh
  const isIPadOS = /Macintosh/.test(ua) && navigator.maxTouchPoints > 1;

  if (/Android/i.test(ua)) return "android";
  if (/iPhone|iPad|iPod/i.test(ua) || isIPadOS) return "ios";
  if (/Windows/i.test(ua)) return "windows";
  if (/Mac/i.test(ua)) return "mac";
  if (/Linux|X11|CrOS/i.test(ua)) return "linux";
  return "other";
}
