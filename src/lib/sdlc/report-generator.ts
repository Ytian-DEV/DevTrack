import { calculateCostBenefit, formatCurrency } from '@/lib/sdlc/financials';
import { calculateFpaEffort } from '@/lib/sdlc/fpa';
import { computeProjectProgress } from '@/lib/sdlc/gating';
import {
  QUALITY_ETHICS_CHECKS,
  QUALITY_ISO_ATTRIBUTES,
  SDLC_PHASES,
} from '@/lib/sdlc/phases';
import type {
  ChangeLogRow,
  DefectRow,
  Project,
  ProjectStep,
  RequirementRow,
  TestCaseRow,
  WbsTaskRow,
} from '@/types/database';

export interface ProjectReportBundle {
  project: Project;
  steps: ProjectStep[];
  requirements: RequirementRow[];
  changeLogs: ChangeLogRow[];
  wbsTasks: WbsTaskRow[];
  testCases: TestCaseRow[];
  defects: DefectRow[];
}

export function slugifyProjectName(name: string): string {
  return (
    name
      .toLowerCase()
      .trim()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-+|-+$/g, '') || 'devtrack-project'
  );
}

function escapeCell(value: string | null | undefined): string {
  return (value ?? '').replace(/\|/g, '\\|').replace(/\r?\n/g, ' ').trim() || '—';
}

export function generateProjectMarkdownReport(bundle: ProjectReportBundle): string {
  const { project, steps, requirements, changeLogs, wbsTasks, testCases, defects } = bundle;
  const progress = computeProjectProgress(steps, project.mode);
  const stepsByKey: Record<string, ProjectStep> = {};
  for (const s of steps) stepsByKey[s.step_key] = s;

  const lines: string[] = [];

  lines.push(`# ${project.name} — SDLC Project Report`);
  if (project.tagline) {
    lines.push(`> ${project.tagline}`);
  }
  lines.push('');
  lines.push('## Project Overview');
  lines.push(`- **Workflow Mode:** ${project.mode === 'full_se' ? 'Full SE Standard (Strict Gating)' : 'Solo / Indie (Soft Gating)'}`);
  lines.push(`- **Lifecycle Model:** ${project.lifecycle_model}`);
  lines.push(`- **Software Category:** ${project.software_category}`);
  lines.push(`- **Tech Stack:** ${project.tech_stack.length > 0 ? project.tech_stack.join(', ') : 'Not specified'}`);
  lines.push(`- **Overall Progress:** ${progress.percentage}% (${progress.completedCount}/${progress.totalCount} steps)`);
  lines.push('');

  // Phase-by-Phase Deliverables
  for (const phase of SDLC_PHASES) {
    lines.push(`---`);
    lines.push(`## Phase ${phase.number} (${phase.code}) — ${phase.title}`);
    lines.push(`${phase.description}`);
    lines.push('');

    for (const stepDef of phase.steps) {
      const record = stepsByKey[stepDef.key];
      const statusLabel = record?.status ?? 'not_started';
      lines.push(`### ${stepDef.code} · ${stepDef.title} \`[${statusLabel}]\``);

      const p = record?.data_payload;
      if (p?.fields) {
        for (const [k, v] of Object.entries(p.fields)) {
          const formatted = Array.isArray(v) ? v.join(', ') : v;
          if (formatted?.trim()) {
            lines.push(`- **${k}:** ${formatted.trim()}`);
          }
        }
      }

      if (p?.drivingForce) {
        const df = p.drivingForce;
        if (df.drivingForce) lines.push(`- **Driving Force:** ${df.drivingForce}`);
        if (df.swot.strengths) lines.push(`- **SWOT Strengths:** ${df.swot.strengths}`);
        if (df.swot.weaknesses) lines.push(`- **SWOT Weaknesses:** ${df.swot.weaknesses}`);
        if (df.swot.opportunities) lines.push(`- **SWOT Opportunities:** ${df.swot.opportunities}`);
        if (df.swot.threats) lines.push(`- **SWOT Threats:** ${df.swot.threats}`);
      }

      if (p?.costBenefit) {
        const cb = calculateCostBenefit(p.costBenefit);
        lines.push(
          `- **5-Year Cost-Benefit (${p.costBenefit.discountRate}% discount):** NPV = ${formatCurrency(Math.round(cb.npv))}, Payback = ${cb.payback.formatted}, 5-Yr NCF = ${formatCurrency(Math.round(cb.totalNcf))}`
        );
      }

      if (p?.stakeholdersSurvey?.stakeholders?.length) {
        lines.push(`- **Stakeholders Logged:** ${p.stakeholdersSurvey.stakeholders.map((s) => `${s.nameRole} (${s.type}, ${s.influence})`).join('; ')}`);
      }

      if (p?.scopeStatement) {
        if (p.scopeStatement.description) lines.push(`- **Scope Description:** ${p.scopeStatement.description}`);
        if (p.scopeStatement.deliverables.length) {
          lines.push(`- **Deliverables:** ${p.scopeStatement.deliverables.map((d) => d.text).filter(Boolean).join('; ')}`);
        }
        if (p.scopeStatement.exclusions) lines.push(`- **Exclusions:** ${p.scopeStatement.exclusions}`);
      }

      if (p?.fpaEstimator) {
        const fpa = calculateFpaEffort(p.fpaEstimator);
        lines.push(
          `- **FPA & Effort:** Adjusted FP = ${fpa.adjustedFp.toFixed(1)}, Effort = ${Math.round(fpa.personHours)} hrs (${fpa.personMonths.toFixed(2)} person-months), COCOMO = ${fpa.cocomoMonths.toFixed(2)} pm`
        );
      }

      if (p?.dataDesign) {
        const verifiedForms = Object.entries(p.dataDesign.normalForms)
          .filter(([, ok]) => ok)
          .map(([k]) => k.toUpperCase());
        lines.push(`- **Database Paradigm:** ${p.dataDesign.databaseType} | **Normal Forms:** ${verifiedForms.join(', ') || 'None checked'}`);
      }

      if (p?.architectureDesign) {
        lines.push(`- **Architecture:** Software = ${p.architectureDesign.softwarePattern}, System = ${p.architectureDesign.systemArchitecture}`);
      }

      if (p?.componentDesign?.patterns?.length) {
        lines.push(`- **Design Patterns:** ${p.componentDesign.patterns.join(', ')}`);
      }

      if (p?.testExecution?.cycles?.length) {
        const executed = p.testExecution.cycles.filter((c) => c.status !== 'not_started');
        if (executed.length > 0) {
          lines.push(`- **Test Cycles:** ${executed.map((c) => `${c.label} (${c.status})`).join(', ')}`);
        }
      }

      if (p?.rolloutDocs) {
        lines.push(`- **Rollout Strategy:** ${p.rolloutDocs.strategy}`);
      }

      if (p?.pitchDeck?.slides?.length) {
        for (const slide of p.pitchDeck.slides) {
          if (slide.content.trim()) {
            lines.push(`  - **Slide ${slide.number} (${slide.title}):** ${slide.content.trim()}`);
          }
        }
      }

      if (p?.closurePostmortem) {
        const cp = p.closurePostmortem;
        if (cp.signOffBy) lines.push(`- **Closure Sign-Off:** ${cp.signOffBy} (${cp.signOffDate || 'Date N/A'})`);
        if (cp.wentWell) lines.push(`- **What Went Well:** ${cp.wentWell}`);
        if (cp.didntGoWell) lines.push(`- **What Didn't Go Well:** ${cp.didntGoWell}`);
        if (cp.keyTakeaways) lines.push(`- **Key Takeaways:** ${cp.keyTakeaways}`);
      }

      if (p?.maintenance?.releases?.length) {
        for (const rel of p.maintenance.releases) {
          lines.push(`- **Release ${rel.version}** (${rel.releaseDate || 'TBD'}): ${rel.summary}`);
        }
      }

      if (p?.v2Backlog?.items?.length) {
        for (const item of p.v2Backlog.items) {
          lines.push(`- **${item.code}** [${item.category} / ${item.priority}]: ${item.title}`);
        }
      }

      if (p?.notes?.trim()) {
        lines.push(`- **Notes:** ${p.notes.trim()}`);
      }
      if (record?.artifact_url?.trim()) {
        lines.push(`- **External Artifact:** ${record.artifact_url.trim()}`);
      }
      if (p?.uploaded_artifact?.url) {
        lines.push(`- **Uploaded File:** [${p.uploaded_artifact.name}](${p.uploaded_artifact.url})`);
      }

      lines.push('');
    }
  }

  // Live Requirements Table
  lines.push('---');
  lines.push('## Requirements Register (UR → FR / NFR)');
  if (requirements.length === 0) {
    lines.push('_No requirements logged yet._');
  } else {
    lines.push('| Code | Type | Title / Description | Priority | Status |');
    lines.push('| --- | --- | --- | --- | --- |');
    for (const r of requirements) {
      lines.push(
        `| \`${r.req_code}\` | ${r.req_type} | ${escapeCell(r.title)}${r.description ? ` — ${escapeCell(r.description)}` : ''} | ${r.priority} | ${r.status} |`
      );
    }
  }
  lines.push('');

  // Change Logs
  lines.push('## Requirements & Baseline Change Log');
  if (changeLogs.length === 0) {
    lines.push('_No change log entries recorded._');
  } else {
    lines.push('| Version | Section | Rationale | Editor |');
    lines.push('| --- | --- | --- | --- |');
    for (const c of changeLogs) {
      lines.push(
        `| v${c.version} | ${escapeCell(c.summary)} | ${escapeCell(c.rationale)} | ${escapeCell(c.approved_by)} |`
      );
    }
  }
  lines.push('');

  // WBS & Agile Tasks
  lines.push('## WBS & Agile Execution Tasks');
  if (wbsTasks.length === 0) {
    lines.push('_No WBS tasks recorded._');
  } else {
    lines.push('| WBS Code | Level | Title | Status | Dates | Story Pts |');
    lines.push('| --- | --- | --- | --- | --- | --- |');
    for (const t of wbsTasks) {
      const dates = t.start_date || t.end_date ? `${t.start_date ?? '?'} → ${t.end_date ?? '?'}` : '—';
      lines.push(
        `| \`${t.wbs_code}\` | ${t.task_level} | ${escapeCell(t.title)} | ${t.kanban_status} | ${dates} | ${t.story_points ?? 0} |`
      );
    }
  }
  lines.push('');

  // Auto-RTM
  const functionalReqs = requirements.filter((r) => r.req_type === 'functional');
  const reqsToTrace = functionalReqs.length > 0 ? functionalReqs : requirements;
  const covered = reqsToTrace.filter((r) => testCases.some((tc) => tc.requirement_id === r.id)).length;
  const coveragePct = reqsToTrace.length > 0 ? Math.round((covered / reqsToTrace.length) * 100) : 0;
  const executed = testCases.filter((tc) => tc.status === 'passed' || tc.status === 'failed');
  const passed = testCases.filter((tc) => tc.status === 'passed').length;
  const passRatePct = executed.length > 0 ? Math.round((passed / executed.length) * 100) : 0;

  lines.push('## Requirements Traceability Matrix (RTM)');
  lines.push(`- **Requirement Test Coverage:** ${coveragePct}% (${covered}/${reqsToTrace.length})`);
  lines.push(`- **Execution Pass Rate:** ${passRatePct}% (${passed}/${executed.length} executed)`);
  lines.push('');
  if (reqsToTrace.length > 0) {
    lines.push('| Requirement | Linked Test Cases |');
    lines.push('| --- | --- |');
    for (const req of reqsToTrace) {
      const linked = testCases.filter((tc) => tc.requirement_id === req.id);
      const tcText =
        linked.length > 0
          ? linked.map((tc) => `\`${tc.test_code}\` (${tc.status})`).join(', ')
          : 'Uncovered';
      lines.push(`| \`${req.req_code}\` ${escapeCell(req.title)} | ${tcText} |`);
    }
  }
  lines.push('');

  // Defects Sorted by RPN
  const sortedDefects = [...defects].sort((a, b) => (b.rpn ?? 0) - (a.rpn ?? 0));
  lines.push('## Defect Register (Sorted by RPN)');
  if (sortedDefects.length === 0) {
    lines.push('_Zero defects logged._');
  } else {
    lines.push('| Bug ID | Title | S × L × R | RPN | Status |');
    lines.push('| --- | --- | --- | --- | --- |');
    for (const d of sortedDefects) {
      lines.push(
        `| \`${d.defect_code}\` | ${escapeCell(d.title)} | ${d.severity}×${d.likelihood}×${d.repeatability} | **${d.rpn}** | ${d.status} |`
      );
    }
  }
  lines.push('');

  // Quality in Mind Compass
  const isoChecked = QUALITY_ISO_ATTRIBUTES.filter(
    (item) => project.quality_compass?.isoAttributes?.[item.id]
  ).map((i) => i.label);
  const ethicsChecked = QUALITY_ETHICS_CHECKS.filter(
    (item) => project.quality_compass?.ethicsChecks?.[item.id]
  ).map((i) => i.label);

  lines.push('## Quality in Mind Compass');
  lines.push(`- **ISO/IEC 25010:2023 Verified (${isoChecked.length}/${QUALITY_ISO_ATTRIBUTES.length}):** ${isoChecked.join(', ') || 'None'}`);
  lines.push(`- **Ethics & Privacy Verified (${ethicsChecked.length}/${QUALITY_ETHICS_CHECKS.length}):** ${ethicsChecked.join(', ') || 'None'}`);
  if (project.quality_compass?.notes?.trim()) {
    lines.push(`- **Compass Notes:** ${project.quality_compass.notes.trim()}`);
  }
  lines.push('');

  return lines.join('\n');
}

export function downloadMarkdownReport(bundle: ProjectReportBundle) {
  const markdown = generateProjectMarkdownReport(bundle);
  const blob = new Blob([markdown], { type: 'text/markdown;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = `${slugifyProjectName(bundle.project.name)}-sdlc-report.md`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}
