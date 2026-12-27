"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const env_js_1 = require("./config/env.js");
const db_js_1 = require("./config/db.js");
const bootstrap_service_js_1 = require("./services/bootstrap.service.js");
const app_js_1 = require("./app.js");
async function startServer() {
    const app = (0, app_js_1.createApp)();
    try {
        await (0, db_js_1.connectToDatabase)();
        await (0, bootstrap_service_js_1.ensureDefaultSiteData)();
    }
    catch (err) {
        console.error("[Shubham Upgrade API] Initial MongoDB connection failed:", err instanceof Error ? err.message : err);
    }
    const server = app.listen(env_js_1.env.PORT, () => {
        console.log(`[Shubham Upgrade API] Running on http://localhost:${env_js_1.env.PORT} (${env_js_1.env.NODE_ENV})`);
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
