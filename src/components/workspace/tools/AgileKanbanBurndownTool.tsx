'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertCircle,
  ChevronLeft,
  ChevronRight,
  Kanban,
  Loader2,
  Plus,
  Trash2,
  TrendingDown,
} from 'lucide-react';
import {
  CartesianGrid,
  Legend,
  Line,
  LineChart,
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
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { nextClientId } from '@/lib/sdlc/id';
import { createClient } from '@/lib/supabase/client';
import { cn } from '@/lib/utils';
import { MATTE_BADGE, MATTE_BANNER } from '@/lib/ui/tones';
import type { KanbanStatus, WbsTaskRow } from '@/types/database';

interface AgileKanbanBurndownToolProps {
  projectId: string;
  tasks: WbsTaskRow[];
  onTasksChange: (next: WbsTaskRow[]) => void;
}

const COLUMNS: {
  key: KanbanStatus;
  label: string;
  badgeClass: string;
  headerBg: string;
}[] = [
  {
    key: 'open',
    label: 'Open',
    badgeClass: MATTE_BADGE.slate,
    headerBg: 'bg-[var(--bg-surface)]',
  },
  {
    key: 'in_progress',
    label: 'In Progress',
    badgeClass: MATTE_BADGE.amber,
    headerBg: 'bg-[var(--bg-surface)]',
  },
  {
    key: 'code_review',
    label: 'Code Review',
    badgeClass: MATTE_BADGE.indigo,
    headerBg: 'bg-[var(--bg-surface)]',
  },
  {
    key: 'done',
    label: 'Done',
    badgeClass: MATTE_BADGE.emerald,
    headerBg: 'bg-[var(--bg-surface)]',
  },
];

const STORY_POINTS_OPTIONS = [1, 2, 3, 5, 8, 13];

function getNextStoryCode(tasks: WbsTaskRow[]): string {
  const nums = tasks
    .map((t) => {
      const m = /^US-(\d+)$/i.exec(t.wbs_code.trim());
      return m ? Number(m[1]) : 0;
    })
    .filter((n) => n > 0);
  const next = nums.length > 0 ? Math.max(...nums) + 1 : 1;
  return `US-${next}`;
}

export function AgileKanbanBurndownTool({
  projectId,
  tasks,
  onTasksChange,
}: AgileKanbanBurndownToolProps) {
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

  const [storyTitle, setStoryTitle] = useState('');
  const [storyPoints, setStoryPoints] = useState<number>(3);
  const [assignee, setAssignee] = useState('');
  const [dueDate, setDueDate] = useState('');
  const [targetColumn, setTargetColumn] = useState<KanbanStatus>('open');

  const totalPoints = useMemo(
    () => tasks.reduce((sum, t) => sum + (Number(t.story_points) || 0), 0),
    [tasks]
  );
  const completedPoints = useMemo(
    () =>
      tasks
        .filter((t) => t.kanban_status === 'done')
        .reduce((sum, t) => sum + (Number(t.story_points) || 0), 0),
    [tasks]
  );
  const remainingPoints = Math.max(0, totalPoints - completedPoints);
  const completionPct =
    totalPoints > 0 ? Math.round((completedPoints / totalPoints) * 100) : 0;

  // Build Burndown series purely from task milestones/dates
  const burndownSeries = useMemo(() => {
    if (tasks.length === 0) {
      return [
        { day: 'Start', ideal: 0, actual: 0 },
        { day: 'End', ideal: 0, actual: 0 },
      ];
    }

    const doneTasks = [...tasks]
      .filter((t) => t.kanban_status === 'done')
      .sort((a, b) => {
        const da = a.end_date || a.updated_at.slice(0, 10);
        const db = b.end_date || b.updated_at.slice(0, 10);
        return da.localeCompare(db);
      });

    const datedAll = tasks
      .map((t) => t.end_date)
      .filter((d): d is string => Boolean(d))
      .sort();

    const stepsCount = Math.max(4, doneTasks.length + 1, Math.min(8, datedAll.length + 1));
    const points: { day: string; ideal: number; actual: number | null }[] = [];

    // Collect distinct milestone dates from done tasks
    const doneDates = Array.from(
      new Set(doneTasks.map((t) => t.end_date || t.updated_at.slice(0, 10)))
    ).sort();

    if (doneDates.length > 0) {
      const totalMilestones = Math.max(doneDates.length + 1, 4);
      points.push({ day: 'Sprint Start', ideal: totalPoints, actual: totalPoints });

      let burned = 0;
      doneDates.forEach((dateStr, idx) => {
        const burnedOnDate = doneTasks
          .filter((t) => (t.end_date || t.updated_at.slice(0, 10)) === dateStr)
          .reduce((s, t) => s + (Number(t.story_points) || 0), 0);
        burned += burnedOnDate;
        const stepNum = idx + 1;
        const idealVal = Math.max(
          0,
          Number((totalPoints - (totalPoints * stepNum) / totalMilestones).toFixed(1))
        );
        points.push({
          day: dateStr,
          ideal: idealVal,
          actual: Math.max(0, totalPoints - burned),
        });
      });

      for (let extra = doneDates.length + 1; extra <= totalMilestones; extra += 1) {
        points.push({
          day: extra === totalMilestones ? 'Sprint End' : `Milestone ${extra}`,
          ideal: Math.max(
            0,
            Number((totalPoints - (totalPoints * extra) / totalMilestones).toFixed(1))
          ),
          actual: null,
        });
      }
      return points;
    }

    for (let i = 0; i <= stepsCount; i += 1) {
      const ideal = Math.max(
        0,
        Number((totalPoints - (totalPoints * i) / stepsCount).toFixed(1))
      );
      points.push({
        day: i === 0 ? 'Start' : i === stepsCount ? 'End' : `Day ${i * 2}`,
        ideal,
        actual: i === 0 ? totalPoints : null,
      });
    }
    return points;
  }, [tasks, totalPoints]);

  async function handleAddStory(e: React.FormEvent) {
    e.preventDefault();
    setError(null);

    const trimmedTitle = storyTitle.trim();
    if (!trimmedTitle) {
      setError('Enter a story title.');
      return;
    }

    const tempId = nextClientId('temp-story');
    const nowIso = new Date().toISOString();
    const nextCode = getNextStoryCode(tasksRef.current);
    const progressVal =
      targetColumn === 'done'
        ? 100
        : targetColumn === 'code_review'
          ? 80
          : targetColumn === 'in_progress'
            ? 40
            : 0;

    const baseInsert = {
      project_id: projectId,
      parent_task_id: null,
      wbs_code: nextCode,
      task_level: 'story' as const,
      title: trimmedTitle,
      description: '',
      kanban_status: targetColumn,
      start_date: dueDate || null,
      end_date: dueDate || null,
      estimated_hours: storyPoints * 4,
      story_points: storyPoints,
      requirement_id: null,
    };

    const optimisticStory: WbsTaskRow = {
      ...baseInsert,
      id: tempId,
      assignee: assignee.trim(),
      progress_pct: progressVal,
      created_at: nowIso,
      updated_at: nowIso,
    };

    syncTasks([...tasksRef.current, optimisticStory]);
    setStoryTitle('');
    setDueDate('');

    try {
      const supabase = createClient();
      let { data, error: insertErr } = await supabase
        .from('wbs_tasks')
        .insert({
          ...baseInsert,
          assignee: optimisticStory.assignee,
          progress_pct: progressVal,
        })
        .select('*')
        .single();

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
        setError(insertErr?.message ?? 'Could not add User Story.');
        return;
      }

      syncTasks(tasksRef.current.map((t) => (t.id === tempId ? (data as WbsTaskRow) : t)));
    } catch (err) {
      syncTasks(tasksRef.current.filter((t) => t.id !== tempId));
      setError(err instanceof Error ? err.message : 'Failed to create story.');
    }
  }

  async function moveTask(task: WbsTaskRow, nextStatus: KanbanStatus) {
    setError(null);
    const prevStatus = task.kanban_status;
    const prevProgress = task.progress_pct;
    const nextProgress =
      nextStatus === 'done'
        ? 100
        : nextStatus === 'code_review'
          ? 80
          : nextStatus === 'in_progress'
            ? 45
            : 0;

    syncTasks(
      tasksRef.current.map((t) =>
        t.id === task.id
          ? { ...t, kanban_status: nextStatus, progress_pct: nextProgress }
          : t
      )
    );

    if (task.id.startsWith('temp-')) return;

    try {
      const supabase = createClient();
      let { error: upErr } = await supabase
        .from('wbs_tasks')
        .update({ kanban_status: nextStatus, progress_pct: nextProgress })
        .eq('id', task.id)
        .eq('project_id', projectId);

      if (upErr && /progress_pct/i.test(upErr.message)) {
        const retry = await supabase
          .from('wbs_tasks')
          .update({ kanban_status: nextStatus })
          .eq('id', task.id)
          .eq('project_id', projectId);
        upErr = retry.error;
      }

      if (upErr) {
        syncTasks(
          tasksRef.current.map((t) =>
            t.id === task.id
              ? { ...t, kanban_status: prevStatus, progress_pct: prevProgress }
              : t
          )
        );
        setError(upErr.message);
      }
    } catch (err) {
      syncTasks(
        tasksRef.current.map((t) =>
          t.id === task.id
            ? { ...t, kanban_status: prevStatus, progress_pct: prevProgress }
            : t
        )
      );
      setError(err instanceof Error ? err.message : 'Failed to move card.');
    }
  }

  async function deleteTask(id: string) {
    setError(null);
    const snapshot = tasksRef.current;
    syncTasks(snapshot.filter((t) => t.id !== id));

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
      setError(err instanceof Error ? err.message : 'Failed to delete card.');
    }
  }

  return (
    <div className="space-y-5">
      {error && (
        <div className={cn('flex items-start gap-2 rounded-lg p-3 text-xs', MATTE_BANNER.error)}>
          <AlertCircle className="mt-0.5 size-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {/* KPI Strip */}
      <div className="grid gap-3 sm:grid-cols-4">
        <div className="rounded-[16px] border border-[var(--border-default)] bg-[var(--bg-surface)] p-4">
          <p className="text-[11px] font-semibold uppercase tracking-wider text-[var(--text-secondary)]">
            Total Points
          </p>
          <p className="mt-1 text-2xl font-semibold tracking-tight text-[var(--text-primary)] tabular-nums">{totalPoints}</p>
        </div>
        <div className="rounded-[16px] border border-[var(--border-default)] bg-[var(--bg-surface)] p-4">
          <p className="text-[11px] font-semibold uppercase tracking-wider text-[var(--text-secondary)]">
            Completed
          </p>
          <p className="mt-1 text-2xl font-semibold tracking-tight text-[var(--status-success)] tabular-nums">
            {completedPoints}
          </p>
        </div>
        <div className="rounded-[16px] border border-[var(--border-default)] bg-[var(--bg-surface)] p-4">
          <p className="text-[11px] font-semibold uppercase tracking-wider text-[var(--text-secondary)]">
            Remaining
          </p>
          <p className="mt-1 text-2xl font-semibold tracking-tight text-[var(--status-warning)] tabular-nums">
            {remainingPoints}
          </p>
        </div>
        <div className="rounded-[16px] border border-[var(--border-default)] bg-[var(--bg-surface)] p-4">
          <p className="text-[11px] font-semibold uppercase tracking-wider text-[var(--text-secondary)]">
            Velocity
          </p>
          <p className="mt-1 text-2xl font-semibold tracking-tight text-[var(--text-primary)] tabular-nums">
            {completionPct}%
          </p>
        </div>
      </div>

      <div className="rounded-[16px] border border-[var(--border-default)] bg-[var(--bg-surface)] p-5">
        <Tabs defaultValue="kanban">
          <div className="mb-4 flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
            <h3 className="flex items-center gap-2 text-sm font-semibold text-[var(--text-primary)]">
              <Kanban className="size-4" />
              Kanban &amp; Burndown
            </h3>
            <TabsList className="bg-[var(--bg-subtle)]">
              <TabsTrigger value="kanban" className="text-xs">
                Kanban ({tasks.length})
              </TabsTrigger>
              <TabsTrigger value="burndown" className="text-xs">
                Burndown
              </TabsTrigger>
            </TabsList>
          </div>

          <TabsContent value="kanban" className="space-y-4">
            {/* Add User Story Form */}
            <form
              onSubmit={handleAddStory}
              className="space-y-3 rounded-xl border border-[var(--border-default)] bg-[var(--bg-subtle)]/60 p-4"
            >
              <p className="text-xs font-semibold text-[var(--text-primary)]">Add User Story</p>
              <div className="grid gap-2 sm:grid-cols-[1fr_100px_130px_135px_130px_auto]">
                <div className="space-y-1">
                  <Label className="text-[11px] text-[var(--text-secondary)]">User Story</Label>
                  <Input
                    value={storyTitle}
                    onChange={(e) => setStoryTitle(e.target.value)}
                    placeholder="As a <user>, I want to <goal> so that <reason>"
                    className="h-8 border-[var(--border-default)] bg-[var(--bg-surface)] text-xs"
                  />
                </div>
                <div className="space-y-1">
                  <Label className="text-[11px] text-[var(--text-secondary)]">Points</Label>
                  <Select
                    value={String(storyPoints)}
                    onValueChange={(v) => v && setStoryPoints(Number(v) || 3)}
                  >
                    <SelectTrigger className="h-8 w-full border-[var(--border-default)] bg-[var(--bg-surface)] font-mono text-xs">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {STORY_POINTS_OPTIONS.map((pt) => (
                        <SelectItem key={pt} value={String(pt)}>
                          {pt} pts
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-1">
                  <Label className="text-[11px] text-[var(--text-secondary)]">Assignee</Label>
                  <Input
                    value={assignee}
                    onChange={(e) => setAssignee(e.target.value)}
                    placeholder="Owner"
                    className="h-8 border-[var(--border-default)] bg-[var(--bg-surface)] text-xs"
                  />
                </div>
                <div className="space-y-1">
                  <Label className="text-[11px] text-[var(--text-secondary)]">Target Date</Label>
                  <Input
                    type="date"
                    value={dueDate}
                    onChange={(e) => setDueDate(e.target.value)}
                    className="h-8 border-[var(--border-default)] bg-[var(--bg-surface)] font-mono text-xs"
                  />
                </div>
                <div className="space-y-1">
                  <Label className="text-[11px] text-[var(--text-secondary)]">Column</Label>
                  <Select
                    value={targetColumn}
                    onValueChange={(v) => v && setTargetColumn(v as KanbanStatus)}
                  >
                    <SelectTrigger className="h-8 w-full border-[var(--border-default)] bg-[var(--bg-surface)] text-xs">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {COLUMNS.map((c) => (
                        <SelectItem key={c.key} value={c.key}>
                          {c.label}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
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
                        Add
                      </>
                    )}
                  </Button>
                </div>
              </div>
            </form>

            {/* 4-Column Kanban */}
            <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-4">
              {COLUMNS.map((col, colIdx) => {
                const colTasks = tasks.filter((t) => t.kanban_status === col.key);
                const colPoints = colTasks.reduce(
                  (s, t) => s + (Number(t.story_points) || 0),
                  0
                );
                const prevCol = colIdx > 0 ? COLUMNS[colIdx - 1] : null;
                const nextCol = colIdx < COLUMNS.length - 1 ? COLUMNS[colIdx + 1] : null;

                return (
                  <div
                    key={col.key}
                    className="flex min-h-[260px] flex-col rounded-xl border border-[var(--border-default)] bg-[var(--bg-subtle)]/60"
                  >
                    <div
                      className={cn(
                        'flex items-center justify-between rounded-t-xl border-b border-[var(--border-default)] px-3 py-2.5',
                        col.headerBg
                      )}
                    >
                      <span
                        className={cn(
                          'rounded-full border px-2 py-0.5 text-[11px] font-semibold',
                          col.badgeClass
                        )}
                      >
                        {col.label}
                      </span>
                      <span className="text-[11px] font-medium text-[var(--text-secondary)] tabular-nums">
                        {colTasks.length} · {colPoints} pts
                      </span>
                    </div>

                    <div className="flex-1 space-y-2 p-2.5">
                      {colTasks.length === 0 ? (
                        <p className="py-8 text-center text-[11px] text-[var(--text-secondary)]">
                          Empty
                        </p>
                      ) : (
                        colTasks.map((task) => (
                          <div
                            key={task.id}
                            className="rounded-lg border border-[var(--border-default)] bg-[var(--bg-surface)] p-3 shadow-2xs"
                          >
                            <div className="flex items-center justify-between gap-2">
                              <span className="font-mono text-[10px] font-semibold text-[var(--status-success)]">
                                {task.wbs_code}
                              </span>
                              <div className="flex items-center gap-1">
                                <span className="rounded border border-[var(--border-default)] bg-[var(--bg-subtle)] px-1.5 py-0.5 text-[10px] font-medium text-[var(--text-primary)] tabular-nums">
                                  {task.story_points ?? 0} pts
                                </span>
                                <button
                                  type="button"
                                  disabled={deletingId === task.id || task.id.startsWith('temp-')}
                                  onClick={() => deleteTask(task.id)}
                                  aria-label="Delete story"
                                  className="rounded p-0.5 text-[var(--text-secondary)] hover:text-[var(--status-danger)] disabled:opacity-50"
                                >
                                  {deletingId === task.id ? (
                                    <Loader2 className="size-3 animate-spin text-[var(--status-danger)]" />
                                  ) : (
                                    <Trash2 className="size-3" />
                                  )}
                                </button>
                              </div>
                            </div>

                            <p className="mt-1.5 text-xs font-medium leading-snug text-[var(--text-primary)]">
                              {task.title}
                            </p>

                            {(task.assignee || task.end_date) && (
                              <p className="mt-2 font-mono text-[10px] text-[var(--text-secondary)] tabular-nums">
                                {task.assignee ? `${task.assignee}` : ''}
                                {task.assignee && task.end_date ? ' · ' : ''}
                                {task.end_date ?? ''}
                              </p>
                            )}

                            <div className="mt-2.5 flex items-center justify-between border-t border-[var(--border-default)] pt-2">
                              <button
                                type="button"
                                disabled={!prevCol}
                                onClick={() => prevCol && moveTask(task, prevCol.key)}
                                className="inline-flex items-center gap-0.5 rounded px-1.5 py-0.5 text-[10px] font-medium text-[var(--text-secondary)] hover:bg-[var(--bg-subtle)] hover:text-[var(--text-primary)] active:bg-[var(--border-default)] disabled:opacity-30"
                              >
                                <ChevronLeft className="size-3" />
                                Back
                              </button>
                              <button
                                type="button"
                                disabled={!nextCol}
                                onClick={() => nextCol && moveTask(task, nextCol.key)}
                                className="inline-flex items-center gap-0.5 rounded px-1.5 py-0.5 text-[10px] font-medium text-[var(--text-primary)] hover:bg-[var(--bg-subtle)] active:bg-[var(--border-default)] disabled:opacity-30"
                              >
                                Move
                                <ChevronRight className="size-3" />
                              </button>
                            </div>
                          </div>
                        ))
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </TabsContent>

          {/* Burndown Chart */}
          <TabsContent value="burndown" className="mt-2">
            <div className="rounded-[16px] border border-[var(--border-default)] bg-[var(--bg-surface)] p-4">
              <div className="mb-3 flex items-center gap-2">
                <TrendingDown className="size-4 text-[var(--text-primary)]" />
                <h4 className="text-xs font-semibold text-[var(--text-primary)]">
                  Story Point Burndown
                </h4>
              </div>

              <div className="h-72 w-full min-w-0">
                <ResponsiveContainer width="100%" height="100%" minWidth={0}>
                  <LineChart
                    data={burndownSeries}
                    margin={{ top: 10, right: 20, left: 0, bottom: 5 }}
                  >
                    <CartesianGrid strokeDasharray="3 3" stroke="var(--border-default)" />
                    <XAxis
                      dataKey="day"
                      tick={{ fontSize: 11, fill: 'var(--text-secondary)' }}
                      axisLine={{ stroke: 'var(--border-default)' }}
                    />
                    <YAxis
                      tick={{ fontSize: 11, fill: 'var(--text-secondary)' }}
                      axisLine={{ stroke: 'var(--border-default)' }}
                      allowDecimals={false}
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
                    <Line
                      type="linear"
                      dataKey="ideal"
                      name="Ideal Remaining Points"
                      stroke="var(--text-secondary)"
                      strokeDasharray="5 5"
                      strokeWidth={2}
                      dot={{ r: 3 }}
                    />
                    <Line
                      type="monotone"
                      dataKey="actual"
                      name="Actual Remaining Points"
                      stroke="var(--status-success)"
                      strokeWidth={2.5}
                      connectNulls={false}
                      dot={{ r: 4, fill: 'var(--status-success)' }}
                    />
                  </LineChart>
                </ResponsiveContainer>
              </div>
            </div>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}
