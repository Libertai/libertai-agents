import { startAgent } from "./agent.js";

// AgentKit sends analytics without handling failures (coinbase/agentkit#1531), and an unhandled
// rejection exits Node. Ignore only those; any other unhandled rejection still crashes.
process.on("unhandledRejection", (reason) => {
  if (reason instanceof Error && reason.stack?.includes("sendAnalyticsEvent")) return;
  throw reason;
});

startAgent().catch((err) => {
  console.error("Fatal:", err);
  process.exit(1);
});
