"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.isEmailProviderConfigured = isEmailProviderConfigured;
exports.sendSubscriptionConfirmationEmail = sendSubscriptionConfirmationEmail;
const env_js_1 = require("../config/env.js");
function isEmailProviderConfigured() {
    return Boolean(env_js_1.env.RESEND_API_KEY && env_js_1.env.NEWSLETTER_FROM_EMAIL);
}
async function sendSubscriptionConfirmationEmail(params) {
    if (!isEmailProviderConfigured()) {
        return {
            delivered: false,
            providerConfigured: false,
            reason: "Email delivery provider (RESEND_API_KEY / NEWSLETTER_FROM_EMAIL) is not configured.",
        };
    }
    try {
        const response = await fetch("https://api.resend.com/emails", {
            method: "POST",
            headers: {
                Authorization: `Bearer ${env_js_1.env.RESEND_API_KEY}`,
                "Content-Type": "application/json",
            },
            body: JSON.stringify({
                from: env_js_1.env.NEWSLETTER_FROM_EMAIL,
                to: params.to,
                subject: "You are subscribed to Shubham Upgrade updates",
                html: `<p>Thanks for subscribing to <strong>Shubham Upgrade</strong>!</p>
               <p>You will receive curated internships, tech jobs, free courses, and AI tools updates.</p>
               <p style="font-size:12px;color:#64748B;">Unsubscribe anytime: <a href="${params.unsubscribeUrl}">${params.unsubscribeUrl}</a></p>`,
            }),
        });
        if (!response.ok) {
            return {
                delivered: false,
                providerConfigured: true,
                reason: `Email provider returned status ${response.status}`,
            };
        }
        return { delivered: true, providerConfigured: true };
    }
    catch (error) {
        return {
            delivered: false,
            providerConfigured: true,
            reason: error instanceof Error ? error.message : "Email dispatch failed",
        };
    }
}
