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
import { SDLC_PHASES } from '@/lib/sdlc/phases';
import { getSupabaseEnv } from '@/lib/supabase/env';
import { createClient } from '@/lib/supabase/server';
import { cn } from '@/lib/utils';

async function AuthRedirectGate() {
  const { isConfigured } = getSupabaseEnv();

  if (isConfigured) {
    const supabase = await createClient();
    const { data } = supabase ? await supabase.auth.getUser() : { data: { user: null } };
    if (data.user) {
      redirect('/dashboard');
    }
  }

  return null;
}

export default function HomePage() {
  return (
    <div className="min-h-screen bg-[#FFFFFF] text-[#1F1F1F]">
      <Suspense fallback={null}>
        <AuthRedirectGate />
      </Suspense>

      <header className="border-b border-[#E5E5E3] bg-[#FFFFFF]">
        <div className="mx-auto flex h-14 max-w-6xl items-center justify-between px-4 sm:px-6">
          <div className="flex items-center gap-2 text-sm font-semibold tracking-tight">
            <span className="flex size-7 items-center justify-center rounded-md border border-[#E5E5E3] bg-[#F7F7F5]">
              <Compass className="size-4 text-[#1F1F1F]" />
            </span>
            <span>DevTrack</span>
          </div>
          <div className="flex items-center gap-2">
            <Link
              href="/login"
              className={cn(
                buttonVariants({ variant: 'ghost', size: 'sm' }),
                'text-[#6B6B68] hover:bg-[#F7F7F5] hover:text-[#1F1F1F]'
              )}
            >
              Sign in
            </Link>
            <Link
              href="/signup"
              className={cn(
                buttonVariants({ variant: 'default', size: 'sm' }),
                'bg-[#1F1F1F] text-white hover:bg-[#333333]'
              )}
            >
              Get Started
            </Link>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-6xl px-4 py-16 sm:px-6 sm:py-20">
        <div className="max-w-3xl">
          <div className="inline-flex items-center gap-2 rounded-full border border-[#E5E5E3] bg-[#F7F7F5] px-3 py-1 text-xs font-medium text-[#6B6B68]">
            <Sparkles className="size-3.5 text-[#1F1F1F]" />
            <span>9-Phase Guided SDLC Workspace</span>
          </div>

          <h1 className="mt-5 text-3xl font-semibold tracking-tight text-[#1F1F1F] sm:text-5xl sm:leading-[1.12]">
            Never lose track of what comes next in a software project.
          </h1>
          <p className="mt-4 max-w-2xl text-base leading-relaxed text-[#6B6B68] sm:text-lg">
            DevTrack guides solo builders, engineering teams, and CS students from{' '}
            <span className="font-medium text-[#1F1F1F]">Phase 0 Ideation</span> to{' '}
            <span className="font-medium text-[#1F1F1F]">Phase 8 Maintenance</span>—complete with
            built-in SE cheat sheets, artifact tracking, and a Quality in Mind compass.
          </p>

          <div className="mt-8 flex flex-wrap items-center gap-3">
            <Link
              href="/signup"
              className={cn(
                buttonVariants({ variant: 'default', size: 'lg' }),
                'h-10 bg-[#1F1F1F] px-5 text-white hover:bg-[#333333]'
              )}
            >
              Start a Project
              <ArrowRight className="size-4" />
            </Link>
            <Link
              href="/login"
              className={cn(
                buttonVariants({ variant: 'outline', size: 'lg' }),
                'h-10 border-[#E5E5E3] bg-[#FFFFFF] px-5 text-[#1F1F1F] hover:bg-[#F7F7F5]'
              )}
            >
              Sign in to Workspace
            </Link>
          </div>
        </div>

        <section className="mt-14 grid gap-4 md:grid-cols-2">
          <div className="rounded-xl border border-[#E5E5E3] bg-[#F7F7F5] p-6">
            <div className="flex items-center justify-between">
              <span className="rounded-md border border-[#E5E5E3] bg-[#FFFFFF] px-2.5 py-0.5 font-mono text-xs font-medium text-[#1F1F1F]">
                Soft Gating
              </span>
              <FileText className="size-4 text-[#6B6B68]" />
            </div>
            <h2 className="mt-3 text-lg font-semibold text-[#1F1F1F]">Solo / Indie Mode</h2>
            <p className="mt-1 text-sm text-[#6B6B68]">
              Sequential Next Step guidance and live completion progress without locking you out.
              Jump ahead freely or mark non-applicable steps as{' '}
              <code className="font-mono">Skipped / N/A</code>.
            </p>
          </div>

          <div className="rounded-xl border border-[#E5E5E3] bg-[#FFFFFF] p-6">
            <div className="flex items-center justify-between">
              <span className="rounded-md border border-indigo-200 bg-indigo-50 px-2.5 py-0.5 font-mono text-xs font-medium text-indigo-700">
                Strict Gating
              </span>
              <Lock className="size-4 text-indigo-600" />
            </div>
            <h2 className="mt-3 text-lg font-semibold text-[#1F1F1F]">Full SE Standard Mode</h2>
            <p className="mt-1 text-sm text-[#6B6B68]">
              Complete IEEE / PMBOK / ISO workflow. Phases unlock sequentially only after required
              deliverables or artifact links are recorded in the current phase.
            </p>
          </div>
        </section>

        <section className="mt-14">
          <div className="mb-5 flex items-center justify-between">
            <div>
              <h2 className="text-lg font-semibold text-[#1F1F1F]">The 9-Phase Blueprint</h2>
              <p className="text-sm text-[#6B6B68]">
                Chunked into focused step cards with collapsible SE Cheat Sheets.
              </p>
            </div>
            <div className="hidden items-center gap-1.5 text-xs text-[#6B6B68] sm:flex">
              <ShieldCheck className="size-4 text-emerald-600" />
              <span>ISO/IEC 25010:2023 + Ethics Compass</span>
            </div>
          </div>

          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {SDLC_PHASES.map((phase) => (
              <div
                key={phase.number}
                className="rounded-xl border border-[#E5E5E3] bg-[#FFFFFF] p-4 transition-colors hover:bg-[#F7F7F5]/60"
              >
                <div className="flex items-center justify-between">
                  <span
                    className={cn(
                      'inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 font-mono text-[11px] font-medium',
                      phase.badgeBg,
                      phase.badgeText,
                      phase.badgeBorder
                    )}
                  >
                    <span className={cn('size-1.5 rounded-full', phase.dotColor)} />
                    {phase.code}
                  </span>
                  <span className="font-mono text-[11px] text-[#6B6B68]">
                    {phase.steps.length} steps
                  </span>
                </div>
                <h3 className="mt-3 text-sm font-semibold text-[#1F1F1F]">{phase.title}</h3>
                <p className="mt-1 text-xs leading-relaxed text-[#6B6B68]">{phase.description}</p>
                <div className="mt-3 flex flex-wrap gap-1.5">
                  {phase.steps.map((step) => (
                    <span
                      key={step.key}
                      className="inline-flex items-center gap-1 rounded border border-[#E5E5E3] bg-[#F7F7F5] px-1.5 py-0.5 font-mono text-[10px] text-[#6B6B68]"
                    >
                      <CheckCircle2 className="size-2.5" />
                      {step.code}
                    </span>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </section>
      </main>
    </div>
  );
}
