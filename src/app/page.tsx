import { Suspense } from 'react';
import Link from 'next/link';
import { redirect } from 'next/navigation';
import {
  ArrowRight,
  CheckCircle2,
  Compass,
  FileText,
  Lock,
  ShieldCheck,
  Sparkles,
} from 'lucide-react';
import { buttonVariants } from '@/components/ui/button';
import { LinkPendingIcon } from '@/components/ui/link-pending';
import { SDLC_PHASES } from '@/lib/sdlc/phases';
import { getSupabaseEnv } from '@/lib/supabase/env';
import { createClient, getServerUser } from '@/lib/supabase/server';
import { cn } from '@/lib/utils';
import { MATTE_BADGE } from '@/lib/ui/tones';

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

export default function HomePage() {
  return (
    <div className="min-h-screen bg-[#F6F6F3] text-[#1F1F1F]">
      <Suspense fallback={null}>
        <AuthRedirectGate />
      </Suspense>

      <header className="sticky top-0 z-30 border-b border-[#E4E4DF] bg-[#FFFFFF]/95 shadow-[0_1px_2px_rgba(31,31,31,0.04)] backdrop-blur-xs">
        <div className="mx-auto flex h-14 max-w-6xl items-center justify-between px-4 sm:px-6">
          <div className="flex items-center gap-2 text-sm font-semibold tracking-tight">
            <span className="flex size-7 items-center justify-center rounded-lg bg-[#1F1F1F] text-white shadow-xs">
              <Compass className="size-4" />
            </span>
            <span>DevTrack</span>
          </div>
          <div className="flex items-center gap-2">
            <Link
              href="/login"
              className={cn(
                buttonVariants({ variant: 'ghost', size: 'sm' }),
                'text-[#52524E]'
              )}
            >
              Sign in
            </Link>
            <Link
              href="/signup"
              className={cn(
                buttonVariants({ variant: 'default', size: 'sm' }),
                'bg-[#3574C8] text-white shadow-xs hover:bg-[#2B62AE] active:bg-[#245396]'
              )}
            >
              Get Started
            </Link>
          </div>
        </div>
      </header>

      <main>
        <div className="bg-brand-grid border-b border-[#E5E5E0]">
          <div className="mx-auto max-w-6xl px-4 py-16 sm:px-6 sm:py-20">
            <div className="max-w-3xl">
              <div className="inline-flex items-center gap-2 rounded-full border border-[#E4E4DF] bg-[#FFFFFF] px-3 py-1 text-xs font-medium text-[#52524E] shadow-2xs">
                <Sparkles className="size-3.5 text-[#3574C8]" />
                <span>9-Phase SDLC Workspace</span>
              </div>

              <h1 className="mt-5 text-3xl font-semibold tracking-tight text-[#1F1F1F] sm:text-5xl sm:leading-[1.12]">
                Track every phase of your software build.
              </h1>
              <p className="mt-4 max-w-2xl text-base leading-relaxed text-[#6B6B68] sm:text-lg">
                Ideation to maintenance in 9 structured phases.
              </p>

              <div className="mt-8 flex flex-wrap items-center gap-3">
                <Link
                  href="/signup"
                  className={cn(
                    buttonVariants({ variant: 'default', size: 'lg' }),
                    'h-10 bg-[#3574C8] px-5 text-white shadow-xs hover:bg-[#2B62AE] active:bg-[#245396]'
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
                    'h-10 px-5'
                  )}
                >
                  Sign in
                </Link>
              </div>
            </div>
          </div>
        </div>

        <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6">
          <section className="grid gap-4 md:grid-cols-2">
            <div className="rounded-xl border border-[#E4E4DF] border-t-[3px] border-t-[#1F1F1F] bg-[#FFFFFF] p-6 shadow-xs transition-all hover:-translate-y-0.5 hover:shadow-md">
              <div className="flex items-center justify-between">
                <span className="rounded-md border border-[#E4E4DF] bg-[#F3F3EF] px-2.5 py-0.5 text-xs font-medium text-[#1F1F1F]">
                  Soft Gating
                </span>
                <FileText className="size-4 text-[#6B6B68]" />
              </div>
              <h2 className="mt-3 text-lg font-semibold tracking-tight text-[#1F1F1F]">Solo / Indie</h2>
              <p className="mt-1 text-sm text-[#6B6B68]">
                Jump to any phase freely or skip steps that don&apos;t apply.
              </p>
            </div>

            <div className="rounded-xl border border-[#E4E4DF] border-t-[3px] border-t-[#5562CE] bg-[#FFFFFF] p-6 shadow-xs transition-all hover:-translate-y-0.5 hover:shadow-md">
              <div className="flex items-center justify-between">
                <span className={cn('rounded-md border px-2.5 py-0.5 text-xs font-medium', MATTE_BADGE.indigo)}>
                  Strict Gating
                </span>
                <Lock className="size-4 text-[#5562CE]" />
              </div>
              <h2 className="mt-3 text-lg font-semibold tracking-tight text-[#1F1F1F]">Full SE Standard</h2>
              <p className="mt-1 text-sm text-[#6B6B68]">
                Phases unlock in order once deliverables are logged.
              </p>
            </div>
          </section>

          <section className="mt-12">
            <div className="mb-5 flex items-center justify-between">
              <h2 className="text-lg font-semibold tracking-tight text-[#1F1F1F]">9 Phases</h2>
              <div className="hidden items-center gap-1.5 text-xs text-[#6B6B68] sm:flex">
                <ShieldCheck className="size-4 text-[#228564]" />
                <span>ISO 25010 + Ethics</span>
              </div>
            </div>

            <div className="grid gap-3.5 sm:grid-cols-2 lg:grid-cols-3">
              {SDLC_PHASES.map((phase) => (
                <div
                  key={phase.number}
                  className="overflow-hidden rounded-xl border border-[#E4E4DF] bg-[#FFFFFF] shadow-2xs transition-all hover:-translate-y-0.5 hover:border-[#C8C8C2] hover:shadow-sm"
                >
                  <div className={cn('h-1 w-full', phase.badgeBg)} />
                  <div className="p-4">
                    <div className="flex items-center justify-between">
                      <span
                        className={cn(
                          'inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 font-mono text-[11px] font-medium',
                          phase.badgeBg,
                          phase.badgeText,
                          phase.badgeBorder
                        )}
                      >
                        <span className="size-1.5 rounded-full bg-white/80" />
                        {phase.code}
                      </span>
                      <span className="text-[11px] font-medium text-[#6B6B68] tabular-nums">
                        {phase.steps.length} steps
                      </span>
                    </div>
                    <h3 className="mt-3 text-sm font-semibold text-[#1F1F1F]">{phase.title}</h3>
                    <p className="mt-1 text-xs leading-relaxed text-[#6B6B68]">{phase.description}</p>
                    <div className="mt-3 flex flex-wrap gap-1.5">
                      {phase.steps.map((step) => (
                        <span
                          key={step.key}
                          className="inline-flex items-center gap-1 rounded border border-[#E4E4DF] bg-[#F6F6F3] px-1.5 py-0.5 font-mono text-[10px] text-[#6B6B68]"
                        >
                          <CheckCircle2 className="size-2.5" />
                          {step.code}
                        </span>
                      ))}
                    </div>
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
