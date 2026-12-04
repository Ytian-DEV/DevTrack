import Link from 'next/link';
import { Compass, Plus } from 'lucide-react';
import { SignOutButton } from '@/components/layout/SignOutButton';
import { buttonVariants } from '@/components/ui/button';
import { LinkPendingIcon } from '@/components/ui/link-pending';
import { cn } from '@/lib/utils';

interface AppHeaderProps {
  userEmail?: string | null;
  showNewProjectButton?: boolean;
}

export function AppHeader({ userEmail, showNewProjectButton = true }: AppHeaderProps) {
  return (
    <header className="sticky top-0 z-30 border-b border-[#E5E5E3] bg-[#FFFFFF]/95 backdrop-blur-xs">
      <div className="mx-auto flex h-14 max-w-6xl items-center justify-between px-4 sm:px-6">
        <div className="flex items-center gap-6">
          <Link
            href="/dashboard"
            className="flex items-center gap-2 text-sm font-semibold tracking-tight text-[#1F1F1F]"
          >
            <span className="flex size-7 items-center justify-center rounded-md border border-[#E5E5E3] bg-[#F7F7F5]">
              <Compass className="size-4 text-[#1F1F1F]" />
            </span>
            <span>DevTrack</span>
            <span className="hidden rounded border border-[#E5E5E3] bg-[#F7F7F5] px-1.5 py-0.5 font-mono text-[10px] font-medium text-[#6B6B68] sm:inline-block">
              SDLC v0.1
            </span>
          </Link>

          <nav className="hidden items-center gap-1 sm:flex">
            <Link
              href="/dashboard"
              className="rounded-md px-2.5 py-1.5 text-sm text-[#52524E] transition-colors hover:bg-[#EAEAE6] hover:text-[#1F1F1F] active:bg-[#D8D8D2]"
            >
              Projects
            </Link>
          </nav>
        </div>

        <div className="flex items-center gap-2.5">
          {showNewProjectButton && (
            <Link
              href="/projects/new"
              className={cn(
                buttonVariants({ variant: 'default', size: 'sm' }),
                'bg-[#1F1F1F] text-white hover:bg-[#333333]'
              )}
            >
              <LinkPendingIcon spinnerClassName="size-3.5">
                <Plus className="size-3.5" />
              </LinkPendingIcon>
              New Project
            </Link>
          )}

          {userEmail && (
            <div className="flex items-center gap-2 border-l border-[#E5E5E3] pl-2.5">
              <span className="hidden max-w-[180px] truncate text-xs text-[#6B6B68] md:inline-block">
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
