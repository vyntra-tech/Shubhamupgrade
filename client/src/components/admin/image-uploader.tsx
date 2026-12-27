import React, { useEffect, useRef, useState } from "react";
import { Crop, Image as ImageIcon, Trash2, Upload } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Modal } from "@/components/ui/dialog";
import { SmartImage } from "@/components/shared/smart-image";
import { useToast } from "@/components/ui/toast-context";
import { adminService, type UploadFolder } from "@/services/admin.service";
import type { ImageAssetDTO } from "@/types";

interface ImageUploaderProps {
  label: string;
  value: ImageAssetDTO;
  onChange: (asset: ImageAssetDTO) => void;
  folder?: UploadFolder;
  aspect?: "square" | "banner" | "free";
  shape?: "circle" | "rounded";
  fallbackText?: string;
  helperText?: string;
}

const ALLOWED_TYPES = new Set(["image/jpeg", "image/png", "image/webp"]);
const MAX_BYTES = 5 * 1024 * 1024;

export function ImageUploader({
  label,
  value,
  onChange,
  folder = "general",
  aspect = "free",
  shape = "rounded",
  fallbackText = "SU",
  helperText = "JPEG, PNG or WebP up to 5 MB",
}: ImageUploaderProps) {
  const inputRef = useRef<HTMLInputElement | null>(null);
  const [dragging, setDragging] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [progress, setProgress] = useState(0);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  // Cropper modal state
  const [cropFile, setCropFile] = useState<File | null>(null);
  const [cropPreviewUrl, setCropPreviewUrl] = useState<string>("");
  const [naturalDims, setNaturalDims] = useState<{ w: number; h: number }>({ w: 0, h: 0 });
  const [zoom, setZoom] = useState(1);
  const [offsetX, setOffsetX] = useState(0);
  const [offsetY, setOffsetY] = useState(0);

  const toast = useToast();

  useEffect(() => {
    return () => {
      if (cropPreviewUrl) URL.revokeObjectURL(cropPreviewUrl);
    };
  }, [cropPreviewUrl]);

  const validateAndBegin = (file: File) => {
    setErrorMsg(null);
    if (!ALLOWED_TYPES.has(file.type)) {
      const msg = "Invalid file type. Allowed formats: JPEG, PNG, and WebP.";
      setErrorMsg(msg);
      toast.error(msg);
      return;
    }
    if (file.size <= 0 || file.size > MAX_BYTES) {
      const msg = "File size must be under 5 MB.";
      setErrorMsg(msg);
      toast.error(msg);
      return;
    }

    if (aspect === "free") {
      void uploadDirect(file);
      return;
    }

    const objectUrl = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => {
      setNaturalDims({ w: img.naturalWidth || 800, h: img.naturalHeight || 800 });
      setZoom(1);
      setOffsetX(0);
      setOffsetY(0);
      setCropPreviewUrl(objectUrl);
      setCropFile(file);
    };
    img.onerror = () => {
      URL.revokeObjectURL(objectUrl);
      void uploadDirect(file);
    };
    img.src = objectUrl;
  };

  const uploadDirect = async (file: File) => {
    setUploading(true);
    setProgress(5);
    setErrorMsg(null);
    try {
      const data = await adminService.uploadImage(file, folder, setProgress);
      const oldId = value.publicId;
      onChange({
        url: data.url || data.secureUrl,
        publicId: data.fileId || data.publicId,
      });
      if (oldId && /^[a-f0-9]{24}$/i.test(oldId)) {
        adminService.deleteImage(oldId).catch(() => undefined);
      }
      toast.success("Image uploaded successfully.");
    } catch (err) {
      const msg = err instanceof Error ? err.message : "Image upload failed.";
      setErrorMsg(msg);
      toast.error(msg);
    } finally {
      setUploading(false);
      setProgress(0);
      if (inputRef.current) inputRef.current.value = "";
    }
  };

  const handleApplyCrop = async () => {
    if (!cropFile || !cropPreviewUrl) return;
    try {
      const img = new Image();
      img.src = cropPreviewUrl;
      await new Promise<void>((resolve, reject) => {
        img.onload = () => resolve();
        img.onerror = () => reject(new Error("Failed to read image for cropping"));
      });

      const targetW = aspect === "banner" ? 1200 : 600;
      const targetH = aspect === "banner" ? 400 : 600;

      const canvas = document.createElement("canvas");
      canvas.width = targetW;
      canvas.height = targetH;
      const ctx = canvas.getContext("2d");
      if (!ctx) {
        await uploadDirect(cropFile);
        closeCropModal();
        return;
      }

      const targetRatio = targetW / targetH;
      const imgRatio = img.naturalWidth / img.naturalHeight;

      let baseDrawW: number;
      let baseDrawH: number;
      if (imgRatio > targetRatio) {
        baseDrawH = targetH;
        baseDrawW = targetH * imgRatio;
      } else {
        baseDrawW = targetW;
        baseDrawH = targetW / imgRatio;
      }

      const drawW = baseDrawW * zoom;
      const drawH = baseDrawH * zoom;
      const maxShiftX = Math.max(0, (drawW - targetW) / 2);
      const maxShiftY = Math.max(0, (drawH - targetH) / 2);

      const dx = (targetW - drawW) / 2 + (offsetX / 100) * maxShiftX;
      const dy = (targetH - drawH) / 2 + (offsetY / 100) * maxShiftY;

      ctx.drawImage(img, dx, dy, drawW, drawH);

      const outType = cropFile.type === "image/png" ? "image/png" : "image/webp";
      const blob = await new Promise<Blob | null>((resolve) =>
        canvas.toBlob(resolve, outType, 0.9)
      );
      if (!blob) {
        await uploadDirect(cropFile);
        closeCropModal();
        return;
      }

      const croppedFile = new File([blob], cropFile.name, { type: outType });
      closeCropModal();
      await uploadDirect(croppedFile);
    } catch {
      await uploadDirect(cropFile);
      closeCropModal();
    }
  };

  const closeCropModal = () => {
    if (cropPreviewUrl) URL.revokeObjectURL(cropPreviewUrl);
    setCropPreviewUrl("");
    setCropFile(null);
    if (inputRef.current) inputRef.current.value = "";
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setDragging(false);
    const file = e.dataTransfer.files?.[0];
    if (file) validateAndBegin(file);
  };

  const previewClass =
    shape === "circle"
      ? "h-16 w-16 rounded-full object-cover border border-[#E2E8F0]"
      : aspect === "banner"
      ? "h-16 w-28 rounded-xl object-cover border border-[#E2E8F0]"
      : "h-16 w-16 rounded-xl object-cover border border-[#E2E8F0]";

  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between">
        <span className="text-sm font-medium text-[#0F172A]">{label}</span>
        {value.url && (
          <button
            type="button"
            onClick={() => {
              const oldId = value.publicId;
              onChange({ url: "", publicId: "" });
              if (oldId && /^[a-f0-9]{24}$/i.test(oldId)) {
                adminService.deleteImage(oldId).catch(() => undefined);
              }
            }}
            className="inline-flex items-center gap-1 text-xs font-medium text-[#DC2626] hover:underline"
          >
            <Trash2 className="h-3.5 w-3.5" />
            Remove
          </button>
        )}
      </div>

      <div
        onDragOver={(e) => {
          e.preventDefault();
          setDragging(true);
        }}
        onDragLeave={() => setDragging(false)}
        onDrop={handleDrop}
        className={`flex flex-col sm:flex-row items-start sm:items-center gap-4 rounded-2xl border-2 border-dashed p-3.5 transition-colors ${
          dragging
            ? "border-[#FF6B00] bg-[#FFF0E5]/60"
            : "border-[#E2E8F0] bg-[#F8FAFC]"
        }`}
      >
        <SmartImage
          src={value.url}
          alt={label}
          fallbackText={fallbackText}
          className={previewClass}
          fallbackClassName={shape === "circle" ? "rounded-full" : "rounded-xl"}
        />

        <div className="flex-1 min-w-0 space-y-2 w-full">
          <div className="flex flex-wrap items-center gap-2">
            <input
              ref={inputRef}
              type="file"
              accept="image/jpeg,image/png,image/webp"
              onChange={(e) => {
                const file = e.target.files?.[0];
                if (file) validateAndBegin(file);
              }}
              className="hidden"
            />
            <Button
              type="button"
              size="sm"
              variant="secondary"
              disabled={uploading}
              onClick={() => inputRef.current?.click()}
            >
              <Upload className="h-3.5 w-3.5" />
              {uploading
                ? `Uploading ${progress}%`
                : value.url
                ? "Replace Image"
                : "Upload or Drop Image"}
            </Button>

            <span className="inline-flex items-center gap-1 text-[11px] text-[#64748B]">
              <ImageIcon className="h-3 w-3" />
              {helperText}
            </span>
          </div>

          {uploading && (
            <div className="w-full h-1.5 rounded-full bg-[#E2E8F0] overflow-hidden">
              <div
                className="h-full bg-[#FF6B00] transition-all duration-200"
                style={{ width: `${progress}%` }}
              />
            </div>
          )}

          {errorMsg && <p className="text-xs font-medium text-[#DC2626]">{errorMsg}</p>}
        </div>
      </div>

      <Modal
        open={Boolean(cropFile)}
        onClose={closeCropModal}
        title={`Crop ${label}`}
        description="Adjust zoom and framing before saving to MongoDB."
        maxWidthClass="max-w-md"
      >
        <div className="space-y-4">
          <div
            className={`relative mx-auto overflow-hidden border border-[#E2E8F0] bg-[#F8FAFC] ${
              aspect === "banner"
                ? "w-full aspect-[3/1] rounded-xl"
                : shape === "circle"
                ? "w-56 h-56 rounded-full"
                : "w-56 h-56 rounded-2xl"
            }`}
          >
            {cropPreviewUrl && (
              <img
                src={cropPreviewUrl}
                alt="Crop preview"
                className="h-full w-full object-cover transition-transform"
                style={{
                  transform: `scale(${zoom}) translate(${offsetX / 4}%, ${offsetY / 4}%)`,
                }}
              />
            )}
          </div>

          <div className="space-y-2.5 text-xs">
            <label className="flex items-center justify-between gap-3">
              <span className="font-medium text-[#0F172A]">Zoom ({zoom.toFixed(1)}x)</span>
              <input
                type="range"
                min={1}
                max={2.5}
                step={0.1}
                value={zoom}
                onChange={(e) => setZoom(Number(e.target.value))}
                className="w-48 accent-[#FF6B00]"
              />
            </label>
            <label className="flex items-center justify-between gap-3">
              <span className="font-medium text-[#0F172A]">Horizontal</span>
              <input
                type="range"
                min={-100}
                max={100}
                step={5}
                value={offsetX}
                onChange={(e) => setOffsetX(Number(e.target.value))}
                className="w-48 accent-[#FF6B00]"
              />
            </label>
            <label className="flex items-center justify-between gap-3">
              <span className="font-medium text-[#0F172A]">Vertical</span>
              <input
                type="range"
                min={-100}
                max={100}
                step={5}
                value={offsetY}
                onChange={(e) => setOffsetY(Number(e.target.value))}
                className="w-48 accent-[#FF6B00]"
              />
            </label>
            {naturalDims.w > 0 && (
              <p className="text-[11px] text-[#64748B]">
                Original: {naturalDims.w} × {naturalDims.h}px
              </p>
            )}
          </div>

          <div className="flex justify-end gap-2 pt-2">
            <Button
              type="button"
              variant="outline"
              onClick={() => {
                if (cropFile) {
                  const raw = cropFile;
                  closeCropModal();
                  void uploadDirect(raw);
                }
              }}
            >
              Upload Original
            </Button>
            <Button type="button" onClick={handleApplyCrop}>
              <Crop className="h-4 w-4" />
              Crop & Upload
            </Button>
          </div>
        </div>
      </Modal>
    </div>
  );
}
