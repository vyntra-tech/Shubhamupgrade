import http from "node:http";
import { env } from "./config/env.js";
import { connectToDatabase, disconnectDatabase } from "./config/db.js";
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
  const server = http.createServer(app);
  let listenRetries = 0;

  const listen = () => {
    server.listen(env.PORT, host, () => {
      console.log(
        `[Shubham Upgrade API] Listening on ${host}:${env.PORT} (${env.NODE_ENV})`
      );
    });
  };

  server.on("error", (err: NodeJS.ErrnoException) => {
    if (err.code === "EADDRINUSE") {
      if (env.NODE_ENV !== "production" && listenRetries < 3) {
        listenRetries += 1;
        console.warn(
          `[Shubham Upgrade API] Port ${env.PORT} busy during restart, retrying (${listenRetries}/3)...`
        );
        setTimeout(listen, 750);
        return;
      }
      console.error(
        `[Shubham Upgrade API] Port ${env.PORT} is already in use. Stop the other process using port ${env.PORT} or update PORT in server/.env.`
      );
      process.exit(1);
    }
    console.error("[Shubham Upgrade API] Server listen error:", err);
    process.exit(1);
  });

  listen();

  const shutdown = () => {
    server.closeAllConnections?.();
    server.close(async () => {
      await disconnectDatabase().catch(() => undefined);
      process.exit(0);
    });
  };

  process.on("SIGINT", shutdown);
  process.on("SIGTERM", shutdown);
}

startServer().catch((err) => {
  console.error("Failed to start Express server:", err);
  process.exit(1);
});
