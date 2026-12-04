'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  Check,
  ImagePlus,
  Loader2,
  Lock,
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
import { MATTE_BADGE, MATTE_BANNER } from '@/lib/ui/tones';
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

  function handleLogoSelect(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 5 * 1024 * 1024) {
      setError('Logo must be 5 MB or less.');
      return;
    }
    setError(null);
    setLogoFile(file);
    const objectUrl = URL.createObjectURL(file);
    setLogoPreview(objectUrl);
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
          .upload(storagePath, logoFile, { upsert: true });

        if (!uploadError) {
          uploadedLogoUrl = toProjectAssetUri(storagePath);
        }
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
      <div className="flex flex-col gap-3 border-b border-[#E5E5E3] pb-6 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <Link
            href="/dashboard"
            className="inline-flex items-center gap-1.5 text-xs font-medium text-[#6B6B68] hover:text-[#1F1F1F]"
          >
            <ArrowLeft className="size-3.5" />
            Back
          </Link>
          <div className="mt-2 flex items-center gap-2.5">
            <span className={cn('rounded-full border px-2.5 py-0.5 font-mono text-[11px] font-semibold', MATTE_BADGE.slate)}>
              P0 · Setup
            </span>
          </div>
          <h1 className="mt-2 text-2xl font-semibold tracking-tight text-[#1F1F1F]">
            New Project
          </h1>
        </div>
      </div>

      {error && (
        <div className={cn('flex items-start gap-2.5 rounded-xl p-4 text-sm', MATTE_BANNER.error)}>
          <AlertCircle className="mt-0.5 size-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {/* Section 1: Project Identity */}
      <section className="rounded-xl border border-[#E4E4DF] bg-[#FFFFFF] p-6 shadow-[0_1px_2px_rgba(31,31,31,0.04)]">
        <div className="mb-4">
          <h2 className="text-base font-semibold text-[#1F1F1F]">1. Identity</h2>
        </div>

        <div className="grid gap-6 md:grid-cols-[1fr_auto]">
          <div className="space-y-4">
            <div className="space-y-1.5">
              <Label htmlFor="project-name" className="text-xs font-medium text-[#1F1F1F]">
                Project Name <span className="text-red-500">*</span>
              </Label>
              <Input
                id="project-name"
                required
                placeholder="e.g., DevTrack"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="h-9 scroll-mt-24 border-[#E5E5E3]"
              />
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="project-tagline" className="text-xs font-medium text-[#1F1F1F]">
                Tagline
              </Label>
              <Input
                id="project-tagline"
                placeholder="One-line summary"
                value={tagline}
                onChange={(e) => setTagline(e.target.value)}
                className="h-9 scroll-mt-24 border-[#E5E5E3]"
              />
            </div>
          </div>

          <div className="flex flex-col items-start gap-2">
            <Label className="text-xs font-medium text-[#1F1F1F]">Logo (optional)</Label>
            <div className="flex items-center gap-3">
              {logoPreview ? (
                <div className="relative">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={logoPreview}
                    alt="Project logo preview"
                    className="size-20 rounded-xl border border-[#E5E5E3] bg-[#F7F7F5] object-cover"
                  />
                  <button
                    type="button"
                    onClick={clearLogo}
                    aria-label="Remove logo"
                    className="absolute -top-2 -right-2 flex size-5 items-center justify-center rounded-full border border-[#D4D4D0] bg-[#FFFFFF] text-[#1F1F1F] shadow-xs hover:bg-[#EAEAE6] active:bg-[#D8D8D2]"
                  >
                    <X className="size-3" />
                  </button>
                </div>
              ) : (
                <label className="flex size-20 cursor-pointer flex-col items-center justify-center rounded-xl border border-dashed border-[#D1D1CE] bg-[#F7F7F5] text-[#6B6B68] transition-colors hover:border-[#1F1F1F] hover:text-[#1F1F1F]">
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
            <p className="text-[11px] text-[#6B6B68]">PNG, JPG, WebP, SVG · max 5 MB</p>
          </div>
        </div>
      </section>

      {/* Section 2: Gating Mode */}
      <section className="rounded-xl border border-[#E4E4DF] bg-[#FFFFFF] p-6 shadow-[0_1px_2px_rgba(31,31,31,0.04)]">
        <div className="mb-4">
          <h2 className="text-base font-semibold text-[#1F1F1F]">2. Gating Mode</h2>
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
                  'flex flex-col items-start rounded-xl border p-4 text-left transition-all',
                  selected
                    ? 'border-[#1F1F1F] bg-[#F7F7F5] ring-1 ring-[#1F1F1F]'
                    : 'border-[#E5E5E3] bg-[#FFFFFF] hover:border-[#B5B5B0] hover:bg-[#EFEFEC] active:bg-[#E4E4DF]'
                )}
              >
                <div className="flex w-full items-center justify-between">
                  <span className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#1F1F1F]">
                    {option.value === 'full_se' ? (
                      <Lock className="size-4 text-[#5562CE]" />
                    ) : (
                      <Sparkles className="size-4 text-[#1F1F1F]" />
                    )}
                    {option.title}
                  </span>
                  <span
                    className={cn(
                      'rounded-full border px-2 py-0.5 font-mono text-[10px] font-medium',
                      option.value === 'full_se'
                        ? MATTE_BADGE.indigo
                        : 'border-[#E5E5E3] bg-[#FFFFFF] text-[#6B6B68]'
                    )}
                  >
                    {option.badge}
                  </span>
                </div>
                <p className="mt-2 text-xs leading-relaxed text-[#6B6B68]">
                  {option.description}
                </p>
                <ul className="mt-3 space-y-1.5">
                  {option.highlights.map((item) => (
                    <li
                      key={item}
                      className="flex items-start gap-1.5 text-xs text-[#1F1F1F]"
                    >
                      <Check className="mt-0.5 size-3.5 shrink-0 text-[#228564]" />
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
      <section className="rounded-xl border border-[#E4E4DF] bg-[#FFFFFF] p-6 shadow-[0_1px_2px_rgba(31,31,31,0.04)]">
        <div className="mb-4">
          <h2 className="text-base font-semibold text-[#1F1F1F]">
            3. Stack &amp; Model
          </h2>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div className="space-y-1.5">
            <Label className="text-xs font-medium text-[#1F1F1F]">Software Category</Label>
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
              <SelectTrigger className="h-9 w-full border-[#E5E5E3] bg-[#FFFFFF]">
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
            <Label className="text-xs font-medium text-[#1F1F1F]">Lifecycle Model</Label>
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
              <SelectTrigger className="h-9 w-full border-[#E5E5E3] bg-[#FFFFFF]">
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
          <Label className="text-xs font-medium text-[#1F1F1F]">Tech Stack Tags</Label>

          <div className="flex flex-wrap gap-1.5">
            {TECH_STACK_PRESETS.map((tag) => {
              const active = techStack.includes(tag);
              return (
                <button
                  key={tag}
                  type="button"
                  onClick={() => togglePresetTech(tag)}
                  className={cn(
                    'rounded-md border px-2.5 py-1 font-mono text-xs transition-colors',
                    active
                      ? 'border-[#1F1F1F] bg-[#1F1F1F] text-white'
                      : 'border-[#E5E5E3] bg-[#F7F7F5] text-[#6B6B68] hover:border-[#C9C9C5] hover:text-[#1F1F1F]'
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
              className="h-9 scroll-mt-24 border-[#E5E5E3]"
            />
            <Button
              type="button"
              variant="outline"
              onClick={addCustomTech}
              className="h-9"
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
                  className="inline-flex items-center gap-1 rounded-md border border-[#E5E5E3] bg-[#FFFFFF] px-2 py-0.5 font-mono text-[11px] text-[#1F1F1F]"
                >
                  {tag}
                  <button
                    type="button"
                    onClick={() => togglePresetTech(tag)}
                    aria-label={`Remove ${tag}`}
                    className="text-[#6B6B68] hover:text-[#1F1F1F]"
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
      <section className="rounded-xl border border-[#E4E4DF] bg-[#FFFFFF] p-6 shadow-[0_1px_2px_rgba(31,31,31,0.04)]">
        <div className="mb-4">
          <h2 className="text-base font-semibold text-[#1F1F1F]">
            4. Problem &amp; Audience{' '}
            <span className="font-normal text-xs text-[#6B6B68]">(Optional · pre-fills P0.2)</span>
          </h2>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div className="space-y-1.5">
            <Label htmlFor="problem-statement" className="text-xs font-medium text-[#1F1F1F]">
              Problem
            </Label>
            <Textarea
              id="problem-statement"
              rows={3}
              placeholder="What problem does this solve?"
              value={problemStatement}
              onChange={(e) => setProblemStatement(e.target.value)}
              className="scroll-mt-24 border-[#E5E5E3] bg-[#FFFFFF]"
            />
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="target-audience" className="text-xs font-medium text-[#1F1F1F]">
              Target Audience
            </Label>
            <Textarea
              id="target-audience"
              rows={3}
              placeholder="Who will use it?"
              value={targetAudience}
              onChange={(e) => setTargetAudience(e.target.value)}
              className="scroll-mt-24 border-[#E5E5E3] bg-[#FFFFFF]"
            />
          </div>
        </div>
      </section>

      <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[#E5E5E3] pt-5">
        <Link
          href="/dashboard"
          className={cn(
            buttonVariants({ variant: 'outline' }),
            'h-9'
          )}
        >
          Cancel
        </Link>

        <Button
          type="submit"
          disabled={submitting}
          className="h-9 bg-[#3574C8] px-5 text-white shadow-xs hover:bg-[#2B62AE] active:bg-[#245396]"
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
