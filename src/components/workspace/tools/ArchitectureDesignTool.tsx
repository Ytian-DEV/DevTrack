'use client';

import { Boxes, Network } from 'lucide-react';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { cn } from '@/lib/utils';
import type { ArchitectureDesignPayload } from '@/types/database';

interface ArchitectureDesignToolProps {
  value: ArchitectureDesignPayload | undefined;
  onChange: (next: ArchitectureDesignPayload) => void;
}

const SOFTWARE_ARCHITECTURES: {
  id: string;
  title: string;
  tagline: string;
  description: string;
}[] = [
  {
    id: 'layered',
    title: 'Layered (N-Layer)',
    tagline: 'UI → Domain → Data',
    description: 'Separates UI, business logic, and data access.',
  },
  {
    id: 'modular_monolith',
    title: 'Modular Monolith',
    tagline: 'Single Deploy · Modules',
    description: 'Isolated modules in one codebase.',
  },
  {
    id: 'microservices',
    title: 'Microservices',
    tagline: 'Independent Services',
    description: 'Separate services communicating over APIs or queues.',
  },
  {
    id: 'event_driven',
    title: 'Event-Driven',
    tagline: 'Pub/Sub · Async',
    description: 'Producers and consumers reacting to events.',
  },
  {
    id: 'pipe_filter',
    title: 'Pipe & Filter',
    tagline: 'Streaming Stages',
    description: 'Sequential data stages for ETL or exports.',
  },
];

const SYSTEM_ARCHITECTURES: {
  id: string;
  title: string;
  tagline: string;
  description: string;
}[] = [
  {
    id: 'web_system',
    title: 'Web System (SSR + Cloud)',
    tagline: 'Browser ↔ Next.js ↔ DB',
    description: 'Web app with managed Postgres and auth.',
  },
  {
    id: 'client_server',
    title: 'Client-Server',
    tagline: '2-Tier Request / Response',
    description: 'Desktop or mobile client talking to one API.',
  },
  {
    id: 'n_tier',
    title: 'N-Tier',
    tagline: 'Gateway → App → DB',
    description: 'Separate web, app, cache, and database tiers.',
  },
  {
    id: 'distributed',
    title: 'Distributed / Multi-Region',
    tagline: 'Replicated · Queues',
    description: 'Multi-region workers and read replicas.',
  },
];

export function ArchitectureDesignTool({ value, onChange }: ArchitectureDesignToolProps) {
  const data: ArchitectureDesignPayload = {
    softwarePattern: value?.softwarePattern ?? 'layered',
    systemArchitecture: value?.systemArchitecture ?? 'web_system',
    decisionNotes: value?.decisionNotes ?? '',
    tradeOffNotes: value?.tradeOffNotes ?? '',
  };

  return (
    <div className="space-y-6">
      {/* 1. Software Architecture */}
      <div className="rounded-[16px] border border-[var(--border-default)] bg-[var(--bg-surface)] p-5">
        <div className="mb-3 flex items-center gap-2">
          <Boxes className="size-4 text-[var(--text-primary)]" />
          <h3 className="text-sm font-semibold text-[var(--text-primary)]">
            1. Software Architecture
          </h3>
        </div>
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {SOFTWARE_ARCHITECTURES.map((opt) => {
            const active = data.softwarePattern === opt.id;
            return (
              <button
                key={opt.id}
                type="button"
                onClick={() => onChange({ ...data, softwarePattern: opt.id })}
                className={cn(
                  'flex flex-col items-start rounded-xl border p-3.5 text-left transition-all',
                  active
                    ? 'border-[var(--accent-primary)] bg-[var(--bg-subtle)] ring-1 ring-[var(--accent-primary)]'
                    : 'border-[var(--border-default)] bg-[var(--bg-surface)] hover:border-[var(--border-default)] hover:bg-[var(--bg-subtle)] active:bg-[var(--border-default)]'
                )}
              >
                <span className="text-[10px] font-medium text-[var(--text-secondary)]">{opt.tagline}</span>
                <span className="mt-1 text-xs font-semibold text-[var(--text-primary)]">{opt.title}</span>
                <p className="mt-1.5 text-[11px] leading-relaxed text-[var(--text-secondary)]">
                  {opt.description}
                </p>
              </button>
            );
          })}
        </div>
      </div>

      {/* 2. System Architecture */}
      <div className="rounded-[16px] border border-[var(--border-default)] bg-[var(--bg-surface)] p-5">
        <div className="mb-3 flex items-center gap-2">
          <Network className="size-4 text-[var(--text-primary)]" />
          <h3 className="text-sm font-semibold text-[var(--text-primary)]">
            2. System Topology
          </h3>
        </div>
        <div className="grid gap-3 sm:grid-cols-2">
          {SYSTEM_ARCHITECTURES.map((opt) => {
            const active = data.systemArchitecture === opt.id;
            return (
              <button
                key={opt.id}
                type="button"
                onClick={() => onChange({ ...data, systemArchitecture: opt.id })}
                className={cn(
                  'flex flex-col items-start rounded-xl border p-3.5 text-left transition-all',
                  active
                    ? 'border-[var(--accent-primary)] bg-[var(--bg-subtle)] ring-1 ring-[var(--accent-primary)]'
                    : 'border-[var(--border-default)] bg-[var(--bg-surface)] hover:border-[var(--border-default)] hover:bg-[var(--bg-subtle)] active:bg-[var(--border-default)]'
                )}
              >
                <span className="text-[10px] font-medium text-[var(--text-secondary)]">{opt.tagline}</span>
                <span className="mt-1 text-xs font-semibold text-[var(--text-primary)]">{opt.title}</span>
                <p className="mt-1.5 text-[11px] leading-relaxed text-[var(--text-secondary)]">
                  {opt.description}
                </p>
              </button>
            );
          })}
        </div>
      </div>

      {/* 3. Architecture Decision Record (ADR) Notes */}
      <div className="rounded-[16px] border border-[var(--border-default)] bg-[var(--bg-surface)] p-5 space-y-4">
        <div className="space-y-1.5">
          <Label htmlFor="arch-decisions" className="text-xs font-semibold text-[var(--text-primary)]">
            ADR &amp; Boundaries
          </Label>
          <Textarea
            id="arch-decisions"
            rows={3}
            placeholder="Auth boundary, API/DB split, runtime contracts..."
            value={data.decisionNotes}
            onChange={(e) => onChange({ ...data, decisionNotes: e.target.value })}
            className="border-[var(--border-default)] text-xs"
          />
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="arch-tradeoffs" className="text-xs font-semibold text-[var(--text-primary)]">
            Trade-Offs
          </Label>
          <Textarea
            id="arch-tradeoffs"
            rows={2}
            placeholder="Latency, team size, or cost trade-offs..."
            value={data.tradeOffNotes}
            onChange={(e) => onChange({ ...data, tradeOffNotes: e.target.value })}
            className="border-[var(--border-default)] bg-[var(--bg-subtle)]/40 text-xs"
          />
        </div>
      </div>
    </div>
  );
}
