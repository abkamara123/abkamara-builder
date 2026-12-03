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
            <div className="p-4 rounded-xl bg-[#0D1324] border border-slate-800/80">
