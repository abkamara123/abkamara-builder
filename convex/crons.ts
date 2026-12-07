import { cronJobs } from "convex/server";
import { internal } from "./_generated/api";

const crons = cronJobs();

crons.interval(
  "process-pending-ai-reconciliations",
  { minutes: 1 },
  internal.usageLedger.processPendingReconciliationJobs
);

crons.interval(
  "cleanup-expired-gateway-rate-events",
  { hours: 1 },
  internal.usageLedger.cleanupOldGatewayRateEvents
);

export default crons;
