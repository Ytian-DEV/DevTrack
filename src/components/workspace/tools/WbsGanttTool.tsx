'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertCircle,
  CalendarRange,
  Check,
  FolderTree,
  Loader2,
  Pencil,
  Plus,
  Trash2,
  X,
} from 'lucide-react';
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
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { nextClientId } from '@/lib/sdlc/id';
import { createClient } from '@/lib/supabase/client';
import { cn } from '@/lib/utils';
import { MATTE_BANNER, MATTE_DELETE_BTN, MATTE_SAVE_BTN } from '@/lib/ui/tones';
import type { RequirementRow, WbsTaskLevel, WbsTaskRow } from '@/types/database';

interface WbsGanttToolProps {
  projectId: string;
  tasks: WbsTaskRow[];
  requirements: RequirementRow[];
  onTasksChange: (next: WbsTaskRow[]) => void;
}

function compareWbsCodes(a: string, b: string): number {
  const pa = a.split('.').map((p) => Number.parseInt(p, 10));
  const pb = b.split('.').map((p) => Number.parseInt(p, 10));
  const len = Math.max(pa.length, pb.length);
  for (let i = 0; i < len; i += 1) {
    const va = Number.isNaN(pa[i]) ? 0 : pa[i];
    const vb = Number.isNaN(pb[i]) ? 0 : pb[i];
    if (va !== vb) return va - vb;
  }
  return a.localeCompare(b);
}

function getNextWbsCode(tasks: WbsTaskRow[], parentId: string): string {
  if (!parentId || parentId === 'none') {
    const rootNums = tasks
      .filter((t) => !t.parent_task_id)
      .map((t) => Number.parseInt(t.wbs_code.split('.')[0] ?? '', 10))
      .filter((n) => !Number.isNaN(n));
    return String(rootNums.length > 0 ? Math.max(...rootNums) + 1 : 1);
  }
  const parent = tasks.find((t) => t.id === parentId);
  if (!parent) return '1.1';
  const children = tasks.filter((t) => t.parent_task_id === parentId);
  return `${parent.wbs_code}.${children.length + 1}`;
}

function getEffectiveProgress(task: WbsTaskRow): number {
  if (typeof task.progress_pct === 'number') return task.progress_pct;
  switch (task.kanban_status) {
    case 'done':
      return 100;
    case 'code_review':
      return 80;
    case 'in_progress':
      return 45;
    default:
      return 0;
  }
}

export function WbsGanttTool({
  projectId,
  tasks,
  requirements,
  onTasksChange,
}: WbsGanttToolProps) {
  const [error, setError] = useState<string | null>(null);
  const [saving] = useState(false);
  const [deletingId] = useState<string | null>(null);
  const tasksRef = useRef(tasks);
  useEffect(() => {
    tasksRef.current = tasks;
  }, [tasks]);

  function syncTasks(nextTasks: WbsTaskRow[]) {
    tasksRef.current = nextTasks;
    onTasksChange(nextTasks);
  }

  const [parentId, setParentId] = useState<string>('none');
  const [wbsCode, setWbsCode] = useState<string>(() => getNextWbsCode(tasks, 'none'));
  const [taskLevel, setTaskLevel] = useState<WbsTaskLevel>('deliverable');
  const [title, setTitle] = useState('');
  const [assignee, setAssignee] = useState('');
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [progressPct, setProgressPct] = useState<number>(0);
  const [storyPoints, setStoryPoints] = useState<number>(3);
  const [requirementId, setRequirementId] = useState<string>('none');

  // Inline editing state
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editTitle, setEditTitle] = useState('');
  const [editAssignee, setEditAssignee] = useState('');
  const [editStart, setEditStart] = useState('');
  const [editEnd, setEditEnd] = useState('');
  const [editProgress, setEditProgress] = useState<number>(0);

  const sortedTasks = useMemo(
    () => [...tasks].sort((a, b) => compareWbsCodes(a.wbs_code, b.wbs_code)),
    [tasks]
  );

  function handleParentChange(nextParent: string) {
    setParentId(nextParent);
    setWbsCode(getNextWbsCode(tasks, nextParent));
    if (nextParent !== 'none' && taskLevel === 'deliverable') {
      setTaskLevel('task');
    }
  }

  async function handleCreateTask(e: React.FormEvent) {
    e.preventDefault();
    setError(null);

    const trimmedCode = wbsCode.trim();
    const trimmedTitle = title.trim();
    if (!trimmedCode || !trimmedTitle) {
      setError('WBS Code and Task Title are required.');
      return;
    }
    if (startDate && endDate && endDate < startDate) {
      setError('End Date cannot be earlier than Start Date.');
      return;
    }

    const tempId = nextClientId('temp-wbs');
    const nowIso = new Date().toISOString();
    const computedStatus =
      progressPct >= 100 ? 'done' : progressPct > 0 ? 'in_progress' : 'open';

    const baseInsert = {
      project_id: projectId,
      parent_task_id: parentId === 'none' ? null : parentId,
      wbs_code: trimmedCode,
      task_level: taskLevel,
      title: trimmedTitle,
      description: '',
      kanban_status: computedStatus,
      start_date: startDate || null,
      end_date: endDate || null,
      estimated_hours: 8,
      story_points: storyPoints,
      requirement_id: requirementId === 'none' ? null : requirementId,
    } as const;

    const optimisticTask: WbsTaskRow = {
      ...baseInsert,
      id: tempId,
      assignee: assignee.trim(),
      progress_pct: progressPct,
      created_at: nowIso,
      updated_at: nowIso,
    };

    const optimisticNext = [...tasksRef.current, optimisticTask];
    syncTasks(optimisticNext);
    setWbsCode(getNextWbsCode(optimisticNext, parentId));
    setTitle('');
    setProgressPct(0);

    try {
      const supabase = createClient();
      let { data, error: insertErr } = await supabase
        .from('wbs_tasks')
        .insert({
          ...baseInsert,
          assignee: optimisticTask.assignee,
          progress_pct: optimisticTask.progress_pct,
        })
        .select('*')
        .single();

      // Fallback if the Sprint 3 migration hasn't been executed on remote Supabase yet
      if (insertErr && /assignee|progress_pct/i.test(insertErr.message)) {
        const retry = await supabase
          .from('wbs_tasks')
          .insert(baseInsert)
          .select('*')
          .single();
        data = retry.data;
        insertErr = retry.error;
      }

      if (insertErr || !data) {
        syncTasks(tasksRef.current.filter((t) => t.id !== tempId));
        setError(insertErr?.message ?? 'Could not create WBS task.');
        return;
      }

      syncTasks(tasksRef.current.map((t) => (t.id === tempId ? (data as WbsTaskRow) : t)));
    } catch (err) {
      syncTasks(tasksRef.current.filter((t) => t.id !== tempId));
      setError(err instanceof Error ? err.message : 'Failed to create task.');
    }
  }

  function startEdit(task: WbsTaskRow) {
    setEditingId(task.id);
    setEditTitle(task.title);
    setEditAssignee(task.assignee ?? '');
    setEditStart(task.start_date ?? '');
    setEditEnd(task.end_date ?? '');
    setEditProgress(getEffectiveProgress(task));
  }

  async function saveEdit(task: WbsTaskRow) {
    setError(null);
    if (editStart && editEnd && editEnd < editStart) {
      setError('End Date cannot be earlier than Start Date.');
      return;
    }

    const prevTask = task;
    const clampedProgress = Math.max(0, Math.min(100, editProgress));
    const basePatch = {
      title: editTitle.trim() || task.title,
      start_date: editStart || null,
      end_date: editEnd || null,
      kanban_status:
        clampedProgress >= 100
          ? 'done'
          : clampedProgress > 0 && task.kanban_status === 'open'
            ? 'in_progress'
            : task.kanban_status,
    } as const;

    syncTasks(
      tasksRef.current.map((t) =>
        t.id === task.id
          ? {
              ...t,
              ...basePatch,
              assignee: editAssignee.trim(),
              progress_pct: clampedProgress,
            }
          : t
      )
    );
    setEditingId(null);

    try {
      const supabase = createClient();
      let { data, error: updateErr } = await supabase
        .from('wbs_tasks')
        .update({
          ...basePatch,
          assignee: editAssignee.trim(),
          progress_pct: clampedProgress,
        })
        .eq('id', task.id)
        .eq('project_id', projectId)
        .select('*')
        .single();

      if (updateErr && /assignee|progress_pct/i.test(updateErr.message)) {
        const retry = await supabase
          .from('wbs_tasks')
          .update(basePatch)
          .eq('id', task.id)
          .eq('project_id', projectId)
          .select('*')
          .single();
        data = retry.data;
        updateErr = retry.error;
      }

      if (updateErr || !data) {
        syncTasks(tasksRef.current.map((t) => (t.id === task.id ? prevTask : t)));
        setError(updateErr?.message ?? 'Could not update WBS task.');
        return;
      }

      syncTasks(tasksRef.current.map((t) => (t.id === task.id ? (data as WbsTaskRow) : t)));
    } catch (err) {
      syncTasks(tasksRef.current.map((t) => (t.id === task.id ? prevTask : t)));
      setError(err instanceof Error ? err.message : 'Failed to update task.');
    }
  }

  async function deleteTask(id: string) {
    setError(null);
    const snapshot = tasksRef.current;
    syncTasks(snapshot.filter((t) => t.id !== id && t.parent_task_id !== id));

    if (id.startsWith('temp-')) return;

    try {
      const supabase = createClient();
      const { error: delErr } = await supabase
        .from('wbs_tasks')
        .delete()
        .eq('id', id)
        .eq('project_id', projectId);
      if (delErr) {
        syncTasks(snapshot);
        setError(delErr.message);
      }
    } catch (err) {
      syncTasks(snapshot);
      setError(err instanceof Error ? err.message : 'Failed to delete task.');
    }
  }

  // Gantt timeline calculations
  const ganttData = useMemo(() => {
    const dated = sortedTasks.filter((t) => t.start_date && t.end_date);
    if (dated.length === 0) {
      return { dated: [], minMs: 0, totalDays: 0, ticks: [] as { label: string; leftPct: number }[] };
    }

    const starts = dated.map((t) => new Date(`${t.start_date}T00:00:00Z`).getTime());
    const ends = dated.map((t) => new Date(`${t.end_date}T00:00:00Z`).getTime());
    const minMs = Math.min(...starts);
    const maxMs = Math.max(...ends);
    const dayMs = 86_400_000;
    const totalDays = Math.max(1, Math.round((maxMs - minMs) / dayMs) + 1);

    const tickCount = Math.min(6, totalDays);
    const ticks: { label: string; leftPct: number }[] = [];
    for (let i = 0; i < tickCount; i += 1) {
      const offsetDays = Math.round((i / Math.max(1, tickCount - 1)) * (totalDays - 1));
      const d = new Date(minMs + offsetDays * dayMs);
      ticks.push({
        label: d.toLocaleDateString('en-US', { month: 'short', day: 'numeric', timeZone: 'UTC' }),
        leftPct: totalDays === 1 ? 0 : (offsetDays / totalDays) * 100,
      });
    }

    return { dated, minMs, totalDays, ticks };
  }, [sortedTasks]);

  return (
    <div className="space-y-5">
      {error && (
        <div className={cn('flex items-start gap-2 rounded-lg p-3 text-xs', MATTE_BANNER.error)}>
          <AlertCircle className="mt-0.5 size-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      <div className="rounded-[16px] border border-[var(--border-default)] bg-[var(--bg-surface)] p-5">
        <div className="mb-4 flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
          <h3 className="flex items-center gap-2 text-sm font-semibold text-[var(--text-primary)]">
            <FolderTree className="size-4" />
            WBS &amp; Gantt
          </h3>
          <span className="rounded-full border border-[var(--border-default)] bg-[var(--bg-subtle)] px-2.5 py-0.5 text-[11px] font-medium text-[var(--text-primary)] tabular-nums">
            {tasks.length} tasks
          </span>
        </div>

        <Tabs defaultValue="wbs">
          <TabsList className="bg-[var(--bg-subtle)]">
            <TabsTrigger value="wbs" className="text-xs">
              WBS Table
            </TabsTrigger>
            <TabsTrigger value="gantt" className="text-xs">
              Gantt ({ganttData.dated.length})
            </TabsTrigger>
          </TabsList>

          {/* TAB 1: WBS Table */}
          <TabsContent value="wbs" className="mt-4 space-y-4">
            <form
              onSubmit={handleCreateTask}
              className="space-y-3 rounded-xl border border-[var(--border-default)] bg-[var(--bg-subtle)]/60 p-4"
            >
              <p className="text-xs font-semibold text-[var(--text-primary)]">Add Task</p>

              <div className="grid gap-2 sm:grid-cols-[150px_90px_130px_1fr]">
                <div className="space-y-1">
                  <Label className="text-[11px] text-[var(--text-secondary)]">Parent Task</Label>
                  <Select value={parentId} onValueChange={(v) => v && handleParentChange(v)}>
                    <SelectTrigger className="h-8 w-full border-[var(--border-default)] bg-[var(--bg-surface)] text-xs">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="none">Top-level Root</SelectItem>
                      {sortedTasks.map((t) => (
                        <SelectItem key={t.id} value={t.id}>
                          {t.wbs_code} — {t.title}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-1">
                  <Label className="text-[11px] text-[var(--text-secondary)]">WBS Code</Label>
                  <Input
                    value={wbsCode}
                    onChange={(e) => setWbsCode(e.target.value)}
                    placeholder="1.1"
                    className="h-8 border-[var(--border-default)] bg-[var(--bg-surface)] font-mono text-xs"
                  />
                </div>

                <div className="space-y-1">
                  <Label className="text-[11px] text-[var(--text-secondary)]">Level</Label>
                  <Select
                    value={taskLevel}
                    onValueChange={(v) => v && setTaskLevel(v as WbsTaskLevel)}
                  >
                    <SelectTrigger className="h-8 w-full border-[var(--border-default)] bg-[var(--bg-surface)] text-xs">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="deliverable">Deliverable</SelectItem>
                      <SelectItem value="epic">Epic</SelectItem>
                      <SelectItem value="story">Story</SelectItem>
                      <SelectItem value="task">Task</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-1">
                  <Label className="text-[11px] text-[var(--text-secondary)]">Task / Deliverable Title</Label>
                  <Input
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    placeholder="e.g., Auth & RLS setup"
                    className="h-8 border-[var(--border-default)] bg-[var(--bg-surface)] text-xs"
                  />
                </div>
              </div>

              <div className="grid gap-2 sm:grid-cols-[1fr_140px_140px_90px_90px_auto]">
                <div className="space-y-1">
                  <Label className="text-[11px] text-[var(--text-secondary)]">Assignee</Label>
                  <Input
                    value={assignee}
                    onChange={(e) => setAssignee(e.target.value)}
                    placeholder="Owner name"
                    className="h-8 border-[var(--border-default)] bg-[var(--bg-surface)] text-xs"
                  />
                </div>
                <div className="space-y-1">
                  <Label className="text-[11px] text-[var(--text-secondary)]">Start Date</Label>
                  <Input
                    type="date"
                    value={startDate}
                    onChange={(e) => setStartDate(e.target.value)}
                    className="h-8 border-[var(--border-default)] bg-[var(--bg-surface)] font-mono text-xs"
                  />
                </div>
                <div className="space-y-1">
                  <Label className="text-[11px] text-[var(--text-secondary)]">End Date</Label>
                  <Input
                    type="date"
                    value={endDate}
                    onChange={(e) => setEndDate(e.target.value)}
                    className="h-8 border-[var(--border-default)] bg-[var(--bg-surface)] font-mono text-xs"
                  />
                </div>
                <div className="space-y-1">
                  <Label className="text-[11px] text-[var(--text-secondary)]">Progress %</Label>
                  <Input
                    type="number"
                    min={0}
                    max={100}
                    value={progressPct}
                    onChange={(e) =>
                      setProgressPct(Math.max(0, Math.min(100, Number(e.target.value) || 0)))
                    }
                    className="h-8 border-[var(--border-default)] bg-[var(--bg-surface)] font-mono text-xs"
                  />
                </div>
                <div className="space-y-1">
                  <Label className="text-[11px] text-[var(--text-secondary)]">Pts</Label>
                  <Input
                    type="number"
                    min={0}
                    max={100}
                    value={storyPoints}
                    onChange={(e) => setStoryPoints(Math.max(0, Number(e.target.value) || 0))}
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
                        Adding...
                      </>
                    ) : (
                      <>
                        <Plus className="size-3.5" />
                        Add Task
                      </>
                    )}
                  </Button>
                </div>
              </div>

              {requirements.length > 0 && (
                <div className="flex items-center gap-2 pt-1">
                  <Label className="text-[11px] text-[var(--text-secondary)]">Link Requirement (optional):</Label>
                  <Select
                    value={requirementId}
                    onValueChange={(v) => v && setRequirementId(v)}
                  >
                    <SelectTrigger className="h-7 w-72 border-[var(--border-default)] bg-[var(--bg-surface)] text-[11px]">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="none">No linked requirement</SelectItem>
                      {requirements.map((r) => (
                        <SelectItem key={r.id} value={r.id}>
                          {r.req_code} — {r.title}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              )}
            </form>

            <div className="overflow-x-auto rounded-lg border border-[var(--border-default)]">
              <table className="w-full min-w-[780px] text-left text-xs">
                <thead className="border-b border-[var(--border-default)] bg-[var(--bg-subtle)] text-[var(--text-secondary)]">
                  <tr>
                    <th className="w-24 px-3 py-2 font-medium">Code</th>
                    <th className="px-3 py-2 font-medium">Title &amp; Level</th>
                    <th className="w-32 px-3 py-2 font-medium">Assignee</th>
                    <th className="w-28 px-3 py-2 font-medium">Start</th>
                    <th className="w-28 px-3 py-2 font-medium">End</th>
                    <th className="w-24 px-3 py-2 text-right font-medium">Progress</th>
                    <th className="w-20 px-2 py-2 text-right font-medium">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[var(--border-default)]">
                  {sortedTasks.length === 0 ? (
                    <tr>
                      <td colSpan={7} className="px-3 py-6 text-center text-xs text-[var(--text-secondary)]">
                        No WBS tasks yet.
                      </td>
                    </tr>
                  ) : (
                    sortedTasks.map((task) => {
                      const depth = Math.max(0, task.wbs_code.split('.').length - 1);
                      const isEditing = editingId === task.id;
                      const pct = getEffectiveProgress(task);

                      return (
                        <tr key={task.id} className="bg-[var(--bg-surface)]">
                          <td className="px-3 py-2.5 font-mono text-[11px] font-semibold text-violet-700">
                            {task.wbs_code}
                          </td>
                          <td className="px-3 py-2.5">
                            {isEditing ? (
                              <Input
                                value={editTitle}
                                onChange={(e) => setEditTitle(e.target.value)}
                                className="h-7 border-[var(--border-default)] text-xs"
                              />
                            ) : (
                              <div
                                className="flex items-center gap-2"
                                style={{ paddingLeft: `${depth * 14}px` }}
                              >
                                <span className="font-medium text-[var(--text-primary)]">{task.title}</span>
                                <span className="rounded border border-[var(--border-default)] bg-[var(--bg-subtle)] px-1.5 py-0.5 font-mono text-[10px] capitalize text-[var(--text-secondary)]">
                                  {task.task_level}
                                </span>
                              </div>
                            )}
                          </td>
                          <td className="px-3 py-2.5 text-[var(--text-secondary)]">
                            {isEditing ? (
                              <Input
                                value={editAssignee}
                                onChange={(e) => setEditAssignee(e.target.value)}
                                className="h-7 border-[var(--border-default)] text-xs"
                              />
                            ) : (
                              task.assignee || '—'
                            )}
                          </td>
                          <td className="px-3 py-2.5 font-mono text-[11px] text-[var(--text-secondary)] tabular-nums">
                            {isEditing ? (
                              <Input
                                type="date"
                                value={editStart}
                                onChange={(e) => setEditStart(e.target.value)}
                                className="h-7 border-[var(--border-default)] font-mono text-[11px] tabular-nums"
                              />
                            ) : (
                              task.start_date || '—'
                            )}
                          </td>
                          <td className="px-3 py-2.5 font-mono text-[11px] text-[var(--text-secondary)] tabular-nums">
                            {isEditing ? (
                              <Input
                                type="date"
                                value={editEnd}
                                onChange={(e) => setEditEnd(e.target.value)}
                                className="h-7 border-[var(--border-default)] font-mono text-[11px] tabular-nums"
                              />
                            ) : (
                              task.end_date || '—'
                            )}
                          </td>
                          <td className="px-3 py-2.5 text-right text-[11px] tabular-nums">
                            {isEditing ? (
                              <Input
                                type="number"
                                min={0}
                                max={100}
                                value={editProgress}
                                onChange={(e) =>
                                  setEditProgress(
                                    Math.max(0, Math.min(100, Number(e.target.value) || 0))
                                  )
                                }
                                className="h-7 border-[var(--border-default)] text-right font-mono text-xs tabular-nums"
                              />
                            ) : (
                              <span className="font-semibold text-[var(--text-primary)]">{pct}%</span>
                            )}
                          </td>
                          <td className="px-2 py-2.5 text-right">
                            <div className="flex items-center justify-end gap-1">
                              {isEditing ? (
                                <>
                                  <button
                                    type="button"
                                    disabled={saving}
                                    onClick={() => saveEdit(task)}
                                    aria-label="Save WBS edit"
                                    className={cn(MATTE_SAVE_BTN, 'disabled:opacity-50')}
                                  >
                                    {saving ? (
                                      <Loader2 className="size-3.5 animate-spin" />
                                    ) : (
                                      <Check className="size-3.5" />
                                    )}
                                  </button>
                                  <button
                                    type="button"
                                    disabled={saving}
                                    onClick={() => setEditingId(null)}
                                    aria-label="Cancel WBS edit"
                                    className="rounded p-1 text-[var(--text-secondary)] hover:bg-[var(--bg-subtle)] active:bg-[var(--border-default)] disabled:opacity-50"
                                  >
                                    <X className="size-3.5" />
                                  </button>
                                </>
                              ) : (
                                <>
                                  <button
                                    type="button"
                                    disabled={task.id.startsWith('temp-')}
                                    onClick={() => startEdit(task)}
                                    aria-label="Edit WBS task"
                                    className="rounded p-1 text-[var(--text-secondary)] hover:bg-[var(--bg-subtle)] hover:text-[var(--text-primary)] active:bg-[var(--border-default)] disabled:opacity-40"
                                  >
                                    <Pencil className="size-3.5" />
                                  </button>
                                  <button
                                    type="button"
                                    disabled={deletingId === task.id || task.id.startsWith('temp-')}
                                    onClick={() => deleteTask(task.id)}
                                    aria-label="Delete WBS task"
                                    className={cn(MATTE_DELETE_BTN, 'disabled:opacity-50')}
                                  >
                                    {deletingId === task.id ? (
                                      <Loader2 className="size-3.5 animate-spin text-[var(--status-danger)]" />
                                    ) : (
                                      <Trash2 className="size-3.5" />
                                    )}
                                  </button>
                                </>
                              )}
                            </div>
                          </td>
                        </tr>
                      );
                    })
                  )}
                </tbody>
              </table>
            </div>
          </TabsContent>

          {/* TAB 2: Visual Gantt Chart */}
          <TabsContent value="gantt" className="mt-4">
            {ganttData.dated.length === 0 ? (
              <div className="rounded-xl border border-dashed border-[var(--border-default)] bg-[var(--bg-subtle)]/60 p-8 text-center">
                <CalendarRange className="mx-auto size-6 text-[var(--text-secondary)]" />
                <p className="mt-2 text-xs font-medium text-[var(--text-primary)]">
                  No scheduled tasks yet
                </p>
                <p className="mt-1 text-xs text-[var(--text-secondary)]">
                  Add start and end dates to view the Gantt chart.
                </p>
              </div>
            ) : (
              <div className="overflow-x-auto rounded-[16px] border border-[var(--border-default)] bg-[var(--bg-surface)]">
                <div className="min-w-[680px]">
                  {/* Timeline Header */}
                  <div className="grid grid-cols-[240px_1fr] border-b border-[var(--border-default)] bg-[var(--bg-subtle)] text-[11px] font-medium text-[var(--text-secondary)]">
                    <div className="border-r border-[var(--border-default)] px-3 py-2">WBS Work Package</div>
                    <div className="relative h-8 px-3">
                      {ganttData.ticks.map((tick, idx) => (
                        <span
                          key={`${tick.label}-${idx}`}
                          className="absolute top-2 -translate-x-1/2 font-mono text-[10px] text-[var(--text-secondary)] tabular-nums"
                          style={{
                            left: `${Math.min(94, Math.max(6, tick.leftPct))}%`,
                          }}
                        >
                          {tick.label}
                        </span>
                      ))}
                    </div>
                  </div>

                  {/* Gantt Bars */}
                  <div className="divide-y divide-[var(--border-default)]">
                    {ganttData.dated.map((task) => {
                      const dayMs = 86_400_000;
                      const startMs = new Date(`${task.start_date}T00:00:00Z`).getTime();
                      const endMs = new Date(`${task.end_date}T00:00:00Z`).getTime();
                      const offsetDays = Math.max(0, Math.round((startMs - ganttData.minMs) / dayMs));
                      const durationDays = Math.max(1, Math.round((endMs - startMs) / dayMs) + 1);

                      const leftPct = (offsetDays / ganttData.totalDays) * 100;
                      const widthPct = Math.max(2, (durationDays / ganttData.totalDays) * 100);
                      const pct = getEffectiveProgress(task);
                      const isMilestone = task.start_date === task.end_date;

                      return (
                        <div
                          key={task.id}
                          className="grid grid-cols-[240px_1fr] items-center text-xs hover:bg-[var(--bg-subtle)]/40"
                        >
                          <div className="truncate border-r border-[var(--border-default)] px-3 py-2.5">
                            <span className="mr-1.5 font-mono text-[10px] font-semibold text-violet-700">
                              {task.wbs_code}
                            </span>
                            <span className="font-medium text-[var(--text-primary)]">{task.title}</span>
                          </div>

                          <div className="relative h-10 px-2">
                            {isMilestone ? (
                              <div
                                title={`${task.wbs_code} ${task.title} (Milestone: ${task.start_date})`}
                                className="absolute top-1/2 flex -translate-x-1/2 -translate-y-1/2 items-center gap-1.5"
                                style={{ left: `${Math.min(96, Math.max(4, leftPct))}%` }}
                              >
                                <span className="size-3.5 rotate-45 rounded-[2px] border border-[var(--accent-primary)] bg-[var(--accent-primary)]" />
                                <span className="text-[10px] font-medium text-[var(--text-secondary)] tabular-nums">
                                  {pct}%
                                </span>
                              </div>
                            ) : (
                              <div
                                title={`${task.wbs_code} ${task.title}: ${task.start_date} → ${task.end_date} (${pct}%)`}
                                className="absolute top-1/2 h-5 -translate-y-1/2 overflow-hidden rounded-md border border-[var(--border-default)] bg-[var(--bg-subtle)]"
                                style={{
                                  left: `${leftPct}%`,
                                  width: `${Math.min(100 - leftPct, widthPct)}%`,
                                }}
                              >
                                <div
                                  className={cn(
                                    'h-full transition-all',
                                    pct >= 100 ? 'bg-[var(--status-success)]' : 'bg-[var(--accent-primary)]'
                                  )}
                                  style={{ width: `${pct}%` }}
                                />
                                <span
                                  className={cn(
                                    'absolute inset-0 flex items-center justify-end px-1.5 text-[10px] font-semibold tabular-nums',
                                    pct >= 60 ? 'text-[var(--accent-on-primary)]' : 'text-[var(--text-primary)]'
                                  )}
                                >
                                  {pct}%
                                </span>
                              </div>
                            )}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              </div>
            )}
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}
