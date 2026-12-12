"use client";

import React, { useRef, useState } from "react";
import { Upload, X, Loader2, AlertCircle, Film, ImageIcon } from "lucide-react";

interface CloudinaryUploaderProps {
  label: string;
  accept?: string;
  multiple?: boolean;
  value: string[];
  onChange: (urls: string[]) => void;
}

export default function CloudinaryUploader({
  label,
  accept = "image/*",
  multiple = false,
  value,
  onChange,
}: CloudinaryUploaderProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [dragging, setDragging] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [progress, setProgress] = useState(0);
  const [error, setError] = useState("");

  const cloudName = process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME ?? "";
  const uploadPreset =
    process.env.NEXT_PUBLIC_CLOUDINARY_UPLOAD_PRESET || "nexo_unsigned";

  const isConfigured = Boolean(cloudName && !cloudName.includes("mock-"));

  const uploadSingleFile = (file: File): Promise<string> => {
    return new Promise((resolve, reject) => {
      const formData = new FormData();
      formData.append("file", file);
      formData.append("upload_preset", uploadPreset);

      const xhr = new XMLHttpRequest();
      xhr.open(
        "POST",
        `https://api.cloudinary.com/v1_1/${cloudName}/auto/upload`
      );

      xhr.upload.onprogress = (e) => {
        if (e.lengthComputable) {
          setProgress(Math.round((e.loaded / e.total) * 100));
        }
      };

      xhr.onload = () => {
        if (xhr.status >= 200 && xhr.status < 300) {
          try {
            const json = JSON.parse(xhr.responseText);
            if (json.secure_url) {
              resolve(json.secure_url as string);
              return;
            }
          } catch {
            // fall through
          }
        }
        reject(new Error("Cloudinary upload failed"));
      };

      xhr.onerror = () => reject(new Error("Network error during upload"));
      xhr.send(formData);
    });
  };

  const handleFiles = async (fileList: FileList | null) => {
    if (!fileList || fileList.length === 0) return;
    if (!isConfigured) {
      setError(
        "Cloudinary is not configured. Set NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME and NEXT_PUBLIC_CLOUDINARY_UPLOAD_PRESET in .env.local."
      );
      return;
    }

    setError("");
    setUploading(true);
    setProgress(0);

    try {
      const files = multiple ? Array.from(fileList) : [fileList[0]];
      const uploaded: string[] = [];
      for (const file of files) {
        const url = await uploadSingleFile(file);
        uploaded.push(url);
      }
      onChange(multiple ? [...value, ...uploaded] : uploaded);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Upload failed");
    } finally {
      setUploading(false);
      setProgress(0);
    }
  };

  const removeUrl = (idx: number) => {
    onChange(value.filter((_, i) => i !== idx));
  };

  const isVideo = (url: string) =>
    /\.(mp4|webm|mov|m4v)(\?|$)/i.test(url) || url.includes("/video/upload/");

  return (
    <div className="space-y-2">
      <label className="block text-xs font-medium text-white/75">{label}</label>

      <div
        onDragOver={(e) => {
          e.preventDefault();
          setDragging(true);
        }}
        onDragLeave={() => setDragging(false)}
        onDrop={(e) => {
          e.preventDefault();
          setDragging(false);
          void handleFiles(e.dataTransfer.files);
        }}
        onClick={() => inputRef.current?.click()}
        className={`rounded-lg border border-dashed p-4 text-center cursor-pointer transition-colors ${
          dragging
            ? "border-[#EAB308] bg-[#EAB308]/10"
            : "border-white/15 bg-[#060D1A] hover:border-[#EAB308]/50"
        }`}
      >
        <input
          ref={inputRef}
          type="file"
          accept={accept}
          multiple={multiple}
          onChange={(e) => void handleFiles(e.target.files)}
          className="hidden"
        />

        {uploading ? (
          <div className="space-y-2 py-1">
            <div className="flex items-center justify-center gap-2 text-xs text-[#EAB308]">
              <Loader2 size={15} className="animate-spin" />
              <span className="tabular-nums">Uploading... {progress}%</span>
            </div>
            <div className="w-full h-1.5 bg-white/10 rounded-full overflow-hidden">
              <div
                className="h-full bg-[#EAB308] transition-all duration-150"
                style={{ width: `${progress}%` }}
              />
            </div>
          </div>
        ) : (
          <div className="flex items-center justify-center gap-2 text-xs text-white/65 py-1">
            <Upload size={15} className="text-[#EAB308]" />
            <span>
              Drag & drop or click to upload{" "}
              {multiple ? "(multiple allowed)" : ""}
            </span>
          </div>
        )}
      </div>

      {error && (
        <div className="flex items-center gap-1.5 text-xs text-amber-300 bg-amber-500/10 border border-amber-500/30 rounded-lg px-3 py-2">
          <AlertCircle size={14} className="shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {value.length > 0 && (
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 pt-1">
          {value.map((url, idx) => (
            <div
              key={`${url}-${idx}`}
              className="relative group rounded-lg border border-white/10 bg-[#060D1A] overflow-hidden aspect-video flex items-center justify-center"
            >
              {isVideo(url) ? (
                <div className="flex flex-col items-center gap-1 text-[10px] text-white/70 p-2">
                  <Film size={18} className="text-[#EAB308]" />
                  <span className="truncate max-w-full">Video Ready</span>
                </div>
              ) : (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={url}
                  alt="Uploaded preview"
                  className="w-full h-full object-cover"
                />
              )}
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  removeUrl(idx);
                }}
                aria-label="Remove media"
                className="absolute top-1 right-1 w-6 h-6 rounded-md bg-[#060D1A]/85 text-white hover:text-[#EAB308] flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity cursor-pointer"
              >
                <X size={13} />
              </button>
              <span className="sr-only">
                <ImageIcon size={12} />
              </span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
