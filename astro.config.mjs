import { defineConfig } from "astro/config";
import react from "@astrojs/react";
import tailwindcss from "@tailwindcss/vite";

export default defineConfig({
  site: process.env.PUBLIC_SITE_URL ?? "http://localhost:4321",
  // Subfolder situs, mis. "/interactive-brochure" di GitHub Pages; lokal tetap "/"
  base: process.env.PUBLIC_BASE_PATH || "/",
  integrations: [react()],
  vite: { plugins: [tailwindcss()] },
});
