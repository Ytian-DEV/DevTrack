'use client';

import { useState } from 'react';
import { Loader2, LogOut } from 'lucide-react';
import { buttonVariants } from '@/components/ui/button';
import { cn } from '@/lib/utils';

interface SignOutButtonProps {
  className?: string;
}

export function SignOutButton({ className }: SignOutButtonProps) {
  const [pending, setPending] = useState(false);

  return (
    <form action="/auth/signout" method="post" onSubmit={() => setPending(true)}>
      <button
        type="submit"
        disabled={pending}
        title="Sign out"
        className={cn(
          buttonVariants({ variant: 'secondary', size: 'lg' }),
          'h-[40px] px-[16px]',
          className
        )}
      >
        {pending ? (
          <Loader2 className="size-3.5 animate-spin" />
        ) : (
          <LogOut className="size-3.5" />
        )}
        <span>{pending ? 'Signing out...' : 'Sign out'}</span>
      </button>
    </form>
  );
}
