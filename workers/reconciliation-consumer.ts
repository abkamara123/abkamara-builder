export interface ReconciliationEnv {
  CONVEX_URL: string;
  CONVEX_GATEWAY_SECRET: string;
}

export default {
  async queue(batch: MessageBatch<any>, env: ReconciliationEnv): Promise<void> {
    const endpoint = new URL("/api/mutation", env.CONVEX_URL).toString();
    for (const msg of batch.messages) {
      try {
        const res = await fetch(endpoint, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            path: "usageLedger:processPendingReconciliationJobs",
            args: {},
            format: "json",
          }),
        });
        if (res.ok) msg.ack();
        else msg.retry();
      } catch {
        msg.retry();
      }
    }
  },
};
