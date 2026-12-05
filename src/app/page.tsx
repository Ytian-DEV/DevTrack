import { Suspense } from 'react';
import Link from 'next/link';
import { redirect } from 'next/navigation';
import { ArrowRight, Compass, ShieldCheck } from 'lucide-react';
import { ThemeToggle } from '@/components/layout/ThemeToggle';
import { buttonVariants } from '@/components/ui/button';
import { LinkPendingIcon } from '@/components/ui/link-pending';
import { SDLC_PHASES } from '@/lib/sdlc/phases';
import { getSupabaseEnv } from '@/lib/supabase/env';
import { createClient, getServerUser } from '@/lib/supabase/server';
import { cn } from '@/lib/utils';

async function AuthRedirectGate() {
  const { isConfigured } = getSupabaseEnv();

  if (isConfigured) {
    const supabase = await createClient();
    const user = supabase ? await getServerUser(supabase) : null;
    if (user) {
      redirect('/dashboard');
    }
  }

  return null;
}

const PREVIEW_PHASE_NUMBERS = [0, 2, 5, 8];

export default function HomePage() {
  const previewPhases = PREVIEW_PHASE_NUMBERS.map((num) =>
    SDLC_PHASES.find((p) => p.number === num)
  ).filter((p): p is NonNullable<typeof p> => Boolean(p));

  return (
    <div className="min-h-screen bg-[var(--bg-canvas)] text-[var(--text-primary)]">
      <Suspense fallback={null}>
        <AuthRedirectGate />
      </Suspense>

      <header className="sticky top-0 z-30 h-[64px] border-b border-[var(--border-default)] bg-[var(--bg-canvas)]/95 backdrop-blur-xs">
        <div className="mx-auto flex h-full max-w-[1120px] items-center justify-between px-6">
          <Link href="/" className="flex items-center gap-2.5 text-[15px] font-semibold tracking-tight">
            <span className="flex size-[28px] items-center justify-center rounded-full bg-[var(--accent-primary)] text-[var(--accent-on-primary)]">
              <Compass className="size-4" />
            </span>
            <span>DevTrack</span>
          </Link>

          <div className="flex items-center gap-2.5">
            <ThemeToggle variant="button" />
            <Link
              href="/login"
              className={cn(
                buttonVariants({ variant: 'outline', size: 'lg' }),
                'h-[40px] px-[16px]'
              )}
            >
              Sign in
            </Link>
            <Link
              href="/signup"
              className={cn(
                buttonVariants({ variant: 'secondary', size: 'lg' }),
                'h-[40px] px-[16px]'
              )}
            >
              Get Started
            </Link>
          </div>
        </div>
      </header>

      <main>
        <section className="border-b border-[var(--border-default)] bg-[var(--bg-subtle)] py-[48px]">
          <div className="mx-auto flex max-w-[1120px] flex-col gap-8 px-6 lg:flex-row lg:items-center lg:gap-12">
            <div className="flex-1">
              <p className="font-mono text-[12px] uppercase tracking-[0.06em] text-[var(--text-secondary)]">
                9-PHASE SDLC WORKSPACE
              </p>

              <h1 className="mt-3 text-[32px] leading-[40px] font-bold tracking-[-0.02em] text-[var(--text-primary)]">
                Track every phase of your software build.
              </h1>
              <p className="mt-3 max-w-xl text-[14px] leading-[20px] text-[var(--text-secondary)]">
                Ideation to maintenance in 9 structured phases.
              </p>

              <div className="mt-6 flex flex-wrap items-center gap-3">
                <Link
                  href="/signup"
                  className={cn(
                    buttonVariants({ variant: 'default', size: 'lg' }),
                    'h-[40px] px-[18px]'
                  )}
                >
                  Start Project
                  <LinkPendingIcon spinnerClassName="size-4">
                    <ArrowRight className="size-4" />
                  </LinkPendingIcon>
                </Link>
                <Link
                  href="/login"
                  className={cn(
                    buttonVariants({ variant: 'outline', size: 'lg' }),
                    'h-[40px] px-[18px]'
                  )}
                >
                  Sign in
                </Link>
              </div>
            </div>

            <div className="w-full shrink-0 rounded-[16px] border border-[var(--border-default)] bg-[var(--bg-surface)] p-[20px] lg:w-[360px]">
              <div className="flex items-center justify-between gap-2 pb-3">
                <span className="text-[14px] font-semibold text-[var(--text-primary)]">
                  Software lifecycle
                </span>
                <span className="rounded-full border border-[var(--border-default)] bg-[var(--bg-subtle)] px-2.5 py-0.5 font-mono text-[11px] font-medium text-[var(--text-secondary)]">
                  P0–P8
                </span>
              </div>

              <div className="divide-y divide-[var(--border-default)] border-t border-[var(--border-default)]">
                {previewPhases.map((phase) => (
                  <div
                    key={phase.number}
                    className="flex items-center justify-between gap-3 py-3 text-[13px]"
                  >
                    <div className="flex min-w-0 items-center gap-2.5">
                      <span className="font-mono text-[12px] font-medium text-[var(--text-secondary)]">
                        {phase.code}
                      </span>
                      <span className="truncate font-medium text-[var(--text-primary)]">
                        {phase.title}
                      </span>
                    </div>
                    <span className="shrink-0 text-[12px] text-[var(--text-secondary)] tabular-nums">
                      {phase.steps.length} steps
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </section>

        <div className="mx-auto max-w-[1120px] space-y-12 px-6 py-[48px]">
          <section className="grid gap-8 md:grid-cols-2">
            <div className="border-t border-[var(--border-default)] pt-4">
              <p className="font-mono text-[12px] text-[var(--text-secondary)]">Soft Gating</p>
              <h2 className="mt-2 text-[20px] leading-[28px] font-semibold text-[var(--text-primary)]">
                Solo / Indie
              </h2>
              <p className="mt-1.5 text-[14px] leading-[20px] text-[var(--text-secondary)]">
                Jump to any phase freely or skip steps that don&apos;t apply.
              </p>
            </div>

            <div className="border-t border-[var(--border-default)] pt-4">
              <p className="font-mono text-[12px] text-[var(--text-secondary)]">Strict Gating</p>
              <h2 className="mt-2 text-[20px] leading-[28px] font-semibold text-[var(--text-primary)]">
                Full SE Standard
              </h2>
              <p className="mt-1.5 text-[14px] leading-[20px] text-[var(--text-secondary)]">
                Phases unlock in order once deliverables are logged.
              </p>
            </div>
          </section>

          <section>
            <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
              <h2 className="text-[32px] leading-[40px] font-bold tracking-[-0.02em] text-[var(--text-primary)]">
                9 Phases
              </h2>
              <div className="inline-flex items-center gap-2 text-[13px] font-medium text-[var(--text-secondary)]">
                <ShieldCheck className="size-4 text-[var(--status-success)]" />
                <span>ISO 25010 + Ethics</span>
              </div>
            </div>

            <div className="grid gap-x-8 gap-y-8 sm:grid-cols-2 lg:grid-cols-3">
              {SDLC_PHASES.map((phase) => (
                <div key={phase.number} className="border-t border-[var(--border-default)] pt-4">
                  <div className="flex items-center justify-between">
                    <span className="font-mono text-[12px] font-semibold text-[var(--text-primary)]">
                      {phase.code}
                    </span>
                    <span className="text-[12px] text-[var(--text-secondary)] tabular-nums">
                      {phase.steps.length} steps
                    </span>
                  </div>
                  <h3 className="mt-2 text-[16px] font-semibold text-[var(--text-primary)]">
                    {phase.title}
                  </h3>
                  <p className="mt-1 text-[13px] leading-[20px] text-[var(--text-secondary)]">
                    {phase.description}
                  </p>
                  <div className="mt-3 flex flex-wrap gap-x-3 gap-y-1">
                    {phase.steps.map((step) => (
                      <span
                        key={step.key}
                        className="font-mono text-[11px] text-[var(--text-secondary)]"
                      >
                        {step.code}
                      </span>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </section>
        </div>
      </main>
    </div>
  );
}
