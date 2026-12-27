"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.startSchedulerJob = startSchedulerJob;
exports.stopSchedulerJob = stopSchedulerJob;
const scheduler_service_js_1 = require("../services/scheduler.service.js");
let intervalHandle = null;
function startSchedulerJob() {
    if (intervalHandle)
        return;
    // Sync scheduled publications & expired opportunities every 60 seconds
    intervalHandle = setInterval(() => {
        (0, scheduler_service_js_1.syncScheduledAndExpiredResources)(true).catch((err) => {
            console.error("Background scheduler sync error:", err);
        });
    }, 60_000);
    intervalHandle.unref?.();
}
function stopSchedulerJob() {
    if (intervalHandle) {
        clearInterval(intervalHandle);
        intervalHandle = null;
    }
}
