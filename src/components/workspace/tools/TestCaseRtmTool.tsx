'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertCircle,
  CheckCircle2,
  ClipboardCheck,
  GitCompare,
  Loader2,
  Plus,
  Trash2,
  XCircle,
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
import type {
  RequirementRow,
  TestCaseCycle,
  TestCaseRow,
  TestCaseStatus,
  TestCaseStepItem,
} from '@/types/database';

interface TestCaseRtmToolProps {
  projectId: string;
  testCases: TestCaseRow[];
  requirements: RequirementRow[];
  onTestCasesChange: (next: TestCaseRow[]) => void;
}

function parseSteps(raw: string): TestCaseStepItem[] {
  if (!raw?.trim()) return [];
  try {
    const parsed = JSON.parse(raw);
    if (Array.isArray(parsed)) {
      return parsed.filter(
        (item): item is TestCaseStepItem =>
          typeof item === 'object' && item !== null && 'action' in item
      );
    }
  } catch {
    // Plain text fallback
  }
  return raw
    .split('\n')
    .filter((l) => l.trim().length > 0)
    .map((line, i) => ({
      id: `step-fallback-${i}`,
      action: line,
      expected: '',
    }));
}

function getNextTcCode(testCases: TestCaseRow[]): string {
  const nums = testCases
    .map((tc) => {
      const m = /^TC-(\d+)$/i.exec(tc.test_code.trim());
      return m ? Number(m[1]) : 0;
    })
    .filter((n) => n > 0);
  const next = nums.length > 0 ? Math.max(...nums) + 1 : 1;
  return `TC-${String(next).padStart(3, '0')}`;
}

const STATUS_BADGE: Record<TestCaseStatus, { label: string; cls: string }> = {
  pending: {
    label: 'Not Started',
    cls: 'border-slate-200 bg-slate-100 text-slate-700',
  },
  passed: {
    label: 'Pass',
    cls: 'border-emerald-200 bg-emerald-50 text-emerald-700',
  },
  failed: {
    label: 'Fail',
    cls: 'border-red-200 bg-red-50 text-red-700',
  },
  blocked: {
    label: 'Blocked',
    cls: 'border-amber-200 bg-amber-50 text-amber-800',
  },
  skipped: {
    label: 'Skipped',
    cls: 'border-slate-200 bg-[#F7F7F5] text-[#6B6B68]',
  },
};

export function TestCaseRtmTool({
  projectId,
  testCases,
  requirements,
  onTestCasesChange,
}: TestCaseRtmToolProps) {
  const [error, setError] = useState<string | null>(null);
  const [saving] = useState(false);
  const [deletingId] = useState<string | null>(null);
  const testCasesRef = useRef(testCases);
  useEffect(() => {
    testCasesRef.current = testCases;
  }, [testCases]);

  function syncCases(nextCases: TestCaseRow[]) {
    testCasesRef.current = nextCases;
    onTestCasesChange(nextCases);
  }

  const functionalReqs = useMemo(
    () => requirements.filter((r) => r.req_type === 'functional'),
    [requirements]
  );

  const [testCode, setTestCode] = useState(() => getNextTcCode(testCases));
  const [suiteName, setSuiteName] = useState('Core Flows');
  const [requirementId, setRequirementId] = useState<string>(
    functionalReqs[0]?.id ?? 'none'
  );
  const [testCycle, setTestCycle] = useState<TestCaseCycle>('first_pass');
  const [title, setTitle] = useState('');
  const [status, setStatus] = useState<TestCaseStatus>('pending');
  const [steps, setSteps] = useState<TestCaseStepItem[]>([
    { id: 'tc-step-1', action: '', expected: '' },
  ]);

  // RTM metrics
  const rtmStats = useMemo(() => {
    const reqsToMeasure = functionalReqs.length > 0 ? functionalReqs : requirements;
    const coveredCount = reqsToMeasure.filter((req) =>
      testCases.some((tc) => tc.requirement_id === req.id)
    ).length;
    const coveragePct =
      reqsToMeasure.length > 0
        ? Math.round((coveredCount / reqsToMeasure.length) * 100)
        : 0;

    const executed = testCases.filter(
      (tc) => tc.status === 'passed' || tc.status === 'failed'
    );
    const passed = testCases.filter((tc) => tc.status === 'passed').length;
    const passRatePct =
      executed.length > 0 ? Math.round((passed / executed.length) * 100) : 0;

    return {
      totalReqs: reqsToMeasure.length,
      coveredCount,
      coveragePct,
      passed,
      totalCases: testCases.length,
      passRatePct,
    };
  }, [functionalReqs, requirements, testCases]);

  const reqById = useMemo(() => {
    const map: Record<string, RequirementRow> = {};
    for (const r of requirements) map[r.id] = r;
    return map;
  }, [requirements]);

  function addStepRow() {
    setSteps((prev) => [
      ...prev,
      { id: nextClientId('tc-step'), action: '', expected: '' },
    ]);
  }

  function updateStepRow(id: string, patch: Partial<TestCaseStepItem>) {
    setSteps((prev) => prev.map((s) => (s.id === id ? { ...s, ...patch } : s)));
  }

  function removeStepRow(id: string) {
    setSteps((prev) => prev.filter((s) => s.id !== id));
  }

  async function handleCreateTestCase(e: React.FormEvent) {
    e.preventDefault();
    setError(null);

    const trimmedCode = testCode.trim();
    const trimmedTitle = title.trim();
    if (!trimmedCode || !trimmedTitle) {
      setError('Test Case Code and Summary are required.');
      return;
    }

    const cleanSteps = steps.filter(
      (s) => s.action.trim().length > 0 || s.expected.trim().length > 0
    );
    const expectedSummary = cleanSteps
      .map((s) => s.expected.trim())
      .filter(Boolean)
      .join(' | ');

    const tempId = nextClientId('temp-tc');
    const nowIso = new Date().toISOString();
    const insertPayload = {
      project_id: projectId,
      requirement_id: requirementId === 'none' ? null : requirementId,
      test_code: trimmedCode,
      suite_name: suiteName.trim() || 'General',
      test_cycle: testCycle,
      title: trimmedTitle,
      preconditions: '',
      steps: JSON.stringify(cleanSteps),
      expected_result: expectedSummary,
      actual_result: '',
      status,
    };

    const optimisticCase: TestCaseRow = {
      ...insertPayload,
      id: tempId,
      created_at: nowIso,
      updated_at: nowIso,
    };

    const optimisticNext = [...testCasesRef.current, optimisticCase];
    syncCases(optimisticNext);
    setTestCode(getNextTcCode(optimisticNext));
    setTitle('');
    setSteps([{ id: nextClientId('tc-step'), action: '', expected: '' }]);

    try {
      const supabase = createClient();
      const { data, error: insertErr } = await supabase
        .from('test_cases')
        .insert(insertPayload)
        .select('*')
        .single();

      if (insertErr || !data) {
        syncCases(testCasesRef.current.filter((t) => t.id !== tempId));
        setError(insertErr?.message ?? 'Could not create Test Case.');
        return;
      }

      syncCases(testCasesRef.current.map((t) => (t.id === tempId ? (data as TestCaseRow) : t)));
    } catch (err) {
      syncCases(testCasesRef.current.filter((t) => t.id !== tempId));
      setError(err instanceof Error ? err.message : 'Failed to create Test Case.');
    }
  }

  async function updateCaseStatus(tc: TestCaseRow, nextStatus: TestCaseStatus) {
    setError(null);
    const prevStatus = tc.status;
    syncCases(
      testCasesRef.current.map((item) =>
        item.id === tc.id ? { ...item, status: nextStatus } : item
      )
    );

    if (tc.id.startsWith('temp-')) return;

    try {
      const supabase = createClient();
      const { error: upErr } = await supabase
        .from('test_cases')
        .update({ status: nextStatus })
        .eq('id', tc.id)
        .eq('project_id', projectId);
      if (upErr) {
        syncCases(
          testCasesRef.current.map((item) =>
            item.id === tc.id ? { ...item, status: prevStatus } : item
          )
        );
        setError(upErr.message);
      }
    } catch (err) {
      syncCases(
        testCasesRef.current.map((item) =>
          item.id === tc.id ? { ...item, status: prevStatus } : item
        )
      );
      setError(err instanceof Error ? err.message : 'Could not update test status.');
    }
  }

  async function deleteCase(id: string) {
    setError(null);
    const snapshot = testCasesRef.current;
    syncCases(snapshot.filter((t) => t.id !== id));

    if (id.startsWith('temp-')) return;

    try {
      const supabase = createClient();
      const { error: delErr } = await supabase
        .from('test_cases')
        .delete()
        .eq('id', id)
        .eq('project_id', projectId);
      if (delErr) {
        syncCases(snapshot);
        setError(delErr.message);
      }
    } catch (err) {
      syncCases(snapshot);
      setError(err instanceof Error ? err.message : 'Failed to delete test case.');
    }
  }

  return (
    <div className="space-y-5">
      {error && (
        <div className="flex items-start gap-2 rounded-lg border border-red-200 bg-red-50 p-3 text-xs text-red-700">
          <AlertCircle className="mt-0.5 size-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {/* RTM Metrics Strip */}
      <div className="grid gap-3 sm:grid-cols-3">
        <div className="rounded-xl border border-[#E5E5E3] bg-[#FFFFFF] p-4">
          <p className="font-mono text-[10px] uppercase tracking-wider text-[#6B6B68]">
            Test Coverage
          </p>
          <p className="mt-1 font-mono text-2xl font-semibold text-[#1F1F1F]">
            {rtmStats.coveragePct}%
          </p>
          <p className="mt-0.5 text-[11px] text-[#6B6B68]">
            {rtmStats.coveredCount} of {rtmStats.totalReqs} covered
          </p>
        </div>

        <div className="rounded-xl border border-[#E5E5E3] bg-[#FFFFFF] p-4">
          <p className="font-mono text-[10px] uppercase tracking-wider text-[#6B6B68]">
            Pass Rate
          </p>
          <p className="mt-1 font-mono text-2xl font-semibold text-emerald-700">
            {rtmStats.passRatePct}%
          </p>
          <p className="mt-0.5 text-[11px] text-[#6B6B68]">
            {rtmStats.passed} of {rtmStats.totalCases} passed
          </p>
        </div>

        <div className="rounded-xl border border-[#E5E5E3] bg-[#FFFFFF] p-4">
          <p className="font-mono text-[10px] uppercase tracking-wider text-[#6B6B68]">
            Test Cases
          </p>
          <p className="mt-1 font-mono text-2xl font-semibold text-[#1F1F1F]">
            {rtmStats.totalCases}
          </p>
          <p className="mt-0.5 text-[11px] text-[#6B6B68]">
            Total logged
          </p>
        </div>
      </div>

      <div className="rounded-xl border border-[#E5E5E3] bg-[#FFFFFF] p-5">
        <Tabs defaultValue="cases">
          <div className="mb-4 flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
            <h3 className="flex items-center gap-2 text-sm font-semibold text-[#1F1F1F]">
              <ClipboardCheck className="size-4" />
              Test Cases &amp; RTM
            </h3>
            <TabsList className="bg-[#F7F7F5]">
              <TabsTrigger value="cases" className="text-xs">
                Test Cases ({testCases.length})
              </TabsTrigger>
              <TabsTrigger value="rtm" className="text-xs">
                RTM
              </TabsTrigger>
            </TabsList>
          </div>

          {/* TAB 1: Test Suites & Cases */}
          <TabsContent value="cases" className="space-y-4">
            <form
              onSubmit={handleCreateTestCase}
              className="space-y-3 rounded-xl border border-[#E5E5E3] bg-[#F7F7F5]/60 p-4"
            >
              <p className="text-xs font-semibold text-[#1F1F1F]">Add Test Case</p>

              <div className="grid gap-2 sm:grid-cols-[110px_150px_1fr_140px]">
                <div className="space-y-1">
                  <Label className="text-[11px] text-[#6B6B68]">TC Code</Label>
                  <Input
                    value={testCode}
                    onChange={(e) => setTestCode(e.target.value)}
                    placeholder="TC-001"
                    className="h-8 border-[#E5E5E3] bg-[#FFFFFF] font-mono text-xs"
                  />
                </div>
                <div className="space-y-1">
                  <Label className="text-[11px] text-[#6B6B68]">Test Suite</Label>
                  <Input
                    value={suiteName}
                    onChange={(e) => setSuiteName(e.target.value)}
                    placeholder="Auth / Gating"
                    className="h-8 border-[#E5E5E3] bg-[#FFFFFF] text-xs"
                  />
                </div>
                <div className="space-y-1">
                  <Label className="text-[11px] text-[#6B6B68]">Linked Requirement</Label>
                  <Select
                    value={requirementId}
                    onValueChange={(v) => v && setRequirementId(v)}
                  >
                    <SelectTrigger className="h-8 w-full border-[#E5E5E3] bg-[#FFFFFF] text-xs">
                      <SelectValue placeholder="Link requirement..." />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="none">Unlinked / General</SelectItem>
                      {(functionalReqs.length > 0 ? functionalReqs : requirements).map((req) => (
                        <SelectItem key={req.id} value={req.id}>
                          {req.req_code} — {req.title}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-1">
                  <Label className="text-[11px] text-[#6B6B68]">Status</Label>
                  <Select
                    value={status}
                    onValueChange={(v) => v && setStatus(v as TestCaseStatus)}
                  >
                    <SelectTrigger className="h-8 w-full border-[#E5E5E3] bg-[#FFFFFF] text-xs">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="pending">Not Started</SelectItem>
                      <SelectItem value="passed">Pass</SelectItem>
                      <SelectItem value="failed">Fail</SelectItem>
                      <SelectItem value="blocked">Blocked</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>

              <div className="grid gap-2 sm:grid-cols-[1fr_160px]">
                <div className="space-y-1">
                  <Label className="text-[11px] text-[#6B6B68]">Summary</Label>
                  <Input
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    placeholder="e.g., Strict gating blocks Phase 2 until Phase 1 is done"
                    className="h-8 border-[#E5E5E3] bg-[#FFFFFF] text-xs"
                  />
                </div>
                <div className="space-y-1">
                  <Label className="text-[11px] text-[#6B6B68]">Test Cycle</Label>
                  <Select
                    value={testCycle}
                    onValueChange={(v) => v && setTestCycle(v as TestCaseCycle)}
                  >
                    <SelectTrigger className="h-8 w-full border-[#E5E5E3] bg-[#FFFFFF] text-xs">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="early_look">Early Look</SelectItem>
                      <SelectItem value="first_pass">First Pass</SelectItem>
                      <SelectItem value="second_pass">Second Pass</SelectItem>
                      <SelectItem value="smoke">Smoke</SelectItem>
                      <SelectItem value="sanity">Sanity</SelectItem>
                      <SelectItem value="regression">Regression</SelectItem>
                      <SelectItem value="uat">UAT</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>

              {/* Dynamic Steps */}
              <div className="space-y-2 pt-1">
                <div className="flex items-center justify-between">
                  <Label className="text-[11px] font-medium text-[#6B6B68]">
                    Test Steps (Action → Expected Result)
                  </Label>
                  <Button
                    type="button"
                    variant="outline"
                    size="xs"
                    onClick={addStepRow}
                    className="border-[#E5E5E3] bg-[#FFFFFF] text-xs"
                  >
                    <Plus className="size-3" />
                    Add Step
                  </Button>
                </div>

                {steps.map((step, idx) => (
                  <div key={step.id} className="flex flex-col gap-2 sm:flex-row sm:items-center">
                    <span className="w-8 shrink-0 font-mono text-[10px] font-semibold text-[#6B6B68]">
                      #{idx + 1}
                    </span>
                    <Input
                      value={step.action}
                      placeholder="Step action..."
                      onChange={(e) => updateStepRow(step.id, { action: e.target.value })}
                      className="h-8 flex-1 border-[#E5E5E3] bg-[#FFFFFF] text-xs"
                    />
                    <Input
                      value={step.expected}
                      placeholder="Expected result..."
                      onChange={(e) => updateStepRow(step.id, { expected: e.target.value })}
                      className="h-8 flex-1 border-[#E5E5E3] bg-[#FFFFFF] text-xs"
                    />
                    <button
                      type="button"
                      onClick={() => removeStepRow(step.id)}
                      aria-label="Remove test step"
                      className="rounded p-1 text-[#9B9B96] hover:text-red-600"
                    >
                      <Trash2 className="size-3.5" />
                    </button>
                  </div>
                ))}
              </div>

              <div className="flex justify-end pt-1">
                <Button
                  type="submit"
                  disabled={saving}
                  className="h-8 bg-[#1F1F1F] px-3 text-xs text-white hover:bg-[#333333]"
                >
                  {saving ? (
                    <>
                      <Loader2 className="size-3.5 animate-spin" />
                      Saving...
                    </>
                  ) : (
                    <>
                      <Plus className="size-3.5" />
                      Save Test Case
                    </>
                  )}
                </Button>
              </div>
            </form>

            {/* Test Cases Table */}
            <div className="overflow-x-auto rounded-lg border border-[#E5E5E3]">
              <table className="w-full min-w-[740px] text-left text-xs">
                <thead className="border-b border-[#E5E5E3] bg-[#F7F7F5] text-[#6B6B68]">
                  <tr>
                    <th className="w-24 px-3 py-2 font-medium">TC Code</th>
                    <th className="w-28 px-3 py-2 font-medium">Suite</th>
                    <th className="w-28 px-3 py-2 font-medium">Req ID</th>
                    <th className="px-3 py-2 font-medium">Summary &amp; Steps</th>
                    <th className="w-36 px-3 py-2 font-medium">Status</th>
                    <th className="w-12 px-2 py-2" />
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#E5E5E3]">
                  {testCases.length === 0 ? (
                    <tr>
                      <td colSpan={6} className="px-3 py-6 text-center text-xs text-[#6B6B68]">
                        No test cases yet.
                      </td>
                    </tr>
                  ) : (
                    testCases.map((tc) => {
                      const linkedReq = tc.requirement_id ? reqById[tc.requirement_id] : undefined;
                      const parsedSteps = parseSteps(tc.steps);

                      return (
                        <tr key={tc.id} className="bg-[#FFFFFF] align-top">
                          <td className="px-3 py-2.5 font-mono text-[11px] font-semibold text-amber-800">
                            {tc.test_code}
                          </td>
                          <td className="px-3 py-2.5 text-[#6B6B68]">{tc.suite_name}</td>
                          <td className="px-3 py-2.5 font-mono text-[11px] font-semibold text-indigo-700">
                            {linkedReq?.req_code ?? '—'}
                          </td>
                          <td className="px-3 py-2.5">
                            <p className="font-medium text-[#1F1F1F]">{tc.title}</p>
                            {parsedSteps.length > 0 && (
                              <ul className="mt-1 space-y-0.5 text-[11px] text-[#6B6B68]">
                                {parsedSteps.map((s, i) => (
                                  <li key={s.id ?? i}>
                                    <span className="font-mono text-[10px]">{i + 1}.</span> {s.action}
                                    {s.expected ? ` → ${s.expected}` : ''}
                                  </li>
                                ))}
                              </ul>
                            )}
                          </td>
                          <td className="px-3 py-2.5">
                            <Select
                              value={tc.status}
                              onValueChange={(v) => v && updateCaseStatus(tc, v as TestCaseStatus)}
                            >
                              <SelectTrigger className="h-7 w-full border-[#E5E5E3] text-[11px]">
                                <SelectValue />
                              </SelectTrigger>
                              <SelectContent>
                                <SelectItem value="pending">Not Started</SelectItem>
                                <SelectItem value="passed">Pass</SelectItem>
                                <SelectItem value="failed">Fail</SelectItem>
                                <SelectItem value="blocked">Blocked</SelectItem>
                                <SelectItem value="skipped">Skipped</SelectItem>
                              </SelectContent>
                            </Select>
                          </td>
                          <td className="px-2 py-2.5 text-right">
                            <button
                              type="button"
                              disabled={deletingId === tc.id || tc.id.startsWith('temp-')}
                              onClick={() => deleteCase(tc.id)}
                              aria-label="Delete test case"
                              className="rounded p-1 text-[#9B9B96] hover:bg-red-50 hover:text-red-600 active:bg-red-100 disabled:opacity-50"
                            >
                              {deletingId === tc.id ? (
                                <Loader2 className="size-3.5 animate-spin text-red-600" />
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
          </TabsContent>

          {/* TAB 2: Auto-Generated RTM */}
          <TabsContent value="rtm" className="mt-2">
            <div className="mb-3 flex items-center gap-2 text-xs text-[#6B6B68]">
              <GitCompare className="size-4 text-[#1F1F1F]" />
              <span>
                Auto-generated from requirements &amp; test cases.
              </span>
            </div>

            <div className="overflow-x-auto rounded-lg border border-[#E5E5E3]">
              <table className="w-full min-w-[660px] text-left text-xs">
                <thead className="border-b border-[#E5E5E3] bg-[#F7F7F5] text-[#6B6B68]">
                  <tr>
                    <th className="w-24 px-3 py-2 font-medium">FR Code</th>
                    <th className="px-3 py-2 font-medium">Functional Requirement</th>
                    <th className="w-24 px-3 py-2 font-medium">Priority</th>
                    <th className="px-3 py-2 font-medium">Linked Test Cases</th>
                    <th className="w-28 px-3 py-2 font-medium">Coverage</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#E5E5E3]">
                  {(functionalReqs.length > 0 ? functionalReqs : requirements).length === 0 ? (
                    <tr>
                      <td colSpan={5} className="px-3 py-6 text-center text-xs text-[#6B6B68]">
                        No requirements logged in Phase 2.
                      </td>
                    </tr>
                  ) : (
                    (functionalReqs.length > 0 ? functionalReqs : requirements).map((req) => {
                      const linkedCases = testCases.filter((tc) => tc.requirement_id === req.id);
                      const hasPass = linkedCases.some((tc) => tc.status === 'passed');
                      const hasFail = linkedCases.some((tc) => tc.status === 'failed');

                      return (
                        <tr key={req.id} className="bg-[#FFFFFF] align-top">
                          <td className="px-3 py-2.5 font-mono text-[11px] font-semibold text-indigo-700">
                            {req.req_code}
                          </td>
                          <td className="px-3 py-2.5 font-medium text-[#1F1F1F]">{req.title}</td>
                          <td className="px-3 py-2.5 capitalize text-[#6B6B68]">{req.priority}</td>
                          <td className="px-3 py-2.5">
                            {linkedCases.length === 0 ? (
                              <span className="text-[11px] text-[#9B9B96]">No test cases linked</span>
                            ) : (
                              <div className="flex flex-wrap gap-1.5">
                                {linkedCases.map((tc) => {
                                  const badge = STATUS_BADGE[tc.status] ?? STATUS_BADGE.pending;
                                  return (
                                    <span
                                      key={tc.id}
                                      className={cn(
                                        'inline-flex items-center gap-1 rounded-full border px-2 py-0.5 font-mono text-[10px] font-medium',
                                        badge.cls
                                      )}
                                    >
                                      {tc.test_code} · {badge.label}
                                    </span>
                                  );
                                })}
                              </div>
                            )}
                          </td>
                          <td className="px-3 py-2.5">
                            {linkedCases.length === 0 ? (
                              <span className="inline-flex items-center gap-1 text-[11px] text-amber-700">
                                <XCircle className="size-3.5" />
                                Uncovered
                              </span>
                            ) : hasFail ? (
                              <span className="inline-flex items-center gap-1 text-[11px] text-red-600">
                                <XCircle className="size-3.5" />
                                Failing
                              </span>
                            ) : hasPass ? (
                              <span className="inline-flex items-center gap-1 text-[11px] text-emerald-700">
                                <CheckCircle2 className="size-3.5" />
                                Verified
                              </span>
                            ) : (
                              <span className="text-[11px] text-[#6B6B68]">Covered (Pending)</span>
                            )}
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
