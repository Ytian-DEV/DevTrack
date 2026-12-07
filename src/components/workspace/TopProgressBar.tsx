'use client';

import { memo, useState } from 'react';
import Link from 'next/link';
import {
  ArrowLeft,
  ArrowRight,
  Check,
  ChevronDown,
  Download,
  FileDown,
  ImagePlus,
  Layers,
  Lock,
  Pencil,
  Printer,
} from 'lucide-react';
import { ThemeToggle } from '@/components/layout/ThemeToggle';
import { Button, buttonVariants } from '@/components/ui/button';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { LinkPendingIcon } from '@/components/ui/link-pending';
import type { ProjectProgressSummary } from '@/lib/sdlc/gating';
import { getLifecycleLabel, getPhaseByNumber } from '@/lib/sdlc/phases';
import { cn } from '@/lib/utils';
import type { Project } from '@/types/database';

interface TopProgressBarProps {
  project: Project;
  progress: ProjectProgressSummary;
  compassChecked: number;
  compassTotal: number;
  onJumpToNextStep: () => void;
  onScrollToPhases: () => void;
  onOpenCompass: () => void;
  onEditLogo: () => void;
  onExportMarkdown: () => void;
}

export const TopProgressBar = memo(function TopProgressBar({
  project,
  progress,
  compassChecked,
  compassTotal,
  onJumpToNextStep,
  onScrollToPhases,
  onOpenCompass,
  onEditLogo,
  onExportMarkdown,
}: TopProgressBarProps) {
  const [exported, setExported] = useState(false);

  const activePhase =
    getPhaseByNumber(progress.computedCurrentPhase) ?? getPhaseByNumber(0)!;

  function handleExport() {
    onExportMarkdown();
    setExported(true);
    setTimeout(() => setExported(false), 1500);
  }

  const initials = project.name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((w) => w[0]?.toUpperCase() ?? '')
    .join('');

  return (
    <header className="flex flex-wrap items-center justify-between gap-3">
      <div className="flex min-w-0 flex-wrap items-center gap-3">
        <Link
          href="/dashboard"
          className={cn(
            buttonVariants({ variant: 'secondary', size: 'lg' }),
            'h-[40px] px-[16px]'
          )}
        >
          <LinkPendingIcon spinnerClassName="size-3.5">
            <ArrowLeft className="size-3.5" />
          </LinkPendingIcon>
          Projects
        </Link>

        <div className="flex min-w-0 items-center gap-2.5">
          <button
            type="button"
            onClick={onEditLogo}
            title={project.logo_url ? 'Edit project logo' : 'Upload project logo'}
            aria-label={project.logo_url ? 'Edit project logo' : 'Upload project logo'}
            className="group relative size-9 shrink-0 cursor-pointer overflow-hidden rounded-[10px] border border-[var(--border-default)] bg-[var(--bg-surface)] transition-colors hover:border-[var(--text-primary)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--text-primary)]/20"
          >
            {project.logo_url ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={project.logo_url}
                alt={`${project.name} logo`}
                className="size-full object-cover"
              />
            ) : (
              <div className="flex size-full items-center justify-center text-[12px] font-semibold text-[var(--text-primary)]">
                {initials || 'DT'}
              </div>
            )}
            <span className="absolute inset-0 flex items-center justify-center bg-black/55 text-white opacity-0 transition-opacity group-hover:opacity-100 group-focus-visible:opacity-100">
              {project.logo_url ? (
                <Pencil className="size-3.5" />
              ) : (
                <ImagePlus className="size-3.5" />
              )}
            </span>
          </button>

          <div className="min-w-0">
            <h1 className="truncate text-[15px] leading-[20px] font-semibold text-[var(--text-primary)]">
              {project.name}
            </h1>
            <div className="flex flex-wrap items-center gap-1 text-[12px] leading-[16px] text-[var(--text-secondary)]">
              {project.mode === 'full_se' && <Lock className="size-3" />}
              <span>{project.mode === 'full_se' ? 'Full SE' : 'Solo'}</span>
              <span>·</span>
              <span>{getLifecycleLabel(project.lifecycle_model)}</span>
              <span>·</span>
              <button
                type="button"
                onClick={onEditLogo}
                className="inline-flex cursor-pointer items-center gap-1 font-medium text-[var(--text-secondary)] underline-offset-2 transition-colors hover:text-[var(--text-primary)] hover:underline"
              >
                {project.logo_url ? (
                  <>
                    <Pencil className="size-2.5" />
                    <span>Edit logo</span>
                  </>
                ) : (
                  <>
                    <ImagePlus className="size-3" />
                    <span>Upload logo</span>
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-2">
        <div className="hidden items-center gap-2 xl:flex">
          <div className="inline-flex h-[32px] items-center gap-2 rounded-full border border-[var(--border-default)] bg-[var(--bg-subtle)] px-[12px] text-[12px]">
            <span className="font-medium text-[var(--text-secondary)]">Project progress</span>
            <span className="font-semibold text-[var(--text-primary)] tabular-nums">
              {progress.completedCount}/{progress.totalCount} steps · {progress.percentage}%
            </span>
          </div>

          <button
            type="button"
            onClick={onScrollToPhases}
            className="inline-flex h-[32px] items-center gap-1.5 rounded-full border border-[var(--border-default)] bg-[var(--bg-subtle)] px-[12px] text-[12px] transition-colors hover:bg-[var(--border-default)]"
          >
            <span className="font-mono font-medium text-[var(--text-secondary)]">
              {activePhase.code}
            </span>
            <span className="font-semibold text-[var(--text-primary)]">
              {activePhase.shortTitle}
            </span>
          </button>

          <button
            type="button"
            onClick={onOpenCompass}
            className="inline-flex h-[32px] items-center gap-2 rounded-full border border-[var(--border-default)] bg-[var(--bg-subtle)] px-[12px] text-[12px] transition-colors hover:bg-[var(--border-default)]"
          >
            <span className="font-medium text-[var(--text-secondary)]">Quality Compass</span>
            <span className="font-semibold text-[var(--text-primary)] tabular-nums">
              {compassChecked}/{compassTotal}
            </span>
          </button>
        </div>

        <button
          type="button"
          onClick={onScrollToPhases}
          aria-label="Jump to phases"
          className="inline-flex h-[40px] items-center gap-1.5 rounded-full border border-[var(--border-default)] bg-[var(--bg-surface)] px-3 text-[12px] font-semibold text-[var(--text-primary)] hover:bg-[var(--bg-subtle)] md:hidden"
        >
          <Layers className="size-3.5" />
          Phases
        </button>

        <ThemeToggle variant="button" className="md:hidden" />

        <DropdownMenu>
          <DropdownMenuTrigger
            render={
              <Button
                type="button"
                variant="outline"
                size="lg"
                aria-label="Export Report"
                className="h-[40px] px-[16px]"
              />
            }
          >
            {exported ? (
              <Check className="size-3.5 text-[var(--status-success)]" />
            ) : (
              <FileDown className="size-3.5" />
            )}
            <span>{exported ? 'Exported' : 'Export'}</span>
            <ChevronDown className="size-3.5 opacity-70" />
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="w-52">
            <DropdownMenuItem onClick={handleExport} className="cursor-pointer text-xs">
              <Download className="size-3.5" />
              Markdown (.md)
            </DropdownMenuItem>
            <DropdownMenuItem
              onClick={() =>
                window.open(
                  `/projects/${project.id}/report?autoprint=1`,
                  '_blank',
                  'noopener,noreferrer'
                )
              }
              className="cursor-pointer text-xs"
            >
              <Printer className="size-3.5" />
              Print / PDF
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>

        <Button
          type="button"
          variant="secondary"
          size="lg"
          onClick={onJumpToNextStep}
          aria-label={`Next (${progress.percentage}% complete)`}
          className="h-[40px] px-[16px]"
        >
          <span>Next</span>
          <ArrowRight className="size-3.5" />
        </Button>
      </div>
    </header>
  );
});
