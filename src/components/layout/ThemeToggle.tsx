'use client';

import { Moon, Sun } from 'lucide-react';
import { cn } from '@/lib/utils';

interface ThemeToggleProps {
  variant?: 'rail' | 'button';
  className?: string;
}

export function ThemeToggle({ variant = 'button', className }: ThemeToggleProps) {
  function handleToggle() {
    const root = document.documentElement;
    const isDark = root.classList.toggle('dark');
    try {
      localStorage.setItem('devtrack-theme', isDark ? 'dark' : 'light');
    } catch {
      // Ignore storage errors in private browsing
    }
  }

  return (
    <button
      type="button"
      onClick={handleToggle}
      aria-label="Toggle color theme"
      title="Toggle Light / Dark theme"
      className={cn(
        'inline-flex shrink-0 items-center justify-center rounded-full transition-colors',
        variant === 'rail'
          ? 'size-[40px] bg-[var(--bg-subtle)] text-[var(--text-primary)] hover:bg-[var(--border-default)]'
          : 'size-[40px] border border-[var(--border-default)] bg-[var(--bg-surface)] text-[var(--text-primary)] hover:bg-[var(--bg-subtle)]',
        className
      )}
    >
      <Moon className="size-4 dark:hidden" />
      <Sun className="hidden size-4 dark:block" />
    </button>
  );
}
