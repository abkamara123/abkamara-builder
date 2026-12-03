import React, { useEffect, useState } from "react";
import { Activity, Bot, Cloud, Cpu, Database, FolderGit2, LayoutDashboard, Plus, RefreshCw, Send, Settings, Shield, Sparkles, Terminal, Users } from "lucide-react";
import { SignInButton, SignedIn, SignedOut, UserButton, useOrganization, useUser } from "@clerk/react";
import { useMutation, useQuery } from "convex/react";
import { api } from "./convex/_generated/api";
import devos from "./devos";

const DIVISIONS = [
  { id: "overview", label: "Executive Overview", icon: LayoutDashboard, badge: "CORE" },
  { id: "projects", label: "Project Registry", icon: FolderGit2, badge: "ISOLATED" },
  { id: "ai-studio", label: "AI Engineering Studio", icon: Sparkles, badge: "LIVE" },
  { id: "gateway", label: "Model Gateway", icon: Cpu, badge: "MULTI" },
  { id: "agents", label: "Autonomous Agents", icon: Bot, badge: "12" },
  { id: "data-plane", label: "App Data Isolation", icon: Database, badge: "BYOC" },
  { id: "identity", label: "Identity & Orgs", icon: Users, badge: "CLERK" },
  { id: "deployments", label: "Cloudflare Edge", icon: Cloud, badge: "PAGES" },
  { id: "security", label: "Zero-Trust Governance", icon: Shield, badge: "RBAC" },
  { id: "telemetry", label: "Token & Cost Ledger", icon: Activity, badge: "LIVE" },
  { id: "cli", label: "Control Plane Console", icon: Terminal, badge: "API" },
  { id: "settings", label: "Platform Settings", icon: Settings, badge: "ENV" },
];

type ProjectItem = { _id: string; name: string; domain: string; dataPlane: string; status: string; createdAt: string };

function Workspace({ user, orgId, orgName }: { user: any; orgId: string; orgName: string }) {
  const [activeDiv, setActiveDiv] = useState("overview");
  const [projects, setProjects] = useState<ProjectItem[]>([]);
  const [newName, setNewName] = useState("");
  const [newDomain, setNewDomain] = useState("");
  const [showModal, setShowModal] = useState(false);
  const [prompt, setPrompt] = useState("Design an isolated multi-tenant SaaS architecture with Cloudflare Pages, D1, and Clerk.");
  const [taskType, setTaskType] = useState<"architecture" | "coding" | "security" | "fast">("architecture");
  const [provider, setProvider] = useState<"auto" | "gemini" | "groq" | "openrouter">("auto");
  const [aiOutput, setAiOutput] = useState("");
  const [aiMeta, setAiMeta] = useState<any>(null);
  const [aiLoading, setAiLoading] = useState(false);
  const [aiError, setAiError] = useState<string | null>(null);
  const [gatewayVerified, setGatewayVerified] = useState(false);

  const convexUrl = Boolean(import.meta.env.VITE_CONVEX_URL);
  const convexProjects = convexUrl ? useQuery(api.controlPlane.listCollection, { tenantId: orgId, collection: "projects" }) : undefined;
  const createConvexRecord = convexUrl ? useMutation(api.controlPlane.createRecord) : null;

  useEffect(() => {
    if (Array.isArray(convexProjects)) {
      setProjects(convexProjects as ProjectItem[]);
    } else {
      devos.db.seedIfEmpty("projects", [{
        name: "ABKAMARA BUILDER (Control Plane)",
        domain: "abkamara-builder.pages.dev",
        dataPlane: "Convex (abkamara-builder-control)",
        status: "Production Live",
        createdAt: "2026-12-03",
      }]).then((list) => setProjects(list as ProjectItem[]));
    }
  }, [convexProjects]);

  const runGateway = async (isPing = false) => {
    setAiLoading(true);
    setAiError(null);
    const start = performance.now();
    try {
      const res = await devos.ai.generate({
        task: isPing ? "fast" : taskType,
        preferredProvider: provider,
        prompt: isPing ? "Reply with exactly: ABKAMARA AI GATEWAY ONLINE" : prompt,
      });
      setAiMeta({ ...res, latencyMs: Math.round(performance.now() - start) });
      setGatewayVerified(true);
      if (!isPing) setAiOutput(res.output);
    } catch (err: any) {
      setAiError(err?.message || "Gateway connection test failed");
    } finally {
      setAiLoading(false);
    }
  };

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newName.trim()) return;
    const item = {
      name: newName.trim(),
      domain: newDomain.trim() || `${newName.trim().toLowerCase().replace(/[^a-z0-9]+/g, "-")}.pages.dev`,
      dataPlane: "Dedicated Cloudflare D1 (Isolated)",
      status: "Provisioned",
      createdAt: new Date().toISOString().slice(0, 10),
    };
    if (createConvexRecord && user) {
      await createConvexRecord({ tenantId: orgId, collection: "projects", payload: item });
    } else {
      const created = await devos.db.create("projects", item);
      setProjects((prev) => [created as ProjectItem, ...prev]);
    }
    setNewName("");
    setNewDomain("");
    setShowModal(false);
  };

  const authReady = Boolean(user);
  const allGreen = authReady && gatewayVerified && convexUrl;

  return (
    <div className="min-h-screen bg-[#070B14] text-slate-100 flex">
      <aside className="w-64 border-r border-slate-800/80 bg-[#0A0F1D] flex flex-col justify-between shrink-0">
        <div>
          <div className="p-5 border-b border-slate-800/80">
            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-indigo-500 to-cyan-500 flex items-center justify-center font-bold text-white">AB</div>
              <div>
                <div className="text-sm font-bold tracking-wider text-white">ABKAMARA BUILDER</div>
                <div className="text-[11px] text-cyan-400">Enterprise Control Plane</div>
              </div>
            </div>
            <div className="mt-3 px-2.5 py-1.5 rounded-md bg-slate-900 border border-slate-800 flex items-center justify-between text-xs">
              <span className="text-slate-400 truncate">{orgName}</span>
              <span className="text-[10px] px-1.5 py-0.5 rounded bg-emerald-500/10 text-emerald-400">ISOLATED</span>
            </div>
          </div>
          <nav className="p-3 space-y-1">
            {DIVISIONS.map((div) => {
              const Icon = div.icon;
              const active = activeDiv === div.id;
              return (
                <button key={div.id} onClick={() => setActiveDiv(div.id)} className={`w-full flex items-center justify-between px-3 py-2 rounded-lg text-xs font-medium transition ${active ? "bg-indigo-600/20 text-white border border-indigo-500/30" : "text-slate-400 hover:text-slate-200 hover:bg-slate-800/40"}`}>
                  <span className="flex items-center gap-2.5"><Icon className={`w-4 h-4 ${active ? "text-cyan-400" : "text-slate-500"}`} />{div.label}</span>
                  <span className="text-[10px] px-1.5 py-0.5 rounded bg-slate-800 text-slate-400">{div.badge}</span>
                </button>
              );
            })}
          </nav>
        </div>
        <div className="p-4 border-t border-slate-800/80 text-[11px] text-slate-400 space-y-1">
          <div className="flex justify-between"><span>Control Plane DB</span><span className="text-emerald-400 font-mono">Convex</span></div>
          <div className="flex justify-between"><span>Generated Apps DB</span><span className="text-cyan-400 font-mono">Dedicated D1</span></div>
        </div>
      </aside>

      <main className="flex-1 flex flex-col min-w-0">
        <header className="h-16 border-b border-slate-800/80 bg-[#0A0F1D]/80 px-6 flex items-center justify-between">
          <div>
            <h1 className="text-base font-semibold text-white">{DIVISIONS.find((d) => d.id === activeDiv)?.label}</h1>
            <p className="text-xs text-slate-400">Logical tenant isolation active • Control plane separated from generated apps</p>
          </div>
          <div className="flex items-center gap-3">
            <button onClick={() => runGateway(true)} disabled={aiLoading} className="px-3 py-1.5 rounded-lg text-xs font-medium bg-slate-800 hover:bg-slate-700 text-cyan-300 border border-slate-700 flex items-center gap-1.5">
              <RefreshCw className={`w-3.5 h-3.5 ${aiLoading ? "animate-spin" : ""}`} />
              {aiLoading ? "Testing..." : "Test AI Gateway"}
            </button>
            <button onClick={() => setShowModal(true)} className="px-3.5 py-1.5 rounded-lg text-xs font-semibold bg-indigo-600 hover:bg-indigo-500 text-white flex items-center gap-1.5">
              <Plus className="w-3.5 h-3.5" />Create project
            </button>
            {import.meta.env.VITE_CLERK_PUBLISHABLE_KEY ? (
              <>
                <SignedOut>
                  <SignInButton mode="modal">
                    <button className="px-3 py-1.5 rounded-lg text-xs font-semibold bg-emerald-600 hover:bg-emerald-500 text-white">Sign in (Clerk)</button>
                  </SignInButton>
                </SignedOut>
                <SignedIn><UserButton afterSignOutUrl="/" /></SignedIn>
              </>
            ) : null}
          </div>
        </header>

        <div className="p-6 space-y-6 overflow-y-auto">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <div className="p-4 rounded-xl bg-[#0D1324] border border-slate-800/80">
              <div className="text-xs text-slate-400">Managed Applications</div>
              <div className="text-2xl font-bold text-white mt-1">{projects.length}</div>
              <div className="text-[11px] text-emerald-400 mt-1">Zero cross-tenant blast radius</div>
            </div>
            <div className="p-4 rounded-xl bg-[#0D1324] border border-slate-800/80">
              <div className="text-xs text-slate-400">Active AI Gateway</div>
              <div className="text-2xl font-bold text-white mt-1">{aiMeta ? aiMeta.provider : "Multi-Model"}</div>
              <div className="text-[11px] text-cyan-400 mt-1">{aiMeta ? `${aiMeta.model} • ${aiMeta.latencyMs}ms` : "Gemini • Groq • OpenRouter"}</div>
            </div>
              {aiLoading ? "Testing..." : "Test AI Gateway"}
            </button>
            <button onClick={() => setShowModal(true)} className="px-3.5 py-1.5 rounded-lg text-xs font-semibold bg-indigo-600 hover:bg-indigo-500 text-white flex items-center gap-1.5">
              <Plus className="w-3.5 h-3.5" />Create project
            </button>
            {import.meta.env.VITE_CLERK_PUBLISHABLE_KEY ? (
              <>
                <SignedOut>
                  <SignInButton mode="modal">
                    <button className="px-3 py-1.5 rounded-lg text-xs font-semibold bg-emerald-600 hover:bg-emerald-500 text-white">Sign in (Clerk)</button>
                  </SignInButton>
                </SignedOut>
                <SignedIn><UserButton afterSignOutUrl="/" /></SignedIn>
              </>
            ) : null}
          </div>
        </header>

        <div className="p-6 space-y-6 overflow-y-auto">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <div className="p-4 rounded-xl bg-[#0D1324] border border-slate-800/80">
              <div className="text-xs text-slate-400">Managed Applications</div>
              <div className="text-2xl font-bold text-white mt-1">{projects.length}</div>
              <div className="text-[11px] text-emerald-400 mt-1">Zero cross-tenant blast radius</div>
            </div>
            <div className="p-4 rounded-xl bg-[#0D1324] border border-slate-800/80">
              <div className="text-xs text-slate-400">Active AI Gateway</div>
              <div className="text-2xl font-bold text-white mt-1">{aiMeta ? aiMeta.provider : "Multi-Model"}</div>
              <div className="text-[11px] text-cyan-400 mt-1">{aiMeta ? `${aiMeta.model} • ${aiMeta.latencyMs}ms` : "Gemini • Groq • OpenRouter"}</div>
            </div>
            <div className="p-4 rounded-xl bg-[#0D1324] border border-slate-800/80">
              <div className="text-xs text-slate-400">Control Plane Sync</div>
              <div className="text-2xl font-bold text-white mt-1">{convexUrl ? "Convex Live" : "Local Fallback"}</div>
              <div className="text-[11px] text-indigo-400 mt-1">abkamara-builder-control</div>
            </div>
            <div className="p-4 rounded-xl bg-[#0D1324] border border-slate-800/80">
              <div className="text-xs text-slate-400">Platform Readiness</div>
              <div className="text-2xl font-bold text-white mt-1">{[authReady, gatewayVerified, convexUrl].filter(Boolean).length} / 3 Ready</div>
              <div className="text-[11px] text-slate-400 mt-1">{allGreen ? "All production checks verified" : "Verify Clerk & AI Gateway"}</div>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <div className="lg:col-span-2 p-5 rounded-xl bg-[#0D1324] border border-slate-800/80 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <h2 className="text-sm font-semibold text-white flex items-center gap-2"><Sparkles className="w-4 h-4 text-cyan-400" />Provider-Independent AI Studio (`/api/ai`)</h2>
                  <p className="text-xs text-slate-400">Routes across Google AI Studio, Groq, and OpenRouter without lock-in</p>
                </div>
                <div className="flex items-center gap-2">
                  <select value={taskType} onChange={(e) => setTaskType(e.target.value as any)} className="bg-slate-900 border border-slate-700 rounded-lg px-2.5 py-1.5 text-xs text-slate-200">
                    <option value="architecture">Task: Architecture</option>
                    <option value="coding">Task: Coding</option>
                    <option value="security">Task: Security</option>
                    <option value="fast">Task: Fast Agent</option>
                  </select>
                  <select value={provider} onChange={(e) => setProvider(e.target.value as any)} className="bg-slate-900 border border-slate-700 rounded-lg px-2.5 py-1.5 text-xs text-slate-200">
                    <option value="auto">Provider: Auto Failover</option>
                    <option value="gemini">Google AI Studio (Gemini)</option>
                    <option value="groq">Groq (Llama 3.3 70B)</option>
                    <option value="openrouter">OpenRouter (Claude / Multi)</option>
                  </select>
                </div>
              </div>
              <textarea rows={4} value={prompt} onChange={(e) => setPrompt(e.target.value)} className="w-full rounded-lg bg-slate-950 border border-slate-800 p-3 text-xs text-slate-100 focus:outline-none focus:border-indigo-500" />
              <div className="flex items-center justify-between">
                <div className="text-[11px] text-slate-400">{aiMeta ? <span className="text-emerald-400">Last run: {aiMeta.provider} ({aiMeta.model}) • {aiMeta.tokensUsed} tokens • ${aiMeta.estimatedCostUsd} • {aiMeta.latencyMs}ms</span> : "Encrypted edge secrets active"}</div>
                <button onClick={() => runGateway(false)} disabled={aiLoading || !prompt.trim()} className="px-4 py-2 rounded-lg text-xs font-semibold bg-gradient-to-r from-indigo-600 to-cyan-600 text-white flex items-center gap-1.5 disabled:opacity-50">
                  <Send className="w-3.5 h-3.5" />{aiLoading ? "Generating..." : "Run Live AI Build"}
                </button>
              </div>
              {aiError && <div className="p-3 rounded-lg bg-rose-500/10 border border-rose-500/30 text-xs text-rose-300">{aiError}</div>}
              {aiOutput && <pre className="p-4 rounded-lg bg-slate-950 border border-slate-800 text-xs text-slate-200 whitespace-pre-wrap max-h-80 overflow-y-auto font-mono">{aiOutput}</pre>}
            </div>

            <div className="p-5 rounded-xl bg-[#0D1324] border border-slate-800/80 space-y-4">
              <div className="flex items-center justify-between">
                <h2 className="text-sm font-semibold text-white">Platform readiness</h2>
                <span className={`text-[11px] px-2 py-0.5 rounded-full font-medium ${allGreen ? "bg-emerald-500/15 text-emerald-400 border border-emerald-500/30" : "bg-amber-500/15 text-amber-300 border border-amber-500/30"}`}>{allGreen ? "Production Verified" : "Action Ready"}</span>
              </div>
              <div className="space-y-3">
                <div className="p-3 rounded-lg bg-slate-950 border border-slate-800 flex items-start justify-between gap-2">
                  <div>
                    <div className="text-xs font-medium text-white flex items-center gap-2"><span className={`w-2 h-2 rounded-full ${authReady ? "bg-emerald-400" : "bg-amber-400"}`} />Authentication</div>
                    <div className="text-[11px] text-slate-400 mt-0.5">{authReady ? `Signed in as ${user?.primaryEmailAddress?.emailAddress || user?.fullName || "Admin"}` : "Click Sign in (Clerk) at top-right"}</div>
                  </div>
                  <span className={`text-[10px] px-2 py-0.5 rounded ${authReady ? "bg-emerald-500/10 text-emerald-400" : "bg-amber-500/10 text-amber-300"}`}>{authReady ? "Verified" : "Sign In"}</span>
                </div>
                <div className="p-3 rounded-lg bg-slate-950 border border-slate-800 flex items-start justify-between gap-2">
                  <div>
                    <div className="text-xs font-medium text-white flex items-center gap-2"><span className={`w-2 h-2 rounded-full ${gatewayVerified ? "bg-emerald-400" : "bg-amber-400"}`} />Model gateway</div>
                    <div className="text-[11px] text-slate-400 mt-0.5">{gatewayVerified ? `Connected via ${aiMeta?.provider} (${aiMeta?.model})` : "Run live ping to verify Gemini / Groq"}</div>
                  </div>
                  <button onClick={() => runGateway(true)} disabled={aiLoading} className={`text-[10px] px-2 py-0.5 rounded font-medium ${gatewayVerified ? "bg-emerald-500/10 text-emerald-400" : "bg-indigo-600 text-white"}`}>{gatewayVerified ? "Verified" : "Run Test"}</button>
                </div>
                <div className="p-3 rounded-lg bg-slate-950 border border-slate-800 flex items-start justify-between gap-2">
                  <div>
                    <div className="text-xs font-medium text-white flex items-center gap-2"><span className={`w-2 h-2 rounded-full ${convexUrl ? "bg-emerald-400" : "bg-amber-400"}`} />Isolated execution</div>
                    <div className="text-[11px] text-slate-400 mt-0.5">{convexUrl ? "Control Plane on Convex; apps use D1" : "Connect VITE_CONVEX_URL"}</div>
                  </div>
                  <span className={`text-[10px] px-2 py-0.5 rounded ${convexUrl ? "bg-emerald-500/10 text-emerald-400" : "bg-amber-500/10 text-amber-300"}`}>{convexUrl ? "Isolated" : "Pending"}</span>
                </div>
              </div>
              <div className="pt-2 border-t border-slate-800/80 space-y-2">
                <div className="text-xs font-semibold text-slate-300">Active Portfolio Registry</div>
                {projects.map((p) => (
                  <div key={p._id} className="p-2.5 rounded-lg bg-slate-950 border border-slate-800 flex items-center justify-between">
                    <div>
                      <div className="text-xs font-medium text-white">{p.name}</div>
                      <div className="text-[11px] text-slate-400">{p.domain}</div>
                    </div>
                    <span className="text-[10px] px-2 py-0.5 rounded bg-emerald-500/10 text-emerald-400">{p.status}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </main>

            {showModal && (
        <div className="fixed inset-0 bg-black/70 flex items-center justify-center p-4 z-50">
          <form onSubmit={handleCreate} className="w-full max-w-md rounded-xl bg-[#0D1324] border border-slate-800 p-6 space-y-4">
            <h3 className="text-sm font-semibold text-white">Provision Isolated Application</h3>
            <div>
              <label className="block text-xs text-slate-300 mb-1">Application Name</label>
              <input required value={newName} onChange={(e) => setNewName(e.target.value)} placeholder="e.g., ABKAMARA NEXUS" className="w-full rounded-lg bg-slate-950 border border-slate-800 px-3 py-2 text-xs text-white" />
            </div>
            <div>
              <label className="block text-xs text-slate-300 mb-1">Target Domain (Optional)</label>
              <input value={newDomain} onChange={(e) => setNewDomain(e.target.value)} placeholder="e.g., ://yourdomain.com" className="w-full rounded-lg bg-slate-950 border border-slate-800 px-3 py-2 text-xs text-white" />
            </div>
            <div className="flex justify-end gap-2 pt-2">
              <button type="button" onClick={() => setShowModal(false)} className="px-3 py-1.5 rounded-lg text-xs text-slate-400">Cancel</button>
              <button type="submit" className="px-4 py-1.5 rounded-lg text-xs font-semibold bg-indigo-600 text-white">Provision Project</button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}

function ClerkBoundApp() {
  const { user } = useUser();
  const { organization } = useOrganization();
  return <Workspace user={user} orgId={organization?.id || user?.id || "abkamara-root"} orgName={organization?.name || "ABKAMARA Enterprise"} />;
}

export default function App() {
  if (import.meta.env.VITE_CLERK_PUBLISHABLE_KEY) return <ClerkBoundApp />;
  return <Workspace user={null} orgId="abkamara-root" orgName="ABKAMARA Enterprise" />;
}

