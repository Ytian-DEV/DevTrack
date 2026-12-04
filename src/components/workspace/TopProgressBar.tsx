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
  Lock,
  Menu,
  Printer,
  Sparkles,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { LinkPendingIcon } from '@/components/ui/link-pending';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import type { ProjectProgressSummary } from '@/lib/sdlc/gating';
import { getLifecycleLabel, getPhaseByNumber } from '@/lib/sdlc/phases';
import { cn } from '@/lib/utils';
import { MATTE_BADGE } from '@/lib/ui/tones';
import type { Project } from '@/types/database';

interface TopProgressBarProps {
  project: Project;
  progress: ProjectProgressSummary;
  onJumpToNextStep: () => void;
  onToggleMobileSidebar: () => void;
  onExportMarkdown: () => void;
}

export const TopProgressBar = memo(function TopProgressBar({
  project,
  progress,
  onJumpToNextStep,
  onToggleMobileSidebar,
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
    <header className="sticky top-0 z-30 border-b border-[#E4E4DF] bg-[#FFFFFF]/95 shadow-[0_1px_2px_rgba(31,31,31,0.04)] backdrop-blur-xs">
      <div className="flex h-14 items-center justify-between gap-3 px-4 lg:px-6">
        <div className="flex min-w-0 items-center gap-3">
          <Button
            type="button"
            variant="ghost"
            size="icon-sm"
            onClick={onToggleMobileSidebar}
            className="lg:hidden"
            aria-label="Toggle phase sidebar"
          >
            <Menu className="size-4" />
          </Button>

          <Link
            href="/dashboard"
            className="hidden items-center gap-1 rounded-md px-2 py-1 text-xs font-medium text-[#52524E] transition-colors hover:bg-[#EAEAE6] hover:text-[#1F1F1F] active:bg-[#D8D8D2] sm:inline-flex"
          >
            <LinkPendingIcon spinnerClassName="size-3.5">
              <ArrowLeft className="size-3.5" />
            </LinkPendingIcon>
            Projects
          </Link>

          <span className="hidden h-4 w-px bg-[#E5E5E3] sm:inline-block" />

          <div className="flex min-w-0 items-center gap-2.5">
            {project.logo_url ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={project.logo_url}
                alt={`${project.name} logo`}
                className="size-7 shrink-0 rounded-md border border-[#E5E5E3] bg-[#F7F7F5] object-cover"
              />
            ) : (
              <div className="flex size-7 shrink-0 items-center justify-center rounded-md border border-[#E5E5E3] bg-[#F7F7F5] font-mono text-[11px] font-semibold text-[#1F1F1F]">
                {initials || 'DT'}
              </div>
            )}

            <div className="min-w-0">
              <div className="flex items-center gap-2">
                <h1 className="truncate text-sm font-semibold text-[#1F1F1F]">
                  {project.name}
                </h1>
                <span
                  className={cn(
                    'hidden items-center gap-1 rounded-full border px-2 py-0.5 text-[10px] font-medium sm:inline-flex',
                    project.mode === 'full_se'
                      ? MATTE_BADGE.indigo
                      : 'border-[#E5E5E3] bg-[#F7F7F5] text-[#1F1F1F]'
                  )}
                >
                  {project.mode === 'full_se' ? (
                    <Lock className="size-2.5" />
                  ) : (
                    <Sparkles className="size-2.5" />
                  )}
                  {project.mode === 'full_se' ? 'Full SE' : 'Solo'}
                </span>
                <span className="hidden rounded-full border border-[#E5E5E3] bg-[#FFFFFF] px-2 py-0.5 text-[10px] text-[#6B6B68] md:inline-block">
                  {getLifecycleLabel(project.lifecycle_model)}
                </span>
              </div>
            </div>
          </div>
        </div>

        <div className="flex items-center gap-3 sm:gap-4">
          <div className="hidden items-center gap-3 md:flex">
            <span
              className={cn(
                'inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-[11px] font-medium',
                activePhase.badgeBg,
                activePhase.badgeText,
                activePhase.badgeBorder
              )}
            >
              <span className="font-mono text-[10px] font-semibold">{activePhase.code}</span>
              <span>{activePhase.shortTitle}</span>
            </span>

            <div className="flex items-center gap-2">
              <div className="h-1.5 w-28 overflow-hidden rounded-full bg-[#EAEAE5]">
                <div
                  className={cn(
                    'h-full rounded-full transition-all',
                    progress.percentage === 100 ? 'bg-[#228564]' : 'bg-[#3574C8]'
                  )}
                  style={{ width: `${progress.percentage}%` }}
                />
              </div>
              <span className="font-mono text-xs font-medium text-[#1F1F1F] tabular-nums">
                {progress.percentage}%
              </span>
              <span className="font-mono text-[11px] text-[#6B6B68] tabular-nums">
                ({progress.completedCount}/{progress.totalCount})
              </span>
            </div>
          </div>

          <DropdownMenu>
            <DropdownMenuTrigger
              render={
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  aria-label="Export Report"
                  className="h-8 text-xs"
                />
              }
            >
              {exported ? (
                <Check className="size-3.5 text-[#228564]" />
              ) : (
                <FileDown className="size-3.5" />
              )}
              <span className="hidden sm:inline">{exported ? 'Exported' : 'Export'}</span>
              <ChevronDown className="size-3 opacity-70" />
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-52 bg-[#FFFFFF]">
              <DropdownMenuItem
                onClick={handleExport}
                className="cursor-pointer text-xs"
              >
                <Download className="size-3.5" />
                Markdown (.md)
              </DropdownMenuItem>
              <DropdownMenuItem
                onClick={() =>
                  window.open(`/projects/${project.id}/report?autoprint=1`, '_blank', 'noopener,noreferrer')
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
            variant="default"
            size="sm"
            onClick={onJumpToNextStep}
            aria-label={`Next (${progress.percentage}% complete)`}
            className="h-8 shrink-0 bg-[#3574C8] text-xs text-white shadow-2xs hover:bg-[#2B62AE] active:bg-[#245396]"
          >
            <span>Next</span>
            <ArrowRight className="size-3.5" />
          </Button>
        </div>
      </div>
    </header>
  );
});
