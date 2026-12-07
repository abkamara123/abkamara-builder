export const onRequestPost: PagesFunction<{
  GITHUB_TOKEN?: string;
  GEMINI_API_KEY?: string;
  OPENROUTER_API_KEY?: string;
  GROQ_API_KEY?: string;
}> = async ({ request, env }) => {
  try {
    const { mode, sourceUrl, githubRepo, rawCode, appName, auditOnImport = true } = (await request.json()) as {
      mode: "url" | "github" | "code";
      sourceUrl?: string;
      githubRepo?: string;
      rawCode?: string;
      appName?: string;
      auditOnImport?: boolean;
    };

    let extractedSource = "";

    if (mode === "url") {
      if (!sourceUrl?.trim()) return Response.json({ error: "Live URL is required." }, { status: 400 });
      const normalized = sourceUrl.startsWith("http") ? sourceUrl.trim() : `https://${sourceUrl.trim()}`;
      const pageRes = await fetch(normalized, { headers: { "User-Agent": "ABKAMARA-Migration-Bot/1.0" } });
      if (!pageRes.ok) return Response.json({ error: `Could not fetch ${normalized} (${pageRes.status})` }, { status: 400 });
      const html = await pageRes.text();
      const textOnly = html
        .replace(/<script[\s\S]*?<\/script>/gi, " ")
        .replace(/<style[\s\S]*?<\/style>/gi, " ")
        .replace(/<[^>]+>/g, " ")
        .replace(/\s+/g, " ")
        .trim()
        .slice(0, 250000);
      extractedSource = `SOURCE URL: ${normalized}\nEXTRACTED CONTENT:\n${textOnly}`;
    } else if (mode === "github") {
      if (!githubRepo?.trim()) return Response.json({ error: "GitHub owner/repo is required." }, { status: 400 });
      const cleanRepo = githubRepo.replace(/^https?:\/\/github\.com\//i, "").replace(/\.git$/, "").trim();
      const ghBase = ["https://", "api.", "github.com"].join("");
      const headers: Record<string, string> = { "User-Agent": "ABKAMARA-Migration-Bot/1.0", Accept: "application/vnd.github+json" };
      if (env.GITHUB_TOKEN) headers.Authorization = `Bearer ${env.GITHUB_TOKEN}`;

      const candidates = ["src/App.tsx", "App.tsx", "src/pages/Index.tsx", "index.html"];
      for (const file of candidates) {
        const res = await fetch(`${ghBase}/repos/${cleanRepo}/contents/${file}`, { headers });
        if (res.ok) {
          const data: any = await res.json();
          if (data?.content) {
            extractedSource = decodeURIComponent(escape(atob(data.content.replace(/\n/g, ""))));
            break;
          }
        }
      }
      if (!extractedSource) return Response.json({ error: `Could not find App.tsx or Index.tsx in ${cleanRepo}` }, { status: 404 });
    } else {
      if (!rawCode?.trim()) return Response.json({ error: "Code input is empty." }, { status: 400 });
      extractedSource = rawCode.trim();
    }

    const auditRules = auditOnImport
      ? "CRITICAL COMPLIANCE & QUALITY RULES: Remove any unverified SOC 2, ISO 27001, FCA/SEC/FDIC/SIPC registration, fake dollar volumes ($B/$T), or spoofed Wall Street client logos. Ensure all pricing tiers are self-serve with zero 'Custom' or 'Contact Sales' buttons. Credit ABKAMARA GROUP and use clean, large readable typography."
      : "";

    const prompt = `You are the ABKAMARA AI Builder Migration Architect. Convert the imported platform below into ONE complete, self-contained, production-ready React + TypeScript + Tailwind CSS file (\`src/App.tsx\`) using \`lucide-react\` icons.
App Name: ${appName || "ABKAMARA Platform"}
${auditRules}
Return ONLY valid TSX code starting with \`import React\` and ending with \`export default App;\` (no markdown fences, no commentary).

IMPORTED SOURCE:
${extractedSource.slice(0, 250000)}`;

    const providers = [
      {
        name: "gemini-3-flash",
        key: env.GEMINI_API_KEY,
        url: ["https://", "generativelanguage.", "googleapis.com", "/v1beta/openai/chat/completions"].join(""),
        model: "gemini-3-flash-preview",
        maxTokens: 8192,
      },
      {
        name: "gemini-2.5-pro",
        key: env.GEMINI_API_KEY,
        url: ["https://", "generativelanguage.", "googleapis.com", "/v1beta/openai/chat/completions"].join(""),
        model: "gemini-2.5-pro",
        maxTokens: 8192,
      },
      {
        name: "openrouter",
        key: env.OPENROUTER_API_KEY,
        url: ["https://", "openrouter.ai", "/api/v1/chat/completions"].join(""),
        model: "deepseek/deepseek-chat",
        maxTokens: 4096,
      },
      {
        name: "groq",
        key: env.GROQ_API_KEY,
        url: ["https://", "api.", "groq.com", "/openai/v1/chat/completions"].join(""),
        model: "openai/gpt-oss-120b",
        maxTokens: 4096,
      },
      {
        name: "groq-fast",
        key: env.GROQ_API_KEY,
        url: ["https://", "api.", "groq.com", "/openai/v1/chat/completions"].join(""),
        model: "llama-3.1-8b-instant",
        maxTokens: 4096,
      },
    ];

    const errors: string[] = [];
    for (const p of providers) {
      if (!p.key) {
        errors.push(`${p.name}: missing API key`);
        continue;
      }
      const res = await fetch(p.url, {
        method: "POST",
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${p.key}` },
        body: JSON.stringify({ model: p.model, messages: [{ role: "user", content: prompt }], max_tokens: p.maxTokens }),
      });
      if (!res.ok) {
        const errText = await res.text();
        errors.push(`${p.name} (${res.status}): ${errText.slice(0, 120)}`);
        continue;
      }
      const data: any = await res.json();
      let code = data?.choices?.[0]?.message?.content || "";
      code = code.replace(/^```[a-z]*\n?/i, "").replace(/```$/i, "").trim();
      if (code) {
        return Response.json({ success: true, provider: p.name, model: p.model, code });
      }
    }

    return Response.json({ error: `Provider errors: ${errors.join(" | ")}` }, { status: 502 });
  } catch (err: any) {
    return Response.json({ error: err?.message || "Import failed" }, { status: 500 });
  }
};
