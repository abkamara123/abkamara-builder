type R = { _id: string; [k: string]: any };

export const MAX_BLUEPRINT_CHARS = 250_000;

export type StatusTone = "ok" | "warn" | "danger" | "info" | "neutral";

export function getTone(status: string): StatusTone {
  const s = String(status || "").trim().toLowerCase();
  if (!s || s === "—" || s === "-") return "neutral";
  if (
    s.includes("not verified") ||
    s.includes("unverified") ||
    s.includes("not connected") ||
    s.includes("failed") ||
    s.includes("error") ||
    s.includes("suspended") ||
    s.includes("past due") ||
    s.includes("rejected") ||
    s.includes("reconciliation") ||
    s.includes("breach")
  ) {
    return "danger";
  }
  if (
    s.includes("pending") ||
    s.includes("warning") ||
    s.includes("investigating") ||
    s.includes("approval") ||
    s.includes("needs") ||
    s.includes("building") ||
    s.includes("monitoring")
  ) {
    return "warn";
  }
  if (
    s.includes("verified") ||
    s.includes("operational") ||
    s.includes("succeeded") ||
    s.includes("active") ||
    s.includes("healthy") ||
    s.includes("approved") ||
    s.includes("resolved") ||
    s.includes("live")
  ) {
    return "ok";
  }
  return "info";
}

export function isDemoSeedPermitted(user: any): boolean {
  if (typeof window === "undefined") return false;
  const host = window.location.hostname;
  const isLocal = host === "localhost" || host === "127.0.0.1" || host.endsWith(".local");
  const flag = (import.meta as any).env?.VITE_ENABLE_DEMO_SEED === "true";
  return (isLocal || flag) && !user?.isProductionTenant;
}

const g = <T,>(k: string, f: T): T => {
  try {
    const r = localStorage.getItem("abk_" + k);
    return r ? JSON.parse(r) : f;
  } catch {
    return f;
  }
};

const s = (k: string, v: any) => {
  try {
    localStorage.setItem("abk_" + k, JSON.stringify(v));
  } catch {}
};

const devos = {
  MAX_BLUEPRINT_CHARS,
  getTone,
  isDemoSeedPermitted,
  ai: {
    async generate(payload: {
      task?: "architecture" | "coding" | "ui" | "debugging" | "security" | "fast";
      preferredProvider?: "auto" | "gemini" | "claude" | "groq" | "openrouter";
      systemPrompt?: string;
      prompt: string;
      unlimitedBlueprint?: boolean;
      authToken?: string;
      byok?: { provider: "gemini" | "claude" | "groq" | "openrouter"; apiKey: string };
    }) {
      const headers: Record<string, string> = { "Content-Type": "application/json" };
      const token = payload.authToken || g<string>("clerk_token", "session_active");
      if (token) headers.Authorization = `Bearer ${token}`;

      const res = await fetch("/api/ai", {
        method: "POST",
        headers,
        body: JSON.stringify({ requestId: `req_${Date.now()}`, ...payload }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data?.error || "AI Gateway request failed");

      const usage = g<R[]>("db_model_usage", []);
      s("db_model_usage", [
        {
          _id: `use_${Date.now()}`,
          Provider: data.provider,
          Model: data.model,
          Task: payload.task || "coding",
          Tokens: data.tokensUsed,
          CostUSD: `$${data.estimatedCostUsd}`,
          Timestamp: new Date().toISOString(),
        },
        ...usage,
      ]);

      return data;
    },
  },
  db: {
    async list(c: string) {
      return g<R[]>("db_" + c, []);
    },
    async seedIfEmpty(c: string, items: any[]) {
      const e = g<R[]>("db_" + c, []);
      if (e.length) return e;
      if (!isDemoSeedPermitted(g("user", null))) return [];
      const d = items.map((x, i) => ({ _id: x._id || `rec_${Date.now()}_${i}`, ...x }));
      s("db_" + c, d);
      return d;
    },
    async create(c: string, data: any) {
      const e = g<R[]>("db_" + c, []);
      const n = { _id: `rec_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`, ...data };
      s("db_" + c, [n, ...e]);
      return n;
    },
    async update(c: string, id: string, p: any) {
      const e = g<R[]>("db_" + c, []);
      let u: R | null = null;
      s("db_" + c, e.map((x) => (x._id === id ? (u = { ...x, ...p }) : x)));
      return u;
    },
    async remove(c: string, id: string) {
      s("db_" + c, g<R[]>("db_" + c, []).filter((x) => x._id !== id));
      return true;
    },
  },
  auth: {
    async currentUser() {
      return g("user", null);
    },
    async signUp({ email, fullName }: any) {
      const u = { _id: `usr_${Date.now()}`, email, fullName: fullName || email.split("@")[0], role: "admin", createdAt: Date.now() };
      s("user", u);
      return u;
    },
    async signIn({ email }: any) {
      const u = { _id: `usr_${Date.now()}`, email, fullName: email.split("@")[0], role: "admin", createdAt: Date.now() };
      s("user", u);
      return u;
    },
    async signOut() {
      localStorage.removeItem("abk_user");
    },
  },
  payments: {
    async startPrepaidTopUpCheckout(params: {
      tenantId: string;
      amountMicroUsd: number;
      clientIdempotencyKey: string;
      authToken: string;
    }) {
      const res = await fetch("/api/billing/create-checkout", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${params.authToken}`,
        },
        body: JSON.stringify(params),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data?.error || "Checkout initialization failed");
      return data as { checkoutUrl: string; sessionId: string; orderReference: string };
    },
    async charge(p: any) {
      const e = g<R[]>("tx", []);
      const tx = {
        _id: `tx_${Date.now()}`,
        reference: `ABK-${Math.random().toString(36).slice(2, 9).toUpperCase()}`,
        status: "succeeded",
        createdAt: new Date().toISOString(),
        ...p,
      };
      s("tx", [tx, ...e]);
      return tx;
    },
    async listTransactions() {
      return g<R[]>("tx", []);
    },
  },
};

export default devos;
export { devos };
