/**
 * ============================================================================
 * WIDGET: IMAGE UPLOAD & URL SLOT
 * ============================================================================
 * Lets customers upload a photo from their device (compressed automatically for
 * Firestore) or paste an HTTPS image URL, with instant thumbnail preview.
 */

import { useRef, useState, type ChangeEvent } from 'react';
import { RotateCcw, Upload } from 'lucide-react';
import type { TemplateImageSlot } from '../../types/invitation';
import { compressImageToDataUrl, isValidImageUrl } from '../../utils/imageHelper';

interface ImageUploadFieldProps {
  slot: TemplateImageSlot;
  value: string;
  onChange: (key: string, nextValue: string) => void;
}

export function ImageUploadField({ slot, value, onChange }: ImageUploadFieldProps) {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [uploading, setUploading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  async function handleFileSelect(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    if (!file) return;

    setUploading(true);
    setErrorMsg(null);
    try {
      const compressed = await compressImageToDataUrl(file);
      onChange(slot.key, compressed);
    } catch (error) {
      setErrorMsg(error instanceof Error ? error.message : 'Unable to process image.');
    } finally {
      setUploading(false);
      if (fileInputRef.current) {
        fileInputRef.current.value = '';
      }
    }
  }

  function handleUrlInput(nextUrl: string) {
    setErrorMsg(null);
    if (!nextUrl.trim()) {
      onChange(slot.key, slot.defaultUrl);
      return;
    }
    if (!isValidImageUrl(nextUrl)) {
      setErrorMsg('Enter an https:// image URL or upload a photo file.');
    }
    onChange(slot.key, nextUrl);
  }

  return (
    <div className="border border-[var(--border-hairline)] bg-[#FAF7F2] p-4">
      <div className="flex items-start justify-between gap-3">
        <div>
          <label className="block text-sm font-medium text-[#1C1917]">{slot.label}</label>
          <span className="text-xs text-[#6B635B]">{slot.aspectHint}</span>
        </div>
        {value !== slot.defaultUrl && (
          <button
            type="button"
            onClick={() => {
              setErrorMsg(null);
              onChange(slot.key, slot.defaultUrl);
            }}
            className="flex items-center gap-1 text-xs font-medium text-[#6B635B] hover:text-[#1C1917] cursor-pointer whitespace-nowrap shrink-0"
          >
            <RotateCcw className="h-3 w-3" />
            Reset
          </button>
        )}
      </div>

      <div className="mt-3 flex items-center gap-4">
        <img
          src={value || slot.defaultUrl}
          alt={slot.label}
          referrerPolicy="no-referrer"
          className="h-16 w-20 shrink-0 border border-[var(--border-hairline)] object-cover bg-white"
        />

        <div className="flex-1 space-y-2">
          <input
            ref={fileInputRef}
            type="file"
            accept="image/png,image/jpeg,image/webp"
            onChange={(e) => void handleFileSelect(e)}
            className="hidden"
          />

          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            disabled={uploading}
            className="inline-flex items-center gap-2 rounded-md border border-[var(--border-hairline)] bg-white px-3 py-1.5 text-xs font-semibold text-[#1C1917] transition-colors hover:border-[#9A6E2B] cursor-pointer whitespace-nowrap shrink-0"
          >
            <Upload className="h-3.5 w-3.5 text-[#9A6E2B]" />
            {uploading ? 'Compressing...' : 'Upload Photo'}
          </button>

          <input
            type="url"
            value={value.startsWith('data:') ? '' : value}
            onChange={(e) => handleUrlInput(e.target.value)}
            placeholder="Or paste an https:// image URL"
            className="w-full border border-[var(--border-hairline)] bg-white px-3 py-1.5 text-xs text-[#1C1917] placeholder:text-[#9C948B] focus:border-[#9A6E2B] focus:outline-none"
          />
        </div>
      </div>

      {errorMsg && <p className="mt-2 text-xs text-red-700">{errorMsg}</p>}
    </div>
  );
}
