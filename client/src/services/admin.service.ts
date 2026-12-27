import { apiClient, apiDelete, apiGet, apiPatch, apiPost, apiPut } from "./api";
import type {
  AdminDashboardData,
  AppearanceDTO,
  ImageAssetDTO,
  LinkDTO,
  ProfileDTO,
  SessionUserDTO,
  SocialLinkDTO,
} from "@/types";

export type UploadFolder =
  | "profiles"
  | "logos"
  | "thumbnails"
  | "covers"
  | "favicons"
  | "social"
  | "backgrounds"
  | "general";

export const adminService = {
  getSession() {
    return apiGet<{ user: SessionUserDTO | null }>("/auth/session");
  },

  login(email: string, password: string) {
    return apiPost<{ user: SessionUserDTO }>("/auth/admin/login", {
      email,
      password,
    });
  },

  logout() {
    return apiPost<{ loggedOut: boolean }>("/auth/logout");
  },

  getDashboard(signal?: AbortSignal) {
    return apiGet<AdminDashboardData>("/admin/dashboard", { signal });
  },

  // Links CRUD
  getLinks(signal?: AbortSignal) {
    return apiGet<{ items: LinkDTO[] }>("/admin/links", { signal });
  },

  createLink(payload: {
    title: string;
    url: string;
    description?: string;
    thumbnail?: ImageAssetDTO;
    buttonLabel?: string;
    isActive?: boolean;
    isFeatured?: boolean;
    isPinned?: boolean;
  }) {
    return apiPost<{ item: LinkDTO }>("/admin/links", payload);
  },

  updateLink(
    id: string,
    payload: Partial<{
      title: string;
      url: string;
      description: string;
      thumbnail: ImageAssetDTO;
      buttonLabel: string;
      isActive: boolean;
      isFeatured: boolean;
      isPinned: boolean;
      displayOrder: number;
    }>
  ) {
    return apiPatch<{ item: LinkDTO }>(`/admin/links/${id}`, payload);
  },

  duplicateLink(id: string) {
    return apiPost<{ item: LinkDTO }>(`/admin/links/${id}/duplicate`);
  },

  deleteLink(id: string) {
    return apiDelete<{ deletedId: string }>(`/admin/links/${id}`);
  },

  reorderLinks(orderedIds: string[]) {
    return apiPatch<{ reordered: boolean }>("/admin/links/reorder", { orderedIds });
  },

  // Profile Settings
  getProfile(signal?: AbortSignal) {
    return apiGet<{ profile: ProfileDTO }>("/admin/profile", { signal });
  },

  updateProfile(payload: ProfileDTO) {
    return apiPut<{ profile: ProfileDTO }>("/admin/profile", payload);
  },

  // Social Links CRUD
  getSocialLinks(signal?: AbortSignal) {
    return apiGet<{ items: SocialLinkDTO[] }>("/admin/social-links", { signal });
  },

  createSocialLink(payload: {
    platform: SocialLinkDTO["platform"];
    label: string;
    url: string;
    icon?: string;
    customImage?: ImageAssetDTO;
    isActive?: boolean;
  }) {
    return apiPost<{ item: SocialLinkDTO }>("/admin/social-links", payload);
  },

  updateSocialLink(
    id: string,
    payload: Partial<{
      platform: SocialLinkDTO["platform"];
      label: string;
      url: string;
      icon: string;
      customImage: ImageAssetDTO;
      isActive: boolean;
      displayOrder: number;
    }>
  ) {
    return apiPatch<{ item: SocialLinkDTO }>(`/admin/social-links/${id}`, payload);
  },

  deleteSocialLink(id: string) {
    return apiDelete<{ deletedId: string }>(`/admin/social-links/${id}`);
  },

  reorderSocialLinks(orderedIds: string[]) {
    return apiPatch<{ reordered: boolean }>("/admin/social-links/reorder", {
      orderedIds,
    });
  },

  // Appearance Settings
  getAppearance(signal?: AbortSignal) {
    return apiGet<{ appearance: AppearanceDTO }>("/admin/appearance", { signal });
  },

  updateAppearance(payload: AppearanceDTO) {
    return apiPut<{ appearance: AppearanceDTO }>("/admin/appearance", payload);
  },

  resetAppearance() {
    return apiPost<{ appearance: AppearanceDTO }>("/admin/appearance/reset");
  },

  // Account Settings
  getAccount(signal?: AbortSignal) {
    return apiGet<{
      account: { id: string; name: string; email: string; role: string } | null;
    }>("/admin/account", { signal });
  },

  updateAccount(payload: {
    name: string;
    email: string;
    currentPassword: string;
    newPassword?: string;
  }) {
    return apiPut<{
      account: { id: string; name: string; email: string; role: string };
    }>("/admin/account", payload);
  },

  // MongoDB GridFS Image Uploads
  async uploadImage(
    file: File,
    folder: UploadFolder = "general",
    onProgress?: (percent: number) => void
  ) {
    const formData = new FormData();
    formData.append("file", file);
    formData.append("folder", folder);

    const res = await apiClient.post<{
      success: boolean;
      data: {
        fileId: string;
        publicId: string;
        url: string;
        secureUrl: string;
        mimeType: string;
        size: number;
      };
    }>("/admin/uploads", formData, {
      onUploadProgress: (event) => {
        if (onProgress && event.total) {
          onProgress(Math.min(95, Math.round((event.loaded * 100) / event.total)));
        }
      },
    });
    if (onProgress) onProgress(100);
    return res.data.data;
  },

  deleteImage(fileId: string) {
    return apiDelete<{ deleted: boolean; reason?: string; deletedId?: string }>(
      `/admin/uploads/${encodeURIComponent(fileId)}`
    );
  },
};
