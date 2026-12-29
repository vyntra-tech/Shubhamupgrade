import type http from "node:http";
import type { AddressInfo } from "node:net";
import { afterAll, beforeAll, beforeEach, describe, expect, it, vi } from "vitest";
import { DEFAULT_APPEARANCE, DEFAULT_PROFILE } from "../src/constants/site.js";

process.env.NODE_ENV = "test";
process.env.MONGODB_URI = "mongodb://127.0.0.1:27017/shubham_upgrade_test";
process.env.AUTH_SECRET = "test-only-auth-secret-minimum-32-chars";

let mockDbConnected = true;

vi.mock("../src/config/db.js", () => ({
  connectToDatabase: vi.fn(async () => {
    if (!mockDbConnected) {
      const err = new Error("bad auth : authentication failed");
      err.name = "MongooseServerSelectionError";
      throw err;
    }
    return {};
  }),
  isDatabaseConnected: vi.fn(() => mockDbConnected),
}));

vi.mock("mongoose", async () => {
  const actual = await vi.importActual<typeof import("mongoose")>("mongoose");
  return {
    ...actual,
    default: {
      ...actual.default,
      connection: {
        get readyState() {
          return mockDbConnected ? 1 : 0;
        },
      },
    },
  };
});

vi.mock("../src/services/bootstrap.service.js", () => ({
  ensureDefaultSiteData: vi.fn(async () => {
    if (!mockDbConnected) {
      const err = new Error("bad auth : authentication failed");
      err.name = "MongooseServerSelectionError";
      throw err;
    }
  }),
  getPublicLandingBundle: vi.fn(async () => {
    if (!mockDbConnected) {
      const err = new Error("bad auth : authentication failed");
      err.name = "MongooseServerSelectionError";
      throw err;
    }
    return {
      profile: {
        ...DEFAULT_PROFILE,
        profileImage: { url: "", publicId: "" },
        brandLogo: { url: "", publicId: "" },
        coverImage: { url: "", publicId: "" },
        favicon: { url: "", publicId: "" },
      },
      links: [],
      socialLinks: [],
      appearance: DEFAULT_APPEARANCE,
    };
  }),
  serializeProfile: vi.fn(),
  serializeLink: vi.fn(),
  serializeSocialLink: vi.fn(),
  serializeAppearance: vi.fn(),
}));

describe("Public Landing & Health Readiness Endpoints", () => {
  let server: http.Server;
  let baseUrl: string;

  beforeAll(async () => {
    const { createApp } = await import("../src/app.js");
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

  beforeEach(() => {
    mockDbConnected = true;
  });

  it("returns 200 and full landing payload for /api/landing and /api/public/landing", async () => {
    const [res1, res2] = await Promise.all([
      fetch(`${baseUrl}/api/landing`),
      fetch(`${baseUrl}/api/public/landing`),
    ]);

    expect(res1.status).toBe(200);
    expect(res2.status).toBe(200);

    const body1 = (await res1.json()) as {
      success: boolean;
      data: {
        profile: { name: string };
        links: unknown[];
        socialLinks: unknown[];
        appearance: { primaryAccentColor: string };
      };
    };

    expect(body1.success).toBe(true);
    expect(body1.data.profile.name).toBe(DEFAULT_PROFILE.name);
    expect(Array.isArray(body1.data.links)).toBe(true);
    expect(Array.isArray(body1.data.socialLinks)).toBe(true);
    expect(body1.data.appearance.primaryAccentColor).toBe("#FF6B00");
  });

  it("reports 200 on /api/health when connected and sanitized 503 when disconnected", async () => {
    const okRes = await fetch(`${baseUrl}/api/health`);
    expect(okRes.status).toBe(200);
    const okBody = (await okRes.json()) as {
      success: boolean;
      data: { status: string; dbState: string };
    };
    expect(okBody.data.status).toBe("ok");
    expect(okBody.data.dbState).toBe("connected");

    mockDbConnected = false;

    const [downHealth, downLanding] = await Promise.all([
      fetch(`${baseUrl}/api/health`),
      fetch(`${baseUrl}/api/landing`),
    ]);

    expect(downHealth.status).toBe(503);
    const downHealthBody = (await downHealth.json()) as {
      success: boolean;
      error: string;
      data: { status: string; dbState: string };
    };
    expect(downHealthBody.success).toBe(false);
    expect(downHealthBody.error).not.toContain("bad auth");
    expect(downHealthBody.data.dbState).toBe("disconnected");

    expect(downLanding.status).toBe(503);
    const downLandingBody = (await downLanding.json()) as {
      success: boolean;
      error: string;
    };
    expect(downLandingBody.success).toBe(false);
    expect(downLandingBody.error).toContain("Database service unavailable");
  });
});
