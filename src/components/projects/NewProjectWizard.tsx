'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  AlertCircle,
  ArrowRight,
  Check,
  ImagePlus,
  Loader2,
  Lock,
  Pencil,
  Plus,
  Sparkles,
  X,
} from 'lucide-react';
import { Button, buttonVariants } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import {
  buildSeedSteps,
  CATEGORY_OPTIONS,
  LIFECYCLE_OPTIONS,
  MODE_OPTIONS,
  TECH_STACK_PRESETS,
} from '@/lib/sdlc/phases';
import { createClient } from '@/lib/supabase/client';
import { toProjectAssetUri } from '@/lib/supabase/storage';
import { cn } from '@/lib/utils';
import { MATTE_BANNER } from '@/lib/ui/tones';
import type { LifecycleModel, ProjectMode, SoftwareCategory } from '@/types/database';

interface NewProjectWizardProps {
  userId: string;
}

export function NewProjectWizard({ userId }: NewProjectWizardProps) {
  const router = useRouter();
  const [name, setName] = useState('');
  const [tagline, setTagline] = useState('');
  const [mode, setMode] = useState<ProjectMode>('solo');
  const [softwareCategory, setSoftwareCategory] = useState<SoftwareCategory>('saas');
  const [lifecycleModel, setLifecycleModel] = useState<LifecycleModel>('agile');
  const [techStack, setTechStack] = useState<string[]>(['Next.js', 'TypeScript', 'Supabase']);
  const [customTech, setCustomTech] = useState('');
  const [problemStatement, setProblemStatement] = useState('');
  const [targetAudience, setTargetAudience] = useState('');

  const [logoFile, setLogoFile] = useState<File | null>(null);
  const [logoPreview, setLogoPreview] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!logoPreview) return;
    return () => {
      URL.revokeObjectURL(logoPreview);
    };
  }, [logoPreview]);

  function handleLogoSelect(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    if (file.size > 5 * 1024 * 1024) {
      setError('Logo must be 5 MB or less.');
      return;
    }
    setError(null);
    setLogoFile(file);
    setLogoPreview(URL.createObjectURL(file));
  }

  function clearLogo() {
    setLogoFile(null);
    setLogoPreview(null);
  }

  function togglePresetTech(tag: string) {
    setTechStack((prev) =>
      prev.includes(tag) ? prev.filter((item) => item !== tag) : [...prev, tag]
    );
  }

  function addCustomTech() {
    const trimmed = customTech.trim();
    if (!trimmed) return;
    if (!techStack.some((t) => t.toLowerCase() === trimmed.toLowerCase())) {
      setTechStack((prev) => [...prev, trimmed]);
    }
    setCustomTech('');
  }

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError(null);

    if (!name.trim()) {
      setError('Project name is required.');
      return;
    }

    setSubmitting(true);
    try {
      const supabase = createClient();
      let uploadedLogoUrl: string | null = null;

      if (logoFile) {
        const sanitizedName = logoFile.name.replace(/[^a-zA-Z0-9._-]/g, '_');
        const storagePath = `${userId}/logos/${Date.now()}-${sanitizedName}`;
        const { error: uploadError } = await supabase.storage
          .from('project-assets')
          .upload(storagePath, logoFile, {
            upsert: true,
            contentType: logoFile.type || undefined,
          });

        if (uploadError) {
          setError(`Logo upload failed: ${uploadError.message}`);
          setSubmitting(false);
          return;
        }

        uploadedLogoUrl = toProjectAssetUri(storagePath);
      }

      const initialPhase =
        problemStatement.trim() && targetAudience.trim() ? 1 : 0;

      const { data: createdProject, error: projectError } = await supabase
        .from('projects')
        .insert({
          user_id: userId,
          name: name.trim(),
          tagline: tagline.trim(),
          logo_url: uploadedLogoUrl,
          mode,
          lifecycle_model: lifecycleModel,
          software_category: softwareCategory,
          tech_stack: techStack,
          current_phase: initialPhase,
          quality_compass: { isoAttributes: {}, ethicsChecks: {} },
        })
        .select('id')
        .single();

      if (projectError || !createdProject) {
        setError(projectError?.message ?? 'Failed to create project.');
        setSubmitting(false);
        return;
      }

      const seedRows = buildSeedSteps(createdProject.id, {
        tagline,
        problemStatement,
        targetAudience,
        hasLogo: Boolean(uploadedLogoUrl),
      });

      const { error: stepsError } = await supabase
        .from('project_steps')
        .insert(seedRows);

      if (stepsError) {
        setError(stepsError.message);
        setSubmitting(false);
        return;
      }

      router.push(`/projects/${createdProject.id}`);
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not create project.');
      setSubmitting(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-8">
      <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <span className="inline-flex rounded-full border border-[var(--border-default)] bg-[var(--bg-subtle)] px-2.5 py-0.5 font-mono text-[11px] font-medium text-[var(--text-secondary)]">
            P0 · Setup
          </span>
          <h1 className="mt-2 text-[32px] leading-[40px] font-bold tracking-[-0.02em] text-[var(--text-primary)]">
            New Project
          </h1>
        </div>
      </div>

      {error && (
        <div className={cn('flex items-start gap-2.5 rounded-[16px] p-4 text-sm', MATTE_BANNER.error)}>
          <AlertCircle className="mt-0.5 size-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {/* Section 1: Project Identity */}
      <section className="rounded-[16px] border border-[var(--border-default)] bg-[var(--bg-surface)] p-[24px]">
        <div className="mb-4">
          <h2 className="text-[16px] font-semibold text-[var(--text-primary)]">1. Identity</h2>
        </div>

        <div className="grid gap-6 md:grid-cols-[1fr_auto]">
          <div className="space-y-4">
            <div className="space-y-1.5">
              <Label htmlFor="project-name" className="text-[12px] font-medium text-[var(--text-secondary)]">
                Project Name <span className="text-[var(--status-danger)]">*</span>
              </Label>
              <Input
                id="project-name"
                required
                placeholder="e.g., DevTrack"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="scroll-mt-24"
              />
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="project-tagline" className="text-[12px] font-medium text-[var(--text-secondary)]">
                Tagline
              </Label>
              <Input
                id="project-tagline"
                placeholder="One-line summary"
                value={tagline}
                onChange={(e) => setTagline(e.target.value)}
                className="scroll-mt-24"
              />
            </div>
          </div>

          <div className="flex flex-col items-start gap-2">
            <Label className="text-[12px] font-medium text-[var(--text-secondary)]">Logo (optional)</Label>
            <div className="flex items-center gap-3">
              {logoPreview ? (
                <div className="flex items-center gap-3">
                  <div className="relative">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={logoPreview}
                      alt="Project logo preview"
                      className="size-20 rounded-[12px] border border-[var(--border-default)] bg-[var(--bg-subtle)] object-cover"
                    />
                    <button
                      type="button"
                      onClick={clearLogo}
                      aria-label="Remove logo"
                      className="absolute -top-2 -right-2 flex size-6 cursor-pointer items-center justify-center rounded-full border border-[var(--border-default)] bg-[var(--bg-surface)] text-[var(--text-primary)] hover:bg-[var(--bg-subtle)]"
                    >
                      <X className="size-3" />
                    </button>
                  </div>
                  <label className="inline-flex h-8 cursor-pointer items-center gap-1.5 rounded-full border border-[var(--border-default)] bg-[var(--bg-surface)] px-3 text-xs font-semibold text-[var(--text-primary)] transition-colors hover:bg-[var(--bg-subtle)]">
                    <Pencil className="size-3" />
                    <span>Edit logo</span>
                    <input
                      type="file"
                      accept="image/png,image/jpeg,image/webp,image/svg+xml"
                      onChange={handleLogoSelect}
                      className="sr-only"
                    />
                  </label>
                </div>
              ) : (
                <label className="flex size-20 cursor-pointer flex-col items-center justify-center rounded-[12px] border border-dashed border-[var(--border-default)] bg-[var(--bg-subtle)] text-[var(--text-secondary)] transition-colors hover:border-[var(--text-primary)] hover:text-[var(--text-primary)]">
                  <ImagePlus className="size-5" />
                  <span className="mt-1 text-[10px] font-medium">Upload</span>
                  <input
                    type="file"
                    accept="image/png,image/jpeg,image/webp,image/svg+xml"
                    onChange={handleLogoSelect}
                    className="sr-only"
                  />
                </label>
              )}
            </div>
            <p className="text-[11px] text-[var(--text-secondary)]">PNG, JPG, WebP, SVG · max 5 MB</p>
          </div>
        </div>
      </section>

      {/* Section 2: Gating Mode */}
      <section className="rounded-[16px] border border-[var(--border-default)] bg-[var(--bg-surface)] p-[24px]">
        <div className="mb-4">
          <h2 className="text-[16px] font-semibold text-[var(--text-primary)]">2. Gating Mode</h2>
        </div>

        <div className="grid gap-4 md:grid-cols-2">
          {MODE_OPTIONS.map((option) => {
            const selected = mode === option.value;
            return (
              <button
                key={option.value}
                type="button"
                onClick={() => setMode(option.value)}
                className={cn(
                  'flex flex-col items-start rounded-[12px] border p-4 text-left transition-all',
                  selected
                    ? 'border-[var(--accent-primary)] bg-[var(--bg-subtle)] ring-1 ring-[var(--accent-primary)]'
                    : 'border-[var(--border-default)] bg-[var(--bg-surface)] hover:bg-[var(--bg-subtle)]/50'
                )}
              >
                <div className="flex w-full items-center justify-between">
                  <span className="inline-flex items-center gap-1.5 text-[14px] font-semibold text-[var(--text-primary)]">
                    {option.value === 'full_se' ? (
                      <Lock className="size-4 text-[var(--text-primary)]" />
                    ) : (
                      <Sparkles className="size-4 text-[var(--text-primary)]" />
                    )}
                    {option.title}
                  </span>
                  <span
                    className={cn(
                      'rounded-full border px-2.5 py-0.5 text-[11px] font-medium',
                      selected
                        ? 'border-transparent bg-[var(--accent-primary)] text-[var(--accent-on-primary)]'
                        : 'border-[var(--border-default)] bg-[var(--bg-subtle)] text-[var(--text-secondary)]'
                    )}
                  >
                    {option.badge}
                  </span>
                </div>
                <p className="mt-2 text-[12px] leading-relaxed text-[var(--text-secondary)]">
                  {option.description}
                </p>
                <ul className="mt-3 space-y-1.5">
                  {option.highlights.map((item) => (
                    <li
                      key={item}
                      className="flex items-start gap-1.5 text-[12px] text-[var(--text-primary)]"
                    >
                      <Check className="mt-0.5 size-3.5 shrink-0 text-[var(--status-success)]" />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </button>
            );
          })}
        </div>
      </section>

      {/* Section 3: Classification & Tech Stack */}
      <section className="rounded-[16px] border border-[var(--border-default)] bg-[var(--bg-surface)] p-[24px]">
        <div className="mb-4">
          <h2 className="text-[16px] font-semibold text-[var(--text-primary)]">
            3. Stack &amp; Model
          </h2>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div className="space-y-1.5">
            <Label className="text-[12px] font-medium text-[var(--text-secondary)]">Software Category</Label>
            <Select
              value={softwareCategory}
              items={CATEGORY_OPTIONS.map((opt) => ({
                value: opt.value,
                label: opt.label,
              }))}
              onValueChange={(val) => {
                if (val) setSoftwareCategory(val as SoftwareCategory);
              }}
            >
              <SelectTrigger className="h-10 w-full">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {CATEGORY_OPTIONS.map((opt) => (
                  <SelectItem key={opt.value} value={opt.value}>
                    {opt.label} — {opt.hint}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-1.5">
            <Label className="text-[12px] font-medium text-[var(--text-secondary)]">Lifecycle Model</Label>
            <Select
              value={lifecycleModel}
              items={LIFECYCLE_OPTIONS.map((opt) => ({
                value: opt.value,
                label: opt.label,
              }))}
              onValueChange={(val) => {
                if (val) setLifecycleModel(val as LifecycleModel);
              }}
            >
              <SelectTrigger className="h-10 w-full">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {LIFECYCLE_OPTIONS.map((opt) => (
                  <SelectItem key={opt.value} value={opt.value}>
                    {opt.label} — {opt.hint}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </div>

        <div className="mt-5 space-y-2.5">
          <Label className="text-[12px] font-medium text-[var(--text-secondary)]">Tech Stack Tags</Label>

          <div className="flex flex-wrap gap-1.5">
            {TECH_STACK_PRESETS.map((tag) => {
              const active = techStack.includes(tag);
              return (
                <button
                  key={tag}
                  type="button"
                  onClick={() => togglePresetTech(tag)}
                  className={cn(
                    'rounded-full border px-3 py-1 font-mono text-[12px] transition-colors',
                    active
                      ? 'border-transparent bg-[var(--accent-primary)] text-[var(--accent-on-primary)]'
                      : 'border-[var(--border-default)] bg-[var(--bg-subtle)] text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                  )}
                >
                  {tag}
                </button>
              );
            })}
          </div>

          <div className="flex gap-2 pt-1">
            <Input
              placeholder="Add tech (e.g., Stripe, GraphQL)"
              value={customTech}
              onChange={(e) => setCustomTech(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter') {
                  e.preventDefault();
                  addCustomTech();
                }
              }}
              className="scroll-mt-24"
            />
            <Button
              type="button"
              variant="outline"
              onClick={addCustomTech}
              className="h-10 px-4"
            >
              <Plus className="size-4" />
              Add
            </Button>
          </div>

          {techStack.length > 0 && (
            <div className="flex flex-wrap gap-1.5 pt-1">
              {techStack.map((tag) => (
                <span
                  key={tag}
                  className="inline-flex items-center gap-1.5 rounded-full border border-[var(--border-default)] bg-[var(--bg-subtle)] px-2.5 py-0.5 font-mono text-[11px] text-[var(--text-primary)]"
                >
                  {tag}
                  <button
                    type="button"
                    onClick={() => togglePresetTech(tag)}
                    aria-label={`Remove ${tag}`}
                    className="text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
                  >
                    <X className="size-3" />
                  </button>
                </span>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* Section 4: Optional Quick-Start Problem & Audience */}
      <section className="rounded-[16px] border border-[var(--border-default)] bg-[var(--bg-surface)] p-[24px]">
        <div className="mb-4">
          <h2 className="text-[16px] font-semibold text-[var(--text-primary)]">
            4. Problem &amp; Audience{' '}
            <span className="text-[12px] font-normal text-[var(--text-secondary)]">
              (Optional · pre-fills P0.2)
            </span>
          </h2>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div className="space-y-1.5">
            <Label htmlFor="problem-statement" className="text-[12px] font-medium text-[var(--text-secondary)]">
              Problem
            </Label>
            <Textarea
              id="problem-statement"
              rows={3}
              placeholder="What problem does this solve?"
              value={problemStatement}
              onChange={(e) => setProblemStatement(e.target.value)}
              className="scroll-mt-24"
            />
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="target-audience" className="text-[12px] font-medium text-[var(--text-secondary)]">
              Target Audience
            </Label>
            <Textarea
              id="target-audience"
              rows={3}
              placeholder="Who will use it?"
              value={targetAudience}
              onChange={(e) => setTargetAudience(e.target.value)}
              className="scroll-mt-24"
            />
          </div>
        </div>
      </section>

      <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[var(--border-default)] pt-5">
        <Link
          href="/dashboard"
          className={cn(
            buttonVariants({ variant: 'outline', size: 'lg' }),
            'h-[40px] px-[18px]'
          )}
        >
          Cancel
        </Link>

        <Button
          type="submit"
          disabled={submitting}
          className="h-[40px] px-[18px]"
        >
          {submitting ? (
            <>
              <Loader2 className="size-4 animate-spin" />
              Creating...
            </>
          ) : (
            <>
              Create Project
              <ArrowRight className="size-4" />
            </>
          )}
        </Button>
      </div>
    </form>
  );
}
