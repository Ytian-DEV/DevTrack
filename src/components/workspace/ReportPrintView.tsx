'use client';

import { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import { ArrowLeft, Check, Compass, Download, Printer } from 'lucide-react';
import { ThemeToggle } from '@/components/layout/ThemeToggle';
import { Button, buttonVariants } from '@/components/ui/button';
import { LinkPendingIcon } from '@/components/ui/link-pending';
import { computeProjectProgress } from '@/lib/sdlc/gating';
import { getLifecycleLabel, SDLC_PHASES } from '@/lib/sdlc/phases';
import {
  downloadMarkdownReport,
  type ProjectReportBundle,
} from '@/lib/sdlc/report-generator';
import { cn } from '@/lib/utils';
import type { StepStatus } from '@/types/database';

interface ReportPrintViewProps {
  bundle: ProjectReportBundle;
  autoPrint?: boolean;
}

function StatusBadge({ status }: { status: StepStatus | undefined }) {
  switch (status) {
    case 'completed':
      return (
        <span className="inline-flex items-center gap-1 rounded-[12px] bg-[var(--status-success-bg)] px-2.5 py-0.5 text-[11px] font-medium text-[var(--status-success)]">
          <Check className="size-3" />
          Completed
        </span>
      );
    case 'in_progress':
      return (
        <span className="inline-flex items-center rounded-[12px] bg-[var(--status-warning-bg)] px-2.5 py-0.5 text-[11px] font-medium text-[var(--status-warning)]">
          In Progress
        </span>
      );
    case 'skipped':
      return (
        <span className="inline-flex items-center rounded-[12px] bg-[var(--bg-subtle)] px-2.5 py-0.5 text-[11px] font-medium text-[var(--text-secondary)]">
          Skipped
        </span>
      );
    default:
      return (
        <span className="inline-flex items-center rounded-[12px] bg-[var(--bg-subtle)] px-2.5 py-0.5 text-[11px] font-medium text-[var(--text-secondary)]">
          Not Started
        </span>
      );
  }
}

export function ReportPrintView({ bundle, autoPrint = false }: ReportPrintViewProps) {
  const [exported, setExported] = useState(false);
  const { project, steps, requirements, changeLogs, wbsTasks, testCases, defects } = bundle;

  function handleExportMarkdown() {
    downloadMarkdownReport(bundle);
    setExported(true);
    setTimeout(() => setExported(false), 1500);
  }

  const progress = useMemo(
    () => computeProjectProgress(steps, project.mode),
    [steps, project.mode]
  );

  const stepsByKey = useMemo(() => {
    const map: Record<string, (typeof steps)[number]> = {};
    for (const s of steps) map[s.step_key] = s;
    return map;
  }, [steps]);

  const sortedDefects = useMemo(
    () => [...defects].sort((a, b) => (b.rpn ?? 0) - (a.rpn ?? 0)),
    [defects]
  );

  const functionalReqs = useMemo(
    () => requirements.filter((r) => r.req_type === 'functional'),
    [requirements]
  );
  const reqsToTrace = functionalReqs.length > 0 ? functionalReqs : requirements;

  useEffect(() => {
    if (autoPrint) {
      const timer = setTimeout(() => {
        window.print();
      }, 350);
      return () => clearTimeout(timer);
    }
    return undefined;
  }, [autoPrint]);

  return (
    <div className="min-h-screen bg-[var(--bg-canvas)] text-[var(--text-primary)] print:bg-white">
      {/* Top Action Bar */}
      <div className="sticky top-0 z-30 border-b border-[var(--border-default)] bg-[var(--bg-surface)] print:hidden">
        <div className="mx-auto flex h-[64px] max-w-[960px] items-center justify-between px-4 sm:px-6">
          <Link
            href={`/projects/${project.id}`}
            className={cn(
              buttonVariants({ variant: 'secondary', size: 'lg' }),
              'h-[40px] px-[16px]'
            )}
          >
            <LinkPendingIcon spinnerClassName="size-3.5">
              <ArrowLeft className="size-3.5" />
            </LinkPendingIcon>
            Back
          </Link>

          <div className="flex items-center gap-2.5">
            <ThemeToggle variant="button" />
            <Button
              type="button"
              variant="outline"
              onClick={handleExportMarkdown}
              className="h-[40px] px-[16px]"
            >
              {exported ? (
                <>
                  <Check className="size-3.5 text-[var(--status-success)]" />
                  Exported
                </>
              ) : (
                <>
                  <Download className="size-3.5" />
                  Markdown (.md)
                </>
              )}
            </Button>
            <Button
              type="button"
              onClick={() => window.print()}
              className="h-[40px] px-[16px]"
            >
              <Printer className="size-3.5" />
              Print / PDF
            </Button>
          </div>
        </div>
      </div>

      {/* Report Document */}
      <article className="mx-auto my-8 max-w-[960px] space-y-6 px-4 sm:px-6 print:my-0 print:max-w-none print:px-0">
        {/* Header Bento Card */}
        <header className="rounded-[16px] border border-[var(--border-default)] bg-[var(--bg-subtle)] p-[24px]">
          <div className="flex items-center gap-2 font-mono text-[12px] uppercase tracking-[0.06em] text-[var(--text-secondary)]">
            <Compass className="size-4 text-[var(--text-primary)]" />
            <span>DEVTRACK SDLC REPORT</span>
          </div>
          <div className="mt-2 flex items-center gap-3.5">
            {project.logo_url && (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={project.logo_url}
                alt={`${project.name} logo`}
                className="size-12 shrink-0 rounded-[12px] border border-[var(--border-default)] bg-[var(--bg-surface)] object-cover"
              />
            )}
            <div className="min-w-0">
              <h1 className="text-[32px] leading-[40px] font-bold tracking-[-0.02em] text-[var(--text-primary)]">
                {project.name}
              </h1>
              {project.tagline && (
                <p className="mt-1 text-[14px] text-[var(--text-secondary)]">{project.tagline}</p>
              )}
            </div>
          </div>

          <div className="mt-4 flex flex-wrap gap-2 font-mono text-[12px]">
            <span className="rounded-full border border-[var(--border-default)] bg-[var(--bg-surface)] px-3 py-1 text-[var(--text-primary)]">
              Mode: {project.mode === 'full_se' ? 'Full SE Standard' : 'Solo / Indie'}
            </span>
            <span className="rounded-full border border-[var(--border-default)] bg-[var(--bg-surface)] px-3 py-1 text-[var(--text-primary)]">
              Lifecycle: {getLifecycleLabel(project.lifecycle_model)}
            </span>
            <span className="rounded-full border border-[var(--border-default)] bg-[var(--bg-surface)] px-3 py-1 tabular-nums text-[var(--text-primary)]">
              Completion: {progress.percentage}% ({progress.completedCount}/{progress.totalCount})
            </span>
          </div>

          {project.tech_stack.length > 0 && (
            <p className="mt-3 text-[12px] text-[var(--text-secondary)]">
              <strong className="font-semibold text-[var(--text-primary)]">Tech Stack:</strong>{' '}
              {project.tech_stack.join(' · ')}
            </p>
          )}
        </header>

        {/* Section 1: SDLC Phase Deliverables */}
        <section className="space-y-3">
          <h2 className="text-[20px] leading-[28px] font-semibold text-[var(--text-primary)]">
            1. SDLC Phase Deliverables (Phases 0–8)
          </h2>

          <div className="overflow-hidden rounded-[16px] border border-[var(--border-default)] bg-[var(--bg-surface)]">
            {SDLC_PHASES.map((phase) => (
              <div key={phase.number} className="break-inside-avoid border-b border-[var(--border-default)] last:border-b-0">
                <div className="flex items-center justify-between bg-[var(--bg-subtle)] px-4 py-2.5">
                  <h3 className="text-[13px] font-semibold text-[var(--text-primary)]">
                    <span className="mr-2 font-mono text-[12px] text-[var(--text-secondary)]">
                      {phase.code}
                    </span>
                    {phase.title}
                  </h3>
                </div>

                <div className="divide-y divide-[var(--border-default)]">
                  {phase.steps.map((step) => {
                    const rec = stepsByKey[step.key];
                    return (
                      <div key={step.key} className="px-4 py-3 text-xs">
                        <div className="flex items-center justify-between gap-3">
                          <span className="font-medium text-[var(--text-primary)]">
                            <span className="mr-2 font-mono text-[11px] text-[var(--text-secondary)]">
                              {step.code}
                            </span>
                            {step.title}
                          </span>
                          <StatusBadge status={rec?.status} />
                        </div>
                        {rec?.artifact_url && (
                          <p className="mt-1 font-mono text-[11px] text-[var(--text-secondary)]">
                            Artifact: {rec.artifact_url}
                          </p>
                        )}
                        {rec?.data_payload?.uploaded_artifact && (
                          <p className="mt-1 font-mono text-[11px] text-[var(--text-secondary)]">
                            Uploaded: {rec.data_payload.uploaded_artifact.name}
                          </p>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* Section 2: Requirements Register */}
        <section className="break-inside-avoid rounded-[16px] border border-[var(--border-default)] bg-[var(--bg-surface)] p-[20px]">
          <h2 className="mb-3 text-[16px] font-semibold text-[var(--text-primary)]">
            2. Requirements Register ({requirements.length})
          </h2>
          {requirements.length === 0 ? (
            <p className="text-xs text-[var(--text-secondary)]">No requirements.</p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full border-collapse text-left text-xs">
                <thead>
                  <tr className="bg-[var(--bg-subtle)] text-[var(--text-secondary)]">
                    <th className="rounded-l-[8px] px-3 py-2 font-mono font-medium">Code</th>
                    <th className="px-3 py-2 font-medium">Type</th>
                    <th className="px-3 py-2 font-medium">Title &amp; Spec</th>
                    <th className="px-3 py-2 font-medium">Priority</th>
                    <th className="rounded-r-[8px] px-3 py-2 font-medium">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[var(--border-default)]">
                  {requirements.map((req) => (
                    <tr key={req.id}>
                      <td className="px-3 py-2.5 font-mono font-semibold">{req.req_code}</td>
                      <td className="px-3 py-2.5 text-[var(--text-secondary)]">{req.req_type}</td>
                      <td className="px-3 py-2.5">
                        <span className="font-medium">{req.title}</span>
                        {req.description && ` — ${req.description}`}
                      </td>
                      <td className="px-3 py-2.5 capitalize">{req.priority}</td>
                      <td className="px-3 py-2.5 capitalize">{req.status}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>

        {/* Section 3: WBS Tasks */}
        <section className="break-inside-avoid rounded-[16px] border border-[var(--border-default)] bg-[var(--bg-surface)] p-[20px]">
          <h2 className="mb-3 text-[16px] font-semibold text-[var(--text-primary)]">
            3. WBS &amp; Agile Tasks ({wbsTasks.length})
          </h2>
          {wbsTasks.length === 0 ? (
            <p className="text-xs text-[var(--text-secondary)]">No tasks.</p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full border-collapse text-left text-xs">
                <thead>
                  <tr className="bg-[var(--bg-subtle)] text-[var(--text-secondary)]">
                    <th className="rounded-l-[8px] px-3 py-2 font-mono font-medium">Code</th>
                    <th className="px-3 py-2 font-medium">Title</th>
                    <th className="px-3 py-2 font-medium">Status</th>
                    <th className="px-3 py-2 font-medium">Schedule</th>
                    <th className="rounded-r-[8px] px-3 py-2 text-right font-medium">Pts</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[var(--border-default)]">
                  {wbsTasks.map((t) => (
                    <tr key={t.id}>
                      <td className="px-3 py-2.5 font-mono font-semibold">{t.wbs_code}</td>
                      <td className="px-3 py-2.5">{t.title}</td>
                      <td className="px-3 py-2.5">{t.kanban_status}</td>
                      <td className="px-3 py-2.5 font-mono text-[11px] text-[var(--text-secondary)] tabular-nums">
                        {t.start_date || t.end_date
                          ? `${t.start_date ?? '?'} → ${t.end_date ?? '?'}`
                          : '—'}
                      </td>
                      <td className="px-3 py-2.5 text-right font-mono tabular-nums">
                        {t.story_points ?? 0}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>

        {/* Section 4: RTM */}
        <section className="break-inside-avoid rounded-[16px] border border-[var(--border-default)] bg-[var(--bg-surface)] p-[20px]">
          <h2 className="mb-3 text-[16px] font-semibold text-[var(--text-primary)]">
            4. Requirements Traceability Matrix (RTM)
          </h2>
          {reqsToTrace.length === 0 ? (
            <p className="text-xs text-[var(--text-secondary)]">No requirements.</p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full border-collapse text-left text-xs">
                <thead>
                  <tr className="bg-[var(--bg-subtle)] text-[var(--text-secondary)]">
                    <th className="rounded-l-[8px] px-3 py-2 font-mono font-medium">FR Code</th>
                    <th className="px-3 py-2 font-medium">Requirement</th>
                    <th className="rounded-r-[8px] px-3 py-2 font-medium">Linked Test Cases</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[var(--border-default)]">
                  {reqsToTrace.map((req) => {
                    const linked = testCases.filter((tc) => tc.requirement_id === req.id);
                    return (
                      <tr key={req.id}>
                        <td className="px-3 py-2.5 font-mono font-semibold">{req.req_code}</td>
                        <td className="px-3 py-2.5">{req.title}</td>
                        <td className="px-3 py-2.5 font-mono text-[11px] text-[var(--text-secondary)]">
                          {linked.length > 0
                            ? linked.map((tc) => `${tc.test_code} (${tc.status})`).join(', ')
                            : 'Uncovered'}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </section>

        {/* Section 5: Defects & Change Log */}
        <section className="break-inside-avoid rounded-[16px] border border-[var(--border-default)] bg-[var(--bg-surface)] p-[20px]">
          <h2 className="mb-3 text-[16px] font-semibold text-[var(--text-primary)]">
            5. Defect Register (RPN Sorted) &amp; Change Log ({changeLogs.length})
          </h2>
          {sortedDefects.length === 0 ? (
            <p className="text-xs text-[var(--text-secondary)]">No defects.</p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full border-collapse text-left text-xs">
                <thead>
                  <tr className="bg-[var(--bg-subtle)] text-[var(--text-secondary)]">
                    <th className="rounded-l-[8px] px-3 py-2 font-mono font-medium">Bug ID</th>
                    <th className="px-3 py-2 font-medium">Title</th>
                    <th className="px-3 py-2 font-mono font-medium">S × L × R</th>
                    <th className="px-3 py-2 font-mono font-medium">RPN</th>
                    <th className="rounded-r-[8px] px-3 py-2 font-medium">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[var(--border-default)]">
                  {sortedDefects.map((d) => (
                    <tr key={d.id}>
                      <td className="px-3 py-2.5 font-mono font-semibold">{d.defect_code}</td>
                      <td className="px-3 py-2.5">{d.title}</td>
                      <td className="px-3 py-2.5 font-mono tabular-nums">
                        {d.severity}×{d.likelihood}×{d.repeatability}
                      </td>
                      <td className="px-3 py-2.5 font-mono font-semibold tabular-nums">
                        {d.rpn}
                      </td>
                      <td className="px-3 py-2.5">{d.status}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>
      </article>
    </div>
  );
}
