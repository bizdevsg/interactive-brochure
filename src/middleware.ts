import { defineMiddleware } from "astro:middleware";
import { COOKIE_NAME, verifySessionToken } from "./server/auth";

const PUBLIC_ADMIN_PATHS = new Set(["/admin/login", "/api/admin/login"]);

/** Semua /admin dan /api/admin wajib login, kecuali halaman dan endpoint login. */
export const onRequest = defineMiddleware(async (context, next) => {
  const { pathname } = context.url;
  const isApi = pathname.startsWith("/api/admin");
  const isPage = pathname === "/admin" || pathname.startsWith("/admin/");
  if ((isApi || isPage) && !PUBLIC_ADMIN_PATHS.has(pathname.replace(/\/$/, ""))) {
    if (!verifySessionToken(context.cookies.get(COOKIE_NAME)?.value)) {
      return isApi
        ? Response.json({ error: "Belum login" }, { status: 401 })
        : context.redirect("/admin/login");
    }
  }
  const response = await next();
  if (isApi || isPage) response.headers.set("Cache-Control", "no-store");
  return response;
});
