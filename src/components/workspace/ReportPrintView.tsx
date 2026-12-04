'use client';

import { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import { ArrowLeft, Check, Compass, Download, Printer } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { LinkPendingIcon } from '@/components/ui/link-pending';
import { computeProjectProgress } from '@/lib/sdlc/gating';
import { SDLC_PHASES } from '@/lib/sdlc/phases';
import {
  downloadMarkdownReport,
  type ProjectReportBundle,
} from '@/lib/sdlc/report-generator';

interface ReportPrintViewProps {
  bundle: ProjectReportBundle;
  autoPrint?: boolean;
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
    <div className="min-h-screen bg-[#F7F7F5] text-[#1F1F1F] print:bg-white">
      {/* Floating Print Action Bar */}
      <div className="sticky top-0 z-30 border-b border-[#E5E5E3] bg-[#FFFFFF]/95 backdrop-blur-xs print:hidden">
        <div className="mx-auto flex h-14 max-w-5xl items-center justify-between px-4 sm:px-6">
          <Link
            href={`/projects/${project.id}`}
            className="inline-flex items-center gap-1.5 text-xs font-medium text-[#6B6B68] hover:text-[#1F1F1F]"
          >
            <LinkPendingIcon spinnerClassName="size-3.5">
              <ArrowLeft className="size-3.5" />
            </LinkPendingIcon>
            Back
          </Link>

          <div className="flex items-center gap-2">
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={handleExportMarkdown}
              className="h-8 border-[#E5E5E3] text-xs"
            >
              {exported ? (
                <>
                  <Check className="size-3.5 text-emerald-600" />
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
              size="sm"
              onClick={() => window.print()}
              className="h-8 bg-[#1F1F1F] text-xs text-white hover:bg-[#333333]"
            >
              <Printer className="size-3.5" />
              Print / PDF
            </Button>
          </div>
        </div>
      </div>

      {/* Printable Document */}
      <article className="mx-auto my-8 max-w-4xl rounded-xl border border-[#E5E5E3] bg-[#FFFFFF] p-8 shadow-2xs print:my-0 print:max-w-none print:rounded-none print:border-0 print:p-0 print:shadow-none">
        {/* Title Block */}
        <header className="border-b border-[#E5E5E3] pb-6">
          <div className="flex items-center gap-2 text-xs font-medium text-[#6B6B68]">
            <Compass className="size-4 text-[#1F1F1F]" />
            <span className="font-mono uppercase tracking-wider">DevTrack SDLC Report</span>
          </div>
          <h1 className="mt-2 text-3xl font-semibold tracking-tight text-[#1F1F1F]">
            {project.name}
          </h1>
          {project.tagline && (
            <p className="mt-1 text-sm text-[#6B6B68]">{project.tagline}</p>
          )}

          <div className="mt-4 flex flex-wrap gap-3 font-mono text-xs text-[#6B6B68]">
            <span className="rounded border border-[#E5E5E3] bg-[#F7F7F5] px-2 py-0.5 text-[#1F1F1F]">
              Mode: {project.mode === 'full_se' ? 'Full SE Standard' : 'Solo / Indie'}
            </span>
            <span className="rounded border border-[#E5E5E3] bg-[#F7F7F5] px-2 py-0.5 capitalize text-[#1F1F1F]">
              Lifecycle: {project.lifecycle_model.replace('_', '-')}
            </span>
            <span className="rounded border border-[#E5E5E3] bg-[#F7F7F5] px-2 py-0.5 tabular-nums text-[#1F1F1F]">
              Completion: {progress.percentage}% ({progress.completedCount}/{progress.totalCount})
            </span>
          </div>

          {project.tech_stack.length > 0 && (
            <p className="mt-3 text-xs text-[#6B6B68]">
              <strong className="text-[#1F1F1F]">Tech Stack:</strong>{' '}
              {project.tech_stack.join(' · ')}
            </p>
          )}
        </header>

        {/* Phases Summary */}
        <section className="mt-8 space-y-6">
          <h2 className="text-lg font-semibold tracking-tight text-[#1F1F1F]">
            1. SDLC Phase Deliverables (Phases 0–8)
          </h2>

          {SDLC_PHASES.map((phase) => (
            <div key={phase.number} className="break-inside-avoid rounded-lg border border-[#E5E5E3] p-4">
              <div className="flex items-center justify-between border-b border-[#E5E5E3] pb-2">
                <h3 className="text-sm font-semibold text-[#1F1F1F]">
                  <span className="mr-2 font-mono text-xs text-[#6B6B68]">{phase.code}</span>
                  {phase.title}
                </h3>
              </div>

              <div className="mt-3 space-y-2.5">
                {phase.steps.map((step) => {
                  const rec = stepsByKey[step.key];
                  return (
                    <div key={step.key} className="text-xs">
                      <div className="flex items-center justify-between">
                        <span className="font-medium text-[#1F1F1F]">
                          <span className="mr-1.5 font-mono text-[11px] text-[#6B6B68]">
                            {step.code}
                          </span>
                          {step.title}
                        </span>
                        <span className="rounded border border-[#E5E5E3] bg-[#F7F7F5] px-1.5 py-0.5 font-mono text-[10px] uppercase text-[#6B6B68]">
                          {rec?.status ?? 'not_started'}
                        </span>
                      </div>
                      {rec?.artifact_url && (
                        <p className="mt-0.5 font-mono text-[11px] text-[#6B6B68]">
                          Artifact: {rec.artifact_url}
                        </p>
                      )}
                      {rec?.data_payload?.uploaded_artifact && (
                        <p className="mt-0.5 font-mono text-[11px] text-[#6B6B68]">
                          Uploaded: {rec.data_payload.uploaded_artifact.name}
                        </p>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          ))}
        </section>

        {/* Requirements Register */}
        <section className="mt-8 break-inside-avoid">
          <h2 className="mb-3 text-lg font-semibold tracking-tight text-[#1F1F1F]">
            2. Requirements Register ({requirements.length})
          </h2>
          {requirements.length === 0 ? (
            <p className="text-xs text-[#6B6B68]">No requirements.</p>
          ) : (
            <table className="w-full border-collapse border border-[#E5E5E3] text-left text-xs">
              <thead className="bg-[#F7F7F5]">
                <tr>
                  <th className="border border-[#E5E5E3] px-2.5 py-1.5 font-mono">Code</th>
                  <th className="border border-[#E5E5E3] px-2.5 py-1.5">Type</th>
                  <th className="border border-[#E5E5E3] px-2.5 py-1.5">Title &amp; Spec</th>
                  <th className="border border-[#E5E5E3] px-2.5 py-1.5">Priority</th>
                  <th className="border border-[#E5E5E3] px-2.5 py-1.5">Status</th>
                </tr>
              </thead>
              <tbody>
                {requirements.map((req) => (
                  <tr key={req.id}>
                    <td className="border border-[#E5E5E3] px-2.5 py-1.5 font-mono font-semibold">
                      {req.req_code}
                    </td>
                    <td className="border border-[#E5E5E3] px-2.5 py-1.5">{req.req_type}</td>
                    <td className="border border-[#E5E5E3] px-2.5 py-1.5">
                      <span className="font-medium">{req.title}</span>
                      {req.description && ` — ${req.description}`}
                    </td>
                    <td className="border border-[#E5E5E3] px-2.5 py-1.5 capitalize">{req.priority}</td>
                    <td className="border border-[#E5E5E3] px-2.5 py-1.5 capitalize">{req.status}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </section>

        {/* WBS Tasks */}
        <section className="mt-8 break-inside-avoid">
          <h2 className="mb-3 text-lg font-semibold tracking-tight text-[#1F1F1F]">
            3. WBS &amp; Agile Tasks ({wbsTasks.length})
          </h2>
          {wbsTasks.length === 0 ? (
            <p className="text-xs text-[#6B6B68]">No tasks.</p>
          ) : (
            <table className="w-full border-collapse border border-[#E5E5E3] text-left text-xs">
              <thead className="bg-[#F7F7F5]">
                <tr>
                  <th className="border border-[#E5E5E3] px-2.5 py-1.5 font-mono">Code</th>
                  <th className="border border-[#E5E5E3] px-2.5 py-1.5">Title</th>
                  <th className="border border-[#E5E5E3] px-2.5 py-1.5">Status</th>
                  <th className="border border-[#E5E5E3] px-2.5 py-1.5">Schedule</th>
                  <th className="border border-[#E5E5E3] px-2.5 py-1.5 text-right">Pts</th>
                </tr>
              </thead>
              <tbody>
                {wbsTasks.map((t) => (
                  <tr key={t.id}>
                    <td className="border border-[#E5E5E3] px-2.5 py-1.5 font-mono font-semibold">
                      {t.wbs_code}
                    </td>
                    <td className="border border-[#E5E5E3] px-2.5 py-1.5">{t.title}</td>
                    <td className="border border-[#E5E5E3] px-2.5 py-1.5">{t.kanban_status}</td>
                    <td className="border border-[#E5E5E3] px-2.5 py-1.5 font-mono text-[11px] tabular-nums">
                      {t.start_date || t.end_date
                        ? `${t.start_date ?? '?'} → ${t.end_date ?? '?'}`
                        : '—'}
                    </td>
                    <td className="border border-[#E5E5E3] px-2.5 py-1.5 text-right font-mono tabular-nums">
                      {t.story_points ?? 0}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </section>

        {/* RTM */}
        <section className="mt-8 break-inside-avoid">
          <h2 className="mb-3 text-lg font-semibold tracking-tight text-[#1F1F1F]">
            4. Requirements Traceability Matrix (RTM)
          </h2>
          {reqsToTrace.length === 0 ? (
            <p className="text-xs text-[#6B6B68]">No requirements.</p>
          ) : (
            <table className="w-full border-collapse border border-[#E5E5E3] text-left text-xs">
              <thead className="bg-[#F7F7F5]">
                <tr>
                  <th className="border border-[#E5E5E3] px-2.5 py-1.5 font-mono">FR Code</th>
                  <th className="border border-[#E5E5E3] px-2.5 py-1.5">Requirement</th>
                  <th className="border border-[#E5E5E3] px-2.5 py-1.5">Linked Test Cases</th>
                </tr>
              </thead>
              <tbody>
                {reqsToTrace.map((req) => {
                  const linked = testCases.filter((tc) => tc.requirement_id === req.id);
                  return (
                    <tr key={req.id}>
                      <td className="border border-[#E5E5E3] px-2.5 py-1.5 font-mono font-semibold">
                        {req.req_code}
                      </td>
                      <td className="border border-[#E5E5E3] px-2.5 py-1.5">{req.title}</td>
                      <td className="border border-[#E5E5E3] px-2.5 py-1.5 font-mono text-[11px]">
                        {linked.length > 0
                          ? linked.map((tc) => `${tc.test_code} (${tc.status})`).join(', ')
                          : 'Uncovered'}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          )}
        </section>

        {/* Defects */}
        <section className="mt-8 break-inside-avoid">
          <h2 className="mb-3 text-lg font-semibold tracking-tight text-[#1F1F1F]">
            5. Defect Register (RPN Sorted) &amp; Change Log ({changeLogs.length})
          </h2>
          {sortedDefects.length === 0 ? (
            <p className="text-xs text-[#6B6B68]">No defects.</p>
          ) : (
            <table className="w-full border-collapse border border-[#E5E5E3] text-left text-xs">
              <thead className="bg-[#F7F7F5]">
                <tr>
                  <th className="border border-[#E5E5E3] px-2.5 py-1.5 font-mono">Bug ID</th>
                  <th className="border border-[#E5E5E3] px-2.5 py-1.5">Title</th>
                  <th className="border border-[#E5E5E3] px-2.5 py-1.5 font-mono">S × L × R</th>
                  <th className="border border-[#E5E5E3] px-2.5 py-1.5 font-mono">RPN</th>
                  <th className="border border-[#E5E5E3] px-2.5 py-1.5">Status</th>
                </tr>
              </thead>
              <tbody>
                {sortedDefects.map((d) => (
                  <tr key={d.id}>
                    <td className="border border-[#E5E5E3] px-2.5 py-1.5 font-mono font-semibold">
                      {d.defect_code}
                    </td>
                    <td className="border border-[#E5E5E3] px-2.5 py-1.5">{d.title}</td>
                    <td className="border border-[#E5E5E3] px-2.5 py-1.5 font-mono tabular-nums">
                      {d.severity}×{d.likelihood}×{d.repeatability}
                    </td>
                    <td className="border border-[#E5E5E3] px-2.5 py-1.5 font-mono font-semibold tabular-nums">
                      {d.rpn}
                    </td>
                    <td className="border border-[#E5E5E3] px-2.5 py-1.5">{d.status}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </section>
      </article>
    </div>
  );
}
