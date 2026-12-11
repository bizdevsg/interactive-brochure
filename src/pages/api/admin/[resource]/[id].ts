import type { APIRoute } from "astro";
import {
  deleteRow,
  getRow,
  move,
  updateTestimonial,
  updateVideo,
  type TestimonialInput,
  type VideoInput,
} from "../../../../server/db";
import { removeUpload } from "../../../../server/storage";
import { parseTestimonial, parseVideo } from "../../../../server/validate";
import type { ResourceName, Testimonial, Video } from "../../../../server/types";

export const prerender = false;

const isResource = (v: string | undefined): v is ResourceName => v === "testimonials" || v === "videos";
const notFound = () => Response.json({ error: "Tidak ditemukan" }, { status: 404 });

/** Ubah isi item. File unggahan lama dihapus bila fotonya/videonya diganti. */
export const PUT: APIRoute = async ({ params, request }) => {
  const { resource, id } = params;
  if (!isResource(resource) || !id) return notFound();
  const before = getRow(resource, id);
  if (!before) return notFound();
  const body = await request.json().catch(() => null);

  if (resource === "testimonials") {
    const p = parseTestimonial(body);
    if (!p.ok) return Response.json({ error: p.error }, { status: 400 });
    updateTestimonial(id, p.value as TestimonialInput);
    if ((before as Testimonial).photo !== p.value.photo) await removeUpload((before as Testimonial).photo);
  } else {
    const p = parseVideo(body);
    if (!p.ok) return Response.json({ error: p.error }, { status: 400 });
    updateVideo(id, p.value as VideoInput);
    if ((before as Video).src !== p.value.src) await removeUpload((before as Video).src);
  }
  return Response.json(getRow(resource, id));
};

/** Pindah urutan: body {"move": -1 | 1}. */
export const PATCH: APIRoute = async ({ params, request }) => {
  const { resource, id } = params;
  if (!isResource(resource) || !id) return notFound();
  const body = (await request.json().catch(() => null)) as { move?: number } | null;
  if (body?.move !== -1 && body?.move !== 1) return Response.json({ error: "Arah tidak valid" }, { status: 400 });
  return Response.json({ moved: move(resource, id, body.move) });
};

export const DELETE: APIRoute = async ({ params }) => {
  const { resource, id } = params;
  if (!isResource(resource) || !id) return notFound();
  const row = deleteRow(resource, id);
  if (!row) return notFound();
  await removeUpload(resource === "testimonials" ? (row as Testimonial).photo : (row as Video).src);
  return Response.json({ ok: true });
};
