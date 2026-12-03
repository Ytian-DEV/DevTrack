'use client';

import { useState } from 'react';
import { Check, ClipboardList, Copy, Plus, Trash2, Users } from 'lucide-react';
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
import type {
  InfluenceLevel,
  StakeholderEntry,
  StakeholdersSurveyPayload,
  StakeholderType,
  SurveyRatingItem,
} from '@/types/database';

interface StakeholdersSurveyToolProps {
  value: StakeholdersSurveyPayload | undefined;
  onChange: (next: StakeholdersSurveyPayload) => void;
}

const DEFAULT_CONSENT_HEADER =
  'Data Privacy Act Notice: Participation in this survey is voluntary. Responses are anonymized and used strictly for software requirements discovery and academic/product evaluation. No sensitive personal data will be shared with third parties.';

const DEFAULT_PAYLOAD: StakeholdersSurveyPayload = {
  stakeholders: [
    {
      id: 'st-1',
      nameRole: 'Product Sponsor / Lead',
      type: 'Client',
      availability: 'Weekly sync (30m)',
      influence: 'High',
    },
    {
      id: 'st-2',
      nameRole: 'Primary End-User Cohort',
      type: 'End-User',
      availability: 'Async survey + UAT',
      influence: 'High',
    },
  ],
  surveyTitle: 'User Needs & Feature Priority Survey',
  privacyConsentHeader: DEFAULT_CONSENT_HEADER,
  ratingItems: [
    {
      id: 'sr-1',
      feature: 'Guided Phase Checklist',
      prompt: 'How valuable is a step-by-step SDLC checklist with built-in guidance? (1–5)',
    },
    {
      id: 'sr-2',
      feature: 'Automated Traceability',
      prompt: 'How important is linking requirements directly to tasks and test cases? (1–5)',
    },
  ],
};

export function StakeholdersSurveyTool({ value, onChange }: StakeholdersSurveyToolProps) {
  const [copied, setCopied] = useState(false);

  const data: StakeholdersSurveyPayload = {
    stakeholders:
      value?.stakeholders !== undefined ? value.stakeholders : DEFAULT_PAYLOAD.stakeholders,
    surveyTitle: value?.surveyTitle ?? DEFAULT_PAYLOAD.surveyTitle,
    privacyConsentHeader: value?.privacyConsentHeader ?? DEFAULT_PAYLOAD.privacyConsentHeader,
    ratingItems:
      value?.ratingItems !== undefined ? value.ratingItems : DEFAULT_PAYLOAD.ratingItems,
  };

  function updateStakeholder(id: string, patch: Partial<StakeholderEntry>) {
    onChange({
      ...data,
      stakeholders: data.stakeholders.map((s) => (s.id === id ? { ...s, ...patch } : s)),
    });
  }

  function addStakeholder() {
    onChange({
      ...data,
      stakeholders: [
        ...data.stakeholders,
        {
          id: nextClientId('st'),
          nameRole: '',
          type: 'End-User',
          availability: '',
          influence: 'Medium',
        },
      ],
    });
  }

  function removeStakeholder(id: string) {
    onChange({
      ...data,
      stakeholders: data.stakeholders.filter((s) => s.id !== id),
    });
  }

  function updateRatingItem(id: string, patch: Partial<SurveyRatingItem>) {
    onChange({
      ...data,
      ratingItems: data.ratingItems.map((item) =>
        item.id === id ? { ...item, ...patch } : item
      ),
    });
  }

  function addRatingItem() {
    onChange({
      ...data,
      ratingItems: [
        ...data.ratingItems,
        {
          id: nextClientId('sr'),
          feature: '',
          prompt: '',
        },
      ],
    });
  }

  function removeRatingItem(id: string) {
    onChange({
      ...data,
      ratingItems: data.ratingItems.filter((item) => item.id !== id),
    });
  }

  function buildMarkdown(): string {
    const lines: string[] = [
      `# ${data.surveyTitle || 'Requirements Discovery Survey'}`,
      '',
      '## Data Privacy & Informed Consent',
      `> ${data.privacyConsentHeader}`,
      '',
      '- [ ] I have read the Data Privacy notice above and consent to participate.',
      '',
      '## Feature Priority Ratings (1 = Not Important, 5 = Critical)',
      '| # | Feature Area | Question | Rating (1–5) |',
      '| --- | --- | --- | --- |',
    ];

    data.ratingItems.forEach((item, index) => {
      const feature = item.feature.trim() || `Feature ${index + 1}`;
      const prompt = item.prompt.trim() || 'Rate importance from 1 to 5';
      lines.push(`| ${index + 1} | ${feature} | ${prompt} | [1] [2] [3] [4] [5] |`);
    });

    lines.push('', '## Open Feedback', '- What is your biggest pain point in the current workflow?');
    return lines.join('\n');
  }

  async function handleCopyMarkdown() {
    try {
      await navigator.clipboard.writeText(buildMarkdown());
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(false);
    }
  }

  return (
    <div className="space-y-6">
      {/* 1. Stakeholder Registry */}
      <div className="rounded-xl border border-[#E5E5E3] bg-[#FFFFFF] p-5">
        <div className="mb-4 flex items-center justify-between gap-2">
          <div>
            <h3 className="flex items-center gap-2 text-sm font-semibold text-[#1F1F1F]">
              <Users className="size-4" />
              1. Stakeholder Registry
            </h3>
            <p className="text-xs text-[#6B6B68]">
              Map everyone impacted by or governing the system before eliciting requirements.
            </p>
          </div>
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={addStakeholder}
            className="h-8 border-[#E5E5E3] text-xs"
          >
            <Plus className="size-3.5" />
            Add Stakeholder
          </Button>
        </div>

        <div className="overflow-x-auto rounded-lg border border-[#E5E5E3]">
          <table className="w-full min-w-[640px] text-left text-xs">
            <thead className="border-b border-[#E5E5E3] bg-[#F7F7F5] text-[#6B6B68]">
              <tr>
                <th className="px-3 py-2 font-medium">Name / Role</th>
                <th className="w-36 px-3 py-2 font-medium">Type</th>
                <th className="px-3 py-2 font-medium">Availability</th>
                <th className="w-28 px-3 py-2 font-medium">Influence</th>
                <th className="w-10 px-2 py-2" />
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E5E5E3]">
              {data.stakeholders.length === 0 ? (
                <tr>
                  <td colSpan={5} className="px-3 py-6 text-center text-xs text-[#6B6B68]">
                    No stakeholders added yet. Click &ldquo;Add Stakeholder&rdquo; to begin.
                  </td>
                </tr>
              ) : (
                data.stakeholders.map((st) => (
                  <tr key={st.id} className="bg-[#FFFFFF]">
                    <td className="px-3 py-2">
                      <Input
                        value={st.nameRole}
                        placeholder="e.g., Faculty Advisor / Operations Lead"
                        onChange={(e) => updateStakeholder(st.id, { nameRole: e.target.value })}
                        className="h-8 border-[#E5E5E3] text-xs"
                      />
                    </td>
                    <td className="px-3 py-2">
                      <Select
                        value={st.type}
                        onValueChange={(val) => {
                          if (val) updateStakeholder(st.id, { type: val as StakeholderType });
                        }}
                      >
                        <SelectTrigger className="h-8 w-full border-[#E5E5E3] text-xs">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="Client">Client</SelectItem>
                          <SelectItem value="Customer">Customer</SelectItem>
                          <SelectItem value="End-User">End-User</SelectItem>
                          <SelectItem value="Regulatory">Regulatory</SelectItem>
                        </SelectContent>
                      </Select>
                    </td>
                    <td className="px-3 py-2">
                      <Input
                        value={st.availability}
                        placeholder="e.g., Bi-weekly review"
                        onChange={(e) => updateStakeholder(st.id, { availability: e.target.value })}
                        className="h-8 border-[#E5E5E3] text-xs"
                      />
                    </td>
                    <td className="px-3 py-2">
                      <Select
                        value={st.influence}
                        onValueChange={(val) => {
                          if (val) updateStakeholder(st.id, { influence: val as InfluenceLevel });
                        }}
                      >
                        <SelectTrigger className="h-8 w-full border-[#E5E5E3] text-xs">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="High">High</SelectItem>
                          <SelectItem value="Medium">Medium</SelectItem>
                          <SelectItem value="Low">Low</SelectItem>
                        </SelectContent>
                      </Select>
                    </td>
                    <td className="px-2 py-2 text-right">
                      <button
                        type="button"
                        onClick={() => removeStakeholder(st.id)}
                        aria-label="Remove stakeholder"
                        className="rounded p-1 text-[#9B9B96] hover:bg-[#F7F7F5] hover:text-red-600"
                      >
                        <Trash2 className="size-3.5" />
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* 2. Survey Questionnaire Builder */}
      <div className="rounded-xl border border-[#E5E5E3] bg-[#FFFFFF] p-5">
        <div className="mb-4 flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h3 className="flex items-center gap-2 text-sm font-semibold text-[#1F1F1F]">
              <ClipboardList className="size-4" />
              2. Privacy-Aware Survey Questionnaire Builder
            </h3>
            <p className="text-xs text-[#6B6B68]">
              Customize your Data Privacy Act consent notice and 1–5 feature rating prompts.
            </p>
          </div>

          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={handleCopyMarkdown}
            className="h-8 border-[#E5E5E3] bg-[#F7F7F5] text-xs font-medium text-[#1F1F1F]"
          >
            {copied ? (
              <>
                <Check className="size-3.5 text-emerald-600" />
                Copied Markdown!
              </>
            ) : (
              <>
                <Copy className="size-3.5" />
                Copy Survey as Markdown
              </>
            )}
          </Button>
        </div>

        <div className="space-y-4">
          <div className="space-y-1.5">
            <Label htmlFor="survey-title" className="text-xs font-medium text-[#1F1F1F]">
              Survey Title
            </Label>
            <Input
              id="survey-title"
              value={data.surveyTitle}
              onChange={(e) => onChange({ ...data, surveyTitle: e.target.value })}
              className="h-9 border-[#E5E5E3] text-xs"
            />
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="privacy-consent" className="text-xs font-medium text-[#1F1F1F]">
              Data Privacy Act Consent Header
            </Label>
            <Textarea
              id="privacy-consent"
              rows={3}
              value={data.privacyConsentHeader}
              onChange={(e) => onChange({ ...data, privacyConsentHeader: e.target.value })}
              className="border-[#E5E5E3] bg-[#F7F7F5]/60 text-xs"
            />
          </div>

          <div className="space-y-2.5 pt-1">
            <div className="flex items-center justify-between">
              <Label className="text-xs font-medium text-[#1F1F1F]">
                1–5 Likert Feature Rating Items
              </Label>
              <Button
                type="button"
                variant="outline"
                size="xs"
                onClick={addRatingItem}
                className="border-[#E5E5E3] text-xs"
              >
                <Plus className="size-3" />
                Add Question
              </Button>
            </div>

            {data.ratingItems.map((item, idx) => (
              <div
                key={item.id}
                className="flex flex-col gap-2 rounded-lg border border-[#E5E5E3] bg-[#F7F7F5]/40 p-3 sm:flex-row sm:items-center"
              >
                <span className="font-mono text-[11px] font-semibold text-[#6B6B68]">
                  Q{idx + 1}
                </span>
                <Input
                  value={item.feature}
                  placeholder="Feature area (e.g., Gantt Export)"
                  onChange={(e) => updateRatingItem(item.id, { feature: e.target.value })}
                  className="h-8 border-[#E5E5E3] bg-[#FFFFFF] text-xs sm:w-48"
                />
                <Input
                  value={item.prompt}
                  placeholder="Rating question prompt (1–5 scale)"
                  onChange={(e) => updateRatingItem(item.id, { prompt: e.target.value })}
                  className="h-8 flex-1 border-[#E5E5E3] bg-[#FFFFFF] text-xs"
                />
                <button
                  type="button"
                  onClick={() => removeRatingItem(item.id)}
                  aria-label="Remove rating question"
                  className="self-end rounded p-1 text-[#9B9B96] hover:bg-[#FFFFFF] hover:text-red-600 sm:self-center"
                >
                  <Trash2 className="size-3.5" />
                </button>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
