/**
 * Menambahkan base path ke aset di folder public. Perlu karena di GitHub Pages situs
 * berada di subfolder (mis. /interactive-brochure/); di lokal base-nya "/".
 */
export function asset(path: string) {
  // URL lengkap, data URI, dan "//host" dibiarkan apa adanya
  if (!path.startsWith("/") || path.startsWith("//")) return path;
  return `${import.meta.env.BASE_URL.replace(/\/$/, "")}${path}`;
}
