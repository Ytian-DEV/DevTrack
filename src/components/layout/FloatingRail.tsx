'use client';

import Link from 'next/link';
import { useState } from 'react';
import { Compass, FileText, Folder, Loader2, LogOut, Shield } from 'lucide-react';
import { ThemeToggle } from '@/components/layout/ThemeToggle';
import { LinkPendingIcon } from '@/components/ui/link-pending';
import { cn } from '@/lib/utils';

interface FloatingRailProps {
  mode: 'projects' | 'workspace';
  activeSection?: 'projects' | 'phases' | 'compass';
  onNavigatePhases?: () => void;
  onOpenCompass?: () => void;
}

export function FloatingRail({
  mode,
  activeSection = mode === 'projects' ? 'projects' : 'phases',
  onNavigatePhases,
  onOpenCompass,
}: FloatingRailProps) {
  const [signingOut, setSigningOut] = useState(false);

  return (
    <aside
      aria-label="Primary navigation"
      className="sticky top-[24px] hidden w-[56px] shrink-0 flex-col items-center gap-[8px] rounded-[28px] border border-[var(--border-default)] bg-[var(--bg-surface)] p-[8px] md:flex"
    >
      <Link
        href="/dashboard"
        title="DevTrack"
        aria-label="DevTrack Home"
        className="flex size-[40px] items-center justify-center rounded-[20px] text-[var(--text-primary)] transition-colors hover:bg-[var(--bg-subtle)]"
      >
        <LinkPendingIcon spinnerClassName="size-[18px]">
          <Compass className="size-[18px]" />
        </LinkPendingIcon>
      </Link>

      <div className="h-px w-full bg-[var(--border-default)]" />

      {mode === 'projects' ? (
        <>
          <Link
            href="/dashboard"
            title="Projects"
            aria-label="Projects"
            className={cn(
              'flex size-[40px] items-center justify-center rounded-full transition-colors',
              activeSection === 'projects'
                ? 'bg-[var(--accent-primary)] text-[var(--accent-on-primary)]'
                : 'bg-[var(--bg-subtle)] text-[var(--text-primary)] hover:bg-[var(--border-default)]'
            )}
          >
            <LinkPendingIcon spinnerClassName="size-4">
              <Folder className="size-4" />
            </LinkPendingIcon>
          </Link>

          <form action="/auth/signout" method="post" onSubmit={() => setSigningOut(true)}>
            <button
              type="submit"
              disabled={signingOut}
              title="Sign out"
              aria-label="Sign out"
              className="flex size-[40px] items-center justify-center rounded-full bg-[var(--bg-subtle)] text-[var(--text-primary)] transition-colors hover:bg-[var(--border-default)] disabled:opacity-50"
            >
              {signingOut ? (
                <Loader2 className="size-4 animate-spin" />
              ) : (
                <LogOut className="size-4" />
              )}
            </button>
          </form>
        </>
      ) : (
        <>
          <Link
            href="/dashboard"
            title="Projects"
            aria-label="Back to Projects"
            className={cn(
              'flex size-[40px] items-center justify-center rounded-full transition-colors',
              activeSection === 'projects'
                ? 'bg-[var(--accent-primary)] text-[var(--accent-on-primary)]'
                : 'bg-[var(--bg-subtle)] text-[var(--text-primary)] hover:bg-[var(--border-default)]'
            )}
          >
            <LinkPendingIcon spinnerClassName="size-4">
              <Folder className="size-4" />
            </LinkPendingIcon>
          </Link>

          <button
            type="button"
            onClick={onNavigatePhases}
            title="Project phases"
            aria-label="Jump to Project phases"
            className={cn(
              'flex size-[40px] items-center justify-center rounded-full transition-colors',
              activeSection === 'phases'
                ? 'bg-[var(--accent-primary)] text-[var(--accent-on-primary)]'
                : 'bg-[var(--bg-subtle)] text-[var(--text-primary)] hover:bg-[var(--border-default)]'
            )}
          >
            <FileText className="size-4" />
          </button>

          <button
            type="button"
            onClick={onOpenCompass}
            title="Quality Compass"
            aria-label="Open Quality Compass"
            className={cn(
              'flex size-[40px] items-center justify-center rounded-full transition-colors',
              activeSection === 'compass'
                ? 'bg-[var(--accent-primary)] text-[var(--accent-on-primary)]'
                : 'bg-[var(--bg-subtle)] text-[var(--text-primary)] hover:bg-[var(--border-default)]'
            )}
          >
            <Shield className="size-4" />
          </button>
        </>
      )}

      <div className="h-px w-full bg-[var(--border-default)]" />

      <ThemeToggle variant="rail" />
    </aside>
  );
}
