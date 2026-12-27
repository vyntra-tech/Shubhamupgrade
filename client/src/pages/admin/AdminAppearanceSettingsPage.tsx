import React, { useEffect, useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { RotateCcw, Save } from "lucide-react";
import { adminService } from "@/services/admin.service";
import { publicService } from "@/services/public.service";
import type { AppearanceDTO } from "@/types";
import { DEFAULT_APPEARANCE_STATE } from "@/constants/site";
import { Button } from "@/components/ui/button";
import { Input, Label, Select } from "@/components/ui/input";
import { ConfirmDialog } from "@/components/ui/dialog";
import { Skeleton } from "@/components/ui/skeleton";
import { ImageUploader } from "@/components/admin/image-uploader";
import { LinkInBioCanvas } from "@/components/public/LinkInBioCanvas";
import { useToast } from "@/components/ui/toast-context";
import { useDocumentMeta } from "@/hooks/use-document-meta";

export function AdminAppearanceSettingsPage() {
  useDocumentMeta("Appearance Settings | Shubham Upgrade Admin");
  const queryClient = useQueryClient();
  const toast = useToast();

  const { data, isLoading } = useQuery({
    queryKey: ["admin", "appearance"],
    queryFn: ({ signal }) => adminService.getAppearance(signal),
  });

  const { data: previewBundle } = useQuery({
    queryKey: ["public", "landing"],
    queryFn: ({ signal }) => publicService.getLanding(signal),
  });

  const [form, setForm] = useState<AppearanceDTO>(DEFAULT_APPEARANCE_STATE);
  const [saving, setSaving] = useState(false);
  const [resetOpen, setResetOpen] = useState(false);
  const [resetting, setResetting] = useState(false);

  useEffect(() => {
    if (data?.appearance) {
      setForm(data.appearance);
    }
  }, [data]);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (saving) return;
    setSaving(true);
    try {
      const updated = await adminService.updateAppearance(form);
      setForm(updated.appearance);
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: ["admin", "appearance"] }),
        queryClient.invalidateQueries({ queryKey: ["public", "landing"] }),
      ]);
      toast.success("Appearance saved and applied live.");
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Failed to save appearance.");
    } finally {
      setSaving(false);
    }
  };

  const handleReset = async () => {
    setResetting(true);
    try {
      const res = await adminService.resetAppearance();
      setForm(res.appearance);
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: ["admin", "appearance"] }),
        queryClient.invalidateQueries({ queryKey: ["public", "landing"] }),
      ]);
      toast.success("Appearance reset to default Shubham Upgrade theme.");
      setResetOpen(false);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Reset failed.");
    } finally {
      setResetting(false);
    }
  };

  if (isLoading) {
    return (
      <div className="space-y-4">
        <Skeleton className="h-10 w-64" />
        <Skeleton className="h-[540px] rounded-2xl" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-[#0F172A]">Appearance Settings</h1>
          <p className="text-sm text-[#475569]">
            Customize colors, optional background image, typography, link layout, and visibility.
          </p>
        </div>

        <Button variant="outline" onClick={() => setResetOpen(true)}>
          <RotateCcw className="h-4 w-4" />
          Reset to Default Theme
        </Button>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
        <form
          onSubmit={handleSave}
          className="xl:col-span-7 rounded-2xl border border-[#E2E8F0] bg-white p-6 shadow-xs space-y-5"
        >
          <ImageUploader
            label="Optional Page Background Image"
            value={form.backgroundImage}
            onChange={(backgroundImage) =>
              setForm((f) => ({ ...f, backgroundImage }))
            }
            folder="backgrounds"
            aspect="free"
            fallbackText="BG"
          />

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <Label htmlFor="app-bg">Page Background Color</Label>
              <div className="flex gap-2">
                <input
                  type="color"
                  value={form.pageBackgroundColor}
                  onChange={(e) =>
                    setForm((f) => ({ ...f, pageBackgroundColor: e.target.value }))
                  }
                  className="h-10 w-12 rounded-xl border border-[#E2E8F0] p-1 bg-white cursor-pointer"
                />
                <Input
                  id="app-bg"
                  value={form.pageBackgroundColor}
                  onChange={(e) =>
                    setForm((f) => ({ ...f, pageBackgroundColor: e.target.value }))
                  }
                />
              </div>
            </div>

            <div>
              <Label htmlFor="app-card">Card Background Color</Label>
              <div className="flex gap-2">
                <input
                  type="color"
                  value={form.cardBackgroundColor}
                  onChange={(e) =>
                    setForm((f) => ({ ...f, cardBackgroundColor: e.target.value }))
                  }
                  className="h-10 w-12 rounded-xl border border-[#E2E8F0] p-1 bg-white cursor-pointer"
                />
                <Input
                  id="app-card"
                  value={form.cardBackgroundColor}
                  onChange={(e) =>
                    setForm((f) => ({ ...f, cardBackgroundColor: e.target.value }))
                  }
                />
              </div>
            </div>

            <div>
              <Label htmlFor="app-accent">Primary Accent Color</Label>
              <div className="flex gap-2">
                <input
                  type="color"
                  value={form.primaryAccentColor}
                  onChange={(e) =>
                    setForm((f) => ({ ...f, primaryAccentColor: e.target.value }))
                  }
                  className="h-10 w-12 rounded-xl border border-[#E2E8F0] p-1 bg-white cursor-pointer"
                />
                <Input
                  id="app-accent"
                  value={form.primaryAccentColor}
                  onChange={(e) =>
                    setForm((f) => ({ ...f, primaryAccentColor: e.target.value }))
                  }
                />
              </div>
            </div>

            <div>
              <Label htmlFor="app-btn">Button Color</Label>
              <div className="flex gap-2">
                <input
                  type="color"
                  value={form.buttonColor}
                  onChange={(e) =>
                    setForm((f) => ({ ...f, buttonColor: e.target.value }))
                  }
                  className="h-10 w-12 rounded-xl border border-[#E2E8F0] p-1 bg-white cursor-pointer"
                />
                <Input
                  id="app-btn"
                  value={form.buttonColor}
                  onChange={(e) =>
                    setForm((f) => ({ ...f, buttonColor: e.target.value }))
                  }
                />
              </div>
            </div>

            <div>
              <Label htmlFor="app-text">Text Color</Label>
              <div className="flex gap-2">
                <input
                  type="color"
                  value={form.textColor}
                  onChange={(e) =>
                    setForm((f) => ({ ...f, textColor: e.target.value }))
                  }
                  className="h-10 w-12 rounded-xl border border-[#E2E8F0] p-1 bg-white cursor-pointer"
                />
                <Input
                  id="app-text"
                  value={form.textColor}
                  onChange={(e) =>
                    setForm((f) => ({ ...f, textColor: e.target.value }))
                  }
                />
              </div>
            </div>

            <div>
              <Label htmlFor="app-soft">Soft Accent Background</Label>
              <div className="flex gap-2">
                <input
                  type="color"
                  value={form.secondaryAccentColor}
                  onChange={(e) =>
                    setForm((f) => ({ ...f, secondaryAccentColor: e.target.value }))
                  }
                  className="h-10 w-12 rounded-xl border border-[#E2E8F0] p-1 bg-white cursor-pointer"
                />
                <Input
                  id="app-soft"
                  value={form.secondaryAccentColor}
                  onChange={(e) =>
                    setForm((f) => ({ ...f, secondaryAccentColor: e.target.value }))
                  }
                />
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <Label htmlFor="app-font">Font Family</Label>
              <Select
                id="app-font"
                value={form.fontFamily}
                onChange={(e) =>
                  setForm((f) => ({
                    ...f,
                    fontFamily: e.target.value as AppearanceDTO["fontFamily"],
                  }))
                }
              >
                <option value="Poppins">Poppins</option>
                <option value="Inter">Inter</option>
              </Select>
            </div>

            <div>
              <Label htmlFor="app-radius">Card Border Radius</Label>
              <Select
                id="app-radius"
                value={form.cardBorderRadius}
                onChange={(e) =>
                  setForm((f) => ({
                    ...f,
                    cardBorderRadius: e.target.value as AppearanceDTO["cardBorderRadius"],
                  }))
                }
              >
                <option value="md">Medium</option>
                <option value="lg">Large</option>
                <option value="xl">Extra Large</option>
                <option value="2xl">Rounded 2XL</option>
                <option value="full">Pill</option>
              </Select>
            </div>

            <div>
              <Label htmlFor="app-avatar-size">Profile Image Size</Label>
              <Select
                id="app-avatar-size"
                value={form.profileImageSize}
                onChange={(e) =>
                  setForm((f) => ({
                    ...f,
                    profileImageSize: e.target.value as AppearanceDTO["profileImageSize"],
                  }))
                }
              >
                <option value="sm">Compact</option>
                <option value="md">Balanced (Default)</option>
                <option value="lg">Large</option>
              </Select>
            </div>

            <div>
              <Label htmlFor="app-layout">Link Card Layout</Label>
              <Select
                id="app-layout"
                value={form.linkLayout}
                onChange={(e) =>
                  setForm((f) => ({
                    ...f,
                    linkLayout: e.target.value as AppearanceDTO["linkLayout"],
                  }))
                }
              >
                <option value="thumbnail">Image Thumbnail Cards</option>
                <option value="list">List Cards</option>
                <option value="minimal">Minimal Buttons</option>
              </Select>
            </div>
          </div>

          <div className="border-t border-[#F1F5F9] pt-4 space-y-2.5">
            <p className="text-xs font-semibold uppercase tracking-wider text-[#64748B]">
              Section Visibility
            </p>
            <div className="flex flex-wrap gap-5">
              <label className="inline-flex items-center gap-2 text-sm text-[#0F172A]">
                <input
                  type="checkbox"
                  checked={form.showCoverBanner}
                  onChange={(e) =>
                    setForm((f) => ({ ...f, showCoverBanner: e.target.checked }))
                  }
                  className="h-4 w-4 accent-[#FF6B00]"
                />
                Show Cover Banner
              </label>

              <label className="inline-flex items-center gap-2 text-sm text-[#0F172A]">
                <input
                  type="checkbox"
                  checked={form.showSocialIcons}
                  onChange={(e) =>
                    setForm((f) => ({ ...f, showSocialIcons: e.target.checked }))
                  }
                  className="h-4 w-4 accent-[#FF6B00]"
                />
                Show Social Icons
              </label>

              <label className="inline-flex items-center gap-2 text-sm text-[#0F172A]">
                <input
                  type="checkbox"
                  checked={form.showFooter}
                  onChange={(e) =>
                    setForm((f) => ({ ...f, showFooter: e.target.checked }))
                  }
                  className="h-4 w-4 accent-[#FF6B00]"
                />
                Show Footer
              </label>
            </div>
          </div>

          <div className="flex justify-end pt-2">
            <Button type="submit" disabled={saving}>
              <Save className="h-4 w-4" />
              {saving ? "Saving..." : "Save Appearance"}
            </Button>
          </div>
        </form>

        {/* Live Mobile Preview */}
        <div className="xl:col-span-5 space-y-3 xl:sticky xl:top-24">
          <p className="text-xs font-semibold uppercase tracking-wider text-[#64748B]">
            Live Mobile Preview
          </p>
          <LinkInBioCanvas
            profile={
              previewBundle?.profile || {
                name: "Shubham Upgrade",
                username: "@shubhamupgrade",
                bio: "",
                tagline: "",
                profileImage: { url: "", publicId: "" },
                brandLogo: { url: "", publicId: "" },
                coverImage: { url: "", publicId: "" },
                favicon: { url: "", publicId: "" },
                contactEmail: "",
                footerText: "",
                websiteTitle: "",
                websiteDescription: "",
                whatsappCommunityUrl: "",
              }
            }
            links={previewBundle?.links || []}
            socialLinks={previewBundle?.socialLinks || []}
            appearance={form}
            previewMode
          />
        </div>
      </div>

      <ConfirmDialog
        open={resetOpen}
        onClose={() => setResetOpen(false)}
        onConfirm={handleReset}
        loading={resetting}
        title="Reset to Default Theme"
        message="Restore the default white, orange, and navy Shubham Upgrade theme?"
        confirmLabel="Reset Theme"
        destructive={false}
      />
    </div>
  );
}
