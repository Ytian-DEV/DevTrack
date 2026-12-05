'use client';

import { useState } from 'react';
import { ChevronLeft, ChevronRight, Presentation } from 'lucide-react';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import type { PitchDeckPayload, PitchSlide } from '@/types/database';

interface PitchDeckToolProps {
  projectName: string;
  projectTagline: string;
  value: PitchDeckPayload | undefined;
  onChange: (next: PitchDeckPayload) => void;
}

function buildDefaultSlides(projectName: string, projectTagline: string): PitchSlide[] {
  return [
    {
      number: 1,
      key: 'title',
      title: 'Project Name & Tagline',
      subtitle: 'Product name and one-line summary.',
      content: projectTagline
        ? `${projectName} — ${projectTagline}`
        : `${projectName} — 9-phase SDLC workspace.`,
    },
    {
      number: 2,
      key: 'problem',
      title: 'Problem',
      subtitle: 'Who has the pain and why it matters.',
      content: '',
    },
    {
      number: 3,
      key: 'solution',
      title: 'Solution',
      subtitle: 'How the software solves it.',
      content: '',
    },
    {
      number: 4,
      key: 'market',
      title: 'Market Opportunity',
      subtitle: 'Target users and adoption drivers.',
      content: '',
    },
    {
      number: 5,
      key: 'business_model',
      title: 'Business Model',
      subtitle: 'Revenue plan, NPV, and payback.',
      content: '',
    },
    {
      number: 6,
      key: 'team',
      title: 'Team',
      subtitle: 'Builders and key stakeholders.',
      content: '',
    },
    {
      number: 7,
      key: 'cta',
      title: 'Call to Action',
      subtitle: 'Demo URL, next milestone, and ask.',
      content: '',
    },
  ];
}

export function PitchDeckTool({
  projectName,
  projectTagline,
  value,
  onChange,
}: PitchDeckToolProps) {
  const slides: PitchSlide[] =
    value?.slides && value.slides.length === 7
      ? value.slides
      : buildDefaultSlides(projectName, projectTagline);

  const [previewOpen, setPreviewOpen] = useState(false);
  const [activeSlideIdx, setActiveSlideIdx] = useState(0);

  function updateSlideContent(number: number, content: string) {
    onChange({
      slides: slides.map((s) => (s.number === number ? { ...s, content } : s)),
    });
  }

  const currentSlide = slides[activeSlideIdx] ?? slides[0];

  return (
    <div className="space-y-5">
      <div className="rounded-[16px] border border-[var(--border-default)] bg-[var(--bg-surface)] p-5">
        <div className="mb-4 flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
          <h3 className="flex items-center gap-2 text-sm font-semibold text-[var(--text-primary)]">
            <Presentation className="size-4" />
            7-Slide Pitch Deck
          </h3>
          <Button
            type="button"
            variant="default"
            size="sm"
            onClick={() => {
              setActiveSlideIdx(0);
              setPreviewOpen(true);
            }}
            className="h-8 bg-[var(--accent-primary)] px-4 text-xs text-[var(--accent-on-primary)] hover:opacity-90"
          >
            <Presentation className="size-3.5" />
            Preview Slides
          </Button>
        </div>

        <div className="grid gap-3 md:grid-cols-2">
          {slides.map((slide) => (
            <div
              key={slide.key}
              className="rounded-xl border border-[var(--border-default)] bg-[var(--bg-subtle)]/50 p-3.5"
            >
              <div className="mb-1.5 flex items-center justify-between">
                <Label
                  htmlFor={`slide-${slide.number}`}
                  className="text-xs font-semibold text-[var(--text-primary)]"
                >
                  <span className="mr-1.5 rounded border border-[var(--border-default)] bg-[var(--bg-surface)] px-1.5 py-0.5 font-mono text-[10px]">
                    Slide {slide.number}
                  </span>
                  {slide.title}
                </Label>
              </div>
              <p className="mb-2 text-[11px] text-[var(--text-secondary)]">{slide.subtitle}</p>
              <Textarea
                id={`slide-${slide.number}`}
                rows={3}
                placeholder={`Slide ${slide.number} points...`}
                value={slide.content}
                onChange={(e) => updateSlideContent(slide.number, e.target.value)}
                className="border-[var(--border-default)] bg-[var(--bg-surface)] text-xs"
              />
            </div>
          ))}
        </div>
      </div>

      {/* Slide Preview Modal */}
      <Dialog open={previewOpen} onOpenChange={setPreviewOpen}>
        <DialogContent className="border-[var(--border-default)] bg-[var(--bg-surface)] p-6 sm:max-w-2xl">
          <DialogHeader>
            <div className="flex items-center justify-between pr-6">
              <span className="rounded-full border border-[var(--border-default)] bg-[var(--bg-subtle)] px-2.5 py-0.5 text-[11px] font-semibold text-[var(--text-primary)] tabular-nums">
                Slide {currentSlide.number} / {slides.length}
              </span>
            </div>
            <DialogTitle className="mt-2 text-xl font-semibold text-[var(--text-primary)]">
              {currentSlide.title}
            </DialogTitle>
            <DialogDescription className="text-xs text-[var(--text-secondary)]">
              {currentSlide.subtitle}
            </DialogDescription>
          </DialogHeader>

          <div className="my-2 min-h-[200px] rounded-xl border border-[var(--border-default)] bg-[var(--bg-subtle)] p-6">
            {currentSlide.content.trim() ? (
              <p className="whitespace-pre-line text-sm leading-relaxed text-[var(--text-primary)]">
                {currentSlide.content}
              </p>
            ) : (
              <p className="text-sm italic text-[var(--text-secondary)]">
                No content yet.
              </p>
            )}
          </div>

          <div className="flex items-center justify-between pt-2">
            <Button
              type="button"
              variant="outline"
              size="sm"
              disabled={activeSlideIdx === 0}
              onClick={() => setActiveSlideIdx((i) => Math.max(0, i - 1))}
              className="h-8 border-[var(--border-default)] text-xs"
            >
              <ChevronLeft className="size-3.5" />
              Previous
            </Button>

            <div className="flex items-center gap-1.5">
              {slides.map((s, idx) => (
                <button
                  key={s.key}
                  type="button"
                  onClick={() => setActiveSlideIdx(idx)}
                  aria-label={`Go to slide ${s.number}`}
                  className={`size-2 rounded-full transition-colors ${
                    idx === activeSlideIdx ? 'bg-[var(--text-primary)]' : 'bg-[var(--border-default)]'
                  }`}
                />
              ))}
            </div>

            <Button
              type="button"
              variant="outline"
              size="sm"
              disabled={activeSlideIdx >= slides.length - 1}
              onClick={() => setActiveSlideIdx((i) => Math.min(slides.length - 1, i + 1))}
              className="h-8 border-[var(--border-default)] text-xs"
            >
              Next
              <ChevronRight className="size-3.5" />
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
