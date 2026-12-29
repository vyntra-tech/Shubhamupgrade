import { describe, expect, it, vi } from "vitest";

vi.mock("../src/config/db.js", () => ({
  connectToDatabase: vi.fn().mockResolvedValue({}),
}));

vi.mock("../src/models/index.js", () => ({
  ProfileModel: {
    exists: vi.fn().mockResolvedValue(false),
  },
  AppearanceModel: {
    exists: vi.fn().mockResolvedValue(false),
  },
  LinkModel: {
    exists: vi.fn().mockResolvedValue(true),
  },
  SocialLinkModel: {
    exists: vi.fn().mockResolvedValue(false),
  },
  ActivityLogModel: {},
  AdminModel: {},
}));

describe("Server GridFS Storage Guard & Token Helpers", () => {
  it("validates image magic bytes and enforces shared reference checks before deletion", async () => {
    const {
      deleteImageFromGridFSIfUnused,
      detectImageMimeFromBuffer,
      validateImageUpload,
    } = await import("../src/services/imageStorage.service.js");

    const validPng = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a, 0, 0, 0, 0]);
    const validJpg = Buffer.from([0xff, 0xd8, 0xff, 0xe0, 0, 0, 0, 0, 0, 0, 0, 0]);
    const validWebp = Buffer.from("RIFF1234WEBP", "ascii");
    const spoofedText = Buffer.from("<script>alert(1)</script>", "utf8");

    expect(detectImageMimeFromBuffer(validPng)).toBe("image/png");
    expect(detectImageMimeFromBuffer(validJpg)).toBe("image/jpeg");
    expect(detectImageMimeFromBuffer(validWebp)).toBe("image/webp");
    expect(detectImageMimeFromBuffer(spoofedText)).toBeNull();

    expect(validateImageUpload({ type: "image/png", size: validPng.length, buffer: validPng }).valid).toBe(true);
    expect(validateImageUpload({ type: "image/png", size: spoofedText.length, buffer: spoofedText }).valid).toBe(false);
    expect(validateImageUpload({ type: "image/gif", size: 1024 }).valid).toBe(false);
    expect(validateImageUpload({ type: "image/webp", size: 6 * 1024 * 1024 }).valid).toBe(false);

    const sharedCheck = await deleteImageFromGridFSIfUnused("507f1f77bcf86cd799439011");
    expect(sharedCheck.deleted).toBe(false);
    expect(sharedCheck.reason).toBe("referenced_elsewhere");

    const legacyCheck = await deleteImageFromGridFSIfUnused("shubham-upgrade/legacy-cloudinary-id");
    expect(legacyCheck.deleted).toBe(false);
    expect(legacyCheck.reason).toBe("invalid_or_external_id");
  });

  it("signs and verifies admin JWT session tokens accurately", async () => {
    const { signSessionToken, verifySessionToken } = await import(
      "../src/middleware/auth.js"
    );
    const token = signSessionToken({
      id: "507f1f77bcf86cd799439011",
      email: "admin@shubhamupgrade.com",
      name: "Shubham Admin",
      role: "super_admin",
      accountType: "admin",
    });

    const decoded = verifySessionToken(token);
    expect(decoded?.email).toBe("admin@shubhamupgrade.com");
    expect(decoded?.accountType).toBe("admin");
    expect(verifySessionToken(`${token}tampered`)).toBeNull();
  });

  it("normalizes localhost GridFS image URLs into proxy-compatible relative paths", async () => {
    const { serializeLink } = await import("../src/services/bootstrap.service.js");
    const serialized = serializeLink({
      _id: "507f1f77bcf86cd799439011",
      title: "Test",
      url: "https://shubhamupgrade.com",
      thumbnail: {
        url: "http://localhost:5000/api/images/507f1f77bcf86cd799439099",
        publicId: "",
      },
    });
    expect(serialized.thumbnail.url).toBe("/api/images/507f1f77bcf86cd799439099");
    expect(serialized.thumbnail.publicId).toBe("507f1f77bcf86cd799439099");
  });
});
