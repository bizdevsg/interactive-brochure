import { defineConfig } from "astro/config";
import node from "@astrojs/node";
import react from "@astrojs/react";
import tailwindcss from "@tailwindcss/vite";

const siteUrl = new URL(process.env.PUBLIC_SITE_URL ?? "http://localhost:4321");

export default defineConfig({
  site: siteUrl.origin,
  // Subfolder situs, mis. "/interactive-brochure" di GitHub Pages; lokal tetap "/"
  base: process.env.PUBLIC_BASE_PATH || "/",
  // Halaman lain tetap statis; hanya halaman dengan `prerender = false` (brosur, admin, API)
  // yang dirender di server dan membaca data dari SQLite.
  adapter: node({ mode: "standalone" }),
  security: {
    // Tanpa ini Astro mengabaikan header Host/X-Forwarded-* dari nginx dan menganggap alamat
    // situs "localhost", sehingga login dari domain asli ditolak 403 (pemeriksaan Origin).
    allowedDomains: [
      {
        protocol: siteUrl.protocol.replace(":", ""),
        hostname: siteUrl.hostname,
        ...(siteUrl.port ? { port: siteUrl.port } : {}),
      },
    ],
  },
  integrations: [react()],
  vite: { plugins: [tailwindcss()] },
});
