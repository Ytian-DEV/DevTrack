'use client';

import { useEffect, useRef, useState } from 'react';
import {
  AlertCircle,
  ImagePlus,
  Loader2,
  Pencil,
  Trash2,
  Upload,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { createClient } from '@/lib/supabase/client';
import {
  extractProjectAssetPath,
  PROJECT_ASSETS_BUCKET,
  toProjectAssetUri,
} from '@/lib/supabase/storage';
import { MATTE_BANNER } from '@/lib/ui/tones';
import { cn } from '@/lib/utils';

const MAX_LOGO_SIZE_BYTES = 5 * 1024 * 1024;
const ALLOWED_MIME_TYPES = new Set([
  'image/png',
  'image/jpeg',
  'image/webp',
  'image/svg+xml',
]);
const ALLOWED_EXTENSIONS = /\.(png|jpe?g|webp|svg)$/i;

interface ProjectLogoModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  projectId: string;
  projectName: string;
  userId: string;
  currentLogoUrl: string | null;
  onLogoUpdated: (nextSignedLogoUrl: string | null) => void;
}

export function ProjectLogoModal({
  open,
  onOpenChange,
  projectId,
  projectName,
  userId,
  currentLogoUrl,
  onLogoUpdated,
}: ProjectLogoModalProps) {
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [saving, setSaving] = useState(false);
  const [removing, setRemoving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const hasCurrentLogo = Boolean(currentLogoUrl);
  const busy = saving || removing;

  useEffect(() => {
    if (!previewUrl) return;
    return () => {
      URL.revokeObjectURL(previewUrl);
    };
  }, [previewUrl]);

  function resetLocalState() {
    setSelectedFile(null);
    setPreviewUrl(null);
    setIsDragging(false);
    setError(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  }

  function handleOpenChange(nextOpen: boolean) {
    if (busy) return;
    if (!nextOpen) {
      resetLocalState();
    }
    onOpenChange(nextOpen);
  }

  function validateAndStageFile(file: File | undefined) {
    if (!file) return;
    setError(null);

    const mimeAllowed = file.type ? ALLOWED_MIME_TYPES.has(file.type) : false;
    const extAllowed = ALLOWED_EXTENSIONS.test(file.name);
    if (!mimeAllowed && !extAllowed) {
      setError('Please choose a PNG, JPG, WebP, or SVG image.');
      return;
    }

    if (file.size > MAX_LOGO_SIZE_BYTES) {
      setError('Logo must be 5 MB or less.');
      return;
    }

    setSelectedFile(file);
    setPreviewUrl(URL.createObjectURL(file));
  }

  function handleFileInputChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    validateAndStageFile(file);
    e.target.value = '';
  }

  function handleDrop(e: React.DragEvent<HTMLDivElement>) {
    e.preventDefault();
    setIsDragging(false);
    if (busy) return;
    const file = e.dataTransfer.files?.[0];
    validateAndStageFile(file);
  }

  async function handleSaveLogo() {
    if (!selectedFile || busy) return;
    setError(null);
    setSaving(true);

    try {
      const supabase = createClient();
      const sanitizedName = selectedFile.name.replace(/[^a-zA-Z0-9._-]/g, '_');
      const storagePath = `${userId}/logos/${Date.now()}-${sanitizedName}`;
      const previousStoragePath = extractProjectAssetPath(currentLogoUrl);

      const { error: uploadError } = await supabase.storage
        .from(PROJECT_ASSETS_BUCKET)
        .upload(storagePath, selectedFile, {
          upsert: true,
          contentType: selectedFile.type || undefined,
        });

      if (uploadError) {
        setError(uploadError.message);
        return;
      }

      const storageUri = toProjectAssetUri(storagePath);
      const { error: updateError } = await supabase
        .from('projects')
        .update({ logo_url: storageUri })
        .eq('id', projectId)
        .eq('user_id', userId);

      if (updateError) {
        // Clean up the newly uploaded file so we don't leave orphaned objects.
        try {
          await supabase.storage.from(PROJECT_ASSETS_BUCKET).remove([storagePath]);
        } catch {
          // Non-blocking cleanup
        }
        setError(updateError.message);
        return;
      }

      const { data: signedData } = await supabase.storage
        .from(PROJECT_ASSETS_BUCKET)
        .createSignedUrl(storagePath, 3600);

      if (previousStoragePath && previousStoragePath !== storagePath) {
        try {
          await supabase.storage.from(PROJECT_ASSETS_BUCKET).remove([previousStoragePath]);
        } catch {
          // Non-blocking old logo cleanup
        }
      }

      const nextDisplayUrl = signedData?.signedUrl ?? null;
      onLogoUpdated(nextDisplayUrl);
      resetLocalState();
      onOpenChange(false);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not upload logo.');
    } finally {
      setSaving(false);
    }
  }

  async function handleRemoveLogo() {
    if (!hasCurrentLogo || busy) return;
    setError(null);
    setRemoving(true);

    try {
      const supabase = createClient();
      const previousStoragePath = extractProjectAssetPath(currentLogoUrl);

      const { error: updateError } = await supabase
        .from('projects')
        .update({ logo_url: null })
        .eq('id', projectId)
        .eq('user_id', userId);

      if (updateError) {
        setError(updateError.message);
        return;
      }

      if (previousStoragePath) {
        try {
          await supabase.storage.from(PROJECT_ASSETS_BUCKET).remove([previousStoragePath]);
        } catch {
          // Non-blocking storage cleanup
        }
      }

      onLogoUpdated(null);
      resetLocalState();
      onOpenChange(false);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not remove logo.');
    } finally {
      setRemoving(false);
    }
  }

  const initials = projectName
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((word) => word[0]?.toUpperCase() ?? '')
    .join('');

  const displayedLogoUrl = previewUrl ?? currentLogoUrl;

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogContent className="p-[24px] sm:max-w-[460px]">
        <DialogHeader>
          <DialogTitle className="text-[20px] leading-[28px] font-bold tracking-[-0.01em] text-[var(--text-primary)]">
            {hasCurrentLogo ? 'Edit Project Logo' : 'Upload Project Logo'}
          </DialogTitle>
          <DialogDescription className="text-[13px] text-[var(--text-secondary)]">
            {hasCurrentLogo
              ? 'Replace or remove the logo shown on your dashboard, workspace header, and report.'
              : 'Add a logo for this project. Shown on your dashboard, workspace header, and report.'}
          </DialogDescription>
        </DialogHeader>

        {error && (
          <div className={cn('flex items-start gap-2 rounded-[12px] p-3 text-xs', MATTE_BANNER.error)}>
            <AlertCircle className="mt-0.5 size-4 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        <div className="space-y-4">
          {/* Preview + Dropzone */}
          <div
            onDragOver={(e) => {
              e.preventDefault();
              if (!busy) setIsDragging(true);
            }}
            onDragLeave={() => setIsDragging(false)}
            onDrop={handleDrop}
            className={cn(
              'flex flex-col items-center gap-4 rounded-[14px] border border-dashed p-5 text-center transition-colors',
              isDragging
                ? 'border-[var(--accent-primary)] bg-[var(--bg-subtle)]'
                : 'border-[var(--border-default)] bg-[var(--bg-subtle)]/40'
            )}
          >
            {displayedLogoUrl ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={displayedLogoUrl}
                alt={`${projectName} logo preview`}
                className="size-24 rounded-[16px] border border-[var(--border-default)] bg-[var(--bg-surface)] object-cover"
              />
            ) : (
              <div className="flex size-24 items-center justify-center rounded-[16px] border border-[var(--border-default)] bg-[var(--bg-surface)] text-[24px] font-bold text-[var(--text-primary)]">
                {initials || 'DT'}
              </div>
            )}

            <div className="space-y-1">
              {selectedFile ? (
                <p className="max-w-[320px] truncate text-xs font-medium text-[var(--text-primary)]">
                  Selected: {selectedFile.name}
                </p>
              ) : (
                <p className="text-xs font-medium text-[var(--text-primary)]">
                  Drag and drop an image here, or choose a file
                </p>
              )}
              <p className="text-[11px] text-[var(--text-secondary)]">
                PNG, JPG, WebP, or SVG · max 5 MB
              </p>
            </div>

            <div className="flex flex-wrap items-center justify-center gap-2">
              <Button
                type="button"
                variant="outline"
                size="sm"
                disabled={busy}
                onClick={() => fileInputRef.current?.click()}
              >
                {selectedFile || hasCurrentLogo ? (
                  <>
                    <Pencil className="size-3.5" />
                    Choose Different Image
                  </>
                ) : (
                  <>
                    <ImagePlus className="size-3.5" />
                    Choose Image
                  </>
                )}
              </Button>

              {selectedFile && (
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  disabled={busy}
                  onClick={() => {
                    setSelectedFile(null);
                    setPreviewUrl(null);
                    setError(null);
                  }}
                >
                  Clear Selection
                </Button>
              )}
            </div>

            <input
              ref={fileInputRef}
              type="file"
              accept="image/png,image/jpeg,image/webp,image/svg+xml"
              onChange={handleFileInputChange}
              disabled={busy}
              className="sr-only"
            />
          </div>

          {/* Actions */}
          <div className="flex flex-wrap items-center justify-between gap-2 border-t border-[var(--border-default)] pt-4">
            <div>
              {hasCurrentLogo && (
                <Button
                  type="button"
                  variant="destructive"
                  size="sm"
                  disabled={busy}
                  onClick={handleRemoveLogo}
                >
                  {removing ? (
                    <>
                      <Loader2 className="size-3.5 animate-spin" />
                      Removing...
                    </>
                  ) : (
                    <>
                      <Trash2 className="size-3.5" />
                      Remove Logo
                    </>
                  )}
                </Button>
              )}
            </div>

            <div className="flex items-center gap-2">
              <Button
                type="button"
                variant="outline"
                size="sm"
                disabled={busy}
                onClick={() => handleOpenChange(false)}
              >
                Cancel
              </Button>
              <Button
                type="button"
                size="sm"
                disabled={!selectedFile || busy}
                onClick={handleSaveLogo}
              >
                {saving ? (
                  <>
                    <Loader2 className="size-3.5 animate-spin" />
                    Uploading...
                  </>
                ) : (
                  <>
                    <Upload className="size-3.5" />
                    {hasCurrentLogo ? 'Save Logo' : 'Upload Logo'}
                  </>
                )}
              </Button>
            </div>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
