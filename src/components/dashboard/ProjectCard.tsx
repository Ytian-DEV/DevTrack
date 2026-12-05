import Link from 'next/link';
import { ArrowRight, Lock } from 'lucide-react';
import { LinkPendingIcon } from '@/components/ui/link-pending';
import { computeProjectProgress, type StepStatusRecord } from '@/lib/sdlc/gating';
import { getLifecycleLabel, getPhaseByNumber } from '@/lib/sdlc/phases';
import { cn } from '@/lib/utils';
import type { Project } from '@/types/database';

interface ProjectCardProps {
  project: Project;
  steps: StepStatusRecord[];
}

export function ProjectCard({ project, steps }: ProjectCardProps) {
  const progress = computeProjectProgress(steps, project.mode);
  const activePhaseNumber =
    progress.percentage === 100
      ? 8
      : Math.max(project.current_phase, progress.computedCurrentPhase);
  const currentPhase = getPhaseByNumber(activePhaseNumber) ?? getPhaseByNumber(0)!;
  const techStack = Array.isArray(project.tech_stack) ? project.tech_stack : [];
  const visibleStack = techStack.slice(0, 3);
  const overflowCount = Math.max(0, techStack.length - visibleStack.length);

  const initials = project.name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((word) => word[0]?.toUpperCase() ?? '')
    .join('');

  const formattedUpdated = new Date(project.updated_at).toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
  });

  const isComplete = progress.percentage === 100;

  return (
    <Link
      href={`/projects/${project.id}`}
      className="group grid grid-cols-1 items-center gap-4 border-b border-[var(--border-default)] px-3 py-4 transition-colors last:border-b-0 hover:bg-[var(--bg-subtle)]/50 md:grid-cols-[minmax(240px,2fr)_170px_220px_88px_40px]"
    >
      {/* Col 1: Project Identity & Stack */}
      <div className="flex min-w-0 items-start gap-3">
        {project.logo_url ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={project.logo_url}
            alt={`${project.name} logo`}
            className="size-9 shrink-0 rounded-[10px] border border-[var(--border-default)] bg-[var(--bg-subtle)] object-cover"
          />
        ) : (
          <div className="flex size-9 shrink-0 items-center justify-center rounded-[10px] border border-[var(--border-default)] bg-[var(--bg-subtle)] text-[12px] font-semibold text-[var(--text-primary)]">
            {initials || 'DT'}
          </div>
        )}

        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2">
            <h3 className="truncate text-[14px] leading-[20px] font-semibold text-[var(--text-primary)] group-hover:underline group-hover:underline-offset-4">
              {project.name}
            </h3>
            <span className="inline-flex items-center gap-1 text-[12px] text-[var(--text-secondary)]">
              {project.mode === 'full_se' && <Lock className="size-3" />}
              {project.mode === 'full_se' ? 'Full SE' : 'Solo'} ·{' '}
              {getLifecycleLabel(project.lifecycle_model)}
            </span>
          </div>

          <p className="mt-0.5 truncate text-[12px] leading-[16px] text-[var(--text-secondary)]">
            {project.tagline || 'No tagline'}
          </p>

          {visibleStack.length > 0 && (
            <div className="mt-2 flex flex-wrap gap-1.5">
              {visibleStack.map((tech) => (
                <span
                  key={tech}
                  className="rounded-[8px] bg-[var(--bg-subtle)] px-2 py-0.5 font-mono text-[11px] text-[var(--text-secondary)]"
                >
                  {tech}
                </span>
              ))}
              {overflowCount > 0 && (
                <span className="rounded-[8px] bg-[var(--bg-subtle)] px-2 py-0.5 font-mono text-[11px] text-[var(--text-secondary)]">
                  +{overflowCount}
                </span>
              )}
            </div>
          )}
        </div>
      </div>

      {/* Col 2: Phase */}
      <div className="flex items-center gap-2 text-[13px]">
        <span className="font-mono text-[12px] font-medium text-[var(--text-secondary)]">
          {currentPhase.code}
        </span>
        <span className="truncate font-medium text-[var(--text-primary)]">
          {currentPhase.shortTitle}
        </span>
      </div>

      {/* Col 3: Progress */}
      <div className="space-y-1.5">
        <div className="flex items-center justify-between gap-2">
          <span
            className={cn(
              'inline-flex items-center rounded-[12px] px-[8px] py-[2px] text-[11px] font-medium tabular-nums',
              isComplete
                ? 'bg-[var(--status-success-bg)] text-[var(--status-success)]'
                : 'bg-[var(--bg-subtle)] text-[var(--text-primary)]'
            )}
          >
            {progress.percentage}% complete
          </span>
          <span className="font-mono text-[11px] text-[var(--text-secondary)] tabular-nums">
            {progress.completedCount}/{progress.totalCount} steps
          </span>
        </div>
        <div className="h-[4px] w-full overflow-hidden rounded-full bg-[var(--bg-subtle)]">
          <div
            className={cn(
              'h-full rounded-full transition-all',
              isComplete ? 'bg-[var(--status-success)]' : 'bg-[var(--accent-primary)]'
            )}
            style={{ width: `${progress.percentage}%` }}
          />
        </div>
      </div>

      {/* Col 4: Updated */}
      <div className="font-mono text-[12px] text-[var(--text-secondary)] tabular-nums">
        {formattedUpdated}
      </div>

      {/* Col 5: Action */}
      <div className="hidden justify-end md:flex">
        <span className="flex size-[32px] items-center justify-center rounded-full bg-[var(--bg-subtle)] text-[var(--text-primary)] transition-colors group-hover:bg-[var(--accent-primary)] group-hover:text-[var(--accent-on-primary)]">
          <LinkPendingIcon spinnerClassName="size-3.5">
            <ArrowRight className="size-3.5" />
          </LinkPendingIcon>
        </span>
      </div>
    </Link>
  );
}
