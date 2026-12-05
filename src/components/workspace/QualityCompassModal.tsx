'use client';

import { CheckSquare, Square } from 'lucide-react';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Textarea } from '@/components/ui/textarea';
import {
  QUALITY_ETHICS_CHECKS,
  QUALITY_ISO_ATTRIBUTES,
} from '@/lib/sdlc/phases';
import type { QualityCompassState } from '@/types/database';

interface QualityCompassModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  compass: QualityCompassState;
  onUpdateCompass: (next: QualityCompassState) => void;
}

export function QualityCompassModal({
  open,
  onOpenChange,
  compass,
  onUpdateCompass,
}: QualityCompassModalProps) {
  const isoMap = compass.isoAttributes ?? {};
  const ethicsMap = compass.ethicsChecks ?? {};

  const totalItems = QUALITY_ISO_ATTRIBUTES.length + QUALITY_ETHICS_CHECKS.length;
  const checkedItems =
    QUALITY_ISO_ATTRIBUTES.filter((item) => isoMap[item.id]).length +
    QUALITY_ETHICS_CHECKS.filter((item) => ethicsMap[item.id]).length;

  function toggleIso(id: string) {
    onUpdateCompass({
      ...compass,
      isoAttributes: {
        ...isoMap,
        [id]: !isoMap[id],
      },
      updatedAt: new Date().toISOString(),
    });
  }

  function toggleEthics(id: string) {
    onUpdateCompass({
      ...compass,
      ethicsChecks: {
        ...ethicsMap,
        [id]: !ethicsMap[id],
      },
      updatedAt: new Date().toISOString(),
    });
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[85vh] overflow-y-auto p-[24px] sm:max-w-[680px]">
        <DialogHeader>
          <div className="flex flex-wrap items-center justify-between gap-2 pr-10">
            <DialogTitle className="text-[28px] leading-[36px] font-bold tracking-[-0.02em] text-[var(--text-primary)]">
              Quality Compass
            </DialogTitle>
            <span className="inline-flex h-[32px] items-center rounded-full border border-[var(--border-default)] bg-[var(--bg-subtle)] px-[12px] text-[12px] font-medium text-[var(--text-primary)] tabular-nums">
              {checkedItems} of {totalItems} checks
            </span>
          </div>
          <DialogDescription className="text-[13px] text-[var(--text-secondary)]">
            ISO 25010 &amp; Ethics checklist.
          </DialogDescription>
        </DialogHeader>

        <Tabs defaultValue="iso" className="mt-2">
          <TabsList className="grid w-full grid-cols-2">
            <TabsTrigger value="iso" className="text-xs tabular-nums">
              ISO/IEC 25010:2023 ({QUALITY_ISO_ATTRIBUTES.filter((i) => isoMap[i.id]).length}/
              {QUALITY_ISO_ATTRIBUTES.length})
            </TabsTrigger>
            <TabsTrigger value="ethics" className="text-xs tabular-nums">
              Ethics &amp; Privacy ({QUALITY_ETHICS_CHECKS.filter((i) => ethicsMap[i.id]).length}/
              {QUALITY_ETHICS_CHECKS.length})
            </TabsTrigger>
          </TabsList>

          <TabsContent value="iso" className="mt-3 divide-y divide-[var(--border-default)]">
            {QUALITY_ISO_ATTRIBUTES.map((item) => {
              const checked = Boolean(isoMap[item.id]);
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => toggleIso(item.id)}
                  className="flex w-full items-start gap-3 px-2 py-3 text-left transition-colors hover:bg-[var(--bg-subtle)]/60"
                >
                  {checked ? (
                    <CheckSquare className="mt-0.5 size-4 shrink-0 text-[var(--status-success)]" />
                  ) : (
                    <Square className="mt-0.5 size-4 shrink-0 text-[var(--text-secondary)]" />
                  )}
                  <div>
                    <p className="text-[13px] font-semibold text-[var(--text-primary)]">
                      {item.label}
                    </p>
                    <p className="mt-0.5 text-[12px] text-[var(--text-secondary)]">
                      {item.description}
                    </p>
                  </div>
                </button>
              );
            })}
          </TabsContent>

          <TabsContent value="ethics" className="mt-3 divide-y divide-[var(--border-default)]">
            {QUALITY_ETHICS_CHECKS.map((item) => {
              const checked = Boolean(ethicsMap[item.id]);
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => toggleEthics(item.id)}
                  className="flex w-full items-start gap-3 px-2 py-3 text-left transition-colors hover:bg-[var(--bg-subtle)]/60"
                >
                  {checked ? (
                    <CheckSquare className="mt-0.5 size-4 shrink-0 text-[var(--status-success)]" />
                  ) : (
                    <Square className="mt-0.5 size-4 shrink-0 text-[var(--text-secondary)]" />
                  )}
                  <div>
                    <p className="text-[13px] font-semibold text-[var(--text-primary)]">
                      {item.label}
                    </p>
                    <p className="mt-0.5 text-[12px] text-[var(--text-secondary)]">
                      {item.description}
                    </p>
                  </div>
                </button>
              );
            })}
          </TabsContent>
        </Tabs>

        <div className="mt-2 space-y-1.5 border-t border-[var(--border-default)] pt-4">
          <p className="text-[12px] font-medium text-[var(--text-secondary)]">Notes</p>
          <Textarea
            rows={2}
            placeholder="Security, accessibility, or privacy notes..."
            value={compass.notes ?? ''}
            onChange={(e) =>
              onUpdateCompass({
                ...compass,
                notes: e.target.value,
                updatedAt: new Date().toISOString(),
              })
            }
            className="text-xs"
          />
        </div>
      </DialogContent>
    </Dialog>
  );
}
