import { beforeEach, describe, expect, it } from "vitest";
import {
  checkRateLimit,
  createPrivacyVisitorHash,
  escapeRegex,
  isSafeExternalUrl,
  isSafeImageUrl,
  isSafeSocialUrl,
  resetRateLimitStore,
  sanitizeMongoInput,
} from "../src/utils/security.js";
import { parsePositiveInt, slugify } from "../src/utils/apiResponse.js";

describe("Server Security & Utility Helpers", () => {
  beforeEach(() => {
    resetRateLimitStore();
  });

  it("validates safe external, social, and image URLs and blocks dangerous schemes", () => {
    expect(isSafeExternalUrl("https://shubhamupgrade.com")).toBe(true);
    expect(isSafeExternalUrl("http://example.com")).toBe(true);
    expect(isSafeExternalUrl("javascript:alert(1)")).toBe(false);
    expect(isSafeExternalUrl("data:text/html,<script>alert(1)</script>")).toBe(false);
    expect(isSafeExternalUrl("mailto:test@example.com")).toBe(false);

    expect(isSafeSocialUrl("mailto:contact@shubhamupgrade.com")).toBe(true);
    expect(isSafeSocialUrl("https://instagram.com/shubhamupgrade")).toBe(true);
    expect(isSafeSocialUrl("javascript:alert(1)")).toBe(false);

    expect(isSafeImageUrl("/api/images/507f1f77bcf86cd799439011")).toBe(true);
    expect(isSafeImageUrl("https://res.cloudinary.com/demo/image/upload/sample.jpg")).toBe(true);
    expect(isSafeImageUrl("/api/images/not-an-id")).toBe(false);
    expect(isSafeImageUrl("javascript:alert(1)")).toBe(false);
  });

  it("strips MongoDB operator keys to prevent NoSQL injection", () => {
    const dirty = {
      email: "user@example.com",
      $gt: "",
      nested: { $where: "1==1", "a.b": "bad", safe: "ok" },
    };
    const cleaned = sanitizeMongoInput(dirty) as Record<string, unknown>;
    expect(cleaned.email).toBe("user@example.com");
    expect("$gt" in cleaned).toBe(false);
    expect(cleaned.nested).toEqual({ safe: "ok" });
  });

  it("enforces rate limits and resets cleanly", () => {
    expect(checkRateLimit("login:test", 2, 60_000).allowed).toBe(true);
    expect(checkRateLimit("login:test", 2, 60_000).allowed).toBe(true);
    expect(checkRateLimit("login:test", 2, 60_000).allowed).toBe(false);
    resetRateLimitStore();
    expect(checkRateLimit("login:test", 2, 60_000).allowed).toBe(true);
  });

  it("hashes visitor data, escapes regex, parses positive ints, and slugifies cleanly", () => {
    expect(createPrivacyVisitorHash("127.0.0.1", "Vitest")).toHaveLength(24);
    expect(escapeRegex("a+b*(c)")).toBe("a\\+b\\*\\(c\\)");
    expect(slugify("  AI Links 2026! ")).toBe("ai-links-2026");
    expect(parsePositiveInt("25", 10, 50)).toBe(25);
    expect(parsePositiveInt("-5", 10, 50)).toBe(10);
  });
});
