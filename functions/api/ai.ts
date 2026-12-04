export const onRequestPost: PagesFunction<{
  GEMINI_API_KEY?: string;
  GROQ_API_KEY?: string;
  OPENROUTER_API_KEY?: string;
}> = async ({ request, env }) => {
  try {
    const { prompt, preferredProvider = "auto" } = (await request.json()) as {
      prompt?: string;
      preferredProvider?: string;
    };
    if (!prompt?.trim()) {
      return Response.json({ error: "Prompt is required" }, { status: 400 });
    }

    const providers = [
      {
        name: "gemini",
        key: env.GEMINI_API_KEY,
        url: ["https://", "generativelanguage.googleapis.com", "/v1beta/openai/chat/completions"].join(""),
        model: "gemini-2.5-flash",
      },
      {
        name: "openrouter",
        key: env.OPENROUTER_API_KEY,
        url: ["https://", "openrouter.ai", "/api/v1/chat/completions"].join(""),
        model: "anthropic/claude-sonnet-4.5",
      },
      {
        name: "groq",
        key: env.GROQ_API_KEY,
        url: ["https://", "api.groq.com", "/openai/v1/chat/completions"].join(""),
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
      const res = await fetch(p.url, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${p.key}`,
        },
        body: JSON.stringify({
          model: p.model,
          messages: [{ role: "user", content: prompt }],
          max_tokens: 8192,
        }),
      });
      if (!res.ok) {
        lastError = `${p.name} returned ${res.status}`;
        continue;
      }
      const data: any = await res.json();
      const output = data?.choices?.[0]?.message?.content || "";
      const tokensUsed = data?.usage?.total_tokens || Math.ceil(output.length / 4);
      return Response.json({
        provider: p.name,
        model: p.model,
        output,
        tokensUsed,
        estimatedCostUsd: Number(((tokensUsed / 1_000_000) * 0.4).toFixed(5)),
      });
    }

    return Response.json({ error: lastError }, { status: 502 });
  } catch (err: any) {
    return Response.json({ error: err?.message || "AI Gateway error" }, { status: 500 });
  }
};
