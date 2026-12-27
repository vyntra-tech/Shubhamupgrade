import type http from "node:http";
import type { AddressInfo } from "node:net";
import { Readable, Writable } from "node:stream";
import { afterAll, beforeAll, describe, expect, it, vi } from "vitest";

process.env.NODE_ENV = "test";
process.env.MONGODB_URI =
  process.env.MONGODB_URI || "mongodb://127.0.0.1:27017/shubham_upgrade_test";
process.env.AUTH_SECRET =
  process.env.AUTH_SECRET || "test-only-auth-secret-minimum-32-chars";

const VALID_FILE_ID = "507f1f77bcf86cd799439012";
const PRIVATE_FILE_ID = "507f1f77bcf86cd799439013";
const PNG_1X1_BYTES = Buffer.from(
  "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==",
  "base64"
);

const storedFiles = new Map<
  string,
  { buffer: Buffer; mimeType: string; isPublic: boolean }
>();

vi.mock("../src/config/db.js", () => ({
  connectToDatabase: vi.fn().mockResolvedValue({}),
}));

vi.mock("../src/models/index.js", () => ({
  AdminModel: {
    findById: vi.fn().mockReturnValue({
      select: vi.fn().mockReturnValue({
        lean: vi.fn().mockResolvedValue({
          _id: "507f1f77bcf86cd799439011",
          email: "admin@shubhamupgrade.com",
          name: "Shubham Admin",
          role: "super_admin",
          isActive: true,
        }),
      }),
    }),
  },
  ActivityLogModel: {
    create: vi.fn().mockResolvedValue({}),
  },
  ProfileModel: { exists: vi.fn().mockResolvedValue(false) },
  AppearanceModel: { exists: vi.fn().mockResolvedValue(false) },
  LinkModel: { exists: vi.fn().mockResolvedValue(false) },
  SocialLinkModel: { exists: vi.fn().mockResolvedValue(false) },
}));

vi.mock("../src/services/imageStorage.service.js", async () => {
  const actual = await vi.importActual<
    typeof import("../src/services/imageStorage.service.js")
  >("../src/services/imageStorage.service.js");

  return {
    ...actual,
    uploadImageToGridFS: vi.fn(async (params: { buffer: Buffer; mimeType: string }) => {
      storedFiles.set(VALID_FILE_ID, {
        buffer: params.buffer,
        mimeType: params.mimeType,
        isPublic: true,
      });
      return {
        fileId: VALID_FILE_ID,
        publicId: VALID_FILE_ID,
        url: `/api/images/${VALID_FILE_ID}`,
        secureUrl: `/api/images/${VALID_FILE_ID}`,
        mimeType: params.mimeType,
        size: params.buffer.length,
      };
    }),
    getPublicImageFromGridFS: vi.fn(async (id: string) => {
      const entry = storedFiles.get(id);
      if (!entry || !entry.isPublic) return null;
      return {
        file: { _id: id, length: entry.buffer.length, metadata: { mimeType: entry.mimeType, isPublic: entry.isPublic } },
        mimeType: entry.mimeType,
        stream: Readable.from(entry.buffer),
      };
    }),
    deleteImageFromGridFSIfUnused: vi.fn(async (id: string) => {
      if (!storedFiles.has(id)) return { deleted: false, reason: "not_found" };
      storedFiles.delete(id);
      return { deleted: true, deletedId: id };
    }),
  };
});

// Unused import prevention
void Writable;

describe("GridFS Upload, Public Streaming & Delete Endpoints", () => {
  let server: http.Server;
  let baseUrl: string;
  let adminToken: string;

  beforeAll(async () => {
    const [{ createApp }, { signSessionToken }] = await Promise.all([
      import("../src/app.js"),
      import("../src/middleware/auth.js"),
    ]);

    adminToken = signSessionToken({
      id: "507f1f77bcf86cd799439011",
      email: "admin@shubhamupgrade.com",
      name: "Shubham Admin",
      role: "super_admin",
      accountType: "admin",
    });

    storedFiles.set(PRIVATE_FILE_ID, {
      buffer: PNG_1X1_BYTES,
      mimeType: "image/png",
      isPublic: false,
    });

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

  it("uploads valid PNG via POST /api/admin/uploads, streams via GET /api/images/:id, honors ETag, and deletes via DELETE", async () => {
    const form = new FormData();
    form.append("file", new Blob([PNG_1X1_BYTES], { type: "image/png" }), "logo.png");
    form.append("folder", "logos");

    const upRes = await fetch(`${baseUrl}/api/admin/uploads`, {
      method: "POST",
      headers: { Authorization: `Bearer ${adminToken}` },
      body: form,
    });
    expect(upRes.status).toBe(201);
    const upBody = (await upRes.json()) as {
      success: boolean;
      data: { fileId: string; url: string };
    };
    expect(upBody.success).toBe(true);
    expect(upBody.data.url).toBe(`/api/images/${VALID_FILE_ID}`);

    // Retrieve public image
    const imgRes = await fetch(`${baseUrl}${upBody.data.url}`);
    expect(imgRes.status).toBe(200);
    expect(imgRes.headers.get("content-type")).toBe("image/png");
    expect(imgRes.headers.get("cache-control")).toContain("max-age=31536000");
    expect(imgRes.headers.get("etag")).toBe(`"${VALID_FILE_ID}"`);
    const bytes = Buffer.from(await imgRes.arrayBuffer());
    expect(bytes.equals(PNG_1X1_BYTES)).toBe(true);

    // Conditional ETag 304 check
    const cachedRes = await fetch(`${baseUrl}${upBody.data.url}`, {
      headers: { "If-None-Match": `"${VALID_FILE_ID}"` },
    });
    expect(cachedRes.status).toBe(304);

    // Private image check
    const privateRes = await fetch(`${baseUrl}/api/images/${PRIVATE_FILE_ID}`);
    expect(privateRes.status).toBe(404);

    // Delete uploaded image
    const delRes = await fetch(`${baseUrl}/api/admin/uploads/${VALID_FILE_ID}`, {
      method: "DELETE",
      headers: { Authorization: `Bearer ${adminToken}` },
    });
    expect(delRes.status).toBe(200);
    const delBody = (await delRes.json()) as {
      success: boolean;
      data: { deleted: boolean; deletedId?: string };
    };
    expect(delBody.data.deleted).toBe(true);
  });

  it("rejects spoofed non-image upload payloads with 400 Bad Request instead of 500", async () => {
    const form = new FormData();
    form.append(
      "file",
      new Blob([Buffer.from("not actually a png", "utf8")], { type: "image/png" }),
      "fake.png"
    );

    const res = await fetch(`${baseUrl}/api/admin/uploads`, {
      method: "POST",
      headers: { Authorization: `Bearer ${adminToken}` },
      body: form,
    });
    expect(res.status).toBe(400);
    const body = (await res.json()) as { success: boolean; error: string };
    expect(body.success).toBe(false);
    expect(body.error).toContain("not a valid JPEG, PNG, or WebP image");
  });
});
