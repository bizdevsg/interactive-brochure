import type { APIRoute } from "astro";
import {
  COOKIE_NAME,
  checkCredentials,
  clearLoginFailures,
  createSessionToken,
  loginBlocked,
  recordLoginFailure,
  sessionMaxAge,
} from "../../../server/auth";

export const prerender = false;

export const POST: APIRoute = async ({ request, cookies, redirect, clientAddress }) => {
  // Di belakang nginx, alamat asli ada di X-Forwarded-For
  const ip = request.headers.get("x-forwarded-for")?.split(",")[0].trim() || clientAddress || "unknown";
  if (loginBlocked(ip)) return redirect("/admin/login?error=blocked", 303);

  const form = await request.formData();
  const username = String(form.get("username") ?? "");
  const password = String(form.get("password") ?? "");

  if (!checkCredentials(username, password)) {
    recordLoginFailure(ip);
    return redirect("/admin/login?error=1", 303);
  }
  clearLoginFailures(ip);
  const proto = request.headers.get("x-forwarded-proto") ?? new URL(request.url).protocol.replace(":", "");
  cookies.set(COOKIE_NAME, createSessionToken(), {
    httpOnly: true,
    sameSite: "strict",
    secure: proto === "https",
    path: "/",
    maxAge: sessionMaxAge,
  });
  return redirect("/admin", 303);
};
