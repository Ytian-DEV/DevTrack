'use client';

import { useLinkStatus } from 'next/link';
import { Loader2 } from 'lucide-react';
import { cn } from '@/lib/utils';

export function LinkPendingIcon({
  children,
  spinnerClassName = 'size-3.5',
}: {
  children: React.ReactNode;
  spinnerClassName?: string;
}) {
  const { pending } = useLinkStatus();
  return pending ? (
    <Loader2 className={cn('animate-spin', spinnerClassName)} />
  ) : (
    <>{children}</>
  );
}
