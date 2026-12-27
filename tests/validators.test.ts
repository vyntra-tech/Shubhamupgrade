import { describe, expect, it } from "vitest";
import { linkInputSchema } from "../src/validators/link.js";
import { socialLinkInputSchema } from "../src/validators/socialLink.js";
import { profileUpdateSchema } from "../src/validators/profile.js";
import { appearanceUpdateSchema } from "../src/validators/appearance.js";
import { DEFAULT_APPEARANCE } from "../src/constants/site.js";

describe("Server Zod Validators", () => {
  it("validates link payloads and rejects unsafe external URLs", () => {
    const valid = linkInputSchema.safeParse({
      title: "Indian Army Internship",
      url: "https://joinindianarmy.nic.in/",
      description: "Official portal link",
      isActive: true,
      isFeatured: true,
    });
    expect(valid.success).toBe(true);

    const invalid = linkInputSchema.safeParse({
      title: "Bad Link",
      url: "javascript:alert(1)",
    });
    expect(invalid.success).toBe(false);
  });

  it("validates social links across supported platforms including mailto", () => {
    expect(
      socialLinkInputSchema.safeParse({
        platform: "instagram",
        label: "Instagram",
        url: "https://instagram.com/shubhamupgrade",
      }).success
    ).toBe(true);

    expect(
      socialLinkInputSchema.safeParse({
        platform: "email",
        label: "Email Me",
        url: "mailto:contact@shubhamupgrade.com",
      }).success
    ).toBe(true);

    expect(
      socialLinkInputSchema.safeParse({
        platform: "x",
        label: "X",
        url: "javascript:void(0)",
      }).success
    ).toBe(false);
  });

  it("validates profile and appearance schemas cleanly", () => {
    expect(
      profileUpdateSchema.safeParse({
        name: "Shubham Upgrade",
        username: "@shubhamupgrade",
        bio: "Curated tech & career links",
        tagline: "Discover Opportunities.",
        contactEmail: "admin@shubhamupgrade.com",
      }).success
    ).toBe(true);

    expect(appearanceUpdateSchema.safeParse(DEFAULT_APPEARANCE).success).toBe(true);
    expect(
      appearanceUpdateSchema.safeParse({
        ...DEFAULT_APPEARANCE,
        primaryAccentColor: "not-a-color",
      }).success
    ).toBe(false);
  });
});
