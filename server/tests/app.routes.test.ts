import type http from "node:http";
import type { AddressInfo } from "node:net";
import { afterAll, beforeAll, describe, expect, it } from "vitest";

process.env.NODE_ENV = "test";
process.env.MONGODB_URI =
  process.env.MONGODB_URI || "mongodb://127.0.0.1:27017/shubham_upgrade_test";
process.env.AUTH_SECRET =
  process.env.AUTH_SECRET || "test-only-auth-secret-minimum-32-chars";

describe("Express API App Routes & Security Middleware", () => {
  let server: http.Server;
  let baseUrl: string;
  let signSessionToken: typeof import("../src/middleware/auth.js").signSessionToken;

  beforeAll(async () => {
    const [{ createApp }, authMod] = await Promise.all([
      import("../src/app.js"),
      import("../src/middleware/auth.js"),
    ]);
    signSessionToken = authMod.signSessionToken;
    const app = createApp();
    await new Promise<void>((resolve) => {
      server = app.listen(0, "127.0.0.1", () => resolve());
    });
    const addr = server.address() as AddressInfo;
    baseUrl = `http://127.0.0.1:${addr.port}`;
  });

  afterAll(async () => {
    if (server) {
      await new Promise<void>((resolve) => server.close(() => resolve()));
    }
  });

  it("blocks unauthenticated access to protected admin and upload endpoints with 401", async () => {
    const [dashRes, upRes, delRes] = await Promise.all([
      fetch(`${baseUrl}/api/admin/dashboard`),
      fetch(`${baseUrl}/api/admin/uploads`, { method: "POST" }),
      fetch(`${baseUrl}/api/admin/uploads/507f1f77bcf86cd799439011`, { method: "DELETE" }),
    ]);

    expect(dashRes.status).toBe(401);
    expect(upRes.status).toBe(401);
    expect(delRes.status).toBe(401);
    expect(dashRes.headers.get("x-content-type-options")).toBe("nosniff");
  });

  it("returns 404 for invalid GridFS public image IDs on both /api and /api/public", async () => {
    const [res1, res2] = await Promise.all([
      fetch(`${baseUrl}/api/images/not-a-valid-object-id`),
      fetch(`${baseUrl}/api/public/images/not-a-valid-object-id`),
    ]);
    expect(res1.status).toBe(404);
    expect(res2.status).toBe(404);
    const body2 = (await res2.json()) as { error: string };
    expect(body2.error).toBe("Image not found.");
  });

  it("blocks admin tokens with non-admin role as 403 Forbidden", async () => {
    const badAdminToken = signSessionToken({
      id: "507f1f77bcf86cd799439011",
      email: "editor@example.com",
      name: "Limited",
      role: "viewer",
      accountType: "admin",
    });

    const res = await fetch(`${baseUrl}/api/admin/links`, {
      headers: { Authorization: `Bearer ${badAdminToken}` },
    });
    expect(res.status).toBe(403);
  });

  it("returns null user for unauthenticated /api/auth/session and handles logout", async () => {
    const sessionRes = await fetch(`${baseUrl}/api/auth/session`);
    expect(sessionRes.status).toBe(200);
    const sessionBody = (await sessionRes.json()) as {
      success: boolean;
      data: { user: unknown };
    };
    expect(sessionBody.success).toBe(true);
    expect(sessionBody.data.user).toBeNull();

    const logoutRes = await fetch(`${baseUrl}/api/auth/logout`, {
      method: "POST",
    });
    expect(logoutRes.status).toBe(200);
  });

  it("rejects malformed admin login requests with 400 validation error", async () => {
    const res = await fetch(`${baseUrl}/api/auth/admin/login`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email: "not-an-email", password: "" }),
    });
    expect(res.status).toBe(400);
  });

  it("returns structured 404 JSON for unknown API routes", async () => {
    const res = await fetch(`${baseUrl}/api/non-existent-endpoint`);
    expect(res.status).toBe(404);
    const body = (await res.json()) as { success: boolean; error: string };
    expect(body.success).toBe(false);
    expect(body.error).toBe("API endpoint not found.");
  });

  it("responds 200 on root health summary and blocks untrusted cross-origin mutations", async () => {
    const rootRes = await fetch(`${baseUrl}/`);
    expect(rootRes.status).toBe(200);
    const rootBody = (await rootRes.json()) as { success: boolean; service: string };
    expect(rootBody.success).toBe(true);
    expect(rootBody.service).toBe("Shubham Upgrade API");

    const csrfRes = await fetch(`${baseUrl}/api/auth/logout`, {
      method: "POST",
      headers: { Origin: "https://evil.example.com" },
    });
    expect(csrfRes.status).toBe(403);
  });
});
