import React, { useEffect, useState } from "react";
import devos from "./devos";
import {
  Activity, Bot, Check, Cloud, Code2, Cpu, Database, ExternalLink,
  FolderGit2, Globe, LayoutDashboard, Play, Plus, RefreshCw, Rocket,
  Search, Settings, ShieldCheck, Sparkles, Terminal, Users, X
} from "lucide-react";

type AppRecord = {
  _id?: string;
  name: string;
  sourceUrl?: string;
  repoUrl: string;
  pagesUrl: string;
  provider?: string;
  status: string;
  createdAt: string;
};

const DIVISIONS = [
  { id: "migrate", label: "1-Click Audit & Deploy", icon: Rocket, badge: "LIVE" },
  { id: "registry", label: "Migrated Portfolio", icon: FolderGit2, badge: "26" },
  { id: "gateway", label: "3-Brain AI Gateway", icon: Cpu, badge: "API" },
  { id: "governance", label: "Compliance & Audit", icon: ShieldCheck, badge: "SAFE" },
];

export default function App() {
  const [activeTab, setActiveTab] = useState("migrate");
  const [apps, setApps] = useState<AppRecord[]>([]);
  const [importMode, setImportMode] = useState<"url" | "github" | "code">("url");
  const [appName, setAppName] = useState("");
  const [sourceUrl, setSourceUrl] = useState("");
  const [githubRepo, setGithubRepo] = useState("");
  const [rawCode, setRawCode] = useState("");
  const [auditOnImport, setAuditOnImport] = useState(true);

  const [generatedCode, setGeneratedCode] = useState("");
  const [importMeta, setImportMeta] = useState<{ provider: string; model: string } | null>(null);
  const [importing, setImporting] = useState(false);
  const [deploying, setDeploying] = useState(false);
  const [deployResult, setDeployResult] = useState<{ repoUrl: string; pagesUrl: string; cloudflareStatus: string } | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const [gatewayStatus, setGatewayStatus] = useState<string>("Ready to verify");
  const [pinging, setPinging] = useState(false);

  useEffect(() => {
    devos.db
      .seedIfEmpty("migrated_apps", [
        {
          name: "ABKAMARA AI Builder (Master Control Plane)",
          repoUrl: "https://github.com",
          pagesUrl: "https://pages.dev",
          provider: "Cloudflare + Convex + Clerk",
          status: "Production Live",
          createdAt: "2026-12-04",
        },
      ])
      .then((list) => setApps(list as AppRecord[]));
  }, []);

  const handleTestGateway = async () => {
    setPinging(true);
    setErrorMsg(null);
    try {
      const res = await fetch("/api/ai", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ prompt: "Reply with exactly: ABKAMARA AI GATEWAY ONLINE" }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Gateway test failed");
      setGatewayStatus(`ONLINE (${data.provider} • ${data.model})`);
    } catch (err: any) {
      setGatewayStatus("Error — check Secrets");
      setErrorMsg(err?.message || "AI Gateway failed");
    } finally {
      setPinging(false);
    }
  };

  const handleAuditAndImport = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!appName.trim()) {
      setErrorMsg("Please enter an App Name first.");
      return;
    }
    setImporting(true);
    setErrorMsg(null);
    setDeployResult(null);
    try {
      const res = await fetch("/api/import", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          mode: importMode,
          appName: appName.trim(),
          sourceUrl: sourceUrl.trim(),
          githubRepo: githubRepo.trim(),
          rawCode: rawCode.trim(),
          auditOnImport,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Audit & Import failed");
      setGeneratedCode(data.code);
      setImportMeta({ provider: data.provider, model: data.model });
    } catch (err: any) {
      setErrorMsg(err?.message || "Failed to import and audit site.");
    } finally {
      setImporting(false);
    }
  };

  const handleDeployToCloudflare = async () => {
    if (!appName.trim() || !generatedCode.trim()) return;
    setDeploying(true);
    setErrorMsg(null);
    try {
      const res = await fetch("/api/deploy", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          appName: appName.trim(),
          code: generatedCode,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Cloudflare deployment failed");
      setDeployResult({
        repoUrl: data.repoUrl,
        pagesUrl: data.pagesUrl,
        cloudflareStatus: data.cloudflareStatus,
      });
      const saved = await devos.db.create("migrated_apps", {
        name: appName.trim(),
        sourceUrl: sourceUrl.trim() || githubRepo.trim() || "Pasted Code",
        repoUrl: data.repoUrl,
        pagesUrl: data.pagesUrl,
        provider: importMeta ? `${importMeta.provider} (${importMeta.model})` : "Cloudflare Pages",
        status: "Deployed ($0/mo)",
        createdAt: new Date().toISOString().slice(0, 10),
      });
      setApps((prev) => [saved as AppRecord, ...prev]);
    } catch (err: any) {
      setErrorMsg(err?.message || "Deployment to GitHub/Cloudflare failed.");
    } finally {
      setDeploying(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#070B14] text-slate-100 flex">
      <aside className="w-68 border-r border-slate-800/80 bg-[#0A0F1D] flex flex-col justify-between shrink-0">
        <div>
          <div className="p-5 border-b border-slate-800/80">
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-indigo-500 to-cyan-500 flex items-center justify-center font-bold text-white text-base">
                AB
              </div>
              <div>
                <div className="text-base font-bold tracking-wide text-white">ABKAMARA BUILDER</div>
                <div className="text-xs text-cyan-400">Master Cloud Factory ($0/mo)</div>
              </div>
            </div>
          </div>

          <nav className="p-3 space-y-1.5">
            {DIVISIONS.map((div) => {
              const Icon = div.icon;
              const active = activeTab === div.id;
              return (
                <button
                  key={div.id}
                  onClick={() => setActiveTab(div.id)}
                  className={`w-full flex items-center justify-between px-3.5 py-2.5 rounded-xl text-sm font-medium transition ${
                    active
                      ? "bg-indigo-600/20 text-white border border-indigo-500/40"
                      : "text-slate-300 hover:text-white hover:bg-slate-800/50"
                  }`}
                >
                  <span className="flex items-center gap-2.5">
                    <Icon className={`w-4 h-4 ${active ? "text-cyan-400" : "text-slate-400"}`} />
                    {div.label}
                  </span>
                  <span className="text-xs px-2 py-0.5 rounded bg-slate-800 text-cyan-300">{div.badge}</span>
                </button>
              );
            })}
          </nav>
        </div>

        <div className="p-4 border-t border-slate-800/80 text-xs text-slate-300 space-y-1.5">
          <div className="flex justify-between">
            <span>Hosting Edge</span>
            <span className="text-emerald-400 font-semibold">Cloudflare Pages</span>
          </div>
          <div className="flex justify-between">
            <span>Control Plane</span>
            <span className="text-cyan-400 font-semibold">Convex + GitHub</span>
          </div>
        </div>
      </aside>

      <main className="flex-1 flex flex-col min-w-0">
        <header className="h-16 border-b border-slate-800/80 bg-[#0A0F1D]/90 px-6 flex items-center justify-between">
          <div>
            <h1 className="text-lg font-bold text-white">
              {DIVISIONS.find((d) => d.id === activeTab)?.label}
            </h1>
            <p className="text-xs text-slate-400">
              ABKAMARA GROUP • Autonomous Audit, Import & Zero-Cost Cloudflare Deployment
            </p>
          </div>
          <div className="flex items-center gap-3">
            <span className="text-xs px-3 py-1.5 rounded-lg bg-slate-900 border border-slate-800 text-slate-300">
              AI Gateway: <strong className="text-emerald-400">{gatewayStatus}</strong>
            </span>
            <button
              onClick={handleTestGateway}
              disabled={pinging}
              className="px-3.5 py-2 rounded-lg text-xs font-semibold bg-slate-800 hover:bg-slate-700 text-cyan-300 border border-slate-700 flex items-center gap-1.5"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${pinging ? "animate-spin" : ""}`} />
              {pinging ? "Testing..." : "Test AI Gateway"}
            </button>
          </div>
        </header>

        <div className="p-6 space-y-6 overflow-y-auto max-w-6xl w-full mx-auto">
          {errorMsg && (
            <div className="p-4 rounded-xl bg-rose-500/10 border border-rose-500/30 text-rose-300 text-sm flex items-center justify-between">
              <span>{errorMsg}</span>
              <button onClick={() => setErrorMsg(null)}><X className="w-4 h-4" /></button>
            </div>
          )}

          {activeTab === "migrate" && (
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {/* STEP 1: AUDIT & IMPORT */}
              <form
                onSubmit={handleAuditAndImport}
                className="p-6 rounded-2xl bg-[#0D1324] border border-slate-800 space-y-4"
              >
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold uppercase tracking-wider text-cyan-400">
                    Step 1 • Audit & Reconstruct
                  </span>
                  <span className="text-xs text-slate-400">0 Hercules Credits</span>
                </div>
                <h2 className="text-xl font-bold text-white">Import Any Platform & Auto-Audit</h2>
                <p className="text-sm text-slate-300">
                  Pull any live Hercules site, GitHub repo, or code file. Automatically strips unverified SOC 2 / FCA / SEC claims, fake logos, and enforces self-serve pricing.
                </p>

                <div className="flex gap-2 bg-slate-900 p-1 rounded-xl border border-slate-800">
                  {(["url", "github", "code"] as const).map((m) => (
                    <button
                      type="button"
                      key={m}
                      onClick={() => setImportMode(m)}
                      className={`flex-1 py-2 rounded-lg text-xs font-semibold uppercase transition ${
                        importMode === m ? "bg-indigo-600 text-white" : "text-slate-400 hover:text-white"
                      }`}
                    >
                      {m === "url" ? "Live URL" : m === "github" ? "GitHub Repo" : "Paste Code"}
                    </button>
                  ))}
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1.5">Platform Name *</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g., Intent Capital Markets"
                    value={appName}
                    onChange={(e) => setAppName(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-slate-900 border border-slate-700 text-sm text-white focus:outline-none focus:border-cyan-500"
                  />
                </div>

                {importMode === "url" && (
                  <div>
                    <label className="block text-xs font-semibold text-slate-300 mb-1.5">Live Website URL *</label>
                    <input
                      type="text"
                      required
                      placeholder="https://intentcapitalmarket.com"
                      value={sourceUrl}
                      onChange={(e) => setSourceUrl(e.target.value)}
                      className="w-full px-3.5 py-2.5 rounded-xl bg-slate-900 border border-slate-700 text-sm text-white focus:outline-none focus:border-cyan-500"
                    />
                  </div>
                )}

                {importMode === "github" && (
                  <div>
                    <label className="block text-xs font-semibold text-slate-300 mb-1.5">GitHub Repository (owner/repo) *</label>
                    <input
                      type="text"
                      required
                      placeholder="abkamara123/my-hercules-app"
                      value={githubRepo}
                      onChange={(e) => setGithubRepo(e.target.value)}
                      className="w-full px-3.5 py-2.5 rounded-xl bg-slate-900 border border-slate-700 text-sm text-white focus:outline-none focus:border-cyan-500"
                    />
                  </div>
                )}

                {importMode === "code" && (
                  <div>
                    <label className="block text-xs font-semibold text-slate-300 mb-1.5">Paste Index.tsx / App.tsx Code *</label>
                    <textarea
                      rows={6}
                      required
                      placeholder="Paste your React/TSX source code here..."
                      value={rawCode}
                      onChange={(e) => setRawCode(e.target.value)}
                      className="w-full px-3.5 py-2.5 rounded-xl bg-slate-900 border border-slate-700 text-xs font-mono text-slate-200 focus:outline-none focus:border-cyan-500"
                    />
                  </div>
                )}

                <label className="flex items-center gap-2.5 text-sm text-slate-200 cursor-pointer pt-1">
                  <input
                    type="checkbox"
                    checked={auditOnImport}
                    onChange={(e) => setAuditOnImport(e.target.checked)}
                    className="w-4 h-4 rounded accent-indigo-500"
                  />
                  Auto-Audit Compliance, Remove Fake Claims & Enforce Self-Serve Pricing
                </label>

                <button
                  type="submit"
                  disabled={importing}
                  className="w-full py-3 rounded-xl text-sm font-bold bg-indigo-600 hover:bg-indigo-500 disabled:opacity-50 text-white flex items-center justify-center gap-2"
                >
                  <Sparkles className="w-4 h-4" />
                  {importing ? "Auditing & Reconstructing App (30-60s)..." : "1. Audit & Import Platform"}
                </button>
              </form>

              {/* STEP 2: REVIEW & DEPLOY STRAIGHT TO CLOUDFLARE */}
              <div className="p-6 rounded-2xl bg-[#0D1324] border border-slate-800 flex flex-col justify-between space-y-4">
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold uppercase tracking-wider text-emerald-400">
                      Step 2 • Deploy Straight to Cloudflare ($0/mo)
                    </span>
                    {importMeta && (
                      <span className="text-xs px-2.5 py-0.5 rounded bg-emerald-500/10 text-emerald-300 border border-emerald-500/20">
                        Built via {importMeta.provider}
                      </span>
                    )}
                  </div>
                  <h2 className="text-xl font-bold text-white">Audited Source & 1-Click Cloud Launch</h2>
                  <p className="text-sm text-slate-300">
                    Review or edit the audited `src/App.tsx` below, then click Deploy to create a private GitHub repo and launch a live `*.pages.dev` site automatically.
                  </p>

                  <textarea
                    rows={12}
                    value={generatedCode}
                    onChange={(e) => setGeneratedCode(e.target.value)}
                    placeholder="Your audited, ready-to-deploy React + Tailwind code will appear here after Step 1 (or paste ready TSX directly)..."
                    className="w-full px-3.5 py-3 rounded-xl bg-slate-950 border border-slate-800 text-xs font-mono text-emerald-300 focus:outline-none focus:border-emerald-500"
                  />
                </div>

                <div className="space-y-3">
                  <button
                    type="button"
                    onClick={handleDeployToCloudflare}
                    disabled={deploying || !generatedCode.trim() || !appName.trim()}
                    className="w-full py-3 rounded-xl text-sm font-bold bg-emerald-600 hover:bg-emerald-500 disabled:opacity-40 text-white flex items-center justify-center gap-2"
                  >
                    <Rocket className="w-4 h-4" />
                    {deploying ? "Pushing to GitHub & Cloudflare Pages..." : "2. Deploy Live to Cloudflare Pages ($0/mo)"}
                  </button>

                  {deployResult && (
                    <div className="p-4 rounded-xl bg-emerald-500/10 border border-emerald-500/30 space-y-2 text-sm">
                      <div className="font-bold text-emerald-300 flex items-center gap-2">
                        <Check className="w-4 h-4" /> Live Deployment Triggered ({deployResult.cloudflareStatus})
                      </div>
                      <div className="flex flex-col gap-1 text-xs">
                        <a href={deployResult.pagesUrl} target="_blank" rel="noreferrer" className="text-cyan-300 underline flex items-center gap-1">
                          Live Site: {deployResult.pagesUrl} <ExternalLink className="w-3 h-3" />
                        </a>
                        <a href={deployResult.repoUrl} target="_blank" rel="noreferrer" className="text-slate-300 underline flex items-center gap-1">
                          GitHub Repo: {deployResult.repoUrl} <ExternalLink className="w-3 h-3" />
                        </a>
                      </div>
                    </div>
                  )}
                </div>
              </div>
            </div>
          )}

          {activeTab !== "migrate" && (
            <div className="p-6 rounded-2xl bg-[#0D1324] border border-slate-800 space-y-4">
              <h2 className="text-lg font-bold text-white">Migrated ABKAMARA GROUP Portfolio ({apps.length})</h2>
              <div className="overflow-x-auto">
                <table className="w-full text-left text-sm">
                  <thead className="text-xs uppercase text-slate-400 border-b border-slate-800">
                    <tr>
                      <th className="py-3 px-3">Platform</th>
                      <th className="py-3 px-3">Live Cloudflare URL</th>
                      <th className="py-3 px-3">GitHub Repo</th>
                      <th className="py-3 px-3">Status</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-800/60">
                    {apps.map((item, idx) => (
                      <tr key={item._id || idx}>
                        <td className="py-3 px-3 font-semibold text-white">{item.name}</td>
                        <td className="py-3 px-3">
                          <a href={item.pagesUrl} target="_blank" rel="noreferrer" className="text-cyan-400 underline">
                            {item.pagesUrl}
                          </a>
                        </td>
                        <td className="py-3 px-3">
                          <a href={item.repoUrl} target="_blank" rel="noreferrer" className="text-slate-300 underline">
                            {item.repoUrl}
                          </a>
                        </td>
                        <td className="py-3 px-3">
                          <span className="px-2.5 py-1 rounded-full text-xs bg-emerald-500/10 text-emerald-400">
                            {item.status}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </div>
      </main>
    </div>
  );
}
