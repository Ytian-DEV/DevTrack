'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertCircle,
  BarChart3,
  Bug,
  CheckSquare,
  Loader2,
  Plus,
  Square,
  Trash2,
} from 'lucide-react';
import {
  Bar,
  CartesianGrid,
  ComposedChart,
  Legend,
  Line,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea';
import { nextClientId } from '@/lib/sdlc/id';
import { createClient } from '@/lib/supabase/client';
import { cn } from '@/lib/utils';
import { MATTE_BADGE, MATTE_BANNER, MATTE_DELETE_BTN } from '@/lib/ui/tones';
import type { DefectMetaPayload, DefectRow, DefectStatus, TestCaseRow } from '@/types/database';

interface DefectRpnTrackerToolProps {
  projectId: string;
  defects: DefectRow[];
  testCases: TestCaseRow[];
  defectMeta: DefectMetaPayload | undefined;
  onDefectsChange: (next: DefectRow[]) => void;
  onDefectMetaChange: (next: DefectMetaPayload) => void;
}

function getNextBugCode(defects: DefectRow[]): string {
  const nums = defects
    .map((d) => {
      const m = /^(?:BUG|DEF)-(\d+)$/i.exec(d.defect_code.trim());
      return m ? Number(m[1]) : 0;
    })
    .filter((n) => n > 0);
  const next = nums.length > 0 ? Math.max(...nums) + 1 : 1;
  return `BUG-${String(next).padStart(3, '0')}`;
}

function getRpnPriority(rpn: number): { label: string; cls: string; tier: 'Critical' | 'High' | 'Medium' | 'Low' } {
  if (rpn >= 300) {
    return { label: 'Critical', tier: 'Critical', cls: MATTE_BADGE.red };
  }
  if (rpn >= 125) {
    return { label: 'High', tier: 'High', cls: MATTE_BADGE.amber };
  }
  if (rpn >= 40) {
    return { label: 'Medium', tier: 'Medium', cls: MATTE_BADGE.blue };
  }
  return { label: 'Low', tier: 'Low', cls: MATTE_BADGE.slate };
}

export function DefectRpnTrackerTool({
  projectId,
  defects,
  testCases,
  defectMeta,
  onDefectsChange,
  onDefectMetaChange,
}: DefectRpnTrackerToolProps) {
  const [error, setError] = useState<string | null>(null);
  const [saving] = useState(false);
  const [deletingId] = useState<string | null>(null);
  const defectsRef = useRef(defects);
  useEffect(() => {
    defectsRef.current = defects;
  }, [defects]);

  function syncDefects(nextDefects: DefectRow[]) {
    defectsRef.current = nextDefects;
    onDefectsChange(nextDefects);
  }

  const [defectCode, setDefectCode] = useState(() => getNextBugCode(defects));
  const [title, setTitle] = useState('');
  const [testCaseId, setTestCaseId] = useState<string>('none');
  const [stepsToReproduce, setStepsToReproduce] = useState('');
  const [severity, setSeverity] = useState<number>(6);
  const [likelihood, setLikelihood] = useState<number>(5);
  const [repeatability, setRepeatability] = useState<number>(5);
  const [status, setStatus] = useState<DefectStatus>('open');

  const sortedDefects = useMemo(
    () => [...defects].sort((a, b) => (b.rpn ?? 0) - (a.rpn ?? 0)),
    [defects]
  );

  const tcById = useMemo(() => {
    const map: Record<string, TestCaseRow> = {};
    for (const tc of testCases) map[tc.id] = tc;
    return map;
  }, [testCases]);

  const paretoData = useMemo(() => {
    const tiers: ('Critical' | 'High' | 'Medium' | 'Low')[] = [
      'Critical',
      'High',
      'Medium',
      'Low',
    ];
    const counts = tiers.map((tier) => {
      const matching = defects.filter((d) => getRpnPriority(d.rpn).tier === tier);
      const open = matching.filter(
        (d) => d.status === 'open' || d.status === 'in_progress'
      ).length;
      const resolved = matching.length - open;
      return { tier, open, resolved, total: matching.length };
    });

    const grandTotal = counts.reduce((s, c) => s + c.total, 0);
    let running = 0;
    return counts.map((c) => {
      running += c.total;
      const cumulativePct = grandTotal > 0 ? Math.round((running / grandTotal) * 100) : 0;
      return { ...c, cumulativePct };
    });
  }, [defects]);

  const openCount = defects.filter(
    (d) => d.status === 'open' || d.status === 'in_progress'
  ).length;
  const resolvedCount = defects.length - openCount;
  const previewRpn = severity * likelihood * repeatability;

  async function handleLogDefect(e: React.FormEvent) {
    e.preventDefault();
    setError(null);

    const trimmedCode = defectCode.trim();
    const trimmedTitle = title.trim();
    if (!trimmedCode || !trimmedTitle) {
      setError('Bug Code and Title are required.');
      return;
    }

    const sev = Math.max(1, Math.min(10, severity));
    const lik = Math.max(1, Math.min(10, likelihood));
    const rep = Math.max(1, Math.min(10, repeatability));
    const linkedTc = testCaseId !== 'none' ? tcById[testCaseId] : undefined;
    const tempId = nextClientId('temp-bug');
    const nowIso = new Date().toISOString();

    const insertPayload = {
      project_id: projectId,
      test_case_id: testCaseId === 'none' ? null : testCaseId,
      requirement_id: linkedTc?.requirement_id ?? null,
      defect_code: trimmedCode,
      title: trimmedTitle,
      description: stepsToReproduce.trim(),
      severity: sev,
      likelihood: lik,
      repeatability: rep,
      status,
    };

    const optimisticDefect: DefectRow = {
      ...insertPayload,
      id: tempId,
      rpn: sev * lik * rep,
      created_at: nowIso,
      updated_at: nowIso,
    };

    const optimisticNext = [...defectsRef.current, optimisticDefect];
    syncDefects(optimisticNext);
    setDefectCode(getNextBugCode(optimisticNext));
    setTitle('');
    setStepsToReproduce('');

    try {
      const supabase = createClient();
      const { data, error: insertErr } = await supabase
        .from('defects')
        .insert(insertPayload)
        .select('*')
        .single();

      if (insertErr || !data) {
        syncDefects(defectsRef.current.filter((d) => d.id !== tempId));
        if (insertErr?.message && /check constraint/i.test(insertErr.message)) {
          setError(
            `${insertErr.message} — Apply supabase/migrations/20261204_sprint4_defect_rpn_scale.sql in Supabase SQL Editor to enable 1–10 ratings.`
          );
        } else {
          setError(insertErr?.message ?? 'Could not log defect.');
        }
        return;
      }

      syncDefects(defectsRef.current.map((d) => (d.id === tempId ? (data as DefectRow) : d)));
    } catch (err) {
      syncDefects(defectsRef.current.filter((d) => d.id !== tempId));
      setError(err instanceof Error ? err.message : 'Failed to log defect.');
    }
  }

  async function updateDefectStatus(defect: DefectRow, nextStatus: DefectStatus) {
    setError(null);
    const prevStatus = defect.status;
    syncDefects(
      defectsRef.current.map((d) => (d.id === defect.id ? { ...d, status: nextStatus } : d))
    );

    if (defect.id.startsWith('temp-')) return;

    try {
      const supabase = createClient();
      const { error: upErr } = await supabase
        .from('defects')
        .update({ status: nextStatus })
        .eq('id', defect.id)
        .eq('project_id', projectId);
      if (upErr) {
        syncDefects(
          defectsRef.current.map((d) => (d.id === defect.id ? { ...d, status: prevStatus } : d))
        );
        setError(upErr.message);
      }
    } catch (err) {
      syncDefects(
        defectsRef.current.map((d) => (d.id === defect.id ? { ...d, status: prevStatus } : d))
      );
      setError(err instanceof Error ? err.message : 'Could not update defect status.');
    }
  }

  async function deleteDefect(id: string) {
    setError(null);
    const snapshot = defectsRef.current;
    syncDefects(snapshot.filter((d) => d.id !== id));

    if (id.startsWith('temp-')) return;

    try {
      const supabase = createClient();
      const { error: delErr } = await supabase
        .from('defects')
        .delete()
        .eq('id', id)
        .eq('project_id', projectId);
      if (delErr) {
        syncDefects(snapshot);
        setError(delErr.message);
      }
    } catch (err) {
      syncDefects(snapshot);
      setError(err instanceof Error ? err.message : 'Could not delete defect.');
    }
  }

  return (
    <div className="space-y-6">
      {error && (
        <div className={cn('flex items-start gap-2 rounded-lg p-3 text-xs', MATTE_BANNER.error)}>
          <AlertCircle className="mt-0.5 size-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {/* Pareto / Severity Distribution Chart */}
      <div className="rounded-[16px] border border-[var(--border-default)] bg-[var(--bg-surface)] p-5">
        <div className="mb-4 flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
          <h3 className="flex items-center gap-2 text-sm font-semibold text-[var(--text-primary)]">
            <BarChart3 className="size-4" />
            Defect Severity (Pareto)
          </h3>
          <div className="flex items-center gap-2 text-[11px] font-medium tabular-nums">
            <span className={cn('rounded-full border px-2.5 py-0.5', MATTE_BADGE.red)}>
              {openCount} Open
            </span>
            <span className={cn('rounded-full border px-2.5 py-0.5', MATTE_BADGE.emerald)}>
              {resolvedCount} Resolved
            </span>
          </div>
        </div>

        <div className="h-60 w-full min-w-0">
          <ResponsiveContainer width="100%" height="100%" minWidth={0}>
            <ComposedChart
              data={paretoData}
              margin={{ top: 10, right: 16, left: 0, bottom: 0 }}
            >
              <CartesianGrid strokeDasharray="3 3" stroke="var(--border-default)" />
              <XAxis
                dataKey="tier"
                tick={{ fontSize: 11, fill: 'var(--text-secondary)' }}
                axisLine={{ stroke: 'var(--border-default)' }}
              />
              <YAxis
                yAxisId="left"
                allowDecimals={false}
                tick={{ fontSize: 11, fill: 'var(--text-secondary)' }}
                axisLine={{ stroke: 'var(--border-default)' }}
              />
              <YAxis
                yAxisId="right"
                orientation="right"
                domain={[0, 100]}
                tick={{ fontSize: 11, fill: 'var(--text-secondary)' }}
                axisLine={{ stroke: 'var(--border-default)' }}
                tickFormatter={(v: number) => `${v}%`}
              />
              <Tooltip
                contentStyle={{
                  backgroundColor: 'var(--bg-surface)',
                  borderColor: 'var(--border-default)',
                  borderRadius: '8px',
                  fontSize: '12px',
                }}
              />
              <Legend wrapperStyle={{ fontSize: '12px' }} />
              <Bar yAxisId="left" dataKey="open" name="Open" stackId="a" fill="var(--status-danger)" />
              <Bar
                yAxisId="left"
                dataKey="resolved"
                name="Resolved"
                stackId="a"
                fill="var(--status-success)"
                radius={[4, 4, 0, 0]}
              />
              <Line
                yAxisId="right"
                type="monotone"
                dataKey="cumulativePct"
                name="Cumulative %"
                stroke="var(--text-primary)"
                strokeWidth={2}
                dot={{ r: 3 }}
              />
            </ComposedChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Defect Logger Form & Sorted RPN Table */}
      <div className="rounded-[16px] border border-[var(--border-default)] bg-[var(--bg-surface)] p-5 space-y-4">
        <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h3 className="flex items-center gap-2 text-sm font-semibold text-[var(--text-primary)]">
              <Bug className="size-4" />
              Defect Register
            </h3>
            <p className="text-xs text-[var(--text-secondary)]">
              <code className="font-mono">RPN = S × L × R (1–10)</code>
            </p>
          </div>

          <button
            type="button"
            onClick={() =>
              onDefectMetaChange({
                zeroDefectsConfirmed: !defectMeta?.zeroDefectsConfirmed,
              })
            }
            className={cn(
              'inline-flex items-center gap-2 rounded-lg border px-3 py-1.5 text-xs font-medium transition-colors',
              defectMeta?.zeroDefectsConfirmed
                ? MATTE_BADGE.emerald
                : 'border-[var(--border-default)] bg-[var(--bg-subtle)] text-[var(--text-primary)]'
            )}
          >
            {defectMeta?.zeroDefectsConfirmed ? (
              <CheckSquare className="size-3.5 text-[var(--status-success)]" />
            ) : (
              <Square className="size-3.5 text-[var(--text-secondary)]" />
            )}
            Zero Open Defects Sign-Off
          </button>
        </div>

        <form
          onSubmit={handleLogDefect}
          className="space-y-3 rounded-xl border border-[var(--border-default)] bg-[var(--bg-subtle)]/60 p-4"
        >
          <div className="flex items-center justify-between">
            <p className="text-xs font-semibold text-[var(--text-primary)]">Log Defect</p>
            <span className="rounded-full border border-[var(--border-default)] bg-[var(--bg-surface)] px-2.5 py-0.5 text-[11px] font-semibold text-[var(--text-primary)] tabular-nums">
              Preview RPN: {previewRpn}
            </span>
          </div>

          <div className="grid gap-2 sm:grid-cols-[110px_1fr_200px_130px]">
            <div className="space-y-1">
              <Label className="text-[11px] text-[var(--text-secondary)]">Bug Code</Label>
              <Input
                value={defectCode}
                onChange={(e) => setDefectCode(e.target.value)}
                placeholder="BUG-001"
                className="h-8 border-[var(--border-default)] bg-[var(--bg-surface)] font-mono text-xs"
              />
            </div>
            <div className="space-y-1">
              <Label className="text-[11px] text-[var(--text-secondary)]">Defect Title</Label>
              <Input
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="e.g., Strict gating skips empty checklist check"
                className="h-8 border-[var(--border-default)] bg-[var(--bg-surface)] text-xs"
              />
            </div>
            <div className="space-y-1">
              <Label className="text-[11px] text-[var(--text-secondary)]">Linked Test Case</Label>
              <Select value={testCaseId} onValueChange={(v) => v && setTestCaseId(v)}>
                <SelectTrigger className="h-8 w-full border-[var(--border-default)] bg-[var(--bg-surface)] text-xs">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="none">None / Exploratory</SelectItem>
                  {testCases.map((tc) => (
                    <SelectItem key={tc.id} value={tc.id}>
                      {tc.test_code} — {tc.title}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-1">
              <Label className="text-[11px] text-[var(--text-secondary)]">Status</Label>
              <Select
                value={status}
                onValueChange={(v) => v && setStatus(v as DefectStatus)}
              >
                <SelectTrigger className="h-8 w-full border-[var(--border-default)] bg-[var(--bg-surface)] text-xs">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="open">Open</SelectItem>
                  <SelectItem value="in_progress">In Progress</SelectItem>
                  <SelectItem value="fixed">Fixed</SelectItem>
                  <SelectItem value="verified">Verified</SelectItem>
                  <SelectItem value="wont_fix">Won&apos;t Fix</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="grid gap-2 sm:grid-cols-[1fr_110px_110px_110px_auto]">
            <div className="space-y-1">
              <Label className="text-[11px] text-[var(--text-secondary)]">Steps to Reproduce</Label>
              <Textarea
                rows={2}
                value={stepsToReproduce}
                onChange={(e) => setStepsToReproduce(e.target.value)}
                placeholder="1. Navigate to... 2. Click... 3. Observe..."
                className="border-[var(--border-default)] bg-[var(--bg-surface)] text-xs"
              />
            </div>
            <div className="space-y-1">
              <Label className="text-[11px] text-[var(--text-secondary)]">Severity (1–10)</Label>
              <Input
                type="number"
                min={1}
                max={10}
                value={severity}
                onChange={(e) =>
                  setSeverity(Math.max(1, Math.min(10, Number(e.target.value) || 1)))
                }
                className="h-8 border-[var(--border-default)] bg-[var(--bg-surface)] font-mono text-xs"
              />
            </div>
            <div className="space-y-1">
              <Label className="text-[11px] text-[var(--text-secondary)]">Likelihood (1–10)</Label>
              <Input
                type="number"
                min={1}
                max={10}
                value={likelihood}
                onChange={(e) =>
                  setLikelihood(Math.max(1, Math.min(10, Number(e.target.value) || 1)))
                }
                className="h-8 border-[var(--border-default)] bg-[var(--bg-surface)] font-mono text-xs"
              />
            </div>
            <div className="space-y-1">
              <Label className="text-[11px] text-[var(--text-secondary)]">Repeat (1–10)</Label>
              <Input
                type="number"
                min={1}
                max={10}
                value={repeatability}
                onChange={(e) =>
                  setRepeatability(Math.max(1, Math.min(10, Number(e.target.value) || 1)))
                }
                className="h-8 border-[var(--border-default)] bg-[var(--bg-surface)] font-mono text-xs"
              />
            </div>
            <div className="flex items-end">
              <Button
                type="submit"
                disabled={saving}
                className="h-8 w-full bg-[var(--accent-primary)] px-4 text-xs text-[var(--accent-on-primary)] hover:opacity-90"
              >
                {saving ? (
                  <>
                    <Loader2 className="size-3.5 animate-spin" />
                    Logging...
                  </>
                ) : (
                  <>
                    <Plus className="size-3.5" />
                    Log Bug
                  </>
                )}
              </Button>
            </div>
          </div>
        </form>

        <div className="overflow-x-auto rounded-lg border border-[var(--border-default)]">
          <table className="w-full min-w-[760px] text-left text-xs">
            <thead className="border-b border-[var(--border-default)] bg-[var(--bg-subtle)] text-[var(--text-secondary)]">
              <tr>
                <th className="w-24 px-3 py-2 font-medium">Bug ID</th>
                <th className="px-3 py-2 font-medium">Title &amp; Reproduction Steps</th>
                <th className="w-24 px-3 py-2 font-medium">Test Case</th>
                <th className="w-28 px-3 py-2 font-medium">S × L × R</th>
                <th className="w-28 px-3 py-2 font-medium">RPN Priority</th>
                <th className="w-32 px-3 py-2 font-medium">Status</th>
                <th className="w-10 px-2 py-2" />
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--border-default)]">
              {sortedDefects.length === 0 ? (
                <tr>
                  <td colSpan={7} className="px-3 py-6 text-center text-xs text-[var(--text-secondary)]">
                    No defects logged.
                  </td>
                </tr>
              ) : (
                sortedDefects.map((bug) => {
                  const priority = getRpnPriority(bug.rpn);
                  const linkedTc = bug.test_case_id ? tcById[bug.test_case_id] : undefined;

                  return (
                    <tr key={bug.id} className="bg-[var(--bg-surface)] align-top">
                      <td className="px-3 py-2.5 font-mono text-[11px] font-semibold text-[var(--status-danger)]">
                        {bug.defect_code}
                      </td>
                      <td className="px-3 py-2.5">
                        <p className="font-medium text-[var(--text-primary)]">{bug.title}</p>
                        {bug.description && (
                          <p className="mt-0.5 text-[11px] whitespace-pre-line text-[var(--text-secondary)]">
                            {bug.description}
                          </p>
                        )}
                      </td>
                      <td className="px-3 py-2.5 font-mono text-[11px] text-[var(--text-secondary)]">
                        {linkedTc?.test_code ?? '—'}
                      </td>
                      <td className="px-3 py-2.5 font-mono text-[11px] text-[var(--text-secondary)] tabular-nums">
                        {bug.severity} × {bug.likelihood} × {bug.repeatability}
                      </td>
                      <td className="px-3 py-2.5">
                        <span
                          className={cn(
                            'inline-flex items-center gap-1 rounded-full border px-2 py-0.5 font-mono text-[10px] font-semibold tabular-nums',
                            priority.cls
                          )}
                        >
                          {bug.rpn} · {priority.label}
                        </span>
                      </td>
                      <td className="px-3 py-2.5">
                        <Select
                          value={bug.status}
                          onValueChange={(v) => v && updateDefectStatus(bug, v as DefectStatus)}
                        >
                          <SelectTrigger className="h-7 w-full border-[var(--border-default)] text-[11px]">
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="open">Open</SelectItem>
                            <SelectItem value="in_progress">In Progress</SelectItem>
                            <SelectItem value="fixed">Fixed</SelectItem>
                            <SelectItem value="verified">Verified</SelectItem>
                            <SelectItem value="wont_fix">Won&apos;t Fix</SelectItem>
                          </SelectContent>
                        </Select>
                      </td>
                      <td className="px-2 py-2.5 text-right">
                        <button
                          type="button"
                          disabled={deletingId === bug.id || bug.id.startsWith('temp-')}
                          onClick={() => deleteDefect(bug.id)}
                          aria-label="Delete defect"
                          className={cn(MATTE_DELETE_BTN, 'disabled:opacity-50')}
                        >
                          {deletingId === bug.id ? (
                            <Loader2 className="size-3.5 animate-spin text-[var(--status-danger)]" />
                          ) : (
                            <Trash2 className="size-3.5" />
                          )}
                        </button>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
