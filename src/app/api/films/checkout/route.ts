import { NextRequest } from "next/server";
import { startLink } from "@/lib/films";
import {
  assertPrivateBucket, ensureSameOrigin, errorResponse, FILM_KIND, FilmError,
  getConfig, insertOrder, isAudience, isTier, json, MAX_PHOTO_BYTES,
  PRICES, readBody, stripeClient, updateOrder, uploadPhoto,
} from "../_shared";

export const dynamic = "force-dynamic";

async function photoFormat(file: File) {
  const mime = file.type === "image/jpg" ? "image/jpeg" : file.type;
  const bytes = new Uint8Array(await file.slice(0, 12).arrayBuffer());
  const png = [137, 80, 78, 71, 13, 10, 26, 10];
  if (mime === "image/jpeg" && bytes.length >= 3 && bytes[0] === 255 && bytes[1] === 216 && bytes[2] === 255) {
    return { mime, ext: "jpg" };
  }
  if (mime === "image/png" && png.every((value, index) => bytes[index] === value)) {
    return { mime, ext: "png" };
  }
  if (mime === "image/webp" && bytes.length >= 12 &&
    String.fromCharCode(...bytes.slice(0, 4)) === "RIFF" && String.fromCharCode(...bytes.slice(8, 12)) === "WEBP") {
    return { mime, ext: "webp" };
  }
  throw new FilmError(400, "Photos must be JPG, PNG, or WebP images.");
}

export async function POST(request: NextRequest) {
  try {
    const config = getConfig();
    ensureSameOrigin(request, config);
    const contentType = request.headers.get("content-type") || "";
    if (!/^multipart\/form-data\s*;/i.test(contentType)) {
      throw new FilmError(415, "Upload photos using multipart form data.");
    }
    const body = await readBody(request, MAX_PHOTO_BYTES + 64 * 1024);
    let form: FormData;
    try {
      form = await new Response(body, { headers: { "Content-Type": contentType } }).formData();
    } catch {
      throw new FilmError(400, "The photo upload could not be read.");
    }
    if ([...form.keys()].some((key) => !["photos", "goal", "tier", "audience"].includes(key)) ||
      ["goal", "tier", "audience"].some((key) => form.getAll(key).length !== 1)) {
      throw new FilmError(400, "Provide photos, one goal, one tier, and one audience.");
    }
    const rawGoal = form.get("goal");
    const goal = typeof rawGoal === "string" ? rawGoal.trim() : "";
    const tier = form.get("tier");
    const audience = form.get("audience");
    if (goal.length < 1 || goal.length > 500) throw new FilmError(400, "Your goal must be between 1 and 500 characters.");
    if (!isTier(tier)) throw new FilmError(400, "Choose the clip or movie tier.");
    if (!isAudience(audience)) throw new FilmError(400, "Choose all, girl, or guy as the audience.");
    const entries = form.getAll("photos");
    if (entries.length < 1 || entries.length > 6 || entries.some((file) => typeof file === "string" || file.size === 0)) {
      throw new FilmError(400, "Upload between 1 and 6 non-empty photos.");
    }
    const photos = entries as File[];
    if (photos.reduce((total, file) => total + file.size, 0) > MAX_PHOTO_BYTES) {
      throw new FilmError(413, "Photos must total no more than 10 MB.");
    }
    const formats = await Promise.all(photos.map(photoFormat));
    await assertPrivateBucket(config);
    const id = crypto.randomUUID();
    const paths = formats.map((format, index) => `films/${id}/${index + 1}.${format.ext}`);
    // Keep an order record before uploads so interrupted attempts remain recoverable.
    await insertOrder(config, { id, goal, tier, audience, bucket: config.bucket, photo_paths: paths });
    for (let index = 0; index < photos.length; index += 1) {
      await uploadPhoto(config, paths[index], photos[index], formats[index].mime);
    }
    const metadata = { kind: FILM_KIND, order_id: id, tier, audience };
    const session = await stripeClient(config).checkout.sessions.create({
      mode: "payment",
      payment_method_types: ["card"],
      allow_promotion_codes: true,
      client_reference_id: id,
      line_items: [{
        price_data: {
          currency: "usd",
          unit_amount: PRICES[tier],
          product_data: {
            name: `DreamLifeCheck — ${tier === "clip" ? "20-second film" : "45-second film"}`,
            description: "Your personalized film in 1080p with sound. Choose from three storyboards after payment.",
          },
        },
        quantity: 1,
      }],
      success_url: `${config.baseUrl}${startLink(audience)}?session_id={CHECKOUT_SESSION_ID}`,
      cancel_url: `${config.baseUrl}${startLink(audience, tier)}`,
      metadata,
      payment_intent_data: { metadata },
    }, { idempotencyKey: `film-checkout/${id}` });
    if (!session.url) throw new FilmError(503, "Checkout is unavailable. Please try again.");
    await updateOrder(config, id, { checkout_session_id: session.id }, { checkout_session_id: "is.null" });
    return json({ url: session.url });
  } catch (error) {
    return errorResponse(error);
  }
}
