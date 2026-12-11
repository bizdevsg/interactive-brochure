import type { APIRoute } from "astro";
import { createTestimonial, createVideo, listTestimonials, listVideos } from "../../../../server/db";
import { parseTestimonial, parseVideo } from "../../../../server/validate";

export const prerender = false;

export const GET: APIRoute = ({ params }) => {
  if (params.resource === "testimonials") return Response.json(listTestimonials());
  if (params.resource === "videos") return Response.json(listVideos());
  return Response.json({ error: "Tidak ditemukan" }, { status: 404 });
};

export const POST: APIRoute = async ({ params, request }) => {
  const body = await request.json().catch(() => null);
  if (params.resource === "testimonials") {
    const p = parseTestimonial(body);
    return p.ok ? Response.json(createTestimonial(p.value), { status: 201 }) : Response.json({ error: p.error }, { status: 400 });
  }
  if (params.resource === "videos") {
    const p = parseVideo(body);
    return p.ok ? Response.json(createVideo(p.value), { status: 201 }) : Response.json({ error: p.error }, { status: 400 });
  }
  return Response.json({ error: "Tidak ditemukan" }, { status: 404 });
};
