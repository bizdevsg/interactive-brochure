import type { APIRoute } from "astro";
import { serveUpload, uploadPathFromUrl } from "../../server/storage";

export const prerender = false;

/** Melayani file unggahan. Di produksi, nginx sebaiknya melayani /uploads/ langsung (lihat README). */
export const GET: APIRoute = async ({ request, params }) => {
  const file = uploadPathFromUrl(`/uploads/${params.path ?? ""}`);
  if (!file) return new Response("Not found", { status: 404 });
  return serveUpload(request, file);
};
