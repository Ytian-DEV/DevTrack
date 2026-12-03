'use client';

import { CheckSquare, ShieldCheck, Square } from 'lucide-react';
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
import { cn } from '@/lib/utils';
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
      <DialogContent className="max-h-[85vh] overflow-y-auto border-[#E5E5E3] bg-[#FFFFFF] p-6 sm:max-w-2xl">
        <DialogHeader>
          <div className="flex items-center justify-between gap-2 pr-6">
            <div className="flex items-center gap-2">
              <span className="flex size-8 items-center justify-center rounded-lg border border-emerald-200 bg-emerald-50 text-emerald-700">
                <ShieldCheck className="size-4" />
              </span>
              <DialogTitle className="text-base font-semibold text-[#1F1F1F]">
                Quality in Mind Compass &amp; Ethics Check
              </DialogTitle>
            </div>
            <span className="rounded-full border border-[#E5E5E3] bg-[#F7F7F5] px-2.5 py-0.5 font-mono text-xs text-[#1F1F1F]">
              {checkedItems}/{totalItems} verified
            </span>
          </div>
          <DialogDescription className="text-xs text-[#6B6B68]">
            Cross-cutting guardrail available on every phase. Keep ISO/IEC 25010:2023 quality
            characteristics and ethical data privacy front and center.
          </DialogDescription>
        </DialogHeader>

        <Tabs defaultValue="iso" className="mt-2">
          <TabsList className="grid w-full grid-cols-2 bg-[#F7F7F5]">
            <TabsTrigger value="iso" className="text-xs">
              ISO/IEC 25010:2023 ({QUALITY_ISO_ATTRIBUTES.filter((i) => isoMap[i.id]).length}/
              {QUALITY_ISO_ATTRIBUTES.length})
            </TabsTrigger>
            <TabsTrigger value="ethics" className="text-xs">
              Ethics &amp; Privacy ({QUALITY_ETHICS_CHECKS.filter((i) => ethicsMap[i.id]).length}/
              {QUALITY_ETHICS_CHECKS.length})
            </TabsTrigger>
          </TabsList>

          <TabsContent value="iso" className="mt-3 space-y-2">
            {QUALITY_ISO_ATTRIBUTES.map((item) => {
              const checked = Boolean(isoMap[item.id]);
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => toggleIso(item.id)}
                  className={cn(
                    'flex w-full items-start gap-3 rounded-lg border p-3 text-left transition-colors',
                    checked
                      ? 'border-emerald-200 bg-emerald-50/50'
                      : 'border-[#E5E5E3] bg-[#FFFFFF] hover:bg-[#F7F7F5]'
                  )}
                >
                  {checked ? (
                    <CheckSquare className="mt-0.5 size-4 shrink-0 text-emerald-600" />
                  ) : (
                    <Square className="mt-0.5 size-4 shrink-0 text-[#9B9B96]" />
                  )}
                  <div>
                    <p className="text-xs font-semibold text-[#1F1F1F]">{item.label}</p>
                    <p className="mt-0.5 text-xs text-[#6B6B68]">{item.description}</p>
                  </div>
                </button>
              );
            })}
          </TabsContent>

          <TabsContent value="ethics" className="mt-3 space-y-2">
            {QUALITY_ETHICS_CHECKS.map((item) => {
              const checked = Boolean(ethicsMap[item.id]);
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => toggleEthics(item.id)}
                  className={cn(
                    'flex w-full items-start gap-3 rounded-lg border p-3 text-left transition-colors',
                    checked
                      ? 'border-emerald-200 bg-emerald-50/50'
                      : 'border-[#E5E5E3] bg-[#FFFFFF] hover:bg-[#F7F7F5]'
                  )}
                >
                  {checked ? (
                    <CheckSquare className="mt-0.5 size-4 shrink-0 text-emerald-600" />
                  ) : (
                    <Square className="mt-0.5 size-4 shrink-0 text-[#9B9B96]" />
                  )}
                  <div>
                    <p className="text-xs font-semibold text-[#1F1F1F]">{item.label}</p>
                    <p className="mt-0.5 text-xs text-[#6B6B68]">{item.description}</p>
                  </div>
                </button>
              );
            })}
          </TabsContent>
        </Tabs>

        <div className="mt-3 space-y-1.5 border-t border-[#E5E5E3] pt-3">
          <p className="text-xs font-medium text-[#1F1F1F]">
            Cross-Cutting Quality &amp; Privacy Notes
          </p>
          <Textarea
            rows={2}
            placeholder="Record security trade-offs, accessibility notes, or privacy decisions..."
            value={compass.notes ?? ''}
            onChange={(e) =>
              onUpdateCompass({
                ...compass,
                notes: e.target.value,
                updatedAt: new Date().toISOString(),
              })
            }
            className="border-[#E5E5E3] text-xs"
          />
        </div>
      </DialogContent>
    </Dialog>
  );
}
