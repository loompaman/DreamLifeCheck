import { NextRequest } from "next/server";
import {
  ensureSameOrigin, errorResponse, FilmError, getConfig, json, notifyOwner,
  paidOrder, readBody, readOrder, sessionId, updateOrder,
} from "../_shared";

export const dynamic = "force-dynamic";

export async function GET(request: NextRequest) {
  try {
    const config = getConfig();
    const id = sessionId(request.headers.get("X-Checkout-Session"));
    const { order } = await paidOrder(config, id);
    return json({ goal: order.goal, tier: order.tier, audience: order.audience, submitted: order.submitted_at !== null });
  } catch (error) {
    return errorResponse(error);
  }
}

export async function POST(request: NextRequest) {
  try {
    const config = getConfig();
    ensureSameOrigin(request, config);
    if (!/^application\/json(?:\s*;|$)/i.test(request.headers.get("content-type") || "")) {
      throw new FilmError(415, "Submit the storyboard as JSON.");
    }
    let payload: unknown;
    const body = await readBody(request, 32 * 1024);
    try {
      payload = JSON.parse(new TextDecoder().decode(body));
    } catch {
      throw new FilmError(400, "The storyboard request is not valid JSON.");
    }
    if (!payload || typeof payload !== "object" || Array.isArray(payload)) {
      throw new FilmError(400, "Provide a checkout session, storyboard, and changes.");
    }
    const input = payload as Record<string, unknown>;
    if (Object.keys(input).some((key) => !["session_id", "storyboard", "changes"].includes(key))) {
      throw new FilmError(400, "Unexpected storyboard fields.");
    }
    const id = sessionId(input.session_id);
    const storyboard = typeof input.storyboard === "string" ? input.storyboard.trim() : "";
    if (storyboard.length < 1 || storyboard.length > 2000) {
      throw new FilmError(400, "The storyboard must be between 1 and 2000 characters.");
    }
    if (!Array.isArray(input.changes) || input.changes.length > 3 ||
      input.changes.some((change) => typeof change !== "string" || change.trim().length > 300)) {
      throw new FilmError(400, "Provide up to 3 changes, each no more than 300 characters.");
    }
    const changes = (input.changes as string[]).map((change) => change.trim());
    const paid = await paidOrder(config, id);
    let order = paid.order;
    if (order.submitted_at === null) {
      // Conditional update is atomic; only the first approval can write these fields.
      order = await updateOrder(config, order.id, {
        storyboard, changes, customer_email: paid.email, submitted_at: new Date().toISOString(),
      }, { submitted_at: "is.null", checkout_session_id: `eq.${id}` }) || await readOrder(config, order.id);
    }
    if (order.submitted_at === null) throw new FilmError(409, "Your storyboard was not saved. Please try again.");
    const notified = await notifyOwner(config, order);
    return json({ submitted: true, notification_pending: !notified }, notified ? 200 : 202);
  } catch (error) {
    return errorResponse(error);
  }
}
