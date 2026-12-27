import React, { useEffect, useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { Save } from "lucide-react";
import { adminService } from "@/services/admin.service";
import { publicService } from "@/services/public.service";
import type { ProfileDTO } from "@/types";
import { Button } from "@/components/ui/button";
import { Input, Label, Textarea } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import { ImageUploader } from "@/components/admin/image-uploader";
import { LinkInBioCanvas } from "@/components/public/LinkInBioCanvas";
import { useToast } from "@/components/ui/toast-context";
import { useDocumentMeta } from "@/hooks/use-document-meta";
import { DEFAULT_APPEARANCE_STATE } from "@/constants/site";

export function AdminProfileSettingsPage() {
  useDocumentMeta("Profile Settings | Shubham Upgrade Admin");
  const queryClient = useQueryClient();
  const toast = useToast();

  const { data, isLoading } = useQuery({
    queryKey: ["admin", "profile"],
    queryFn: ({ signal }) => adminService.getProfile(signal),
  });

  const { data: previewBundle } = useQuery({
    queryKey: ["public", "landing"],
    queryFn: ({ signal }) => publicService.getLanding(signal),
  });

  const [form, setForm] = useState<ProfileDTO | null>(null);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (data?.profile) {
      setForm(data.profile);
    }
  }, [data]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form || saving) return;
    setSaving(true);
    try {
      const updated = await adminService.updateProfile(form);
      setForm(updated.profile);
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: ["admin", "profile"] }),
        queryClient.invalidateQueries({ queryKey: ["public", "landing"] }),
      ]);
      toast.success("Profile updated and published live.");
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Failed to save profile.");
    } finally {
      setSaving(false);
    }
  };

  if (isLoading || !form) {
    return (
      <div className="space-y-4">
        <Skeleton className="h-10 w-64" />
        <Skeleton className="h-[520px] rounded-2xl" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-[#0F172A]">Profile Settings</h1>
        <p className="text-sm text-[#475569]">
          Update your profile photo, brand logo, cover banner, bio, favicon, and website metadata.
        </p>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
        <form
          onSubmit={handleSubmit}
          className="xl:col-span-7 rounded-2xl border border-[#E2E8F0] bg-white p-6 shadow-xs space-y-5"
        >
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <ImageUploader
              label="Profile Photo"
              value={form.profileImage}
              onChange={(profileImage) => setForm((f) => (f ? { ...f, profileImage } : f))}
              folder="profiles"
              aspect="square"
              shape="circle"
              fallbackText={form.name}
            />

            <ImageUploader
              label="Brand Logo"
              value={form.brandLogo}
              onChange={(brandLogo) => setForm((f) => (f ? { ...f, brandLogo } : f))}
              folder="logos"
              aspect="square"
              fallbackText={form.name}
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <ImageUploader
              label="Cover Banner Image"
              value={form.coverImage}
              onChange={(coverImage) => setForm((f) => (f ? { ...f, coverImage } : f))}
              folder="covers"
              aspect="banner"
              fallbackText="CV"
            />

            <ImageUploader
              label="Website Favicon"
              value={form.favicon}
              onChange={(favicon) => setForm((f) => (f ? { ...f, favicon } : f))}
              folder="favicons"
              aspect="square"
              fallbackText="FV"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <Label htmlFor="prof-name">Profile Name *</Label>
              <Input
                id="prof-name"
                required
                value={form.name}
                onChange={(e) => setForm((f) => (f ? { ...f, name: e.target.value } : f))}
              />
            </div>

            <div>
              <Label htmlFor="prof-user">Username *</Label>
              <Input
                id="prof-user"
                required
                value={form.username}
                onChange={(e) =>
                  setForm((f) => (f ? { ...f, username: e.target.value } : f))
                }
              />
            </div>
          </div>

          <div>
            <Label htmlFor="prof-tagline">Tagline</Label>
            <Input
              id="prof-tagline"
              value={form.tagline}
              onChange={(e) =>
                setForm((f) => (f ? { ...f, tagline: e.target.value } : f))
              }
            />
          </div>

          <div>
            <Label htmlFor="prof-bio">Bio</Label>
            <Textarea
              id="prof-bio"
              rows={3}
              value={form.bio}
              onChange={(e) => setForm((f) => (f ? { ...f, bio: e.target.value } : f))}
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <Label htmlFor="prof-email">Contact Email</Label>
              <Input
                id="prof-email"
                type="email"
                value={form.contactEmail}
                onChange={(e) =>
                  setForm((f) => (f ? { ...f, contactEmail: e.target.value } : f))
                }
                placeholder="contact@shubhamupgrade.com"
              />
            </div>

            <div>
              <Label htmlFor="prof-wa">WhatsApp Community URL</Label>
              <Input
                id="prof-wa"
                type="url"
                value={form.whatsappCommunityUrl}
                onChange={(e) =>
                  setForm((f) =>
                    f ? { ...f, whatsappCommunityUrl: e.target.value } : f
                  )
                }
                placeholder="https://chat.whatsapp.com/..."
              />
            </div>
          </div>

          <div>
            <Label htmlFor="prof-footer">Footer Text</Label>
            <Input
              id="prof-footer"
              value={form.footerText}
              onChange={(e) =>
                setForm((f) => (f ? { ...f, footerText: e.target.value } : f))
              }
            />
          </div>

          <div className="border-t border-[#F1F5F9] pt-4 space-y-4">
            <h2 className="text-sm font-semibold text-[#0F172A]">Website Metadata</h2>
            <div>
              <Label htmlFor="prof-wtitle">Website Title</Label>
              <Input
                id="prof-wtitle"
                value={form.websiteTitle}
                onChange={(e) =>
                  setForm((f) => (f ? { ...f, websiteTitle: e.target.value } : f))
                }
              />
            </div>
            <div>
              <Label htmlFor="prof-wdesc">Website Description</Label>
              <Textarea
                id="prof-wdesc"
                rows={2}
                value={form.websiteDescription}
                onChange={(e) =>
                  setForm((f) =>
                    f ? { ...f, websiteDescription: e.target.value } : f
                  )
                }
              />
            </div>
          </div>

          <div className="flex justify-end pt-2">
            <Button type="submit" disabled={saving}>
              <Save className="h-4 w-4" />
              {saving ? "Saving..." : "Save Profile Changes"}
            </Button>
          </div>
        </form>

        {/* Live Mobile Preview */}
        <div className="xl:col-span-5 space-y-3 xl:sticky xl:top-24">
          <p className="text-xs font-semibold uppercase tracking-wider text-[#64748B]">
            Live Mobile Preview
          </p>
          <LinkInBioCanvas
            profile={form}
            links={previewBundle?.links || []}
            socialLinks={previewBundle?.socialLinks || []}
            appearance={previewBundle?.appearance || DEFAULT_APPEARANCE_STATE}
            previewMode
          />
        </div>
      </div>
    </div>
  );
}
