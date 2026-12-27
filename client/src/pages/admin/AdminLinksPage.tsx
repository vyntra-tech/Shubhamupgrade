import React, { useMemo, useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import {
  ArrowDown,
  ArrowUp,
  Copy,
  Edit3,
  ExternalLink,
  Eye,
  EyeOff,
  Files,
  GripVertical,
  Pin,
  PlusCircle,
  Search,
  Sparkles,
  Trash2,
} from "lucide-react";
import { adminService } from "@/services/admin.service";
import type { ImageAssetDTO, LinkDTO } from "@/types";
import { Button } from "@/components/ui/button";
import { Input, Label, Textarea } from "@/components/ui/input";
import { ConfirmDialog, Modal } from "@/components/ui/dialog";
import { Skeleton } from "@/components/ui/skeleton";
import { SmartImage } from "@/components/shared/smart-image";
import { ImageUploader } from "@/components/admin/image-uploader";
import { useToast } from "@/components/ui/toast-context";
import { useDocumentMeta } from "@/hooks/use-document-meta";

interface LinkFormState {
  title: string;
  url: string;
  description: string;
  thumbnail: ImageAssetDTO;
  buttonLabel: string;
  isActive: boolean;
  isFeatured: boolean;
  isPinned: boolean;
}

const EMPTY_FORM: LinkFormState = {
  title: "",
  url: "",
  description: "",
  thumbnail: { url: "", publicId: "" },
  buttonLabel: "",
  isActive: true,
  isFeatured: false,
  isPinned: false,
};

export function AdminLinksPage() {
  useDocumentMeta("Manage Links | Shubham Upgrade Admin");
  const queryClient = useQueryClient();
  const toast = useToast();

  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState<"all" | "active" | "hidden" | "featured">("all");
  const [modalOpen, setModalOpen] = useState(false);
  const [editingLink, setEditingLink] = useState<LinkDTO | null>(null);
  const [form, setForm] = useState<LinkFormState>(EMPTY_FORM);
  const [saving, setSaving] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState<LinkDTO | null>(null);
  const [deleting, setDeleting] = useState(false);
  const [dragId, setDragId] = useState<string | null>(null);

  const { data, isLoading, isError, error, refetch } = useQuery({
    queryKey: ["admin", "links"],
    queryFn: ({ signal }) => adminService.getLinks(signal),
  });

  const links = useMemo(() => data?.items ?? [], [data?.items]);

  const filteredLinks = useMemo(() => {
    const q = search.trim().toLowerCase();
    return links.filter((item) => {
      if (filter === "active" && !item.isActive) return false;
      if (filter === "hidden" && item.isActive) return false;
      if (filter === "featured" && !item.isFeatured) return false;
      if (q) {
        return (
          item.title.toLowerCase().includes(q) ||
          item.url.toLowerCase().includes(q) ||
          item.description.toLowerCase().includes(q)
        );
      }
      return true;
    });
  }, [links, search, filter]);

  const invalidateAll = async () => {
    await Promise.all([
      queryClient.invalidateQueries({ queryKey: ["admin", "links"] }),
      queryClient.invalidateQueries({ queryKey: ["admin", "dashboard"] }),
      queryClient.invalidateQueries({ queryKey: ["public", "landing"] }),
    ]);
  };

  const openAddModal = () => {
    setEditingLink(null);
    setForm(EMPTY_FORM);
    setModalOpen(true);
  };

  const openEditModal = (item: LinkDTO) => {
    setEditingLink(item);
    setForm({
      title: item.title,
      url: item.url,
      description: item.description,
      thumbnail: item.thumbnail || { url: "", publicId: "" },
      buttonLabel: item.buttonLabel || "",
      isActive: item.isActive,
      isFeatured: item.isFeatured,
      isPinned: item.isPinned,
    });
    setModalOpen(true);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (saving) return;
    setSaving(true);
    try {
      const payload = {
        title: form.title.trim(),
        url: form.url.trim(),
        description: form.description.trim(),
        thumbnail: form.thumbnail,
        buttonLabel: form.buttonLabel.trim(),
        isActive: form.isActive,
        isFeatured: form.isFeatured,
        isPinned: form.isPinned,
      };
      if (editingLink) {
        await adminService.updateLink(editingLink._id, payload);
        toast.success("Link updated.");
      } else {
        await adminService.createLink(payload);
        toast.success("Link published.");
      }
      await invalidateAll();
      setModalOpen(false);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Failed to save link.");
    } finally {
      setSaving(false);
    }
  };

  const handleToggleField = async (
    item: LinkDTO,
    field: "isActive" | "isPinned" | "isFeatured"
  ) => {
    try {
      await adminService.updateLink(item._id, { [field]: !item[field] });
      await invalidateAll();
      toast.success("Link updated.");
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Update failed.");
    }
  };

  const handleDuplicate = async (item: LinkDTO) => {
    try {
      await adminService.duplicateLink(item._id);
      await invalidateAll();
      toast.success("Link duplicated (set to Hidden by default).");
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Duplicate failed.");
    }
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      await adminService.deleteLink(deleteTarget._id);
      await invalidateAll();
      toast.success("Link deleted.");
      setDeleteTarget(null);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Delete failed.");
    } finally {
      setDeleting(false);
    }
  };

  const handleCopyUrl = async (url: string) => {
    try {
      await navigator.clipboard.writeText(url);
      toast.success("Destination URL copied.");
    } catch {
      toast.error("Failed to copy URL.");
    }
  };

  const commitOrder = async (nextOrdered: LinkDTO[]) => {
    queryClient.setQueryData(["admin", "links"], { items: nextOrdered });
    try {
      await adminService.reorderLinks(nextOrdered.map((i) => i._id));
      await queryClient.invalidateQueries({ queryKey: ["public", "landing"] });
      toast.success("Link order saved.");
    } catch (err) {
      await invalidateAll();
      toast.error(err instanceof Error ? err.message : "Failed to save order.");
    }
  };

  const handleMove = async (index: number, direction: -1 | 1) => {
    const targetIndex = index + direction;
    if (targetIndex < 0 || targetIndex >= links.length) return;
    const copy = [...links];
    const [moved] = copy.splice(index, 1);
    copy.splice(targetIndex, 0, moved);
    await commitOrder(copy);
  };

  const handleDropOnRow = async (targetId: string) => {
    if (!dragId || dragId === targetId) {
      setDragId(null);
      return;
    }
    const fromIdx = links.findIndex((i) => i._id === dragId);
    const toIdx = links.findIndex((i) => i._id === targetId);
    setDragId(null);
    if (fromIdx === -1 || toIdx === -1) return;
    const copy = [...links];
    const [moved] = copy.splice(fromIdx, 1);
    copy.splice(toIdx, 0, moved);
    await commitOrder(copy);
  };

  const canReorder = !search.trim() && filter === "all";

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-[#0F172A]">Manage Links</h1>
          <p className="text-sm text-[#475569]">
            Add, edit, toggle visibility, feature, pin, or drag-and-drop to reorder your links.
          </p>
        </div>

        <Button onClick={openAddModal}>
          <PlusCircle className="h-4 w-4" />
          Add New Link
        </Button>
      </div>

      {/* Search & Quick Filter Bar */}
      <div className="flex flex-col sm:flex-row gap-3 items-stretch sm:items-center justify-between rounded-2xl border border-[#E2E8F0] bg-white p-3.5 shadow-xs">
        <div className="relative flex-1 max-w-md">
          <Search className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-[#94A3B8]" />
          <Input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search links by title or URL..."
            className="pl-9 h-9"
          />
        </div>

        <div className="flex flex-wrap gap-1.5">
          {(["all", "active", "hidden", "featured"] as const).map((tab) => (
            <button
              key={tab}
              type="button"
              onClick={() => setFilter(tab)}
              className={`rounded-full px-3 py-1.5 text-xs font-semibold capitalize transition-colors ${
                filter === tab
                  ? "bg-[#FF6B00] text-white"
                  : "bg-[#F8FAFC] text-[#475569] hover:bg-[#FFF0E5]"
              }`}
            >
              {tab}
            </button>
          ))}
        </div>
      </div>

      {isLoading ? (
        <div className="space-y-3">
          {Array.from({ length: 4 }).map((_, i) => (
            <Skeleton key={i} className="h-24 rounded-2xl" />
          ))}
        </div>
      ) : isError ? (
        <div className="rounded-2xl border border-[#FECACA] bg-[#FEF2F2] p-6 text-center space-y-3">
          <p className="text-sm font-medium text-[#DC2626]">
            {error instanceof Error ? error.message : "Failed to load links."}
          </p>
          <Button size="sm" variant="outline" onClick={() => refetch()}>
            Retry
          </Button>
        </div>
      ) : filteredLinks.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-[#E2E8F0] bg-white p-12 text-center space-y-3">
          <p className="text-base font-semibold text-[#0F172A]">
            {links.length === 0 ? "No links yet" : "No matching links found"}
          </p>
          <p className="text-sm text-[#475569]">
            {links.length === 0
              ? "Publish your first opportunity or resource link in seconds."
              : "Try clearing your search or status filter."}
          </p>
          {links.length === 0 && (
            <Button onClick={openAddModal}>
              <PlusCircle className="h-4 w-4" />
              Add First Link
            </Button>
          )}
        </div>
      ) : (
        <div className="space-y-3">
          {filteredLinks.map((item, idx) => (
            <div
              key={item._id}
              draggable={canReorder}
              onDragStart={() => setDragId(item._id)}
              onDragOver={(e) => {
                if (canReorder) e.preventDefault();
              }}
              onDrop={() => canReorder && handleDropOnRow(item._id)}
              className={`rounded-2xl border bg-white p-4 shadow-xs transition ${
                dragId === item._id
                  ? "border-[#FF6B00] opacity-60"
                  : "border-[#E2E8F0] hover:border-[#CBD5E1]"
              }`}
            >
              <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div className="flex items-start sm:items-center gap-3 min-w-0 flex-1">
                  {canReorder && (
                    <div className="flex flex-col items-center gap-0.5 text-[#94A3B8] pt-1 sm:pt-0">
                      <GripVertical
                        className="h-4 w-4 cursor-grab active:cursor-grabbing"
                        aria-hidden="true"
                      />
                      <div className="flex items-center gap-0.5">
                        <button
                          type="button"
                          disabled={idx === 0}
                          onClick={() => handleMove(idx, -1)}
                          aria-label="Move link up"
                          className="rounded p-0.5 hover:bg-[#F8FAFC] disabled:opacity-30"
                        >
                          <ArrowUp className="h-3 w-3" />
                        </button>
                        <button
                          type="button"
                          disabled={idx === links.length - 1}
                          onClick={() => handleMove(idx, 1)}
                          aria-label="Move link down"
                          className="rounded p-0.5 hover:bg-[#F8FAFC] disabled:opacity-30"
                        >
                          <ArrowDown className="h-3 w-3" />
                        </button>
                      </div>
                    </div>
                  )}

                  <SmartImage
                    src={item.thumbnail?.url}
                    alt={item.title}
                    fallbackText={item.title}
                    className="h-12 w-12 rounded-xl object-cover border border-[#E2E8F0]"
                  />

                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <h3 className="text-sm font-bold text-[#0F172A] truncate">
                        {item.title}
                      </h3>
                      <span
                        className={`rounded-full px-2 py-0.5 text-[11px] font-semibold ${
                          item.isActive
                            ? "bg-[#DCFCE7] text-[#16A34A]"
                            : "bg-[#F1F5F9] text-[#64748B]"
                        }`}
                      >
                        {item.isActive ? "Active" : "Hidden"}
                      </span>
                      {item.isPinned && (
                        <span className="rounded-full bg-[#FFF0E5] px-2 py-0.5 text-[11px] font-semibold text-[#FF6B00]">
                          Pinned
                        </span>
                      )}
                      {item.isFeatured && (
                        <span className="rounded-full bg-[#FF6B00] px-2 py-0.5 text-[11px] font-semibold text-white">
                          Featured
                        </span>
                      )}
                    </div>

                    <p className="mt-0.5 truncate text-xs text-[#64748B]">{item.url}</p>
                    {item.description && (
                      <p className="mt-1 text-xs text-[#475569] line-clamp-1">
                        {item.description}
                      </p>
                    )}
                  </div>
                </div>

                {/* Action Buttons */}
                <div className="flex flex-wrap items-center gap-1.5 shrink-0">
                  <Button
                    type="button"
                    size="sm"
                    variant="ghost"
                    onClick={() => handleToggleField(item, "isActive")}
                    title={item.isActive ? "Hide link" : "Show link"}
                  >
                    {item.isActive ? (
                      <EyeOff className="h-3.5 w-3.5" />
                    ) : (
                      <Eye className="h-3.5 w-3.5 text-[#16A34A]" />
                    )}
                    <span className="hidden sm:inline">
                      {item.isActive ? "Hide" : "Show"}
                    </span>
                  </Button>

                  <Button
                    type="button"
                    size="sm"
                    variant="ghost"
                    onClick={() => handleToggleField(item, "isPinned")}
                    title={item.isPinned ? "Unpin" : "Pin to top"}
                  >
                    <Pin
                      className={`h-3.5 w-3.5 ${
                        item.isPinned ? "text-[#FF6B00]" : "text-[#64748B]"
                      }`}
                    />
                  </Button>

                  <Button
                    type="button"
                    size="sm"
                    variant="ghost"
                    onClick={() => handleToggleField(item, "isFeatured")}
                    title={item.isFeatured ? "Unfeature" : "Feature"}
                  >
                    <Sparkles
                      className={`h-3.5 w-3.5 ${
                        item.isFeatured ? "text-[#FF6B00]" : "text-[#64748B]"
                      }`}
                    />
                  </Button>

                  <Button
                    type="button"
                    size="sm"
                    variant="ghost"
                    onClick={() => handleCopyUrl(item.url)}
                    title="Copy destination URL"
                  >
                    <Copy className="h-3.5 w-3.5" />
                  </Button>

                  <a
                    href={item.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex h-8 w-8 items-center justify-center rounded-xl text-[#475569] hover:bg-[#F8FAFC] hover:text-[#FF6B00]"
                    title="Open destination URL"
                  >
                    <ExternalLink className="h-3.5 w-3.5" />
                  </a>

                  <Button
                    type="button"
                    size="sm"
                    variant="ghost"
                    onClick={() => handleDuplicate(item)}
                    title="Duplicate link"
                  >
                    <Files className="h-3.5 w-3.5" />
                  </Button>

                  <Button
                    type="button"
                    size="sm"
                    variant="outline"
                    onClick={() => openEditModal(item)}
                  >
                    <Edit3 className="h-3.5 w-3.5" />
                    Edit
                  </Button>

                  <Button
                    type="button"
                    size="sm"
                    variant="ghost"
                    onClick={() => setDeleteTarget(item)}
                    title="Delete link"
                  >
                    <Trash2 className="h-3.5 w-3.5 text-[#DC2626]" />
                  </Button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Add / Edit Modal */}
      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editingLink ? "Edit Link" : "Add New Link"}
        description="Required: Title and Destination URL. Everything else is optional."
      >
        <form onSubmit={handleSave} className="space-y-4">
          <div>
            <Label htmlFor="link-title">Link Title *</Label>
            <Input
              id="link-title"
              required
              value={form.title}
              onChange={(e) => setForm((f) => ({ ...f, title: e.target.value }))}
              placeholder="e.g. Indian Army Internship"
            />
          </div>

          <div>
            <Label htmlFor="link-url">Destination URL *</Label>
            <Input
              id="link-url"
              type="url"
              required
              value={form.url}
              onChange={(e) => setForm((f) => ({ ...f, url: e.target.value }))}
              placeholder="https://joinindianarmy.nic.in/"
            />
          </div>

          <div>
            <Label htmlFor="link-desc">Short Description (Optional)</Label>
            <Textarea
              id="link-desc"
              rows={2}
              value={form.description}
              onChange={(e) => setForm((f) => ({ ...f, description: e.target.value }))}
              placeholder="Short summary for visitors..."
            />
          </div>

          <div>
            <Label htmlFor="link-btn">Custom Button Label (Optional)</Label>
            <Input
              id="link-btn"
              value={form.buttonLabel}
              onChange={(e) => setForm((f) => ({ ...f, buttonLabel: e.target.value }))}
              placeholder="e.g. Apply Now or Open Link"
            />
          </div>

          <ImageUploader
            label="Thumbnail / Company Logo (Optional)"
            value={form.thumbnail}
            onChange={(thumbnail) => setForm((f) => ({ ...f, thumbnail }))}
            folder="thumbnails"
            aspect="square"
            fallbackText={form.title || "LN"}
          />

          <div className="flex flex-wrap gap-4 pt-1">
            <label className="inline-flex items-center gap-2 text-sm text-[#0F172A]">
              <input
                type="checkbox"
                checked={form.isActive}
                onChange={(e) => setForm((f) => ({ ...f, isActive: e.target.checked }))}
                className="h-4 w-4 accent-[#FF6B00]"
              />
              Active (visible)
            </label>

            <label className="inline-flex items-center gap-2 text-sm text-[#0F172A]">
              <input
                type="checkbox"
                checked={form.isFeatured}
                onChange={(e) =>
                  setForm((f) => ({ ...f, isFeatured: e.target.checked }))
                }
                className="h-4 w-4 accent-[#FF6B00]"
              />
              Featured
            </label>

            <label className="inline-flex items-center gap-2 text-sm text-[#0F172A]">
              <input
                type="checkbox"
                checked={form.isPinned}
                onChange={(e) => setForm((f) => ({ ...f, isPinned: e.target.checked }))}
                className="h-4 w-4 accent-[#FF6B00]"
              />
              Pinned to Top
            </label>
          </div>

          <div className="flex justify-end gap-2 pt-2">
            <Button type="button" variant="outline" onClick={() => setModalOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" disabled={saving}>
              {saving ? "Saving..." : editingLink ? "Save Changes" : "Publish Link"}
            </Button>
          </div>
        </form>
      </Modal>

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        onConfirm={handleDelete}
        loading={deleting}
        title="Delete Link"
        message={`Permanently delete "${deleteTarget?.title}"? This action cannot be undone.`}
        confirmLabel="Delete Link"
      />
    </div>
  );
}
