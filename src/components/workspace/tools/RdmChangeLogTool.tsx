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
import { MATTE_BADGE, MATTE_BANNER, MATTE_CHECKED_CARD, MATTE_DELETE_BTN } from '@/lib/ui/tones';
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
    <div className="space-y-6">
      {/* 1. 6-Step RDM Checklist */}
      <div className="rounded-xl border border-[#E5E5E3] bg-[#FFFFFF] p-5">
        <div className="mb-4 flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
          <h3 className="flex items-center gap-2 text-sm font-semibold text-[#1F1F1F]">
            <FileCheck2 className="size-4" />
            1. RDM Checklist
          </h3>
          <span className={cn('rounded-full border px-2.5 py-0.5 text-[11px] font-medium tabular-nums', MATTE_BADGE.indigo)}>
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
                  'flex items-start gap-2.5 rounded-xl border p-3 text-left transition-colors',
                  checked
                    ? MATTE_CHECKED_CARD
                    : 'border-[#E5E5E3] bg-[#F7F7F5]/50 hover:border-[#B5B5B0] hover:bg-[#EFEFEC] active:bg-[#E4E4DF]'
                )}
              >
                {checked ? (
                  <CheckSquare className="mt-0.5 size-4 shrink-0 text-[#228564]" />
                ) : (
                  <Square className="mt-0.5 size-4 shrink-0 text-[#9B9B96]" />
                )}
                <div>
                  <p className="text-xs font-semibold text-[#1F1F1F]">
                    <span className="mr-1.5 font-mono text-[10px] text-[#6B6B68]">
                      0{item.step}
                    </span>
                    {item.title}
                  </p>
                  <p className="mt-0.5 text-[11px] text-[#6B6B68]">{item.detail}</p>
                </div>
              </button>
            );
          })}
        </div>

        <div className="mt-4 grid gap-3 border-t border-[#E5E5E3] pt-4 sm:grid-cols-3">
          <div className="space-y-1">
            <Label className="text-[11px] text-[#6B6B68]">Baseline Version</Label>
            <Input
              value={data.baselineVersion}
              onChange={(e) => onChange({ ...data, baselineVersion: e.target.value })}
              placeholder="1.0.0"
              className="h-8 border-[#E5E5E3] font-mono text-xs"
            />
          </div>
          <div className="space-y-1">
            <Label className="text-[11px] text-[#6B6B68]">Signed Off By</Label>
            <Input
              value={data.signOffBy}
              onChange={(e) => onChange({ ...data, signOffBy: e.target.value })}
              placeholder="Sponsor / Product Owner"
              className="h-8 border-[#E5E5E3] text-xs"
            />
          </div>
          <div className="space-y-1">
            <Label className="text-[11px] text-[#6B6B68]">Sign-Off Date</Label>
            <Input
              type="date"
              value={data.signOffDate}
              onChange={(e) => onChange({ ...data, signOffDate: e.target.value })}
              className="h-8 border-[#E5E5E3] font-mono text-xs"
            />
          </div>
        </div>
      </div>

      {/* 2. Live Supabase Change Log */}
      <div className="rounded-xl border border-[#E5E5E3] bg-[#FFFFFF] p-5">
        <div className="mb-4 flex items-center justify-between">
          <h3 className="flex items-center gap-2 text-sm font-semibold text-[#1F1F1F]">
            <History className="size-4" />
            2. Change Log
          </h3>
          <span className="rounded-full border border-[#E5E5E3] bg-[#F7F7F5] px-2.5 py-0.5 text-[11px] font-medium text-[#1F1F1F] tabular-nums">
            {logs.length} entries
          </span>
        </div>

        {error && (
          <div className={cn('mb-4 flex items-start gap-2 rounded-lg p-3 text-xs', MATTE_BANNER.error)}>
            <AlertCircle className="mt-0.5 size-4 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        <form
          onSubmit={handleAddLog}
          className="space-y-3 rounded-xl border border-[#E5E5E3] bg-[#F7F7F5]/60 p-4"
        >
          <div className="grid gap-2 sm:grid-cols-[1fr_1fr_110px]">
            <div className="space-y-1">
              <Label className="text-[11px] text-[#6B6B68]">Editor Name</Label>
              <Input
                value={editorName}
                onChange={(e) => setEditorName(e.target.value)}
                placeholder="Your name or email"
                className="h-8 border-[#E5E5E3] bg-[#FFFFFF] text-xs"
              />
            </div>
            <div className="space-y-1">
              <Label className="text-[11px] text-[#6B6B68]">Section Changed</Label>
              <Input
                value={sectionChanged}
                onChange={(e) => setSectionChanged(e.target.value)}
                placeholder="e.g., FR 1.2 OAuth Scope"
                className="h-8 border-[#E5E5E3] bg-[#FFFFFF] text-xs"
              />
            </div>
            <div className="space-y-1">
              <Label className="text-[11px] text-[#6B6B68]">Version</Label>
              <Input
                value={version}
                onChange={(e) => setVersion(e.target.value)}
                placeholder="1.0.1"
                className="h-8 border-[#E5E5E3] bg-[#FFFFFF] font-mono text-xs"
              />
            </div>
          </div>

          <div className="flex flex-col gap-2 sm:flex-row sm:items-end">
            <div className="flex-1 space-y-1">
              <Label className="text-[11px] text-[#6B6B68]">Description &amp; Rationale</Label>
              <Textarea
                rows={2}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="What changed and why..."
                className="border-[#E5E5E3] bg-[#FFFFFF] text-xs"
              />
            </div>
            <Button
              type="submit"
              disabled={submitting}
              className="h-8 bg-[#1F1F1F] px-3 text-xs text-white hover:bg-[#333333]"
            >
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

        <div className="mt-4 overflow-x-auto rounded-lg border border-[#E5E5E3]">
          <table className="w-full min-w-[600px] text-left text-xs">
            <thead className="border-b border-[#E5E5E3] bg-[#F7F7F5] text-[#6B6B68]">
              <tr>
                <th className="w-24 px-3 py-2 font-medium">Version</th>
                <th className="w-40 px-3 py-2 font-medium">Section Changed</th>
                <th className="px-3 py-2 font-medium">Description</th>
                <th className="w-36 px-3 py-2 font-medium">Editor</th>
                <th className="w-32 px-3 py-2 font-medium">Timestamp</th>
                <th className="w-10 px-2 py-2" />
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E5E5E3]">
              {logs.length === 0 ? (
                <tr>
                  <td colSpan={6} className="px-3 py-6 text-center text-xs text-[#6B6B68]">
                    No changes logged.
                  </td>
                </tr>
              ) : (
                logs.map((entry) => (
                  <tr key={entry.id} className="bg-[#FFFFFF] align-top">
                    <td className="px-3 py-2.5 font-mono text-[11px] font-semibold text-[#1F1F1F]">
                      v{entry.version}
                    </td>
                    <td className="px-3 py-2.5 font-medium text-[#1F1F1F]">{entry.summary}</td>
                    <td className="px-3 py-2.5 text-[#6B6B68]">{entry.rationale}</td>
                    <td className="px-3 py-2.5 text-[11px] text-[#6B6B68]">
                      {entry.approved_by || '—'}
                    </td>
                    <td className="px-3 py-2.5 font-mono text-[10px] text-[#6B6B68] tabular-nums">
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
                          <Loader2 className="size-3.5 animate-spin text-red-600" />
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
      </div>
    </div>
  );
}
