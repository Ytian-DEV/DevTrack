import Link from 'next/link';
import { ArrowUpRight, Lock, Sparkles } from 'lucide-react';
import { LinkPendingIcon } from '@/components/ui/link-pending';
import { computeProjectProgress, type StepStatusRecord } from '@/lib/sdlc/gating';
import { getLifecycleLabel, getPhaseByNumber } from '@/lib/sdlc/phases';
import { cn } from '@/lib/utils';
import { MATTE_BADGE } from '@/lib/ui/tones';
import type { Project } from '@/types/database';

interface ProjectCardProps {
  project: Project;
  steps: StepStatusRecord[];
}

export function ProjectCard({ project, steps }: ProjectCardProps) {
  const progress = computeProjectProgress(steps, project.mode);
  const activePhaseNumber =
    progress.percentage === 100 ? 8 : Math.max(project.current_phase, progress.computedCurrentPhase);
  const currentPhase = getPhaseByNumber(activePhaseNumber) ?? getPhaseByNumber(0)!;
  const techStack = Array.isArray(project.tech_stack) ? project.tech_stack : [];
  const visibleStack = techStack.slice(0, 4);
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

  return (
    <Link
      href={`/projects/${project.id}`}
      className="group flex flex-col overflow-hidden rounded-xl border border-[#E4E4DF] bg-[#FFFFFF] shadow-[0_1px_2px_rgba(31,31,31,0.05)] transition-all duration-150 hover:-translate-y-0.5 hover:border-[#3574C8]/60 hover:shadow-md active:scale-[0.985]"
    >
      <div className={cn('h-1 w-full', currentPhase.badgeBg)} />
      <div className="flex flex-1 flex-col justify-between p-5">
      <div>
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            {project.logo_url ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={project.logo_url}
                alt={`${project.name} logo`}
                className="size-10 shrink-0 rounded-lg border border-[#E5E5E3] bg-[#F7F7F5] object-cover"
              />
            ) : (
              <div className="flex size-10 shrink-0 items-center justify-center rounded-lg border border-[#E5E5E3] bg-[#F7F7F5] text-xs font-semibold text-[#1F1F1F]">
                {initials || 'DT'}
              </div>
            )}

            <div className="min-w-0">
              <h3 className="truncate text-sm font-semibold text-[#1F1F1F] group-hover:underline group-hover:underline-offset-4">
                {project.name}
              </h3>
              <p className="mt-0.5 truncate text-xs text-[#6B6B68]">
                {project.tagline || 'No tagline'}
              </p>
            </div>
          </div>

          <LinkPendingIcon spinnerClassName="size-4 shrink-0 text-[#1F1F1F]">
            <ArrowUpRight className="size-4 shrink-0 text-[#9B9B96] transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-[#1F1F1F]" />
          </LinkPendingIcon>
        </div>

        <div className="mt-4 flex flex-wrap items-center gap-1.5">
          <span
            className={cn(
              'inline-flex items-center gap-1 rounded-full border px-2 py-0.5 text-[11px] font-medium',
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

          <span
            className={cn(
              'inline-flex items-center gap-1.5 rounded-full border px-2 py-0.5 text-[11px] font-medium',
              currentPhase.badgeBg,
              currentPhase.badgeText,
              currentPhase.badgeBorder
            )}
          >
            <span className="font-mono text-[10px] font-semibold">{currentPhase.code}</span>
            <span>{currentPhase.shortTitle}</span>
          </span>

          <span className="rounded-full border border-[#E5E5E3] bg-[#FFFFFF] px-2 py-0.5 text-[11px] text-[#6B6B68]">
            {getLifecycleLabel(project.lifecycle_model)}
          </span>
        </div>

        {visibleStack.length > 0 && (
          <div className="mt-3 flex flex-wrap gap-1">
            {visibleStack.map((tech) => (
              <span
                key={tech}
                className="rounded border border-[#E5E5E3] bg-[#F7F7F5] px-1.5 py-0.5 font-mono text-[10px] text-[#6B6B68]"
              >
                {tech}
              </span>
            ))}
            {overflowCount > 0 && (
              <span className="rounded border border-[#E5E5E3] bg-[#F7F7F5] px-1.5 py-0.5 font-mono text-[10px] text-[#6B6B68]">
                +{overflowCount}
              </span>
            )}
          </div>
        )}
      </div>

      <div className="mt-5 border-t border-[#E5E5E3] pt-3.5">
        <div className="flex items-center justify-between text-xs">
          <span className="font-medium text-[#1F1F1F] tabular-nums">
            {progress.percentage}% complete
          </span>
          <span className="font-mono text-[11px] text-[#6B6B68] tabular-nums">
            {progress.completedCount}/{progress.totalCount} steps · {formattedUpdated}
          </span>
        </div>
        <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-[#EAEAE5]">
          <div
            className={cn(
              'h-full rounded-full transition-all',
              progress.percentage === 100 ? 'bg-[#228564]' : 'bg-[#3574C8]'
            )}
            style={{ width: `${progress.percentage}%` }}
          />
        </div>
      </div>
      </div>
    </Link>
  );
}
