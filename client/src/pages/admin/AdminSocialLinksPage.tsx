import React, { useMemo, useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import {
  ArrowDown,
  ArrowUp,
  Edit3,
  ExternalLink,
  Eye,
  EyeOff,
  GripVertical,
  PlusCircle,
  Trash2,
} from "lucide-react";
import { adminService } from "@/services/admin.service";
import { SOCIAL_PLATFORM_OPTIONS, type SocialPlatformKey } from "@/constants/site";
import type { ImageAssetDTO, SocialLinkDTO } from "@/types";
import { Button } from "@/components/ui/button";
import { Input, Label, Select } from "@/components/ui/input";
import { ConfirmDialog, Modal } from "@/components/ui/dialog";
import { Skeleton } from "@/components/ui/skeleton";
import { DynamicIcon } from "@/components/shared/dynamic-icon";
import { ImageUploader } from "@/components/admin/image-uploader";
import { useToast } from "@/components/ui/toast-context";
import { useDocumentMeta } from "@/hooks/use-document-meta";

interface SocialFormState {
  platform: SocialPlatformKey;
  label: string;
  url: string;
  customImage: ImageAssetDTO;
  isActive: boolean;
}

const DEFAULT_FORM: SocialFormState = {
  platform: "instagram",
  label: "Instagram",
  url: "",
  customImage: { url: "", publicId: "" },
  isActive: true,
};

export function AdminSocialLinksPage() {
  useDocumentMeta("Social Links | Shubham Upgrade Admin");
  const queryClient = useQueryClient();
  const toast = useToast();

  const { data, isLoading, isError, error, refetch } = useQuery({
    queryKey: ["admin", "social-links"],
    queryFn: ({ signal }) => adminService.getSocialLinks(signal),
  });

  const socialLinks = useMemo(() => data?.items ?? [], [data?.items]);

  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<SocialLinkDTO | null>(null);
  const [form, setForm] = useState<SocialFormState>(DEFAULT_FORM);
  const [saving, setSaving] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState<SocialLinkDTO | null>(null);
  const [deleting, setDeleting] = useState(false);
  const [dragId, setDragId] = useState<string | null>(null);

  const invalidateAll = async () => {
    await Promise.all([
      queryClient.invalidateQueries({ queryKey: ["admin", "social-links"] }),
      queryClient.invalidateQueries({ queryKey: ["admin", "dashboard"] }),
      queryClient.invalidateQueries({ queryKey: ["public", "landing"] }),
    ]);
  };

  const openAdd = () => {
    setEditing(null);
    setForm(DEFAULT_FORM);
    setModalOpen(true);
  };

  const openEdit = (item: SocialLinkDTO) => {
    setEditing(item);
    setForm({
      platform: item.platform,
      label: item.label,
      url: item.url,
      customImage: item.customImage || { url: "", publicId: "" },
      isActive: item.isActive,
    });
    setModalOpen(true);
  };

  const handlePlatformChange = (platform: SocialPlatformKey) => {
    const meta = SOCIAL_PLATFORM_OPTIONS.find((p) => p.value === platform);
    setForm((f) => ({
      ...f,
      platform,
      label:
        !editing ||
        SOCIAL_PLATFORM_OPTIONS.some((p) => p.label === f.label)
          ? meta?.label || platform
          : f.label,
    }));
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (saving) return;
    setSaving(true);
    try {
      const meta = SOCIAL_PLATFORM_OPTIONS.find((p) => p.value === form.platform);
      const payload = {
        platform: form.platform,
        label: form.label.trim(),
        url: form.url.trim(),
        icon: meta?.icon || "Globe",
        customImage: form.customImage,
        isActive: form.isActive,
      };
      if (editing) {
        await adminService.updateSocialLink(editing._id, payload);
        toast.success("Social link updated.");
      } else {
        await adminService.createSocialLink(payload);
        toast.success("Social link added.");
      }
      await invalidateAll();
      setModalOpen(false);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Failed to save social link.");
    } finally {
      setSaving(false);
    }
  };

  const handleToggleActive = async (item: SocialLinkDTO) => {
    try {
      await adminService.updateSocialLink(item._id, { isActive: !item.isActive });
      await invalidateAll();
      toast.success("Visibility updated.");
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Update failed.");
    }
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      await adminService.deleteSocialLink(deleteTarget._id);
      await invalidateAll();
      toast.success("Social link deleted.");
      setDeleteTarget(null);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Delete failed.");
    } finally {
      setDeleting(false);
    }
  };

  const commitOrder = async (nextOrdered: SocialLinkDTO[]) => {
    queryClient.setQueryData(["admin", "social-links"], { items: nextOrdered });
    try {
      await adminService.reorderSocialLinks(nextOrdered.map((i) => i._id));
      await queryClient.invalidateQueries({ queryKey: ["public", "landing"] });
      toast.success("Social order saved.");
    } catch (err) {
      await invalidateAll();
      toast.error(err instanceof Error ? err.message : "Failed to reorder.");
    }
  };

  const handleMove = async (index: number, direction: -1 | 1) => {
    const target = index + direction;
    if (target < 0 || target >= socialLinks.length) return;
    const copy = [...socialLinks];
    const [moved] = copy.splice(index, 1);
    copy.splice(target, 0, moved);
    await commitOrder(copy);
  };

  const handleDrop = async (targetId: string) => {
    if (!dragId || dragId === targetId) {
      setDragId(null);
      return;
    }
    const from = socialLinks.findIndex((i) => i._id === dragId);
    const to = socialLinks.findIndex((i) => i._id === targetId);
    setDragId(null);
    if (from === -1 || to === -1) return;
    const copy = [...socialLinks];
    const [moved] = copy.splice(from, 1);
    copy.splice(to, 0, moved);
    await commitOrder(copy);
  };

  const currentPlatformMeta = SOCIAL_PLATFORM_OPTIONS.find(
    (p) => p.value === form.platform
  );

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-[#0F172A]">Social Links</h1>
          <p className="text-sm text-[#475569]">
            Add unlimited social profiles and communities. Active links appear cleanly on your landing page.
          </p>
        </div>

        <Button onClick={openAdd}>
          <PlusCircle className="h-4 w-4" />
          Add Social Link
        </Button>
      </div>

      {isLoading ? (
        <div className="space-y-3">
          {Array.from({ length: 3 }).map((_, i) => (
            <Skeleton key={i} className="h-20 rounded-2xl" />
          ))}
        </div>
      ) : isError ? (
        <div className="rounded-2xl border border-[#FECACA] bg-[#FEF2F2] p-6 text-center space-y-3">
          <p className="text-sm font-medium text-[#DC2626]">
            {error instanceof Error ? error.message : "Failed to load social links."}
          </p>
          <Button size="sm" variant="outline" onClick={() => refetch()}>
            Retry
          </Button>
        </div>
      ) : socialLinks.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-[#E2E8F0] bg-white p-12 text-center space-y-3">
          <p className="text-base font-semibold text-[#0F172A]">No social links added yet</p>
          <p className="text-sm text-[#475569]">
            Add Instagram, YouTube, WhatsApp, Telegram, LinkedIn, or any custom link.
          </p>
          <Button onClick={openAdd}>
            <PlusCircle className="h-4 w-4" />
            Add First Social Link
          </Button>
        </div>
      ) : (
        <div className="space-y-3">
          {socialLinks.map((item, idx) => (
            <div
              key={item._id}
              draggable
              onDragStart={() => setDragId(item._id)}
              onDragOver={(e) => e.preventDefault()}
              onDrop={() => handleDrop(item._id)}
              className={`rounded-2xl border bg-white p-4 shadow-xs transition flex flex-col sm:flex-row sm:items-center justify-between gap-4 ${
                dragId === item._id
                  ? "border-[#FF6B00] opacity-60"
                  : "border-[#E2E8F0]"
              }`}
            >
              <div className="flex items-center gap-3 min-w-0">
                <div className="flex flex-col items-center gap-0.5 text-[#94A3B8]">
                  <GripVertical className="h-4 w-4 cursor-grab" />
                  <div className="flex items-center gap-0.5">
                    <button
                      type="button"
                      disabled={idx === 0}
                      onClick={() => handleMove(idx, -1)}
                      aria-label="Move social link up"
                      className="rounded p-0.5 hover:bg-[#F8FAFC] disabled:opacity-30"
                    >
                      <ArrowUp className="h-3 w-3" />
                    </button>
                    <button
                      type="button"
                      disabled={idx === socialLinks.length - 1}
                      onClick={() => handleMove(idx, 1)}
                      aria-label="Move social link down"
                      className="rounded p-0.5 hover:bg-[#F8FAFC] disabled:opacity-30"
                    >
                      <ArrowDown className="h-3 w-3" />
                    </button>
                  </div>
                </div>

                <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-[#E2E8F0] bg-[#FFF0E5] text-[#FF6B00]">
                  {item.customImage?.url ? (
                    <img
                      src={item.customImage.url}
                      alt={item.label}
                      className="h-full w-full rounded-full object-cover"
                    />
                  ) : (
                    <DynamicIcon name={item.icon} className="h-5 w-5" />
                  )}
                </div>

                <div className="min-w-0">
                  <div className="flex items-center gap-2">
                    <p className="text-sm font-bold text-[#0F172A] truncate">
                      {item.label}
                    </p>
                    <span
                      className={`rounded-full px-2 py-0.5 text-[11px] font-semibold ${
                        item.isActive
                          ? "bg-[#DCFCE7] text-[#16A34A]"
                          : "bg-[#F1F5F9] text-[#64748B]"
                      }`}
                    >
                      {item.isActive ? "Active" : "Hidden"}
                    </span>
                  </div>
                  <p className="truncate text-xs text-[#64748B]">{item.url}</p>
                </div>
              </div>

              <div className="flex items-center gap-1.5 shrink-0">
                <Button
                  type="button"
                  size="sm"
                  variant="ghost"
                  onClick={() => handleToggleActive(item)}
                  title={item.isActive ? "Hide" : "Show"}
                >
                  {item.isActive ? (
                    <EyeOff className="h-3.5 w-3.5" />
                  ) : (
                    <Eye className="h-3.5 w-3.5 text-[#16A34A]" />
                  )}
                </Button>

                <a
                  href={item.url}
                  target={item.platform === "email" ? undefined : "_blank"}
                  rel={item.platform === "email" ? undefined : "noopener noreferrer"}
                  className="inline-flex h-8 w-8 items-center justify-center rounded-xl text-[#475569] hover:bg-[#F8FAFC] hover:text-[#FF6B00]"
                  title="Open URL"
                >
                  <ExternalLink className="h-3.5 w-3.5" />
                </a>

                <Button
                  type="button"
                  size="sm"
                  variant="outline"
                  onClick={() => openEdit(item)}
                >
                  <Edit3 className="h-3.5 w-3.5" />
                  Edit
                </Button>

                <Button
                  type="button"
                  size="sm"
                  variant="ghost"
                  onClick={() => setDeleteTarget(item)}
                >
                  <Trash2 className="h-3.5 w-3.5 text-[#DC2626]" />
                </Button>
              </div>
            </div>
          ))}
        </div>
      )}

      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editing ? "Edit Social Link" : "Add Social Link"}
        description="Choose a platform and paste your profile or community link."
      >
        <form onSubmit={handleSave} className="space-y-4">
          <div>
            <Label htmlFor="soc-platform">Platform *</Label>
            <Select
              id="soc-platform"
              value={form.platform}
              onChange={(e) =>
                handlePlatformChange(e.target.value as SocialPlatformKey)
              }
            >
              {SOCIAL_PLATFORM_OPTIONS.map((opt) => (
                <option key={opt.value} value={opt.value}>
                  {opt.label}
                </option>
              ))}
            </Select>
          </div>

          <div>
            <Label htmlFor="soc-label">Display Label *</Label>
            <Input
              id="soc-label"
              required
              value={form.label}
              onChange={(e) => setForm((f) => ({ ...f, label: e.target.value }))}
              placeholder="e.g. Instagram"
            />
          </div>

          <div>
            <Label htmlFor="soc-url">URL *</Label>
            <Input
              id="soc-url"
              required
              value={form.url}
              onChange={(e) => setForm((f) => ({ ...f, url: e.target.value }))}
              placeholder={currentPlatformMeta?.placeholder || "https://..."}
            />
          </div>

          <ImageUploader
            label="Custom Icon Image (Optional — overrides platform icon)"
            value={form.customImage}
            onChange={(customImage) => setForm((f) => ({ ...f, customImage }))}
            folder="social"
            aspect="square"
            shape="circle"
            fallbackText={form.label || "SC"}
          />

          <label className="inline-flex items-center gap-2 text-sm text-[#0F172A]">
            <input
              type="checkbox"
              checked={form.isActive}
              onChange={(e) => setForm((f) => ({ ...f, isActive: e.target.checked }))}
              className="h-4 w-4 accent-[#FF6B00]"
            />
            Active (visible on public page)
          </label>

          <div className="flex justify-end gap-2 pt-2">
            <Button type="button" variant="outline" onClick={() => setModalOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" disabled={saving}>
              {saving ? "Saving..." : editing ? "Save Changes" : "Add Social Link"}
            </Button>
          </div>
        </form>
      </Modal>

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        onConfirm={handleDelete}
        loading={deleting}
        title="Delete Social Link"
        message={`Remove "${deleteTarget?.label}" from your social links?`}
        confirmLabel="Delete"
      />
    </div>
  );
}
