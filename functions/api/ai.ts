export const onRequestPost: PagesFunction<{
  GEMINI_API_KEY?: string;
  GROQ_API_KEY?: string;
  OPENROUTER_API_KEY?: string;
  CONVEX_URL?: string;
  CONVEX_GATEWAY_SECRET?: string;
}> = async ({ request, env }) => {
  try {
    const authHeader = request.headers.get("Authorization") || "";
    const bearerToken = authHeader.startsWith("Bearer ") ? authHeader.slice(7).trim() : "";
    if (!bearerToken) {
      return Response.json({ error: "Authentication required" }, { status: 401 });
    }

    const body = (await request.json()) as {
      requestId?: string;
      prompt?: string;
      systemPrompt?: string;
      preferredProvider?: string;
      unlimitedBlueprint?: boolean;
      byok?: { provider?: string; apiKey?: string };
    };

    const prompt = body.prompt?.trim() || "";
    if (!prompt) {
      return Response.json({ error: "Prompt is required" }, { status: 400 });
    }
    const maxChars = body.unlimitedBlueprint ? 1_000_000 : 250_000;
    if (prompt.length > maxChars) {
      return Response.json(
        { error: `Blueprint prompt exceeds ${maxChars.toLocaleString()} characters. Enable Unlimited Blueprint mode for larger specifications.` },
        { status: 413 }
      );
    }

    const preferredProvider = body.preferredProvider || "auto";
    const providers = [
      {
        name: "gemini",
        key: body.byok?.provider === "gemini" && body.byok.apiKey ? body.byok.apiKey : env.GEMINI_API_KEY,
        url: ["https://", "googleapis.com", "/v1beta/openai/chat/completions"].join(""),
        model: "gemini-2.5-flash",
      },
      {
        name: "openrouter",
        key: body.byok?.provider === "openrouter" && body.byok.apiKey ? body.byok.apiKey : env.OPENROUTER_API_KEY,
        url: ["https://", "openrouter.ai", "/api/v1/chat/completions"].join(""),
        model: "anthropic/claude-sonnet-4.5",
      },
      {
        name: "groq",
        key: body.byok?.provider === "groq" && body.byok.apiKey ? body.byok.apiKey : env.GROQ_API_KEY,
        url: ["https://", "groq.com", "/openai/v1/chat/completions"].join(""),
        model: "openai/gpt-oss-120b",
      },
    ];

    const ordered =
      preferredProvider !== "auto"
        ? [...providers.filter((p) => p.name === preferredProvider), ...providers.filter((p) => p.name !== preferredProvider)]
        : providers;

    let lastError = "No AI API keys configured in Cloudflare Pages Secrets.";
    for (const p of ordered) {
      if (!p.key) continue;
      const messages = body.systemPrompt
        ? [{ role: "system", content: body.systemPrompt }, { role: "user", content: prompt }]
        : [{ role: "user", content: prompt }];

      const res = await fetch(p.url, {
        method: "POST",
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${p.key}` },
        body: JSON.stringify({ model: p.model, messages, max_tokens: 16384 }),
      });
      if (!res.ok) {
        lastError = `${p.name} returned ${res.status}`;
        continue;
      }
      const data: any = await res.json();
      const output = data?.choices?.[0]?.message?.content || "";
      const tokensUsed = data?.usage?.total_tokens || Math.ceil(output.length / 4);
      return Response.json({
        requestId: body.requestId || `req_${crypto.randomUUID()}`,
        provider: p.name,
        model: p.model,
        output,
        tokensUsed,
        estimatedCostUsd: Number(((tokensUsed / 1_000_000) * 0.4).toFixed(5)),
      });
    }

    return Response.json({ error: lastError }, { status: 502 });
  } catch {
    return Response.json({ error: "AI Gateway error" }, { status: 500 });
  }
};
