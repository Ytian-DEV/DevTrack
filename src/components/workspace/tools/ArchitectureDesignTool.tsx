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
    tagline: 'Presentation → Domain → Data',
    description: 'Clean separation of UI, business/gating logic, and repository/database access.',
  },
  {
    id: 'modular_monolith',
    title: 'Modular Monolith',
    tagline: 'Single Deploy · Bounded Modules',
    description: 'Cohesive feature modules in one codebase with zero distributed RPC overhead.',
  },
  {
    id: 'microservices',
    title: 'Microservices',
    tagline: 'Independent Services',
    description: 'Autonomously deployed domain services communicating over HTTP/gRPC or queues.',
  },
  {
    id: 'event_driven',
    title: 'Event-Driven',
    tagline: 'Pub/Sub · Async Producers',
    description: 'Decoupled producers and consumers reacting to domain events and webhooks.',
  },
  {
    id: 'pipe_filter',
    title: 'Pipe & Filter',
    tagline: 'Streaming Transformations',
    description: 'Sequential processing stages ideal for ETL pipelines, compilers, and exports.',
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
    title: 'Web System (SSR + Edge/Cloud)',
    tagline: 'Browser ↔ Next.js ↔ BaaS',
    description: 'Modern full-stack web architecture deployed on Vercel + managed Postgres/Auth.',
  },
  {
    id: 'client_server',
    title: 'Client-Server',
    tagline: '2-Tier Request / Response',
    description: 'Thick desktop/mobile client talking directly to a centralized API or database.',
  },
  {
    id: 'n_tier',
    title: 'N-Tier Enterprise',
    tagline: 'Gateway → App Tier → DB Tier',
    description: 'Physically separated presentation, application, caching, and persistence tiers.',
  },
  {
    id: 'distributed',
    title: 'Distributed / Multi-Region',
    tagline: 'Replicated Nodes · Queues',
    description: 'Geo-distributed edge workers, read replicas, and fault-tolerant consensus.',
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
      <div className="rounded-xl border border-[#E5E5E3] bg-[#FFFFFF] p-5">
        <div className="mb-3 flex items-center gap-2">
          <Boxes className="size-4 text-[#1F1F1F]" />
          <h3 className="text-sm font-semibold text-[#1F1F1F]">
            1. Software Architecture Pattern (Code Structure)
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
                    ? 'border-[#1F1F1F] bg-[#F7F7F5] ring-1 ring-[#1F1F1F]'
                    : 'border-[#E5E5E3] bg-[#FFFFFF] hover:bg-[#F7F7F5]/60'
                )}
              >
                <span className="font-mono text-[10px] text-[#6B6B68]">{opt.tagline}</span>
                <span className="mt-1 text-xs font-semibold text-[#1F1F1F]">{opt.title}</span>
                <p className="mt-1.5 text-[11px] leading-relaxed text-[#6B6B68]">
                  {opt.description}
                </p>
              </button>
            );
          })}
        </div>
      </div>

      {/* 2. System Architecture */}
      <div className="rounded-xl border border-[#E5E5E3] bg-[#FFFFFF] p-5">
        <div className="mb-3 flex items-center gap-2">
          <Network className="size-4 text-[#1F1F1F]" />
          <h3 className="text-sm font-semibold text-[#1F1F1F]">
            2. System Architecture Topology (Runtime &amp; Infrastructure)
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
                    ? 'border-[#1F1F1F] bg-[#F7F7F5] ring-1 ring-[#1F1F1F]'
                    : 'border-[#E5E5E3] bg-[#FFFFFF] hover:bg-[#F7F7F5]/60'
                )}
              >
                <span className="font-mono text-[10px] text-[#6B6B68]">{opt.tagline}</span>
                <span className="mt-1 text-xs font-semibold text-[#1F1F1F]">{opt.title}</span>
                <p className="mt-1.5 text-[11px] leading-relaxed text-[#6B6B68]">
                  {opt.description}
                </p>
              </button>
            );
          })}
        </div>
      </div>

      {/* 3. Architecture Decision Record (ADR) Notes */}
      <div className="rounded-xl border border-[#E5E5E3] bg-[#FFFFFF] p-5 space-y-4">
        <div className="space-y-1.5">
          <Label htmlFor="arch-decisions" className="text-xs font-semibold text-[#1F1F1F]">
            Architecture Decision Record (ADR) &amp; Component Boundaries
          </Label>
          <Textarea
            id="arch-decisions"
            rows={3}
            placeholder="Describe auth boundary (proxy.ts + SSR cookies), API/DB separation, and key runtime contracts..."
            value={data.decisionNotes}
            onChange={(e) => onChange({ ...data, decisionNotes: e.target.value })}
            className="border-[#E5E5E3] text-xs"
          />
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="arch-tradeoffs" className="text-xs font-semibold text-[#1F1F1F]">
            Scalability, Security &amp; Trade-Off Notes
          </Label>
          <Textarea
            id="arch-tradeoffs"
            rows={2}
            placeholder="Why this topology fits team size, latency targets, and budget constraints..."
            value={data.tradeOffNotes}
            onChange={(e) => onChange({ ...data, tradeOffNotes: e.target.value })}
            className="border-[#E5E5E3] bg-[#F7F7F5]/40 text-xs"
          />
        </div>
      </div>
    </div>
  );
}
