/** Baca variabel lingkungan: process.env saat produksi, import.meta.env saat dev (file .env). */
export function env(name: string): string | undefined {
  return process.env[name] ?? (import.meta.env as Record<string, string | undefined>)[name];
}
