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
    <header className="sticky top-0 z-30 border-b border-[#E4E4DF] bg-[#FFFFFF]/95 shadow-[0_1px_2px_rgba(31,31,31,0.04)] backdrop-blur-xs">
      <div className="mx-auto flex h-14 max-w-6xl items-center justify-between px-4 sm:px-6">
        <div className="flex items-center gap-6">
          <Link
            href="/dashboard"
            className="flex items-center gap-2 text-sm font-semibold tracking-tight text-[#1F1F1F]"
          >
            <span className="flex size-7 items-center justify-center rounded-lg bg-[#1F1F1F] text-white shadow-xs">
              <Compass className="size-4" />
            </span>
            <span>DevTrack</span>
            <span className="hidden rounded border border-[#E4E4DF] bg-[#F3F3EF] px-1.5 py-0.5 font-mono text-[10px] font-medium text-[#6B6B68] sm:inline-block">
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
                'bg-[#3574C8] text-white shadow-xs hover:bg-[#2B62AE] active:bg-[#245396]'
              )}
            >
              <LinkPendingIcon spinnerClassName="size-3.5">
                <Plus className="size-3.5" />
              </LinkPendingIcon>
              New Project
            </Link>
          )}

          {userEmail && (
            <div className="flex items-center gap-2 border-l border-[#E4E4DF] pl-2.5">
              <span className="flex size-6 shrink-0 items-center justify-center rounded-full border border-[#E4E4DF] bg-[#EFEFEB] font-mono text-[10px] font-semibold uppercase text-[#1F1F1F]">
                {userEmail.slice(0, 2)}
              </span>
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
