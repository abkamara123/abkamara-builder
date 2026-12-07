interface Env {
  CLERK_SECRET_KEY?: string;
  STRIPE_TEST_SECRET_KEY?: string;
  STRIPE_LIVE_SECRET_KEY?: string;
  STRIPE_EXPECTED_LIVEMODE?: string;
  CONVEX_URL?: string;
  CONVEX_GATEWAY_SECRET?: string;
}

const STRIPE_API_ORIGIN = ["https://", "api.", "stripe.com"].join("");
const ALLOWED_TOPUP_MICRO_USD = new Set([5_000_000, 10_000_000, 25_000_000, 50_000_000]);

export const onRequestPost: PagesFunction<Env> = async ({ request, env }) => {
  try {
    const authHeader = request.headers.get("Authorization") || "";
    if (!authHeader.startsWith("Bearer ")) {
      return Response.json({ error: "Authentication required" }, { status: 401 });
    }
    if (!env.CONVEX_URL || !env.CONVEX_GATEWAY_SECRET) {
      return Response.json({ error: "Server configuration missing" }, { status: 503 });
    }

    const expectedLivemode = env.STRIPE_EXPECTED_LIVEMODE === "true";
    const stripeKey = expectedLivemode ? env.STRIPE_LIVE_SECRET_KEY : env.STRIPE_TEST_SECRET_KEY;
    if (!stripeKey) {
      return Response.json({ error: "Stripe secret key not configured" }, { status: 503 });
    }

    const body = (await request.json()) as {
      tenantId?: string;
      amountMicroUsd?: number;
      clientIdempotencyKey?: string;
      successUrl?: string;
      cancelUrl?: string;
    };

    const amountMicroUsd = Number(body.amountMicroUsd ?? 0);
    if (!ALLOWED_TOPUP_MICRO_USD.has(amountMicroUsd)) {
      return Response.json({ error: "Invalid top-up denomination" }, { status: 400 });
    }
    const tenantId = typeof body.tenantId === "string" ? body.tenantId.trim() : "";
    const clientKey = typeof body.clientIdempotencyKey === "string" ? body.clientIdempotencyKey.trim() : "";
    if (!tenantId || !clientKey) {
      return Response.json({ error: "tenantId and clientIdempotencyKey are required" }, { status: 400 });
    }

    const cents = Math.floor(amountMicroUsd / 10_000);
    const origin = new URL(request.url).origin;
    const orderRef = `topup_${crypto.randomUUID()}`;

    const form = new URLSearchParams();
    form.set("mode", "payment");
    form.set("currency", "usd");
    form.set("line_items[0][price_data][currency]", "usd");
    form.set("line_items[0][price_data][unit_amount]", String(cents));
    form.set("line_items[0][price_data][product_data][name]", `ABKAMARA AI Prepaid Credits ($${(cents / 100).toFixed(2)})`);
    form.set("line_items[0][quantity]", "1");
    form.set("metadata[tenantId]", tenantId);
    form.set("metadata[topUpOrderId]", orderRef);
    form.set("payment_intent_data[metadata][tenantId]", tenantId);
    form.set("payment_intent_data[metadata][topUpOrderId]", orderRef);
    form.set("success_url", body.successUrl || `${origin}/?billing=success`);
    form.set("cancel_url", body.cancelUrl || `${origin}/?billing=cancelled`);

    const stripeUrl = new URL("/v1/checkout/sessions", STRIPE_API_ORIGIN).toString();
    const stripeRes = await fetch(stripeUrl, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${stripeKey}`,
        "Content-Type": "application/x-www-form-urlencoded",
        "Idempotency-Key": `${tenantId}:${clientKey}`,
      },
      body: form.toString(),
    });

    const session: any = await stripeRes.json();
    if (!stripeRes.ok || !session?.url) {
      return Response.json({ error: "Unable to create checkout session" }, { status: 502 });
    }

    return Response.json({ checkoutUrl: session.url, sessionId: session.id, orderReference: orderRef });
  } catch {
    return Response.json({ error: "Checkout initialization failed" }, { status: 500 });
  }
};
