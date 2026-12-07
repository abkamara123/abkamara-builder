function sanitizeGeneratedJsx(text: string): string {
  // Fix merged JSX tag + attribute typos like <divclassName= or <buttononClick=
  return text.replace(
    /<(div|span|button|input|textarea|select|form|aside|main|section|header|footer|nav|article|ul|ol|li|p|h[1-6]|a|img|label|table|thead|tbody|tr|th|td)(className|onClick|onChange|onSubmit|type|value|placeholder|href|src|id|key|style|disabled|aria-[a-z-]+)=/g,
    "<$1 $2="
  );
}

export const onRequestPost: PagesFunction<{
  GEMINI_API_KEY?: string;
  GROQ_API_KEY?: string;
  OPENROUTER_API_KEY?: string;
}> = async ({ request, env }) => {
  try {
    const body = (await request.json()) as {
      requestId?: string;
      mode?: "chat" | "build";
      prompt?: string;
      systemPrompt?: string;
      messages?: Array<{ role: "user" | "assistant" | "system"; content: string }>;
      preferredProvider?: string;
      unlimitedBlueprint?: boolean;
      byok?: { provider?: string; apiKey?: string };
    };

    const prompt = body.prompt?.trim() || "";
    const hasHistory = Array.isArray(body.messages) && body.messages.length > 0;
    if (!prompt && !hasHistory) {
      return Response.json({ error: "Message or prompt is required" }, { status: 400 });
    }

    const totalChars = prompt.length + (hasHistory ? JSON.stringify(body.messages).length : 0);
    const maxChars = body.unlimitedBlueprint ? 1_000_000 : 250_000;
    if (totalChars > maxChars) {
      return Response.json(
        { error: `Input exceeds ${maxChars.toLocaleString()} characters.` },
        { status: 413 }
      );
    }

    const defaultSystem =
      body.mode === "build"
        ? "You are ABKAMARA AI Builder's principal software architect. Return clean, valid, compilable TypeScript/React JSX with proper spaces between every JSX tag and attribute."
        : "You are ABKAMARA AI Assistant, a helpful, clear, direct conversational engineering assistant for ABKAMARA AI Builder. Answer questions directly and concisely.";

    const messages: Array<{ role: "system" | "user" | "assistant"; content: string }> = [
      { role: "system", content: body.systemPrompt || defaultSystem },
    ];

    if (hasHistory) {
      for (const m of body.messages!) {
        if ((m.role === "user" || m.role === "assistant") && typeof m.content === "string" && m.content.trim()) {
          messages.push({ role: m.role, content: m.content });
        }
      }
    }
    if (prompt) {
      messages.push({ role: "user", content: prompt });
    }

    const preferredProvider = body.preferredProvider || "auto";
    const providers = [
      {
        name: "gemini",
        key: body.byok?.provider === "gemini" && body.byok.apiKey ? body.byok.apiKey : env.GEMINI_API_KEY,
        url: ["https://", "generativelanguage.", "googleapis.com", "/v1beta/openai/chat/completions"].join(""),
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
        url: ["https://", "api.", "groq.com", "/openai/v1/chat/completions"].join(""),
        model: "openai/gpt-oss-120b",
      },
    ];

    const ordered =
      preferredProvider !== "auto"
        ? [...providers.filter((p) => p.name === preferredProvider), ...providers.filter((p) => p.name !== preferredProvider)]
        : providers;

    let lastError = "No AI API keys configured in Cloudflare Pages Secrets (GEMINI_API_KEY, OPENROUTER_API_KEY, or GROQ_API_KEY).";
    for (const p of ordered) {
      if (!p.key) continue;
      const res = await fetch(p.url, {
        method: "POST",
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${p.key}` },
        body: JSON.stringify({ model: p.model, messages, max_tokens: 16384 }),
      });
      if (!res.ok) {
        lastError = `${p.name} returned HTTP ${res.status}`;
        continue;
      }
      const data: any = await res.json();
      const rawOutput = data?.choices?.[0]?.message?.content || "";
      const output = sanitizeGeneratedJsx(rawOutput);
      const tokensUsed = data?.usage?.total_tokens || Math.ceil(output.length / 4);
      return Response.json({
        requestId: body.requestId || `req_${crypto.randomUUID()}`,
        provider: p.name,
        model: p.model,
        reply: output,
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
