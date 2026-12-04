import { AppHeader } from '@/components/layout/AppHeader';
import { Skeleton } from '@/components/ui/skeleton';

export function DashboardSkeleton() {
  return (
    <div className="min-h-screen bg-[#FFFFFF]">
      <AppHeader showNewProjectButton={false} />
      <main className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
        <div className="flex flex-col gap-4 border-b border-[#E5E5E3] pb-6 sm:flex-row sm:items-end sm:justify-between">
          <Skeleton className="h-8 w-36" />
          <Skeleton className="h-9 w-32 rounded-lg" />
        </div>
        <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {[0, 1, 2].map((idx) => (
            <div
              key={idx}
              className="flex flex-col justify-between rounded-xl border border-[#E5E5E3] bg-[#FFFFFF] p-5"
            >
              <div>
                <div className="flex items-start gap-3">
                  <Skeleton className="size-10 shrink-0 rounded-lg" />
                  <div className="flex-1 space-y-2">
                    <Skeleton className="h-4 w-3/4" />
                    <Skeleton className="h-3 w-1/2" />
                  </div>
                </div>
                <div className="mt-4 flex gap-1.5">
                  <Skeleton className="h-5 w-14 rounded-full" />
                  <Skeleton className="h-5 w-24 rounded-full" />
                  <Skeleton className="h-5 w-16 rounded-full" />
                </div>
              </div>
              <div className="mt-5 border-t border-[#E5E5E3] pt-3.5">
                <div className="flex justify-between">
                  <Skeleton className="h-3 w-20" />
                  <Skeleton className="h-3 w-24" />
                </div>
                <Skeleton className="mt-2 h-1.5 w-full rounded-full" />
              </div>
            </div>
          ))}
        </div>
      </main>
    </div>
  );
}

export function NewProjectSkeleton() {
  return (
    <div className="min-h-screen bg-[#FFFFFF]">
      <AppHeader showNewProjectButton={false} />
      <main className="mx-auto max-w-4xl px-4 py-10 sm:px-6">
        <div className="space-y-8">
          <div className="space-y-2 border-b border-[#E5E5E3] pb-6">
            <Skeleton className="h-4 w-16" />
            <Skeleton className="h-5 w-24 rounded-full" />
            <Skeleton className="h-8 w-44" />
          </div>
          {[0, 1, 2].map((idx) => (
            <div
              key={idx}
              className="space-y-4 rounded-xl border border-[#E5E5E3] bg-[#FFFFFF] p-6"
            >
              <Skeleton className="h-5 w-36" />
              <div className="grid gap-4 sm:grid-cols-2">
                <Skeleton className="h-9 w-full" />
                <Skeleton className="h-9 w-full" />
              </div>
            </div>
          ))}
        </div>
      </main>
    </div>
  );
}

export function WorkspaceSkeleton() {
  return (
    <div className="flex min-h-screen flex-col bg-[#FFFFFF]">
      <header className="sticky top-0 z-30 border-b border-[#E5E5E3] bg-[#FFFFFF]">
        <div className="flex h-14 items-center justify-between gap-3 px-4 lg:px-6">
          <div className="flex items-center gap-3">
            <Skeleton className="h-6 w-20" />
            <Skeleton className="size-7 rounded-md" />
            <Skeleton className="h-4 w-36" />
          </div>
          <div className="flex items-center gap-3">
            <Skeleton className="hidden h-5 w-40 md:block" />
            <Skeleton className="h-8 w-20 rounded-lg" />
            <Skeleton className="h-8 w-20 rounded-lg" />
          </div>
        </div>
      </header>

      <div className="flex flex-1">
        <aside className="hidden w-76 shrink-0 border-r border-[#E5E5E3] bg-[#F7F7F5] lg:block">
          <div className="border-b border-[#E5E5E3] px-4 py-3">
            <Skeleton className="h-3 w-24" />
          </div>
          <div className="space-y-2 p-3">
            {[0, 1, 2, 3, 4, 5, 6, 7, 8].map((idx) => (
              <Skeleton key={idx} className="h-9 w-full rounded-lg bg-[#EAEAE6]" />
            ))}
          </div>
        </aside>

        <main className="flex-1 bg-[#FFFFFF]">
          <div className="mx-auto max-w-3xl space-y-6 px-4 py-8 sm:px-8">
            <div className="flex items-start justify-between border-b border-[#E5E5E3] pb-6">
              <div className="space-y-2">
                <div className="flex gap-2">
                  <Skeleton className="h-5 w-28 rounded-full" />
                  <Skeleton className="h-5 w-12" />
                </div>
                <Skeleton className="h-8 w-64" />
                <Skeleton className="h-4 w-80" />
              </div>
              <Skeleton className="h-8 w-40 rounded-lg" />
            </div>
            <Skeleton className="h-11 w-full rounded-xl" />
            <div className="space-y-4 rounded-xl border border-[#E5E5E3] p-6">
              <Skeleton className="h-5 w-28" />
              <Skeleton className="h-24 w-full" />
              <Skeleton className="h-9 w-full" />
            </div>
          </div>
        </main>
      </div>
    </div>
  );
}

export function ReportSkeleton() {
  return (
    <div className="min-h-screen bg-[#F7F7F5]">
      <div className="sticky top-0 z-30 border-b border-[#E5E5E3] bg-[#FFFFFF]">
        <div className="mx-auto flex h-14 max-w-5xl items-center justify-between px-4 sm:px-6">
          <Skeleton className="h-4 w-16" />
          <div className="flex gap-2">
            <Skeleton className="h-8 w-28 rounded-lg" />
            <Skeleton className="h-8 w-24 rounded-lg" />
          </div>
        </div>
      </div>
      <div className="mx-auto my-8 max-w-4xl space-y-6 rounded-xl border border-[#E5E5E3] bg-[#FFFFFF] p-8">
        <div className="space-y-3 border-b border-[#E5E5E3] pb-6">
          <Skeleton className="h-4 w-36" />
          <Skeleton className="h-9 w-64" />
          <div className="flex gap-3">
            <Skeleton className="h-5 w-28" />
            <Skeleton className="h-5 w-28" />
            <Skeleton className="h-5 w-28" />
          </div>
        </div>
        {[0, 1, 2].map((idx) => (
          <div key={idx} className="space-y-2 rounded-lg border border-[#E5E5E3] p-4">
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
    <div className="flex min-h-screen flex-col justify-center bg-[#F7F7F5] px-4 py-12">
      <div className="mx-auto w-full max-w-[420px]">
        <div className="mb-6 flex flex-col items-center gap-2">
          <Skeleton className="size-10 rounded-xl bg-[#EAEAE6]" />
          <Skeleton className="h-6 w-32 bg-[#EAEAE6]" />
          <Skeleton className="h-4 w-44 bg-[#EAEAE6]" />
        </div>
        <div className="space-y-4 rounded-xl border border-[#E5E5E3] bg-[#FFFFFF] p-6">
          <div className="grid grid-cols-2 gap-2.5">
            <Skeleton className="h-9 w-full rounded-lg" />
            <Skeleton className="h-9 w-full rounded-lg" />
          </div>
          <Skeleton className="h-9 w-full rounded-lg" />
          <Skeleton className="h-9 w-full rounded-lg" />
          <Skeleton className="h-9 w-full rounded-lg" />
        </div>
      </div>
    </div>
  );
}
