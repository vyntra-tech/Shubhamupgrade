"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.buildInstagramDmWorkflowPreview = buildInstagramDmWorkflowPreview;
const index_js_1 = require("../models/index.js");
const bootstrap_service_js_1 = require("./bootstrap.service.js");
async function buildInstagramDmWorkflowPreview(params) {
    const settings = await index_js_1.IntegrationSettingsModel.findOne({ singletonKey: "primary" }).lean();
    const configured = (0, bootstrap_service_js_1.isInstagramProviderConfigured)();
    const enabled = configured && Boolean(settings?.instagramAutomationEnabled);
    const collectionUrl = `${params.siteUrl.replace(/\/$/, "")}/r/${params.slug}`;
    const defaultTemplate = `Hey! Here is the curated resource link you requested for "${params.keyword}": ${collectionUrl}`;
    const messagePreview = (params.dmTemplate || defaultTemplate).replace(/\{\{url\}\}/g, collectionUrl);
    return {
        configured,
        enabled,
        keyword: params.keyword.toUpperCase(),
        collectionUrl,
        messagePreview,
        statusNote: configured
            ? enabled
                ? "Official Meta Graph API credentials detected and automation enabled."
                : "Meta credentials detected, but automation is toggled off in Integration Settings."
            : "Instagram Graph API credentials (INSTAGRAM_ACCESS_TOKEN) not configured. Automation remains disabled.",
    };
}
