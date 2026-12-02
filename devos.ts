type R = { _id: string; [k: string]: any };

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
  ai: {
    async generate(payload: {
      task?: "architecture" | "coding" | "ui" | "debugging" | "security" | "fast";
      preferredProvider?: "auto" | "gemini" | "claude" | "groq" | "openrouter";
      systemPrompt?: string;
      prompt: string;
      byok?: { provider: "gemini" | "claude" | "groq" | "openrouter"; apiKey: string };
    }) {
      const res = await fetch("/api/ai", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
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
