import { env } from "./config/env.js";
import { connectToDatabase } from "./config/db.js";
import { ensureDefaultSiteData } from "./services/bootstrap.service.js";
import { createApp } from "./app.js";

async function startServer() {
  const app = createApp();

  try {
    await connectToDatabase();
    await ensureDefaultSiteData();
  } catch (err) {
    console.error(
      "[Shubham Upgrade API] Initial MongoDB connection failed:",
      err instanceof Error ? err.message : err
    );
  }

  const host = "0.0.0.0";
  const server = app.listen(env.PORT, host, () => {
    console.log(
      `[Shubham Upgrade API] Listening on ${host}:${env.PORT} (${env.NODE_ENV})`
    );
  });

  const shutdown = () => {
    server.close(() => process.exit(0));
  };

  process.on("SIGINT", shutdown);
  process.on("SIGTERM", shutdown);
}

startServer().catch((err) => {
  console.error("Failed to start Express server:", err);
  process.exit(1);
});
