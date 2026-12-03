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
      subtitle: 'Introduce the product identity and one-line value proposition.',
      content: projectTagline
        ? `${projectName} — ${projectTagline}`
        : `${projectName} — Guided, phase-gated SDLC workspace.`,
    },
    {
      number: 2,
      key: 'problem',
      title: 'Problem',
      subtitle: 'Frame who experiences the pain, current workarounds, and measurable impact.',
      content: '',
    },
    {
      number: 3,
      key: 'solution',
      title: 'Solution',
      subtitle: 'Show how the software solves the pain, highlighting core architecture & UX.',
      content: '',
    },
    {
      number: 4,
      key: 'market',
      title: 'Market Opportunity',
      subtitle: 'Target user segments, adoption drivers, and validation findings.',
      content: '',
    },
    {
      number: 5,
      key: 'business_model',
      title: 'Business Model',
      subtitle: 'Monetization / sustainability plan, 5-year NPV, and payback outlook.',
      content: '',
    },
    {
      number: 6,
      key: 'team',
      title: 'Team',
      subtitle: 'Builders, engineering roles, and stakeholder collaborators.',
      content: '',
    },
    {
      number: 7,
      key: 'cta',
      title: 'Call to Action',
      subtitle: 'Live demo URL, next milestone (v2.0), and stakeholder ask.',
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
      <div className="rounded-xl border border-[#E5E5E3] bg-[#FFFFFF] p-5">
        <div className="mb-4 flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h3 className="flex items-center gap-2 text-sm font-semibold text-[#1F1F1F]">
              <Presentation className="size-4" />
              7-Slide Pitch Deck Builder
            </h3>
            <p className="text-xs text-[#6B6B68]">
              Author concise speaker notes and talking points for each of the 7 pitch slides.
            </p>
          </div>
          <Button
            type="button"
            variant="default"
            size="sm"
            onClick={() => {
              setActiveSlideIdx(0);
              setPreviewOpen(true);
            }}
            className="h-8 bg-[#1F1F1F] px-3 text-xs text-white hover:bg-[#333333]"
          >
            <Presentation className="size-3.5" />
            Preview Slides
          </Button>
        </div>

        <div className="grid gap-3 md:grid-cols-2">
          {slides.map((slide) => (
            <div
              key={slide.key}
              className="rounded-xl border border-[#E5E5E3] bg-[#F7F7F5]/50 p-3.5"
            >
              <div className="mb-1.5 flex items-center justify-between">
                <Label
                  htmlFor={`slide-${slide.number}`}
                  className="text-xs font-semibold text-[#1F1F1F]"
                >
                  <span className="mr-1.5 rounded border border-[#E5E5E3] bg-[#FFFFFF] px-1.5 py-0.5 font-mono text-[10px]">
                    Slide {slide.number}
                  </span>
                  {slide.title}
                </Label>
              </div>
              <p className="mb-2 text-[11px] text-[#6B6B68]">{slide.subtitle}</p>
              <Textarea
                id={`slide-${slide.number}`}
                rows={3}
                placeholder={`Key bullet points for Slide ${slide.number}...`}
                value={slide.content}
                onChange={(e) => updateSlideContent(slide.number, e.target.value)}
                className="border-[#E5E5E3] bg-[#FFFFFF] text-xs"
              />
            </div>
          ))}
        </div>
      </div>

      {/* Slide Preview Modal */}
      <Dialog open={previewOpen} onOpenChange={setPreviewOpen}>
        <DialogContent className="border-[#E5E5E3] bg-[#FFFFFF] p-6 sm:max-w-2xl">
          <DialogHeader>
            <div className="flex items-center justify-between pr-6">
              <span className="rounded-full border border-[#E5E5E3] bg-[#F7F7F5] px-2.5 py-0.5 font-mono text-[11px] font-semibold text-[#1F1F1F]">
                Slide {currentSlide.number} / {slides.length}
              </span>
            </div>
            <DialogTitle className="mt-2 text-xl font-semibold text-[#1F1F1F]">
              {currentSlide.title}
            </DialogTitle>
            <DialogDescription className="text-xs text-[#6B6B68]">
              {currentSlide.subtitle}
            </DialogDescription>
          </DialogHeader>

          <div className="my-2 min-h-[200px] rounded-xl border border-[#E5E5E3] bg-[#F7F7F5] p-6">
            {currentSlide.content.trim() ? (
              <p className="whitespace-pre-line text-sm leading-relaxed text-[#1F1F1F]">
                {currentSlide.content}
              </p>
            ) : (
              <p className="text-sm italic text-[#9B9B96]">
                No content entered for Slide {currentSlide.number} yet.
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
              className="h-8 border-[#E5E5E3] text-xs"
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
                    idx === activeSlideIdx ? 'bg-[#1F1F1F]' : 'bg-[#D4D4D0]'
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
              className="h-8 border-[#E5E5E3] text-xs"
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
