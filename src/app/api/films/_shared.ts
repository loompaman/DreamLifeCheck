import { NextResponse } from "next/server";
import Stripe from "stripe";
import { FILM_KIND, lengths, type FilmTier, type FilmAudience } from "@/lib/films";

export { FILM_KIND };
export const PRICES = { clip: lengths.clip.price * 100, movie: lengths.movie.price * 100 } as const;
export type Tier = FilmTier;
export type Audience = FilmAudience;
export const MAX_PHOTO_BYTES = 10 * 1024 * 1024;

export class FilmError extends Error {
  constructor(public status: number, message: string) {
    super(message);
  }
}

export interface Config {
  stripeKey: string;
  supabaseUrl: string;
  serviceKey: string;
  bucket: string;
  baseUrl: string;
  resendKey: string;
  ownerEmail: string;
  fromEmail: string;
}

export interface FilmOrder {
  id: string;
  goal: string;
  tier: Tier;
  audience: Audience;
  bucket: string;
  photo_paths: string[];
  checkout_session_id: string | null;
  customer_email: string | null;
  storyboard: string | null;
  changes: string[];
  submitted_at: string | null;
  notification_sent_at: string | null;
}

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const EMAIL = /^[^\s@<>]+@[^\s@<>]+\.[^\s@<>]+$/;
const ORDER_COLUMNS = "id,goal,tier,audience,bucket,photo_paths,checkout_session_id,customer_email,storyboard,changes,submitted_at,notification_sent_at";

export function isTier(value: unknown): value is Tier {
  return value === "clip" || value === "movie";
}

export function isAudience(value: unknown): value is Audience {
  return value === "all" || value === "girl" || value === "guy";
}

export function json(body: unknown, status = 200) {
  return NextResponse.json(body, {
    status,
    headers: { "Cache-Control": "no-store, private", "Referrer-Policy": "no-referrer" },
  });
}

export function errorResponse(error: unknown) {
  return error instanceof FilmError
    ? json({ error: error.message }, error.status)
    : json({ error: "The film order service is temporarily unavailable. Please try again." }, 503);
}

function configuredOrigin(value: string) {
  try {
    const url = new URL(value);
    const local = process.env.NODE_ENV !== "production" &&
      ["localhost", "127.0.0.1", "[::1]"].includes(url.hostname);
    if ((url.protocol !== "https:" && !(local && url.protocol === "http:")) ||
      url.username || url.password || url.search || url.hash || url.pathname !== "/") {
      throw new Error("Invalid origin");
    }
    return url.origin;
  } catch {
    throw new FilmError(503, "Film checkout is not configured.");
  }
}

export function getConfig(): Config {
  if (process.env.VIDEO_CHECKOUT_ENABLED !== "true") {
    throw new FilmError(503, "Film checkout is not available yet.");
  }
  const config = {
    stripeKey: process.env.STRIPE_SECRET_KEY?.trim() || "",
    supabaseUrl: process.env.SUPABASE_URL?.trim() || "",
    serviceKey: process.env.SUPABASE_SERVICE_ROLE_KEY?.trim() || "",
    bucket: process.env.SUPABASE_VIDEO_BUCKET?.trim() || "",
    baseUrl: process.env.NEXT_PUBLIC_BASE_URL?.trim() || "",
    resendKey: process.env.RESEND_API_KEY?.trim() || "",
    ownerEmail: process.env.OWNER_EMAIL?.trim() || "",
    fromEmail: process.env.RESEND_FROM_EMAIL?.trim() || "DreamLifeCheck Orders <orders@dreamlifecheck.com>",
  };
  if (Object.values(config).some((value) => !value) ||
    !/^[a-zA-Z0-9][a-zA-Z0-9_-]{0,62}$/.test(config.bucket) ||
    !EMAIL.test(config.ownerEmail) || config.ownerEmail.length > 254 ||
    /[\r\n]/.test(config.fromEmail)) {
    throw new FilmError(503, "Film checkout is not configured.");
  }
  config.baseUrl = configuredOrigin(config.baseUrl);
  config.supabaseUrl = configuredOrigin(config.supabaseUrl);
  return config;
}

export function ensureSameOrigin(request: Request, config: Config) {
  const origin = request.headers.get("origin");
  if ((origin && origin !== config.baseUrl) || request.headers.get("sec-fetch-site") === "cross-site") {
    throw new FilmError(403, "This request must come from the DreamLifeCheck website.");
  }
}

export function stripeClient(config: Config) {
  return new Stripe(config.stripeKey, {
    httpClient: Stripe.createFetchHttpClient(),
    maxNetworkRetries: 1,
    timeout: 15000,
  });
}

export async function readBody(request: Request, limit: number): Promise<ArrayBuffer> {
  const length = request.headers.get("content-length");
  if (length && (!/^\d+$/.test(length) || Number(length) > limit)) {
    throw new FilmError(413, "The request is too large.");
  }
  if (!request.body) throw new FilmError(400, "A request body is required.");
  const reader = request.body.getReader();
  const chunks: Uint8Array[] = [];
  let total = 0;
  try {
    while (true) {
      const { done, value } = await reader.read();
      if (done) break;
      total += value.byteLength;
      if (total > limit) {
        await reader.cancel();
        throw new FilmError(413, "The request is too large.");
      }
      chunks.push(value);
    }
  } finally {
    reader.releaseLock();
  }
  const body = new Uint8Array(total);
  let offset = 0;
  for (const chunk of chunks) {
    body.set(chunk, offset);
    offset += chunk.byteLength;
  }
  return body.buffer;
}

async function supabase(config: Config, path: string, init: RequestInit = {}) {
  const headers = new Headers(init.headers);
  headers.set("Authorization", `Bearer ${config.serviceKey}`);
  headers.set("apikey", config.serviceKey);
  return fetch(`${config.supabaseUrl}${path}`, {
    ...init,
    headers,
    cache: "no-store",
    redirect: "error",
    signal: AbortSignal.timeout(15000),
  });
}

export async function assertPrivateBucket(config: Config) {
  const response = await supabase(config, `/storage/v1/bucket/${encodeURIComponent(config.bucket)}`);
  if (!response.ok) throw new FilmError(503, "Private photo storage is unavailable.");
  const bucket = await response.json();
  if (bucket.id !== config.bucket || bucket.public !== false) {
    throw new FilmError(503, "Private photo storage is not configured.");
  }
}

export async function uploadPhoto(config: Config, path: string, file: File, mime: string) {
  const encoded = path.split("/").map(encodeURIComponent).join("/");
  const response = await supabase(config, `/storage/v1/object/${encodeURIComponent(config.bucket)}/${encoded}`, {
    method: "POST",
    headers: { "Content-Type": mime, "x-upsert": "false", "Cache-Control": "private, no-store" },
    body: await file.arrayBuffer(),
  });
  if (!response.ok) throw new FilmError(503, "Your photos could not be stored. Please try again.");
}

export async function insertOrder(config: Config, order: Pick<FilmOrder, "id" | "goal" | "tier" | "audience" | "bucket" | "photo_paths">) {
  const response = await supabase(config, "/rest/v1/video_orders", {
    method: "POST",
    headers: { "Content-Type": "application/json", Prefer: "return=minimal" },
    body: JSON.stringify(order),
  });
  if (!response.ok) throw new FilmError(503, "Your film order could not be created. Please try again.");
}

export async function updateOrder(config: Config, id: string, fields: Partial<FilmOrder>, filters: Record<string, string> = {}) {
  const query = new URLSearchParams({ id: `eq.${id}`, select: ORDER_COLUMNS, ...filters });
  const response = await supabase(config, `/rest/v1/video_orders?${query}`, {
    method: "PATCH",
    headers: { "Content-Type": "application/json", Prefer: "return=representation" },
    body: JSON.stringify(fields),
  });
  if (!response.ok) throw new FilmError(503, "Your film order could not be saved. Please try again.");
  const rows: FilmOrder[] = await response.json();
  if (!Array.isArray(rows) || rows.length > 1) throw new FilmError(503, "The film order service is unavailable.");
  return rows[0] || null;
}

export async function readOrder(config: Config, id: string): Promise<FilmOrder> {
  const query = new URLSearchParams({ id: `eq.${id}`, select: ORDER_COLUMNS, limit: "1" });
  const response = await supabase(config, `/rest/v1/video_orders?${query}`);
  if (!response.ok) throw new FilmError(503, "Your film order could not be loaded. Please try again.");
  const rows: FilmOrder[] = await response.json();
  if (!Array.isArray(rows) || rows.length !== 1) throw new FilmError(404, "Film order not found.");
  const row = rows[0];
  if (row.id !== id || !isTier(row.tier) || !isAudience(row.audience) ||
    typeof row.goal !== "string" || row.bucket !== config.bucket ||
    !Array.isArray(row.photo_paths) || row.photo_paths.length < 1 || row.photo_paths.length > 6 ||
    row.photo_paths.some((path) => typeof path !== "string" || !new RegExp(`^films/${id}/[1-6]\\.(jpg|png|webp)$`).test(path))) {
    throw new FilmError(503, "The film order needs operator assistance.");
  }
  return row;
}

export function sessionId(value: unknown): string {
  if (typeof value !== "string" || !/^cs_[A-Za-z0-9_]{8,240}$/.test(value)) {
    throw new FilmError(400, "A valid checkout session is required.");
  }
  return value;
}

export async function paidOrder(config: Config, id: string) {
  let session: Stripe.Checkout.Session;
  try {
    session = await stripeClient(config).checkout.sessions.retrieve(id);
  } catch (error) {
    if (error instanceof Stripe.errors.StripeInvalidRequestError && error.code === "resource_missing") {
      throw new FilmError(404, "Film checkout session not found.");
    }
    throw error;
  }
  const metadata = session.metadata;
  if (session.mode !== "payment" || metadata?.kind !== FILM_KIND ||
    !UUID.test(metadata.order_id || "") || session.client_reference_id !== metadata.order_id) {
    throw new FilmError(400, "This checkout session is not a film order.");
  }
  if (session.status !== "complete" || session.payment_status !== "paid") {
    throw new FilmError(402, "Payment has not completed yet.");
  }
  let order = await readOrder(config, metadata.order_id);
  if (session.currency !== "usd" || session.amount_subtotal !== PRICES[order.tier] ||
    metadata.tier !== order.tier || metadata.audience !== order.audience ||
    (order.checkout_session_id !== null && order.checkout_session_id !== session.id)) {
    throw new FilmError(400, "The payment does not match this film order.");
  }
  // Recover a successful Stripe creation whose database-link write was interrupted.
  if (order.checkout_session_id === null) {
    order = await updateOrder(config, order.id, { checkout_session_id: session.id }, { checkout_session_id: "is.null" }) ||
      await readOrder(config, order.id);
    if (order.checkout_session_id !== session.id) throw new FilmError(409, "This order belongs to a different checkout session.");
  }
  const email = session.customer_details?.email || session.customer_email;
  if (!email || email.length > 254 || !EMAIL.test(email)) {
    throw new FilmError(409, "The paid order is missing a customer email. Please contact support.");
  }
  return { order, email };
}

export async function notifyOwner(config: Config, order: FilmOrder): Promise<boolean> {
  if (order.notification_sent_at) return true;
  // Always build the retry from the committed order, never from a replay's input.
  const text = [
    "A paid DreamLifeCheck film is ready for manual production.",
    `Order: ${order.id}`,
    `Customer email: ${order.customer_email}`,
    `Length: ${lengths[order.tier].seconds} seconds, 1080p with sound`,
    `Audience: ${order.audience}`,
    `Goal: ${order.goal}`,
    "", "Approved storyboard:", order.storyboard || "",
    "", "Requested changes:", ...order.changes,
    "", `Private Supabase bucket: ${order.bucket}`,
    "Photo object paths (owner access required):", ...order.photo_paths,
    "", "Produce the final film manually and deliver it to the paid customer email above.",
  ].join("\n");
  try {
    const response = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${config.resendKey}`,
        "Content-Type": "application/json",
        "Idempotency-Key": `film-order/${order.id}`,
      },
      body: JSON.stringify({
        from: config.fromEmail,
        to: [config.ownerEmail],
        subject: "New paid DreamLifeCheck film order",
        text,
      }),
      cache: "no-store",
      redirect: "error",
      signal: AbortSignal.timeout(15000),
    });
    if (!response.ok) return false;
    await updateOrder(config, order.id, { notification_sent_at: new Date().toISOString() }, { notification_sent_at: "is.null" });
    return true;
  } catch {
    return false;
  }
}
