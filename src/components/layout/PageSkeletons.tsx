import { Skeleton } from '@/components/ui/skeleton';

function RailSkeleton() {
  return (
    <div className="hidden w-[56px] shrink-0 flex-col items-center gap-[8px] rounded-[28px] border border-[var(--border-default)] bg-[var(--bg-surface)] p-[8px] md:flex">
      <Skeleton className="size-[40px] rounded-full" />
      <div className="h-px w-full bg-[var(--border-default)]" />
      <Skeleton className="size-[40px] rounded-full" />
      <Skeleton className="size-[40px] rounded-full" />
      <div className="h-px w-full bg-[var(--border-default)]" />
      <Skeleton className="size-[40px] rounded-full" />
    </div>
  );
}

export function DashboardSkeleton() {
  return (
    <div className="min-h-screen bg-[var(--bg-canvas)]">
      <div className="mx-auto flex max-w-[1440px] items-start gap-[24px] p-4 sm:p-[24px]">
        <RailSkeleton />
        <div className="flex flex-1 flex-col gap-[24px]">
          <div className="flex items-center justify-between">
            <Skeleton className="h-6 w-48" />
            <Skeleton className="h-[40px] w-28 rounded-full" />
          </div>
          <div className="flex items-center justify-between">
            <Skeleton className="h-10 w-36" />
            <Skeleton className="h-[40px] w-32 rounded-full" />
          </div>
          <div className="grid gap-[16px] sm:grid-cols-2">
            <Skeleton className="h-[104px] rounded-[16px]" />
            <Skeleton className="h-[104px] rounded-[16px]" />
          </div>
          <div className="space-y-4 rounded-[16px] border border-[var(--border-default)] bg-[var(--bg-surface)] p-[24px]">
            <Skeleton className="h-7 w-28" />
            <Skeleton className="h-9 w-full rounded-[8px]" />
            <Skeleton className="h-16 w-full" />
            <Skeleton className="h-16 w-full" />
          </div>
        </div>
      </div>
    </div>
  );
}

export function NewProjectSkeleton() {
  return (
    <div className="min-h-screen bg-[var(--bg-canvas)]">
      <div className="mx-auto flex max-w-[1440px] items-start gap-[24px] p-4 sm:p-[24px]">
        <RailSkeleton />
        <div className="flex-1 space-y-6">
          <div className="flex items-center justify-between">
            <Skeleton className="h-[40px] w-28 rounded-full" />
            <Skeleton className="h-[40px] w-28 rounded-full" />
          </div>
          <div className="mx-auto max-w-[960px] space-y-6">
            <Skeleton className="h-10 w-44" />
            {[0, 1, 2].map((idx) => (
              <div
                key={idx}
                className="space-y-4 rounded-[16px] border border-[var(--border-default)] bg-[var(--bg-surface)] p-[24px]"
              >
                <Skeleton className="h-5 w-36" />
                <div className="grid gap-4 sm:grid-cols-2">
                  <Skeleton className="h-10 w-full" />
                  <Skeleton className="h-10 w-full" />
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

export function WorkspaceSkeleton() {
  return (
    <div className="min-h-screen bg-[var(--bg-canvas)]">
      <div className="mx-auto flex max-w-[1440px] items-start gap-[24px] p-4 sm:p-[24px]">
        <RailSkeleton />
        <div className="flex-1 space-y-[24px]">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <Skeleton className="h-[40px] w-28 rounded-full" />
              <Skeleton className="size-9 rounded-[10px]" />
              <Skeleton className="h-5 w-40" />
            </div>
            <div className="flex items-center gap-2">
              <Skeleton className="h-[40px] w-24 rounded-full" />
              <Skeleton className="h-[40px] w-20 rounded-full" />
            </div>
          </div>
          <div className="flex items-end justify-between">
            <div className="space-y-2">
              <Skeleton className="h-4 w-48" />
              <Skeleton className="h-10 w-64" />
              <Skeleton className="h-4 w-80" />
            </div>
            <div className="flex gap-2">
              <Skeleton className="h-[40px] w-36 rounded-full" />
              <Skeleton className="h-[40px] w-40 rounded-full" />
            </div>
          </div>
          <Skeleton className="h-12 w-full rounded-[12px]" />
          <div className="space-y-4 rounded-[16px] border border-[var(--border-default)] bg-[var(--bg-surface)] p-[24px]">
            <Skeleton className="h-5 w-28" />
            <Skeleton className="h-24 w-full" />
            <Skeleton className="h-10 w-full" />
          </div>
        </div>
      </div>
    </div>
  );
}

export function ReportSkeleton() {
  return (
    <div className="min-h-screen bg-[var(--bg-canvas)]">
      <div className="border-b border-[var(--border-default)] bg-[var(--bg-surface)]">
        <div className="mx-auto flex h-[64px] max-w-[960px] items-center justify-between px-4 sm:px-6">
          <Skeleton className="h-[40px] w-20 rounded-full" />
          <div className="flex gap-2">
            <Skeleton className="h-[40px] w-32 rounded-full" />
            <Skeleton className="h-[40px] w-28 rounded-full" />
          </div>
        </div>
      </div>
      <div className="mx-auto my-8 max-w-[960px] space-y-6 px-4 sm:px-6">
        <Skeleton className="h-36 w-full rounded-[16px]" />
        {[0, 1, 2].map((idx) => (
          <div
            key={idx}
            className="space-y-2 rounded-[16px] border border-[var(--border-default)] bg-[var(--bg-surface)] p-5"
          >
            <Skeleton className="h-5 w-48" />
            <Skeleton className="h-4 w-full" />
            <Skeleton className="h-4 w-5/6" />
          </div>
        ))}
      </div>
    </div>
  );
}

export function AuthSkeleton() {
  return (
    <div className="flex min-h-screen flex-col bg-[var(--bg-canvas)]">
      <div className="h-[64px] border-b border-[var(--border-default)]">
        <div className="mx-auto flex h-full max-w-[1024px] items-center px-6">
          <Skeleton className="h-7 w-28" />
        </div>
      </div>
      <div className="mx-auto flex w-full max-w-[1024px] flex-1 items-center px-6 py-12">
        <div className="grid w-full gap-[16px] lg:grid-cols-[416px_1fr]">
          <Skeleton className="h-[340px] rounded-[16px]" />
          <Skeleton className="h-[420px] rounded-[16px]" />
        </div>
      </div>
    </div>
  );
}
