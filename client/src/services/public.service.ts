import { apiGet } from "./api";
import type {
  AppearanceDTO,
  LinkDTO,
  ProfileDTO,
  PublicLandingBundle,
  SocialLinkDTO,
} from "@/types";

export const publicService = {
  getLanding(signal?: AbortSignal) {
    return apiGet<PublicLandingBundle>("/landing", { signal });
  },

  getProfile(signal?: AbortSignal) {
    return apiGet<{ profile: ProfileDTO }>("/profile", { signal });
  },

  getLinks(signal?: AbortSignal) {
    return apiGet<{ items: LinkDTO[] }>("/links", { signal });
  },

  getSocialLinks(signal?: AbortSignal) {
    return apiGet<{ items: SocialLinkDTO[] }>("/social-links", { signal });
  },

  getAppearance(signal?: AbortSignal) {
    return apiGet<{ appearance: AppearanceDTO }>("/appearance", { signal });
  },
};
