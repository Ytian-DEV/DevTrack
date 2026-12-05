'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import { AlertCircle, Check, ListChecks, Loader2, Pencil, Plus, Trash2, X } from 'lucide-react';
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
import { Textarea } from '@/components/ui/textarea';
import { nextClientId } from '@/lib/sdlc/id';
import { createClient } from '@/lib/supabase/client';
import { cn } from '@/lib/utils';
import { MATTE_BADGE, MATTE_BANNER, MATTE_DELETE_BTN, MATTE_SAVE_BTN } from '@/lib/ui/tones';
import type {
  RequirementPriority,
  RequirementRow,
  RequirementStatus,
} from '@/types/database';

interface RequirementsMappingToolProps {
  projectId: string;
  initialRequirements: RequirementRow[];
  onRequirementsCountChange: (count: number) => void;
  onRowsChange?: (rows: RequirementRow[]) => void;
}

const NFR_CATEGORIES = [
  'Performance',
  'Security',
  'Usability',
  'Reliability',
  'Compatibility',
  'Maintainability',
];

const PRIORITY_BADGE: Record<RequirementPriority, string> = {
  low: MATTE_BADGE.slate,
  medium: MATTE_BADGE.blue,
  high: MATTE_BADGE.amber,
  critical: MATTE_BADGE.red,
};

function getNextUrCode(userReqs: RequirementRow[]): string {
  const nums = userReqs
    .map((r) => {
      const m = /^UR\s*(\d+)/i.exec(r.req_code.trim());
      return m ? Number(m[1]) : 0;
    })
    .filter((n) => n > 0);
  const next = nums.length > 0 ? Math.max(...nums) + 1 : 1;
  return `UR${next}`;
}

function getNextFrCode(urCode: string, functionalReqs: RequirementRow[], urId?: string): string {
  const urMatch = /(\d+)/.exec(urCode);
  const urNum = urMatch ? urMatch[1] : '1';
  const siblingCount = functionalReqs.filter((fr) =>
    urId ? fr.parent_requirement_id === urId : fr.req_code.startsWith(`FR ${urNum}.`)
  ).length;
  return `FR ${urNum}.${siblingCount + 1}`;
}

function getNextNfrCode(nfrReqs: RequirementRow[]): string {
  const nums = nfrReqs
    .map((r) => {
      const m = /^NFR\s*(\d+)/i.exec(r.req_code.trim());
      return m ? Number(m[1]) : 0;
    })
    .filter((n) => n > 0);
  const next = nums.length > 0 ? Math.max(...nums) + 1 : 1;
  return `NFR ${next}`;
}

export function RequirementsMappingTool({
  projectId,
  initialRequirements,
  onRequirementsCountChange,
  onRowsChange,
}: RequirementsMappingToolProps) {
  const [rows, setRows] = useState<RequirementRow[]>(initialRequirements);
  const rowsRef = useRef(rows);
  useEffect(() => {
    rowsRef.current = rows;
  }, [rows]);
  const [error, setError] = useState<string | null>(null);
  const [saving] = useState(false);
  const [deletingId] = useState<string | null>(null);

  // Functional (UR -> FR) form state
  const userReqs = useMemo(
    () => rows.filter((r) => r.req_type === 'user'),
    [rows]
  );
  const functionalReqs = useMemo(
    () => rows.filter((r) => r.req_type === 'functional'),
    [rows]
  );
  const nfrReqs = useMemo(
    () => rows.filter((r) => r.req_type === 'non_functional'),
    [rows]
  );

  const [urMode, setUrMode] = useState<'new' | 'existing'>(
    userReqs.length > 0 ? 'existing' : 'new'
  );
  const [selectedUrId, setSelectedUrId] = useState<string>(userReqs[0]?.id ?? '');
  const [urCode, setUrCode] = useState<string>(() => getNextUrCode(initialRequirements.filter((r) => r.req_type === 'user')));
  const [urTitle, setUrTitle] = useState('');
  const [frCode, setFrCode] = useState<string>(() => getNextFrCode('UR1', initialRequirements.filter((r) => r.req_type === 'functional')));
  const [frTitle, setFrTitle] = useState('');
  const [frDescription, setFrDescription] = useState('');
  const [frPriority, setFrPriority] = useState<RequirementPriority>('medium');
  const [frStatus, setFrStatus] = useState<RequirementStatus>('draft');

  // NFR form state
  const [nfrCode, setNfrCode] = useState<string>(() =>
    getNextNfrCode(initialRequirements.filter((r) => r.req_type === 'non_functional'))
  );
  const [nfrCategory, setNfrCategory] = useState<string>('Performance');
  const [nfrDescription, setNfrDescription] = useState('');
  const [nfrPriority, setNfrPriority] = useState<RequirementPriority>('high');
  const [nfrStatus, setNfrStatus] = useState<RequirementStatus>('draft');

  // Inline edit state
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editTitle, setEditTitle] = useState('');
  const [editDesc, setEditDesc] = useState('');
  const [editPriority, setEditPriority] = useState<RequirementPriority>('medium');
  const [editStatus, setEditStatus] = useState<RequirementStatus>('draft');

  function syncRows(nextRows: RequirementRow[]) {
    rowsRef.current = nextRows;
    setRows(nextRows);
    onRequirementsCountChange(nextRows.length);
    onRowsChange?.(nextRows);
  }

  function handleSelectExistingUr(id: string) {
    setSelectedUrId(id);
    const parent = userReqs.find((u) => u.id === id);
    if (parent) {
      setFrCode(getNextFrCode(parent.req_code, functionalReqs, parent.id));
    }
  }

  async function handleAddFunctional(e: React.FormEvent) {
    e.preventDefault();
    setError(null);

    const trimmedFrCode = frCode.trim();
    const trimmedFrTitle = frTitle.trim();
    const trimmedFrDesc = frDescription.trim();
    const trimmedUrCode = urCode.trim();
    const trimmedUrTitle = urTitle.trim();

    if (!trimmedFrTitle || !trimmedFrCode) {
      setError('FR code and name are required.');
      return;
    }

    const creatingNewUr = urMode === 'new' || userReqs.length === 0;
    if (creatingNewUr && (!trimmedUrCode || !trimmedUrTitle)) {
      setError('UR code and goal are required.');
      return;
    }

    const nowIso = new Date().toISOString();
    const tempUrId = creatingNewUr ? nextClientId('temp-ur') : null;
    const tempFrId = nextClientId('temp-fr');
    let parentUrId = selectedUrId;

    const optimisticItems: RequirementRow[] = [];
    if (tempUrId) {
      parentUrId = tempUrId;
      optimisticItems.push({
        id: tempUrId,
        project_id: projectId,
        req_code: trimmedUrCode,
        req_type: 'user',
        parent_requirement_id: null,
        title: trimmedUrTitle,
        description: trimmedUrTitle,
        priority: frPriority,
        status: 'approved',
        created_at: nowIso,
        updated_at: nowIso,
      });
    }

    optimisticItems.push({
      id: tempFrId,
      project_id: projectId,
      req_code: trimmedFrCode,
      req_type: 'functional',
      parent_requirement_id: parentUrId || null,
      title: trimmedFrTitle,
      description: trimmedFrDesc,
      priority: frPriority,
      status: frStatus,
      created_at: nowIso,
      updated_at: nowIso,
    });

    const optimisticNext = [...rowsRef.current, ...optimisticItems];
    syncRows(optimisticNext);

    const nextUserReqs = optimisticNext.filter((r) => r.req_type === 'user');
    const nextFunctionalReqs = optimisticNext.filter((r) => r.req_type === 'functional');
    const activeUr = nextUserReqs.find((u) => u.id === parentUrId) ?? nextUserReqs[0];
    setUrMode('existing');
    if (activeUr) {
      setSelectedUrId(activeUr.id);
      setFrCode(getNextFrCode(activeUr.req_code, nextFunctionalReqs, activeUr.id));
    }
    setUrCode(getNextUrCode(nextUserReqs));
    setUrTitle('');
    setFrTitle('');
    setFrDescription('');

    try {
      const supabase = createClient();
      let realParentUrId = parentUrId;

      if (tempUrId) {
        const { data: createdUr, error: urError } = await supabase
          .from('requirements')
          .insert({
            project_id: projectId,
            req_code: trimmedUrCode,
            req_type: 'user',
            parent_requirement_id: null,
            title: trimmedUrTitle,
            description: trimmedUrTitle,
            priority: frPriority,
            status: 'approved',
          })
          .select('*')
          .single();

        if (urError || !createdUr) {
          syncRows(rowsRef.current.filter((r) => r.id !== tempUrId && r.id !== tempFrId));
          setError(urError?.message ?? 'Could not create parent User Requirement.');
          return;
        }
        const urRow = createdUr as RequirementRow;
        realParentUrId = urRow.id;
        syncRows(
          rowsRef.current.map((r) => {
            if (r.id === tempUrId) return urRow;
            if (r.id === tempFrId) return { ...r, parent_requirement_id: urRow.id };
            return r;
          })
        );
        setSelectedUrId((curr) => (curr === tempUrId ? urRow.id : curr));
      }

      const { data: createdFr, error: frError } = await supabase
        .from('requirements')
        .insert({
          project_id: projectId,
          req_code: trimmedFrCode,
          req_type: 'functional',
          parent_requirement_id: realParentUrId || null,
          title: trimmedFrTitle,
          description: trimmedFrDesc,
          priority: frPriority,
          status: frStatus,
        })
        .select('*')
        .single();

      if (frError || !createdFr) {
        syncRows(rowsRef.current.filter((r) => r.id !== tempFrId));
        setError(frError?.message ?? 'Could not create Functional Requirement.');
        return;
      }

      const frRow = createdFr as RequirementRow;
      syncRows(rowsRef.current.map((r) => (r.id === tempFrId ? frRow : r)));
    } catch (err) {
      syncRows(rowsRef.current.filter((r) => r.id !== tempUrId && r.id !== tempFrId));
      setError(err instanceof Error ? err.message : 'Failed to save requirement.');
    }
  }

  async function handleAddNfr(e: React.FormEvent) {
    e.preventDefault();
    setError(null);

    const trimmedCode = nfrCode.trim();
    const trimmedDesc = nfrDescription.trim();
    if (!trimmedCode || !trimmedDesc) {
      setError('NFR code and constraint are required.');
      return;
    }

    const tempId = nextClientId('temp-nfr');
    const nowIso = new Date().toISOString();
    const optimisticRow: RequirementRow = {
      id: tempId,
      project_id: projectId,
      req_code: trimmedCode,
      req_type: 'non_functional',
      parent_requirement_id: null,
      title: nfrCategory,
      description: trimmedDesc,
      priority: nfrPriority,
      status: nfrStatus,
      created_at: nowIso,
      updated_at: nowIso,
    };

    const optimisticNext = [...rowsRef.current, optimisticRow];
    syncRows(optimisticNext);
    setNfrCode(getNextNfrCode(optimisticNext.filter((r) => r.req_type === 'non_functional')));
    setNfrDescription('');

    try {
      const supabase = createClient();
      const { data: createdNfr, error: nfrError } = await supabase
        .from('requirements')
        .insert({
          project_id: projectId,
          req_code: trimmedCode,
          req_type: 'non_functional',
          parent_requirement_id: null,
          title: nfrCategory,
          description: trimmedDesc,
          priority: nfrPriority,
          status: nfrStatus,
        })
        .select('*')
        .single();

      if (nfrError || !createdNfr) {
        syncRows(rowsRef.current.filter((r) => r.id !== tempId));
        setError(nfrError?.message ?? 'Could not create Non-Functional Requirement.');
        return;
      }

      syncRows(rowsRef.current.map((r) => (r.id === tempId ? (createdNfr as RequirementRow) : r)));
    } catch (err) {
      syncRows(rowsRef.current.filter((r) => r.id !== tempId));
      setError(err instanceof Error ? err.message : 'Failed to save NFR.');
    }
  }

  function startEdit(row: RequirementRow) {
    setEditingId(row.id);
    setEditTitle(row.title);
    setEditDesc(row.description);
    setEditPriority(row.priority);
    setEditStatus(row.status);
  }

  async function saveEdit(row: RequirementRow) {
    setError(null);
    const prevRow = row;
    const nextTitle = editTitle.trim() || row.title;
    const nextDesc = editDesc.trim();

    syncRows(
      rowsRef.current.map((r) =>
        r.id === row.id
          ? { ...r, title: nextTitle, description: nextDesc, priority: editPriority, status: editStatus }
          : r
      )
    );
    setEditingId(null);

    try {
      const supabase = createClient();
      const { data: updated, error: updateErr } = await supabase
        .from('requirements')
        .update({
          title: nextTitle,
          description: nextDesc,
          priority: editPriority,
          status: editStatus,
        })
        .eq('id', row.id)
        .eq('project_id', projectId)
        .select('*')
        .single();

      if (updateErr || !updated) {
        syncRows(rowsRef.current.map((r) => (r.id === row.id ? prevRow : r)));
        setError(updateErr?.message ?? 'Could not update requirement.');
        return;
      }

      syncRows(rowsRef.current.map((r) => (r.id === row.id ? (updated as RequirementRow) : r)));
    } catch (err) {
      syncRows(rowsRef.current.map((r) => (r.id === row.id ? prevRow : r)));
      setError(err instanceof Error ? err.message : 'Update failed.');
    }
  }

  async function deleteRequirement(id: string) {
    setError(null);
    const snapshot = rowsRef.current;
    syncRows(snapshot.filter((r) => r.id !== id));

    if (id.startsWith('temp-')) return;

    try {
      const supabase = createClient();
      const { error: delErr } = await supabase
        .from('requirements')
        .delete()
        .eq('id', id)
        .eq('project_id', projectId);
      if (delErr) {
        syncRows(snapshot);
        setError(delErr.message);
      }
    } catch (err) {
      syncRows(snapshot);
      setError(err instanceof Error ? err.message : 'Delete failed.');
    }
  }

  const urById = useMemo(() => {
    const map: Record<string, RequirementRow> = {};
    for (const u of userReqs) map[u.id] = u;
    return map;
  }, [userReqs]);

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
            <ListChecks className="size-4" />
            Requirements
          </h3>
          <div className="flex items-center gap-1.5 text-[11px] font-medium text-[var(--text-secondary)] tabular-nums">
            <span className="rounded border border-[var(--border-default)] bg-[var(--bg-subtle)] px-2 py-0.5">
              {userReqs.length} UR
            </span>
            <span className="rounded border border-[var(--border-default)] bg-[var(--bg-subtle)] px-2 py-0.5">
              {functionalReqs.length} FR
            </span>
            <span className="rounded border border-[var(--border-default)] bg-[var(--bg-subtle)] px-2 py-0.5">
              {nfrReqs.length} NFR
            </span>
          </div>
        </div>

        <Tabs defaultValue="functional">
          <TabsList className="bg-[var(--bg-subtle)]">
            <TabsTrigger value="functional" className="text-xs">
              Functional (UR → FR)
            </TabsTrigger>
            <TabsTrigger value="non_functional" className="text-xs">
              Non-Functional (NFR)
            </TabsTrigger>
          </TabsList>

          {/* TAB 1: Functional (UR -> FR) */}
          <TabsContent value="functional" className="mt-4 space-y-4">
            <form
              onSubmit={handleAddFunctional}
              className="space-y-3 rounded-xl border border-[var(--border-default)] bg-[var(--bg-subtle)]/60 p-4"
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <p className="text-xs font-semibold text-[var(--text-primary)]">
                  Add Functional
                </p>
                {userReqs.length > 0 && (
                  <div className="flex items-center gap-1 rounded-md border border-[var(--border-default)] bg-[var(--bg-surface)] p-0.5 text-[11px]">
                    <button
                      type="button"
                      onClick={() => setUrMode('existing')}
                      className={cn(
                        'rounded px-2 py-0.5 font-medium',
                        urMode === 'existing' ? 'bg-[var(--accent-primary)] text-[var(--accent-on-primary)]' : 'text-[var(--text-secondary)]'
                      )}
                    >
                      Link Existing UR
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setUrMode('new');
                        const nextUr = getNextUrCode(userReqs);
                        setUrCode(nextUr);
                        setFrCode(getNextFrCode(nextUr, functionalReqs));
                      }}
                      className={cn(
                        'rounded px-2 py-0.5 font-medium',
                        urMode === 'new' ? 'bg-[var(--accent-primary)] text-[var(--accent-on-primary)]' : 'text-[var(--text-secondary)]'
                      )}
                    >
                      New UR + FR
                    </button>
                  </div>
                )}
              </div>

              {urMode === 'existing' && userReqs.length > 0 ? (
                <div className="space-y-1">
                  <Label className="text-[11px] text-[var(--text-secondary)]">Parent User Requirement</Label>
                  <Select value={selectedUrId} onValueChange={(v) => v && handleSelectExistingUr(v)}>
                    <SelectTrigger className="h-8 w-full border-[var(--border-default)] bg-[var(--bg-surface)] text-xs">
                      <SelectValue placeholder="Choose User Requirement..." />
                    </SelectTrigger>
                    <SelectContent>
                      {userReqs.map((u) => (
                        <SelectItem key={u.id} value={u.id}>
                          {u.req_code} — {u.title}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              ) : (
                <div className="grid gap-2 sm:grid-cols-[120px_1fr]">
                  <div className="space-y-1">
                    <Label className="text-[11px] text-[var(--text-secondary)]">UR Code</Label>
                    <Input
                      value={urCode}
                      onChange={(e) => setUrCode(e.target.value)}
                      placeholder="UR1"
                      className="h-8 border-[var(--border-default)] bg-[var(--bg-surface)] font-mono text-xs"
                    />
                  </div>
                  <div className="space-y-1">
                    <Label className="text-[11px] text-[var(--text-secondary)]">Goal</Label>
                    <Input
                      value={urTitle}
                      onChange={(e) => setUrTitle(e.target.value)}
                      placeholder="e.g., Manage project phases"
                      className="h-8 border-[var(--border-default)] bg-[var(--bg-surface)] text-xs"
                    />
                  </div>
                </div>
              )}

              <div className="grid gap-2 sm:grid-cols-[120px_1fr_130px_130px]">
                <div className="space-y-1">
                  <Label className="text-[11px] text-[var(--text-secondary)]">FR Code</Label>
                  <Input
                    value={frCode}
                    onChange={(e) => setFrCode(e.target.value)}
                    placeholder="FR 1.1"
                    className="h-8 border-[var(--border-default)] bg-[var(--bg-surface)] font-mono text-xs"
                  />
                </div>
                <div className="space-y-1">
                  <Label className="text-[11px] text-[var(--text-secondary)]">Name</Label>
                  <Input
                    value={frTitle}
                    onChange={(e) => setFrTitle(e.target.value)}
                    placeholder="e.g., Email & OAuth login"
                    className="h-8 border-[var(--border-default)] bg-[var(--bg-surface)] text-xs"
                  />
                </div>
                <div className="space-y-1">
                  <Label className="text-[11px] text-[var(--text-secondary)]">Priority</Label>
                  <Select
                    value={frPriority}
                    onValueChange={(v) => v && setFrPriority(v as RequirementPriority)}
                  >
                    <SelectTrigger className="h-8 w-full border-[var(--border-default)] bg-[var(--bg-surface)] text-xs">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="low">Low</SelectItem>
                      <SelectItem value="medium">Medium</SelectItem>
                      <SelectItem value="high">High</SelectItem>
                      <SelectItem value="critical">Critical</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-1">
                  <Label className="text-[11px] text-[var(--text-secondary)]">Status</Label>
                  <Select
                    value={frStatus}
                    onValueChange={(v) => v && setFrStatus(v as RequirementStatus)}
                  >
                    <SelectTrigger className="h-8 w-full border-[var(--border-default)] bg-[var(--bg-surface)] text-xs">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="draft">Draft</SelectItem>
                      <SelectItem value="approved">Approved</SelectItem>
                      <SelectItem value="implemented">Implemented</SelectItem>
                      <SelectItem value="verified">Verified</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>

              <div className="flex flex-col gap-2 sm:flex-row sm:items-end">
                <div className="flex-1 space-y-1">
                  <Label className="text-[11px] text-[var(--text-secondary)]">
                    Description
                  </Label>
                  <Textarea
                    rows={2}
                    value={frDescription}
                    onChange={(e) => setFrDescription(e.target.value)}
                    placeholder="The system shall..."
                    className="border-[var(--border-default)] bg-[var(--bg-surface)] text-xs"
                  />
                </div>
                <Button
                  type="submit"
                  disabled={saving}
                  className="h-8 bg-[var(--accent-primary)] px-4 text-xs text-[var(--accent-on-primary)] hover:opacity-90"
                >
                  {saving ? (
                    <>
                      <Loader2 className="size-3.5 animate-spin" />
                      Adding...
                    </>
                  ) : (
                    <>
                      <Plus className="size-3.5" />
                      Add UR / FR
                    </>
                  )}
                </Button>
              </div>
            </form>

            <div className="overflow-x-auto rounded-lg border border-[var(--border-default)]">
              <table className="w-full min-w-[760px] text-left text-xs">
                <thead className="border-b border-[var(--border-default)] bg-[var(--bg-subtle)] text-[var(--text-secondary)]">
                  <tr>
                    <th className="w-20 px-3 py-2 font-medium">UR Code</th>
                    <th className="px-3 py-2 font-medium">User Requirement</th>
                    <th className="w-24 px-3 py-2 font-medium">FR Code</th>
                    <th className="px-3 py-2 font-medium">Functional Name &amp; Description</th>
                    <th className="w-24 px-3 py-2 font-medium">Priority</th>
                    <th className="w-28 px-3 py-2 font-medium">Status</th>
                    <th className="w-20 px-2 py-2 text-right font-medium">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[var(--border-default)]">
                  {functionalReqs.length === 0 ? (
                    <tr>
                      <td colSpan={7} className="px-3 py-6 text-center text-xs text-[var(--text-secondary)]">
                        No functional requirements yet.
                      </td>
                    </tr>
                  ) : (
                    functionalReqs.map((fr) => {
                      const parentUr = fr.parent_requirement_id
                        ? urById[fr.parent_requirement_id]
                        : undefined;
                      const isEditing = editingId === fr.id;

                      return (
                        <tr key={fr.id} className="bg-[var(--bg-surface)] align-top">
                          <td className="px-3 py-2.5 font-mono text-[11px] font-semibold text-[var(--text-primary)]">
                            {parentUr?.req_code ?? '—'}
                          </td>
                          <td className="px-3 py-2.5 text-[var(--text-secondary)]">
                            {parentUr?.title ?? 'Unlinked'}
                          </td>
                          <td className="px-3 py-2.5 font-mono text-[11px] font-semibold text-[var(--text-primary)]">
                            {fr.req_code}
                          </td>
                          <td className="px-3 py-2.5">
                            {isEditing ? (
                              <div className="space-y-1.5">
                                <Input
                                  value={editTitle}
                                  onChange={(e) => setEditTitle(e.target.value)}
                                  className="h-7 border-[var(--border-default)] text-xs"
                                />
                                <Textarea
                                  rows={2}
                                  value={editDesc}
                                  onChange={(e) => setEditDesc(e.target.value)}
                                  className="border-[var(--border-default)] text-xs"
                                />
                              </div>
                            ) : (
                              <>
                                <p className="font-medium text-[var(--text-primary)]">{fr.title}</p>
                                {fr.description && (
                                  <p className="mt-0.5 text-[11px] text-[var(--text-secondary)]">
                                    {fr.description}
                                  </p>
                                )}
                              </>
                            )}
                          </td>
                          <td className="px-3 py-2.5">
                            {isEditing ? (
                              <Select
                                value={editPriority}
                                onValueChange={(v) => v && setEditPriority(v as RequirementPriority)}
                              >
                                <SelectTrigger className="h-7 w-full border-[var(--border-default)] text-[11px]">
                                  <SelectValue />
                                </SelectTrigger>
                                <SelectContent>
                                  <SelectItem value="low">Low</SelectItem>
                                  <SelectItem value="medium">Medium</SelectItem>
                                  <SelectItem value="high">High</SelectItem>
                                  <SelectItem value="critical">Critical</SelectItem>
                                </SelectContent>
                              </Select>
                            ) : (
                              <span
                                className={cn(
                                  'inline-block rounded-full border px-2 py-0.5 text-[10px] font-medium capitalize',
                                  PRIORITY_BADGE[fr.priority]
                                )}
                              >
                                {fr.priority}
                              </span>
                            )}
                          </td>
                          <td className="px-3 py-2.5">
                            {isEditing ? (
                              <Select
                                value={editStatus}
                                onValueChange={(v) => v && setEditStatus(v as RequirementStatus)}
                              >
                                <SelectTrigger className="h-7 w-full border-[var(--border-default)] text-[11px]">
                                  <SelectValue />
                                </SelectTrigger>
                                <SelectContent>
                                  <SelectItem value="draft">Draft</SelectItem>
                                  <SelectItem value="approved">Approved</SelectItem>
                                  <SelectItem value="implemented">Implemented</SelectItem>
                                  <SelectItem value="verified">Verified</SelectItem>
                                </SelectContent>
                              </Select>
                            ) : (
                              <span className="rounded-full border border-[var(--border-default)] bg-[var(--bg-subtle)] px-2 py-0.5 text-[10px] font-medium capitalize text-[var(--text-primary)]">
                                {fr.status}
                              </span>
                            )}
                          </td>
                          <td className="px-2 py-2.5 text-right">
                            <div className="flex items-center justify-end gap-1">
                              {isEditing ? (
                                <>
                                  <button
                                    type="button"
                                    disabled={saving}
                                    onClick={() => saveEdit(fr)}
                                    aria-label="Save edit"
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
                                    aria-label="Cancel edit"
                                    className="rounded p-1 text-[var(--text-secondary)] hover:bg-[var(--bg-subtle)] active:bg-[var(--border-default)] disabled:opacity-50"
                                  >
                                    <X className="size-3.5" />
                                  </button>
                                </>
                              ) : (
                                <>
                                  <button
                                    type="button"
                                    disabled={fr.id.startsWith('temp-')}
                                    onClick={() => startEdit(fr)}
                                    aria-label="Edit requirement"
                                    className="rounded p-1 text-[var(--text-secondary)] hover:bg-[var(--bg-subtle)] hover:text-[var(--text-primary)] active:bg-[var(--border-default)] disabled:opacity-40"
                                  >
                                    <Pencil className="size-3.5" />
                                  </button>
                                  <button
                                    type="button"
                                    disabled={deletingId === fr.id || fr.id.startsWith('temp-')}
                                    onClick={() => deleteRequirement(fr.id)}
                                    aria-label="Delete requirement"
                                    className={cn(MATTE_DELETE_BTN, 'disabled:opacity-50')}
                                  >
                                    {deletingId === fr.id ? (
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

          {/* TAB 2: Non-Functional Requirements */}
          <TabsContent value="non_functional" className="mt-4 space-y-4">
            <form
              onSubmit={handleAddNfr}
              className="space-y-3 rounded-xl border border-[var(--border-default)] bg-[var(--bg-subtle)]/60 p-4"
            >
              <p className="text-xs font-semibold text-[var(--text-primary)]">
                Add NFR
              </p>

              <div className="grid gap-2 sm:grid-cols-[120px_180px_130px_130px]">
                <div className="space-y-1">
                  <Label className="text-[11px] text-[var(--text-secondary)]">NFR Code</Label>
                  <Input
                    value={nfrCode}
                    onChange={(e) => setNfrCode(e.target.value)}
                    placeholder="NFR 1"
                    className="h-8 border-[var(--border-default)] bg-[var(--bg-surface)] font-mono text-xs"
                  />
                </div>
                <div className="space-y-1">
                  <Label className="text-[11px] text-[var(--text-secondary)]">Category</Label>
                  <Select value={nfrCategory} onValueChange={(v) => v && setNfrCategory(v)}>
                    <SelectTrigger className="h-8 w-full border-[var(--border-default)] bg-[var(--bg-surface)] text-xs">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {NFR_CATEGORIES.map((cat) => (
                        <SelectItem key={cat} value={cat}>
                          {cat}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-1">
                  <Label className="text-[11px] text-[var(--text-secondary)]">Priority</Label>
                  <Select
                    value={nfrPriority}
                    onValueChange={(v) => v && setNfrPriority(v as RequirementPriority)}
                  >
                    <SelectTrigger className="h-8 w-full border-[var(--border-default)] bg-[var(--bg-surface)] text-xs">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="low">Low</SelectItem>
                      <SelectItem value="medium">Medium</SelectItem>
                      <SelectItem value="high">High</SelectItem>
                      <SelectItem value="critical">Critical</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-1">
                  <Label className="text-[11px] text-[var(--text-secondary)]">Status</Label>
                  <Select
                    value={nfrStatus}
                    onValueChange={(v) => v && setNfrStatus(v as RequirementStatus)}
                  >
                    <SelectTrigger className="h-8 w-full border-[var(--border-default)] bg-[var(--bg-surface)] text-xs">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="draft">Draft</SelectItem>
                      <SelectItem value="approved">Approved</SelectItem>
                      <SelectItem value="implemented">Implemented</SelectItem>
                      <SelectItem value="verified">Verified</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>

              <div className="flex flex-col gap-2 sm:flex-row sm:items-end">
                <div className="flex-1 space-y-1">
                  <Label className="text-[11px] text-[var(--text-secondary)]">
                    Constraint
                  </Label>
                  <Textarea
                    rows={2}
                    value={nfrDescription}
                    onChange={(e) => setNfrDescription(e.target.value)}
                    placeholder="e.g., p95 response < 300ms; RLS enabled."
                    className="border-[var(--border-default)] bg-[var(--bg-surface)] text-xs"
                  />
                </div>
                <Button
                  type="submit"
                  disabled={saving}
                  className="h-8 bg-[var(--accent-primary)] px-4 text-xs text-[var(--accent-on-primary)] hover:opacity-90"
                >
                  {saving ? (
                    <>
                      <Loader2 className="size-3.5 animate-spin" />
                      Adding...
                    </>
                  ) : (
                    <>
                      <Plus className="size-3.5" />
                      Add NFR
                    </>
                  )}
                </Button>
              </div>
            </form>

            <div className="overflow-x-auto rounded-lg border border-[var(--border-default)]">
              <table className="w-full min-w-[660px] text-left text-xs">
                <thead className="border-b border-[var(--border-default)] bg-[var(--bg-subtle)] text-[var(--text-secondary)]">
                  <tr>
                    <th className="w-24 px-3 py-2 font-medium">NFR Code</th>
                    <th className="w-36 px-3 py-2 font-medium">Category</th>
                    <th className="px-3 py-2 font-medium">Description</th>
                    <th className="w-24 px-3 py-2 font-medium">Priority</th>
                    <th className="w-24 px-3 py-2 font-medium">Status</th>
                    <th className="w-20 px-2 py-2 text-right font-medium">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[var(--border-default)]">
                  {nfrReqs.length === 0 ? (
                    <tr>
                      <td colSpan={6} className="px-3 py-6 text-center text-xs text-[var(--text-secondary)]">
                        No NFRs yet.
                      </td>
                    </tr>
                  ) : (
                    nfrReqs.map((nfr) => {
                      const isEditing = editingId === nfr.id;
                      return (
                        <tr key={nfr.id} className="bg-[var(--bg-surface)] align-top">
                          <td className="px-3 py-2.5 font-mono text-[11px] font-semibold text-[var(--text-primary)]">
                            {nfr.req_code}
                          </td>
                          <td className="px-3 py-2.5 font-medium text-[var(--text-primary)]">
                            {isEditing ? (
                              <Select value={editTitle} onValueChange={(v) => v && setEditTitle(v)}>
                                <SelectTrigger className="h-7 w-full border-[var(--border-default)] text-[11px]">
                                  <SelectValue />
                                </SelectTrigger>
                                <SelectContent>
                                  {NFR_CATEGORIES.map((cat) => (
                                    <SelectItem key={cat} value={cat}>
                                      {cat}
                                    </SelectItem>
                                  ))}
                                </SelectContent>
                              </Select>
                            ) : (
                              nfr.title
                            )}
                          </td>
                          <td className="px-3 py-2.5 text-[var(--text-secondary)]">
                            {isEditing ? (
                              <Textarea
                                rows={2}
                                value={editDesc}
                                onChange={(e) => setEditDesc(e.target.value)}
                                className="border-[var(--border-default)] text-xs"
                              />
                            ) : (
                              nfr.description
                            )}
                          </td>
                          <td className="px-3 py-2.5">
                            {isEditing ? (
                              <Select
                                value={editPriority}
                                onValueChange={(v) => v && setEditPriority(v as RequirementPriority)}
                              >
                                <SelectTrigger className="h-7 w-full border-[var(--border-default)] text-[11px]">
                                  <SelectValue />
                                </SelectTrigger>
                                <SelectContent>
                                  <SelectItem value="low">Low</SelectItem>
                                  <SelectItem value="medium">Medium</SelectItem>
                                  <SelectItem value="high">High</SelectItem>
                                  <SelectItem value="critical">Critical</SelectItem>
                                </SelectContent>
                              </Select>
                            ) : (
                              <span
                                className={cn(
                                  'inline-block rounded-full border px-2 py-0.5 text-[10px] font-medium capitalize',
                                  PRIORITY_BADGE[nfr.priority]
                                )}
                              >
                                {nfr.priority}
                              </span>
                            )}
                          </td>
                          <td className="px-3 py-2.5">
                            <span className="rounded-full border border-[var(--border-default)] bg-[var(--bg-subtle)] px-2 py-0.5 text-[10px] font-medium capitalize text-[var(--text-primary)]">
                              {nfr.status}
                            </span>
                          </td>
                          <td className="px-2 py-2.5 text-right">
                            <div className="flex items-center justify-end gap-1">
                              {isEditing ? (
                                <>
                                  <button
                                    type="button"
                                    disabled={saving}
                                    onClick={() => saveEdit(nfr)}
                                    aria-label="Save edit"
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
                                    aria-label="Cancel edit"
                                    className="rounded p-1 text-[var(--text-secondary)] hover:bg-[var(--bg-subtle)] active:bg-[var(--border-default)] disabled:opacity-50"
                                  >
                                    <X className="size-3.5" />
                                  </button>
                                </>
                              ) : (
                                <>
                                  <button
                                    type="button"
                                    disabled={nfr.id.startsWith('temp-')}
                                    onClick={() => startEdit(nfr)}
                                    aria-label="Edit NFR"
                                    className="rounded p-1 text-[var(--text-secondary)] hover:bg-[var(--bg-subtle)] hover:text-[var(--text-primary)] active:bg-[var(--border-default)] disabled:opacity-40"
                                  >
                                    <Pencil className="size-3.5" />
                                  </button>
                                  <button
                                    type="button"
                                    disabled={deletingId === nfr.id || nfr.id.startsWith('temp-')}
                                    onClick={() => deleteRequirement(nfr.id)}
                                    aria-label="Delete NFR"
                                    className={cn(MATTE_DELETE_BTN, 'disabled:opacity-50')}
                                  >
                                    {deletingId === nfr.id ? (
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
        </Tabs>
      </div>
    </div>
  );
}
