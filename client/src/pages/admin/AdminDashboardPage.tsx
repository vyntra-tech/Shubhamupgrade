import React, { useState } from "react";
import { Link } from "react-router-dom";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import {
  ArrowUpRight,
  Clock,
  Eye,
  EyeOff,
  ExternalLink,
  Link2,
  Pin,
  PlusCircle,
  Sparkles,
} from "lucide-react";
import { adminService } from "@/services/admin.service";
import { Button } from "@/components/ui/button";
import { Input, Label, Textarea } from "@/components/ui/input";
import { Modal } from "@/components/ui/dialog";
import { Skeleton } from "@/components/ui/skeleton";
import { SmartImage } from "@/components/shared/smart-image";
import { ImageUploader } from "@/components/admin/image-uploader";
import { useToast } from "@/components/ui/toast-context";
import { useDocumentMeta } from "@/hooks/use-document-meta";
import type { ImageAssetDTO } from "@/types";

export function AdminDashboardPage() {
  useDocumentMeta("Dashboard | Shubham Upgrade Admin");
  const queryClient = useQueryClient();
  const toast = useToast();

  const { data, isLoading, isError, error, refetch } = useQuery({
    queryKey: ["admin", "dashboard"],
    queryFn: ({ signal }) => adminService.getDashboard(signal),
  });

  // Quick Add Link Modal
  const [quickOpen, setQuickOpen] = useState(false);
  const [title, setTitle] = useState("");
  const [url, setUrl] = useState("");
  const [description, setDescription] = useState("");
  const [buttonLabel, setButtonLabel] = useState("");
  const [thumbnail, setThumbnail] = useState<ImageAssetDTO>({ url: "", publicId: "" });
  const [isActive, setIsActive] = useState(true);
  const [isFeatured, setIsFeatured] = useState(false);
  const [saving, setSaving] = useState(false);

  const resetQuickForm = () => {
    setTitle("");
    setUrl("");
    setDescription("");
    setButtonLabel("");
    setThumbnail({ url: "", publicId: "" });
    setIsActive(true);
    setIsFeatured(false);
  };

  const handleQuickCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (saving) return;
    setSaving(true);
    try {
      await adminService.createLink({
        title: title.trim(),
        url: url.trim(),
        description: description.trim(),
        buttonLabel: buttonLabel.trim(),
        thumbnail,
        isActive,
        isFeatured,
      });
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: ["admin", "dashboard"] }),
        queryClient.invalidateQueries({ queryKey: ["admin", "links"] }),
        queryClient.invalidateQueries({ queryKey: ["public", "landing"] }),
      ]);
      toast.success("Link published!");
      resetQuickForm();
      setQuickOpen(false);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Failed to create link.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-[#0F172A]">Dashboard</h1>
          <p className="text-sm text-[#475569]">
            Manage your live Shubham Upgrade link-in-bio hub in seconds.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <a href="/" target="_blank" rel="noopener noreferrer">
            <Button variant="outline">
              <ExternalLink className="h-4 w-4" />
              View Live Website
            </Button>
          </a>
          <Button onClick={() => setQuickOpen(true)}>
            <PlusCircle className="h-4 w-4" />
            Quick Add Link
          </Button>
        </div>
      </div>

      {isLoading ? (
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          {Array.from({ length: 4 }).map((_, i) => (
            <Skeleton key={i} className="h-28 rounded-2xl" />
          ))}
        </div>
      ) : isError || !data ? (
        <div className="rounded-2xl border border-[#FECACA] bg-[#FEF2F2] p-6 text-center space-y-3">
          <p className="text-sm font-medium text-[#DC2626]">
            {error instanceof Error ? error.message : "Failed to load dashboard."}
          </p>
          <Button size="sm" variant="outline" onClick={() => refetch()}>
            Retry
          </Button>
        </div>
      ) : (
        <>
          {/* Real Statistics Cards */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="rounded-2xl border border-[#E2E8F0] bg-white p-5 shadow-xs">
              <div className="flex items-center justify-between text-[#475569]">
                <span className="text-xs font-semibold uppercase tracking-wider">
                  Total Links
                </span>
                <span className="inline-flex h-9 w-9 items-center justify-center rounded-xl bg-[#FFF0E5] text-[#FF6B00]">
                  <Link2 className="h-4 w-4" />
                </span>
              </div>
              <p className="mt-3 text-3xl font-bold text-[#0F172A]">
                {data.stats.totalLinks}
              </p>
              <p className="mt-1 text-xs text-[#64748B]">
                {data.stats.socialLinksCount} active social profiles
              </p>
            </div>

            <div className="rounded-2xl border border-[#E2E8F0] bg-white p-5 shadow-xs">
              <div className="flex items-center justify-between text-[#475569]">
                <span className="text-xs font-semibold uppercase tracking-wider">
                  Active Links
                </span>
                <span className="inline-flex h-9 w-9 items-center justify-center rounded-xl bg-[#DCFCE7] text-[#16A34A]">
                  <Eye className="h-4 w-4" />
                </span>
              </div>
              <p className="mt-3 text-3xl font-bold text-[#0F172A]">
                {data.stats.activeLinks}
              </p>
              <p className="mt-1 text-xs text-[#64748B]">Live on landing page</p>
            </div>

            <div className="rounded-2xl border border-[#E2E8F0] bg-white p-5 shadow-xs">
              <div className="flex items-center justify-between text-[#475569]">
                <span className="text-xs font-semibold uppercase tracking-wider">
                  Hidden Links
                </span>
                <span className="inline-flex h-9 w-9 items-center justify-center rounded-xl bg-[#F1F5F9] text-[#475569]">
                  <EyeOff className="h-4 w-4" />
                </span>
              </div>
              <p className="mt-3 text-3xl font-bold text-[#0F172A]">
                {data.stats.hiddenLinks}
              </p>
              <p className="mt-1 text-xs text-[#64748B]">Paused or draft links</p>
            </div>

            <div className="rounded-2xl border border-[#E2E8F0] bg-white p-5 shadow-xs">
              <div className="flex items-center justify-between text-[#475569]">
                <span className="text-xs font-semibold uppercase tracking-wider">
                  Pinned / Featured
                </span>
                <span className="inline-flex h-9 w-9 items-center justify-center rounded-xl bg-[#FFF0E5] text-[#FF6B00]">
                  <Sparkles className="h-4 w-4" />
                </span>
              </div>
              <p className="mt-3 text-3xl font-bold text-[#0F172A]">
                {data.stats.pinnedLinks} / {data.stats.featuredLinks}
              </p>
              <p className="mt-1 text-xs text-[#64748B]">Highlighted cards</p>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Recently Updated Links */}
            <div className="lg:col-span-2 rounded-2xl border border-[#E2E8F0] bg-white p-5 shadow-xs space-y-4">
              <div className="flex items-center justify-between">
                <h2 className="text-base font-semibold text-[#0F172A]">
                  Recently Updated Links
                </h2>
                <Link
                  to="/admin/links"
                  className="text-xs font-semibold text-[#FF6B00] hover:underline"
                >
                  Manage All Links →
                </Link>
              </div>

              {data.recentLinks.length === 0 ? (
                <div className="rounded-xl border border-dashed border-[#E2E8F0] p-8 text-center space-y-2">
                  <p className="text-sm font-medium text-[#0F172A]">No links added yet</p>
                  <p className="text-xs text-[#64748B]">
                    Click Quick Add Link to publish your first link in seconds.
                  </p>
                </div>
              ) : (
                <div className="divide-y divide-[#F1F5F9]">
                  {data.recentLinks.map((item) => (
                    <div
                      key={item._id}
                      className="flex items-center justify-between gap-3 py-3"
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        <SmartImage
                          src={item.thumbnail?.url}
                          alt={item.title}
                          fallbackText={item.title}
                          className="h-10 w-10 rounded-xl object-cover border border-[#E2E8F0]"
                        />
                        <div className="min-w-0">
                          <div className="flex items-center gap-1.5">
                            <p className="truncate text-sm font-semibold text-[#0F172A]">
                              {item.title}
                            </p>
                            {item.isPinned && (
                              <Pin className="h-3 w-3 text-[#FF6B00] shrink-0" />
                            )}
                          </div>
                          <p className="truncate text-xs text-[#64748B]">{item.url}</p>
                        </div>
                      </div>

                      <div className="flex items-center gap-2 shrink-0">
                        <span
                          className={`rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${
                            item.isActive
                              ? "bg-[#DCFCE7] text-[#16A34A]"
                              : "bg-[#F1F5F9] text-[#64748B]"
                          }`}
                        >
                          {item.isActive ? "Active" : "Hidden"}
                        </span>
                        <a
                          href={item.url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="rounded-lg p-1.5 text-[#475569] hover:bg-[#F8FAFC] hover:text-[#FF6B00]"
                          title="Open destination URL"
                        >
                          <ArrowUpRight className="h-4 w-4" />
                        </a>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Recent Admin Activity */}
            <div className="rounded-2xl border border-[#E2E8F0] bg-white p-5 shadow-xs space-y-4">
              <div className="flex items-center gap-2">
                <Clock className="h-4 w-4 text-[#FF6B00]" />
                <h2 className="text-base font-semibold text-[#0F172A]">
                  Recent Activity
                </h2>
              </div>

              {data.recentActivity.length === 0 ? (
                <p className="text-xs text-[#64748B]">No recent actions logged.</p>
              ) : (
                <ul className="space-y-3">
                  {data.recentActivity.map((act) => (
                    <li
                      key={act._id}
                      className="rounded-xl border border-[#F1F5F9] bg-[#F8FAFC] px-3 py-2.5 text-xs"
                    >
                      <p className="font-medium text-[#0F172A]">{act.summary}</p>
                      <p className="mt-0.5 text-[11px] text-[#64748B]">
                        {new Date(act.createdAt).toLocaleString()}
                      </p>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </div>
        </>
      )}

      {/* Quick Add Link Modal */}
      <Modal
        open={quickOpen}
        onClose={() => setQuickOpen(false)}
        title="Quick Add Link"
        description="Paste a destination URL and publish a card directly to your landing page."
      >
        <form onSubmit={handleQuickCreate} className="space-y-4">
          <div>
            <Label htmlFor="quick-title">Link Title *</Label>
            <Input
              id="quick-title"
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g. Indian Army Internship"
            />
          </div>

          <div>
            <Label htmlFor="quick-url">Destination URL *</Label>
            <Input
              id="quick-url"
              type="url"
              required
              value={url}
              onChange={(e) => setUrl(e.target.value)}
              placeholder="https://joinindianarmy.nic.in/"
            />
          </div>

          <div>
            <Label htmlFor="quick-desc">Short Description (Optional)</Label>
            <Textarea
              id="quick-desc"
              rows={2}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Brief summary shown under the link title..."
            />
          </div>

          <div>
            <Label htmlFor="quick-btn">Button Label (Optional)</Label>
            <Input
              id="quick-btn"
              value={buttonLabel}
              onChange={(e) => setButtonLabel(e.target.value)}
              placeholder="e.g. Apply Now"
            />
          </div>

          <ImageUploader
            label="Thumbnail / Company Logo (Optional)"
            value={thumbnail}
            onChange={setThumbnail}
            folder="thumbnails"
            aspect="square"
            fallbackText={title || "LN"}
          />

          <div className="flex flex-wrap gap-4 pt-1">
            <label className="inline-flex items-center gap-2 text-sm text-[#0F172A]">
              <input
                type="checkbox"
                checked={isActive}
                onChange={(e) => setIsActive(e.target.checked)}
                className="h-4 w-4 accent-[#FF6B00]"
              />
              Active (visible on site)
            </label>

            <label className="inline-flex items-center gap-2 text-sm text-[#0F172A]">
              <input
                type="checkbox"
                checked={isFeatured}
                onChange={(e) => setIsFeatured(e.target.checked)}
                className="h-4 w-4 accent-[#FF6B00]"
              />
              Featured highlight
            </label>
          </div>

          <div className="flex justify-end gap-2 pt-2">
            <Button type="button" variant="outline" onClick={() => setQuickOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" disabled={saving}>
              {saving ? "Publishing..." : "Publish Link"}
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
