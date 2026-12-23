/**
 * Apakah brosur berjalan sebagai aplikasi terpasang (PWA), bukan tab browser biasa.
 * Hanya boleh dipanggil di browser (setelah mount), bukan saat SSR.
 */
export function isInstalledApp(): boolean {
  if (typeof window === "undefined") return false;
  const standalone = ["standalone", "fullscreen", "minimal-ui"].some(
    (mode) => window.matchMedia(`(display-mode: ${mode})`).matches,
  );
  // iOS Safari memakai navigator.standalone, bukan display-mode
  const ios = (navigator as Navigator & { standalone?: boolean }).standalone;
  return standalone || ios === true;
}
