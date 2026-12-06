export const onRequestPost: PagesFunction<{
  GITHUB_TOKEN?: string;
  CLOUDFLARE_API_TOKEN?: string;
  CLOUDFLARE_ACCOUNT_ID?: string;
}> = async ({ request, env }) => {
  try {
    const body = (await request.json()) as {
      appName?: string;
      code?: string;
      files?: Record<string, string>;
    };

    const appName = body.appName?.trim();
    if (!appName) return Response.json({ error: "App Name is required." }, { status: 400 });

    if (!env.GITHUB_TOKEN || !env.CLOUDFLARE_API_TOKEN || !env.CLOUDFLARE_ACCOUNT_ID) {
      return Response.json(
        { error: "Missing GITHUB_TOKEN, CLOUDFLARE_API_TOKEN, or CLOUDFLARE_ACCOUNT_ID in Cloudflare Secrets." },
        { status: 400 }
      );
    }

    const repoSlug = appName.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
    const appCode = body.code || body.files?.["src/App.tsx"] || body.files?.["App.tsx"] || "";

    const scaffoldFiles: Record<string, string> = {
      "package.json": JSON.stringify(
        {
          name: repoSlug,
          private: true,
          version: "1.0.0",
          type: "module",
          scripts: { dev: "vite", build: "vite build" },
          dependencies: { react: "^18.3.1", "react-dom": "^18.3.1", "lucide-react": "^0.468.0" },
          devDependencies: {
            "@types/react": "^18.3.12",
            "@types/react-dom": "^18.3.1",
            "@vitejs/plugin-react": "^4.3.4",
            autoprefixer: "^10.4.20",
            postcss: "^8.4.49",
            tailwindcss: "^3.4.17",
            typescript: "^5.6.3",
            vite: "^6.0.3",
          },
        },
        null,
        2
      ),
      "index.html": `<!doctype html><html lang="en"><head><meta charset="UTF-8" /><meta name="viewport" content="width=device-width, initial-scale=1.0" /><title>${appName} | ABKAMARA GROUP</title></head><body class="bg-slate-950 text-white"><div id="root"></div><script type="module" src="/src/main.tsx"></script></body></html>`,
      "vite.config.ts": `import { defineConfig } from "vite";\nimport react from "@vitejs/plugin-react";\nexport default defineConfig({ plugins: [react()] });`,
      "tailwind.config.js": `export default { content: ["./index.html", "./src/**/*.{js,ts,jsx,tsx}"], theme: { extend: {} }, plugins: [] };`,
      "postcss.config.js": `export default { plugins: { tailwindcss: {}, autoprefixer: {} } };`,
      "src/index.css": `@tailwind base;\n@tailwind components;\n@tailwind utilities;`,
      "src/main.tsx": `import React from "react";\nimport ReactDOM from "react-dom/client";\nimport App from "./App";\nimport "./index.css";\nReactDOM.createRoot(document.getElementById("root")!).render(<React.StrictMode><App /></React.StrictMode>);`,
      "src/App.tsx": appCode,
      ...(body.files || {}),
    };

    const ghBase = ["https://", "api.", "github.com"].join("");
    const cfBase = ["https://", "api.", "cloudflare.com", "/client/v4/accounts/", env.CLOUDFLARE_ACCOUNT_ID, "/pages/projects"].join("");
    const ghHeaders = {
      Authorization: `Bearer ${env.GITHUB_TOKEN}`,
      Accept: "application/vnd.github+json",
      "User-Agent": "ABKAMARA-AI-Builder",
      "Content-Type": "application/json",
    };

    const userRes = await fetch(`${ghBase}/user`, { headers: ghHeaders });
    if (!userRes.ok) {
      const t = await userRes.text();
      return Response.json({ error: `GitHub Auth failed (${userRes.status}): ${t.slice(0, 120)}` }, { status: 400 });
    }
    const ghUser: any = await userRes.json();
    const owner = ghUser.login;

    // 1. Ensure GitHub repo exists with initial commit
    await fetch(`${ghBase}/user/repos`, {
      method: "POST",
      headers: ghHeaders,
      body: JSON.stringify({ name: repoSlug, private: true, auto_init: true }),
    });

    let refRes = await fetch(`${ghBase}/repos/${owner}/${repoSlug}/git/ref/heads/main`, { headers: ghHeaders });
    if (!refRes.ok) {
      await new Promise((r) => setTimeout(r, 1500));
      refRes = await fetch(`${ghBase}/repos/${owner}/${repoSlug}/git/ref/heads/main`, { headers: ghHeaders });
    }
    const refData: any = await refRes.json();
    const latestCommitSha = refData?.object?.sha;

    const commitRes = await fetch(`${ghBase}/repos/${owner}/${repoSlug}/git/commits/${latestCommitSha}`, { headers: ghHeaders });
    const commitData: any = await commitRes.json();
    const baseTreeSha = commitData?.tree?.sha;

    // 2. Create ONE atomic Git Tree containing all 8 files simultaneously
    const treeRes = await fetch(`${ghBase}/repos/${owner}/${repoSlug}/git/trees`, {
      method: "POST",
      headers: ghHeaders,
      body: JSON.stringify({
        base_tree: baseTreeSha,
        tree: Object.entries(scaffoldFiles).map(([path, content]) => ({
          path,
          mode: "100644",
          type: "blob",
          content,
        })),
      }),
    });
    const treeData: any = await treeRes.json();
    if (!treeRes.ok) {
      return Response.json({ error: `Git Tree failed: ${JSON.stringify(treeData).slice(0, 140)}` }, { status: 500 });
    }

    // 3. Create single atomic commit & advance main branch
    const newCommitRes = await fetch(`${ghBase}/repos/${owner}/${repoSlug}/git/commits`, {
      method: "POST",
      headers: ghHeaders,
      body: JSON.stringify({
        message: `Deploy ${appName} via ABKAMARA AI Builder`,
        tree: treeData.sha,
        parents: [latestCommitSha],
      }),
    });
    const newCommit: any = await newCommitRes.json();

    await fetch(`${ghBase}/repos/${owner}/${repoSlug}/git/refs/heads/main`, {
      method: "PATCH",
      headers: ghHeaders,
      body: JSON.stringify({ sha: newCommit.sha, force: true }),
    });

    // 4. Create/link Cloudflare Pages project ($0/mo)
    const cfRes = await fetch(cfBase, {
      method: "POST",
      headers: { Authorization: `Bearer ${env.CLOUDFLARE_API_TOKEN}`, "Content-Type": "application/json" },
      body: JSON.stringify({
        name: repoSlug,
        production_branch: "main",
        source: {
          type: "github",
          config: { owner, repo_name: repoSlug, production_branch: "main", pr_comments_enabled: true, deployments_enabled: true },
        },
        build_config: { build_command: "npm run build", destination_dir: "dist" },
      }),
    });
    const cfData: any = await cfRes.json();

    // 5. Explicitly trigger initial production build so *.pages.dev goes live immediately
    await fetch(`${cfBase}/${repoSlug}/deployments`, {
      method: "POST",
      headers: { Authorization: `Bearer ${env.CLOUDFLARE_API_TOKEN}` },
    });

    return Response.json({
      success: true,
      slug: repoSlug,
      repoUrl: ["https://", "github.com/", owner, "/", repoSlug].join(""),
      pagesUrl: ["https://", repoSlug, ".pages.dev"].join(""),
      cloudflareStatus: cfData?.success ? "Live Build Triggered" : cfData?.errors?.[0]?.message || "Repo & Build Triggered",
    });
  } catch (err: any) {
    return Response.json({ error: err?.message || "Deployment failed" }, { status: 500 });
  }
};
