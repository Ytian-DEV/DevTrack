'use client';

import { Layers, Plus, Trash2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { nextClientId } from '@/lib/sdlc/id';
import type {
  BacklogItemStatus,
  MaintenanceCategory,
  V2BacklogItem,
  V2BacklogPayload,
} from '@/types/database';

interface MaintenanceBacklogToolProps {
  value: V2BacklogPayload | undefined;
  onChange: (next: V2BacklogPayload) => void;
}

const DEFAULT_BACKLOG: V2BacklogPayload = {
  items: [
    {
      id: 'v2-1',
      code: 'V2-01',
      title: 'Team collaboration & multi-member project invites',
      category: 'Perfective',
      priority: 'high',
      status: 'planned',
      notes: 'Extend RLS policies with project_members table.',
    },
  ],
};

export function MaintenanceBacklogTool({ value, onChange }: MaintenanceBacklogToolProps) {
  const items: V2BacklogItem[] =
    value?.items !== undefined ? value.items : DEFAULT_BACKLOG.items;

  function addItem() {
    const nextCode = `V2-${String(items.length + 1).padStart(2, '0')}`;
    onChange({
      items: [
        ...items,
        {
          id: nextClientId('v2'),
          code: nextCode,
          title: '',
          category: 'Perfective',
          priority: 'medium',
          status: 'proposed',
          notes: '',
        },
      ],
    });
  }

  function updateItem(id: string, patch: Partial<V2BacklogItem>) {
    onChange({
      items: items.map((item) => (item.id === id ? { ...item, ...patch } : item)),
    });
  }

  function removeItem(id: string) {
    onChange({
      items: items.filter((item) => item.id !== id),
    });
  }

  return (
    <div className="rounded-[16px] border border-[var(--border-default)] bg-[var(--bg-surface)] p-5">
      <div className="mb-4 flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
        <h3 className="flex items-center gap-2 text-sm font-semibold text-[var(--text-primary)]">
          <Layers className="size-4 text-teal-600" />
          v2.0 Backlog
        </h3>
        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={addItem}
          className="h-8 border-[var(--border-default)] text-xs"
        >
          <Plus className="size-3.5" />
          Add Item
        </Button>
      </div>

      <div className="space-y-2.5">
        {items.length === 0 ? (
          <p className="rounded-lg border border-dashed border-[var(--border-default)] bg-[var(--bg-subtle)]/60 p-6 text-center text-xs text-[var(--text-secondary)]">
            No items yet.
          </p>
        ) : (
          items.map((item) => (
            <div
              key={item.id}
              className="rounded-xl border border-[var(--border-default)] bg-[var(--bg-subtle)]/40 p-3.5 space-y-2"
            >
              <div className="grid gap-2 sm:grid-cols-[90px_1fr_135px_110px_120px_auto]">
                <Input
                  value={item.code}
                  onChange={(e) => updateItem(item.id, { code: e.target.value })}
                  className="h-8 border-[var(--border-default)] bg-[var(--bg-surface)] font-mono text-xs font-semibold"
                />
                <Input
                  value={item.title}
                  placeholder="Feature or technical debt item..."
                  onChange={(e) => updateItem(item.id, { title: e.target.value })}
                  className="h-8 border-[var(--border-default)] bg-[var(--bg-surface)] text-xs font-medium"
                />
                <Select
                  value={item.category}
                  onValueChange={(v) =>
                    v && updateItem(item.id, { category: v as MaintenanceCategory })
                  }
                >
                  <SelectTrigger className="h-8 w-full border-[var(--border-default)] bg-[var(--bg-surface)] text-xs">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="Corrective">Corrective</SelectItem>
                    <SelectItem value="Adaptive">Adaptive</SelectItem>
                    <SelectItem value="Perfective">Perfective</SelectItem>
                    <SelectItem value="Preventive">Preventive</SelectItem>
                  </SelectContent>
                </Select>
                <Select
                  value={item.priority}
                  onValueChange={(v) =>
                    v && updateItem(item.id, { priority: v as V2BacklogItem['priority'] })
                  }
                >
                  <SelectTrigger className="h-8 w-full border-[var(--border-default)] bg-[var(--bg-surface)] text-xs">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="low">Low</SelectItem>
                    <SelectItem value="medium">Medium</SelectItem>
                    <SelectItem value="high">High</SelectItem>
                  </SelectContent>
                </Select>
                <Select
                  value={item.status}
                  onValueChange={(v) =>
                    v && updateItem(item.id, { status: v as BacklogItemStatus })
                  }
                >
                  <SelectTrigger className="h-8 w-full border-[var(--border-default)] bg-[var(--bg-surface)] text-xs">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="proposed">Proposed</SelectItem>
                    <SelectItem value="planned">Planned</SelectItem>
                    <SelectItem value="deferred">Deferred</SelectItem>
                  </SelectContent>
                </Select>
                <button
                  type="button"
                  onClick={() => removeItem(item.id)}
                  aria-label="Remove backlog item"
                  className="self-center rounded p-1 text-[var(--text-secondary)] hover:bg-[var(--bg-surface)] hover:text-[var(--status-danger)]"
                >
                  <Trash2 className="size-3.5" />
                </button>
              </div>
              <Input
                value={item.notes}
                placeholder="Notes..."
                onChange={(e) => updateItem(item.id, { notes: e.target.value })}
                className="h-7 border-[var(--border-default)] bg-[var(--bg-surface)] text-[11px]"
              />
            </div>
          ))
        )}
      </div>
    </div>
  );
}
