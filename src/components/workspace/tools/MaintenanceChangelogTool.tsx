'use client';

import { Activity, ExternalLink, Plus, Tag, Trash2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { nextClientId } from '@/lib/sdlc/id';
import type { MaintenancePayload, MonitoringLinks, ReleaseEntry } from '@/types/database';

interface MaintenanceChangelogToolProps {
  value: MaintenancePayload | undefined;
  onChange: (next: MaintenancePayload) => void;
}

const DEFAULT_MAINTENANCE: MaintenancePayload = {
  releases: [
    {
      id: 'rel-1',
      version: 'v1.0.0',
      releaseDate: '',
      summary: 'Initial production launch with guided 9-phase SDLC workspace and report export.',
    },
  ],
  monitoring: {
    vercelUrl: '',
    supabaseUrl: '',
    errorTrackingUrl: '',
    uptimeUrl: '',
  },
};

export function MaintenanceChangelogTool({
  value,
  onChange,
}: MaintenanceChangelogToolProps) {
  const data: MaintenancePayload = {
    releases:
      value?.releases !== undefined ? value.releases : DEFAULT_MAINTENANCE.releases,
    monitoring: {
      ...DEFAULT_MAINTENANCE.monitoring,
      ...(value?.monitoring ?? {}),
    },
  };

  function addRelease() {
    onChange({
      ...data,
      releases: [
        {
          id: nextClientId('rel'),
          version: 'v1.0.1',
          releaseDate: '',
          summary: '',
        },
        ...data.releases,
      ],
    });
  }

  function updateRelease(id: string, patch: Partial<ReleaseEntry>) {
    onChange({
      ...data,
      releases: data.releases.map((r) => (r.id === id ? { ...r, ...patch } : r)),
    });
  }

  function removeRelease(id: string) {
    onChange({
      ...data,
      releases: data.releases.filter((r) => r.id !== id),
    });
  }

  function updateMonitoring(key: keyof MonitoringLinks, url: string) {
    onChange({
      ...data,
      monitoring: {
        ...data.monitoring,
        [key]: url,
      },
    });
  }

  const monitorFields: { key: keyof MonitoringLinks; label: string; placeholder: string }[] = [
    {
      key: 'vercelUrl',
      label: 'Vercel Deployment & Analytics',
      placeholder: 'https://vercel.com/team/devtrack',
    },
    {
      key: 'supabaseUrl',
      label: 'Supabase Dashboard & Logs',
      placeholder: 'https://supabase.com/dashboard/project/...',
    },
    {
      key: 'errorTrackingUrl',
      label: 'Error Tracking (Sentry / Logflare)',
      placeholder: 'https://sentry.io/organizations/...',
    },
    {
      key: 'uptimeUrl',
      label: 'Uptime & SLA Status Page',
      placeholder: 'https://status.yourdomain.com',
    },
  ];

  return (
    <div className="space-y-6">
      {/* 1. Version Release Log */}
      <div className="rounded-xl border border-[#E5E5E3] bg-[#FFFFFF] p-5">
        <div className="mb-4 flex items-center justify-between gap-2">
          <div>
            <h3 className="flex items-center gap-2 text-sm font-semibold text-[#1F1F1F]">
              <Tag className="size-4 text-teal-600" />
              1. Version Release Changelog (SemVer)
            </h3>
            <p className="text-xs text-[#6B6B68]">
              Document production releases, hotfixes, and security patches.
            </p>
          </div>
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={addRelease}
            className="h-8 border-[#E5E5E3] text-xs"
          >
            <Plus className="size-3.5" />
            Add Release
          </Button>
        </div>

        <div className="space-y-3">
          {data.releases.map((rel) => (
            <div
              key={rel.id}
              className="rounded-xl border border-[#E5E5E3] bg-[#F7F7F5]/50 p-3.5 space-y-2"
            >
              <div className="flex flex-wrap items-center gap-2">
                <Input
                  value={rel.version}
                  placeholder="v1.0.0"
                  onChange={(e) => updateRelease(rel.id, { version: e.target.value })}
                  className="h-8 w-28 border-[#E5E5E3] bg-[#FFFFFF] font-mono text-xs font-semibold"
                />
                <Input
                  type="date"
                  value={rel.releaseDate}
                  onChange={(e) => updateRelease(rel.id, { releaseDate: e.target.value })}
                  className="h-8 w-40 border-[#E5E5E3] bg-[#FFFFFF] font-mono text-xs"
                />
                <button
                  type="button"
                  onClick={() => removeRelease(rel.id)}
                  aria-label="Remove release"
                  className="ml-auto rounded p-1 text-[#9B9B96] hover:bg-[#FFFFFF] hover:text-red-600"
                >
                  <Trash2 className="size-3.5" />
                </button>
              </div>
              <Textarea
                rows={2}
                value={rel.summary}
                placeholder="Added / Changed / Fixed summary notes..."
                onChange={(e) => updateRelease(rel.id, { summary: e.target.value })}
                className="border-[#E5E5E3] bg-[#FFFFFF] text-xs"
              />
            </div>
          ))}
        </div>
      </div>

      {/* 2. Production Monitoring Links */}
      <div className="rounded-xl border border-[#E5E5E3] bg-[#FFFFFF] p-5">
        <div className="mb-4 flex items-center gap-2">
          <Activity className="size-4 text-teal-600" />
          <h3 className="text-sm font-semibold text-[#1F1F1F]">
            2. Production Monitoring &amp; Telemetry Links
          </h3>
        </div>

        <div className="grid gap-3 md:grid-cols-2">
          {monitorFields.map((field) => {
            const url = data.monitoring[field.key];
            return (
              <div key={field.key} className="space-y-1">
                <Label className="text-xs font-medium text-[#1F1F1F]">{field.label}</Label>
                <div className="flex items-center gap-2">
                  <Input
                    type="url"
                    value={url}
                    placeholder={field.placeholder}
                    onChange={(e) => updateMonitoring(field.key, e.target.value)}
                    className="h-8 flex-1 border-[#E5E5E3] font-mono text-xs"
                  />
                  {url && (
                    <a
                      href={url}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex h-8 shrink-0 items-center gap-1 rounded-md border border-[#E5E5E3] bg-[#F7F7F5] px-2.5 text-xs font-medium text-[#1F1F1F] hover:bg-[#EFEFEC]"
                    >
                      Open
                      <ExternalLink className="size-3" />
                    </a>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
