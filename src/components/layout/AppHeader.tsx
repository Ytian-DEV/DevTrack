import Link from 'next/link';
import { Compass, Plus } from 'lucide-react';
import { SignOutButton } from '@/components/layout/SignOutButton';
import { ThemeToggle } from '@/components/layout/ThemeToggle';
import { buttonVariants } from '@/components/ui/button';
import { LinkPendingIcon } from '@/components/ui/link-pending';
import { cn } from '@/lib/utils';

interface AppHeaderProps {
  userEmail?: string | null;
  showNewProjectButton?: boolean;
}

export function AppHeader({ userEmail, showNewProjectButton = true }: AppHeaderProps) {
  return (
    <header className="border-b border-[var(--border-default)] bg-[var(--bg-canvas)]">
      <div className="mx-auto flex h-[64px] max-w-[1440px] items-center justify-between gap-4 px-4 sm:px-6">
        <div className="flex items-center gap-3">
          <Link
            href="/dashboard"
            className="flex items-center gap-2.5 text-[15px] font-semibold tracking-tight text-[var(--text-primary)]"
          >
            <span className="flex size-[28px] items-center justify-center rounded-full bg-[var(--accent-primary)] text-[var(--accent-on-primary)]">
              <Compass className="size-4" />
            </span>
            <span>DevTrack</span>
          </Link>
          <span className="hidden rounded-full border border-[var(--border-default)] bg-[var(--bg-subtle)] px-2.5 py-0.5 font-mono text-[11px] font-medium text-[var(--text-secondary)] sm:inline-block">
            SDLC v0.1
          </span>
        </div>

        <div className="flex items-center gap-2.5">
          <ThemeToggle variant="button" />

          {showNewProjectButton && (
            <Link
              href="/projects/new"
              className={cn(
                buttonVariants({ variant: 'default', size: 'lg' }),
                'h-[40px] px-[16px]'
              )}
            >
              <LinkPendingIcon spinnerClassName="size-4">
                <Plus className="size-4" />
              </LinkPendingIcon>
              New Project
            </Link>
          )}

          {userEmail && (
            <div className="flex items-center gap-2.5">
              <span className="hidden max-w-[200px] truncate text-[12px] text-[var(--text-secondary)] md:inline-block">
                {userEmail}
              </span>
              <SignOutButton />
            </div>
          )}
        </div>
      </div>
    </header>
  );
}
