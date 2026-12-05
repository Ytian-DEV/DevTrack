'use client';

import { useEffect, useRef, useState } from 'react';
import {
  AlertCircle,
  CheckSquare,
  FileCheck2,
  History,
  Loader2,
  Plus,
  Square,
  Trash2,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { nextClientId } from '@/lib/sdlc/id';
import { createClient } from '@/lib/supabase/client';
import { cn } from '@/lib/utils';
import { MATTE_BANNER, MATTE_CHECKED_CARD, MATTE_DELETE_BTN } from '@/lib/ui/tones';
import type { ChangeLogRow, RdmChecklistPayload } from '@/types/database';

interface RdmChangeLogToolProps {
  projectId: string;
  userEmail: string;
  value: RdmChecklistPayload | undefined;
  initialChangeLogs: ChangeLogRow[];
  onChange: (next: RdmChecklistPayload) => void;
  onChangeLogsCountChange: (count: number) => void;
  onLogsChange?: (logs: ChangeLogRow[]) => void;
}

const RDM_STEPS: { id: string; step: number; title: string; detail: string }[] = [
  {
    id: 'identify_stakeholders',
    step: 1,
    title: 'Identify Stakeholders',
    detail: 'Confirm sponsors, users, and reviewers.',
  },
  {
    id: 'determine_requirements',
    step: 2,
    title: 'Determine Requirements',
    detail: 'Gather UR, FR, and NFR via surveys/interviews.',
  },
  {
    id: 'check_completeness',
    step: 3,
    title: 'Check Completeness',
    detail: 'Confirm linked URs and measurable NFRs.',
  },
  {
    id: 'document_requirements',
    step: 4,
    title: 'Document Requirements',
    detail: 'Record UR → FR/NFR mapping and models.',
  },
  {
    id: 'review_signoff',
    step: 5,
    title: 'Review & Sign-Off',
    detail: 'Approve v1.0 baseline before locking scope.',
  },
  {
    id: 'manage_changes',
    step: 6,
    title: 'Manage Changes',
    detail: 'Log post-baseline edits below.',
  },
];

export function RdmChangeLogTool({
  projectId,
  userEmail,
  value,
  initialChangeLogs,
  onChange,
  onChangeLogsCountChange,
  onLogsChange,
}: RdmChangeLogToolProps) {
  const data: RdmChecklistPayload = {
    completedSteps: value?.completedSteps ?? [],
    signOffBy: value?.signOffBy ?? '',
    signOffDate: value?.signOffDate ?? '',
    baselineVersion: value?.baselineVersion ?? '1.0.0',
  };

  const [logs, setLogs] = useState<ChangeLogRow[]>(initialChangeLogs);
  const logsRef = useRef(logs);
  useEffect(() => {
    logsRef.current = logs;
  }, [logs]);
  const [editorName, setEditorName] = useState(userEmail || 'Lead Developer');
  const [sectionChanged, setSectionChanged] = useState('');
  const [version, setVersion] = useState('1.0.0');
  const [description, setDescription] = useState('');
  const [submitting] = useState(false);
  const [deletingId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  function syncLogs(nextLogs: ChangeLogRow[]) {
    logsRef.current = nextLogs;
    setLogs(nextLogs);
    onChangeLogsCountChange(nextLogs.length);
    onLogsChange?.(nextLogs);
  }

  function toggleRdmStep(stepId: string) {
    const exists = data.completedSteps.includes(stepId);
    const completedSteps = exists
      ? data.completedSteps.filter((id) => id !== stepId)
      : [...data.completedSteps, stepId];
    onChange({ ...data, completedSteps });
  }

  async function handleAddLog(e: React.FormEvent) {
    e.preventDefault();
    setError(null);

    const trimmedSection = sectionChanged.trim();
    const trimmedDesc = description.trim();
    const trimmedVersion = version.trim() || '1.0.0';
    const trimmedEditor = editorName.trim() || userEmail || 'Owner';

    if (!trimmedSection || !trimmedDesc) {
      setError('Section Changed and Change Description are required.');
      return;
    }

    const tempId = nextClientId('temp-log');
    const optimisticEntry: ChangeLogRow = {
      id: tempId,
      project_id: projectId,
      phase_number: 2,
      version: trimmedVersion,
      change_type: 'requirement',
      summary: trimmedSection,
      rationale: trimmedDesc,
      approved_by: trimmedEditor,
      created_at: new Date().toISOString(),
    };

    syncLogs([optimisticEntry, ...logsRef.current]);
    setSectionChanged('');
    setDescription('');

    try {
      const supabase = createClient();
      const { data: inserted, error: insertError } = await supabase
        .from('change_logs')
        .insert({
          project_id: projectId,
          phase_number: 2,
          version: trimmedVersion,
          change_type: 'requirement',
          summary: trimmedSection,
          rationale: trimmedDesc,
          approved_by: trimmedEditor,
        })
        .select('*')
        .single();

      if (insertError || !inserted) {
        syncLogs(logsRef.current.filter((l) => l.id !== tempId));
        setError(insertError?.message ?? 'Failed to add change log.');
        return;
      }

      syncLogs(logsRef.current.map((l) => (l.id === tempId ? (inserted as ChangeLogRow) : l)));
    } catch (err) {
      syncLogs(logsRef.current.filter((l) => l.id !== tempId));
      setError(err instanceof Error ? err.message : 'Could not log change.');
    }
  }

  async function handleDeleteLog(id: string) {
    setError(null);
    const snapshot = logsRef.current;
    syncLogs(snapshot.filter((l) => l.id !== id));

    if (id.startsWith('temp-')) return;

    try {
      const supabase = createClient();
      const { error: delError } = await supabase
        .from('change_logs')
        .delete()
        .eq('id', id)
        .eq('project_id', projectId);
      if (delError) {
        syncLogs(snapshot);
        setError(delError.message);
      }
    } catch (err) {
      syncLogs(snapshot);
      setError(err instanceof Error ? err.message : 'Could not delete entry.');
    }
  }

  return (
    <div className="grid items-start gap-[16px] xl:grid-cols-2">
      {/* 1. 6-Step RDM Checklist */}
      <section className="rounded-[16px] border border-[var(--border-default)] bg-[var(--bg-surface)] p-[20px]">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
          <h3 className="flex items-center gap-2 text-[15px] font-semibold text-[var(--text-primary)]">
            <FileCheck2 className="size-4" />
            1. RDM Checklist
          </h3>
          <span className="rounded-[12px] border border-[var(--border-default)] bg-[var(--bg-subtle)] px-2.5 py-0.5 text-[11px] font-medium text-[var(--text-primary)] tabular-nums">
            {data.completedSteps.length} / {RDM_STEPS.length}
          </span>
        </div>

        <div className="grid gap-2 sm:grid-cols-2">
          {RDM_STEPS.map((item) => {
            const checked = data.completedSteps.includes(item.id);
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => toggleRdmStep(item.id)}
                className={cn(
                  'flex items-start gap-2.5 rounded-[12px] border p-3 text-left transition-colors',
                  checked
                    ? MATTE_CHECKED_CARD
                    : 'border-[var(--border-default)] bg-[var(--bg-subtle)]/40 hover:bg-[var(--bg-subtle)]'
                )}
              >
                {checked ? (
                  <CheckSquare className="mt-0.5 size-4 shrink-0 text-[var(--status-success)]" />
                ) : (
                  <Square className="mt-0.5 size-4 shrink-0 text-[var(--text-secondary)]" />
                )}
                <div>
                  <p className="text-xs font-semibold text-[var(--text-primary)]">
                    <span className="mr-1.5 font-mono text-[10px] text-[var(--text-secondary)]">
                      0{item.step}
                    </span>
                    {item.title}
                  </p>
                  <p className="mt-0.5 text-[11px] text-[var(--text-secondary)]">{item.detail}</p>
                </div>
              </button>
            );
          })}
        </div>

        <div className="mt-4 grid gap-3 border-t border-[var(--border-default)] pt-4 sm:grid-cols-3">
          <div className="space-y-1">
            <Label className="text-[11px] text-[var(--text-secondary)]">Baseline Version</Label>
            <Input
              value={data.baselineVersion}
              onChange={(e) => onChange({ ...data, baselineVersion: e.target.value })}
              placeholder="1.0.0"
              className="h-9 font-mono text-xs"
            />
          </div>
          <div className="space-y-1">
            <Label className="text-[11px] text-[var(--text-secondary)]">Signed Off By</Label>
            <Input
              value={data.signOffBy}
              onChange={(e) => onChange({ ...data, signOffBy: e.target.value })}
              placeholder="Sponsor / Owner"
              className="h-9 text-xs"
            />
          </div>
          <div className="space-y-1">
            <Label className="text-[11px] text-[var(--text-secondary)]">Sign-Off Date</Label>
            <Input
              type="date"
              value={data.signOffDate}
              onChange={(e) => onChange({ ...data, signOffDate: e.target.value })}
              className="h-9 font-mono text-xs"
            />
          </div>
        </div>
      </section>

      {/* 2. Live Supabase Change Log */}
      <section className="rounded-[16px] border border-[var(--border-default)] bg-[var(--bg-surface)] p-[20px]">
        <div className="mb-4 flex items-center justify-between">
          <h3 className="flex items-center gap-2 text-[15px] font-semibold text-[var(--text-primary)]">
            <History className="size-4" />
            2. Change Log
          </h3>
          <span className="rounded-[12px] border border-[var(--border-default)] bg-[var(--bg-subtle)] px-2.5 py-0.5 text-[11px] font-medium text-[var(--text-primary)] tabular-nums">
            {logs.length} entries
          </span>
        </div>

        {error && (
          <div className={cn('mb-4 flex items-start gap-2 rounded-[12px] p-3 text-xs', MATTE_BANNER.error)}>
            <AlertCircle className="mt-0.5 size-4 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        <form
          onSubmit={handleAddLog}
          className="space-y-3 rounded-[12px] border border-[var(--border-default)] bg-[var(--bg-subtle)]/40 p-4"
        >
          <div className="grid gap-2 sm:grid-cols-[1fr_1fr_96px]">
            <div className="space-y-1">
              <Label className="text-[11px] text-[var(--text-secondary)]">Editor Name</Label>
              <Input
                value={editorName}
                onChange={(e) => setEditorName(e.target.value)}
                placeholder="Your name or email"
                className="h-8 bg-[var(--bg-surface)] text-xs"
              />
            </div>
            <div className="space-y-1">
              <Label className="text-[11px] text-[var(--text-secondary)]">Section Changed</Label>
              <Input
                value={sectionChanged}
                onChange={(e) => setSectionChanged(e.target.value)}
                placeholder="e.g., FR 1.2 OAuth Scope"
                className="h-8 bg-[var(--bg-surface)] text-xs"
              />
            </div>
            <div className="space-y-1">
              <Label className="text-[11px] text-[var(--text-secondary)]">Version</Label>
              <Input
                value={version}
                onChange={(e) => setVersion(e.target.value)}
                placeholder="1.0.1"
                className="h-8 bg-[var(--bg-surface)] font-mono text-xs"
              />
            </div>
          </div>

          <div className="flex flex-col gap-2 sm:flex-row sm:items-end">
            <div className="flex-1 space-y-1">
              <Label className="text-[11px] text-[var(--text-secondary)]">
                Description &amp; Rationale
              </Label>
              <Textarea
                rows={2}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="What changed and why..."
                className="bg-[var(--bg-surface)] text-xs"
              />
            </div>
            <Button type="submit" disabled={submitting} size="sm" className="h-9 px-4">
              {submitting ? (
                <>
                  <Loader2 className="size-3.5 animate-spin" />
                  Logging...
                </>
              ) : (
                <>
                  <Plus className="size-3.5" />
                  Log Change
                </>
              )}
            </Button>
          </div>
        </form>

        <div className="mt-4 overflow-x-auto">
          <table className="w-full min-w-[520px] text-left text-xs">
            <thead>
              <tr className="bg-[var(--bg-subtle)] text-[var(--text-secondary)]">
                <th className="w-20 rounded-l-[8px] px-3 py-2 font-medium">Version</th>
                <th className="w-32 px-3 py-2 font-medium">Section Changed</th>
                <th className="px-3 py-2 font-medium">Description</th>
                <th className="w-28 px-3 py-2 font-medium">Editor</th>
                <th className="w-24 px-3 py-2 font-medium">Timestamp</th>
                <th className="w-10 rounded-r-[8px] px-2 py-2" />
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--border-default)]">
              {logs.length === 0 ? (
                <tr>
                  <td colSpan={6} className="px-3 py-6 text-center text-xs text-[var(--text-secondary)]">
                    No changes logged.
                  </td>
                </tr>
              ) : (
                logs.map((entry) => (
                  <tr key={entry.id} className="align-top">
                    <td className="px-3 py-2.5 font-mono text-[11px] font-semibold text-[var(--text-primary)]">
                      v{entry.version}
                    </td>
                    <td className="px-3 py-2.5 font-medium text-[var(--text-primary)]">
                      {entry.summary}
                    </td>
                    <td className="px-3 py-2.5 text-[var(--text-secondary)]">{entry.rationale}</td>
                    <td className="px-3 py-2.5 text-[11px] text-[var(--text-secondary)]">
                      {entry.approved_by || '—'}
                    </td>
                    <td className="px-3 py-2.5 font-mono text-[10px] text-[var(--text-secondary)] tabular-nums">
                      {new Date(entry.created_at).toLocaleDateString('en-US', {
                        month: 'short',
                        day: 'numeric',
                        year: 'numeric',
                      })}
                    </td>
                    <td className="px-2 py-2.5 text-right">
                      <button
                        type="button"
                        disabled={deletingId === entry.id || entry.id.startsWith('temp-')}
                        onClick={() => handleDeleteLog(entry.id)}
                        aria-label="Delete change log entry"
                        className={cn(MATTE_DELETE_BTN, 'disabled:opacity-50')}
                      >
                        {deletingId === entry.id ? (
                          <Loader2 className="size-3.5 animate-spin text-[var(--status-danger)]" />
                        ) : (
                          <Trash2 className="size-3.5" />
                        )}
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
