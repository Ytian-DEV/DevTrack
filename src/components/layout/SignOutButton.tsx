'use client';

import { useState } from 'react';
import { Loader2, LogOut } from 'lucide-react';
import { buttonVariants } from '@/components/ui/button';
import { cn } from '@/lib/utils';

export function SignOutButton() {
  const [pending, setPending] = useState(false);

  return (
    <form action="/auth/signout" method="post" onSubmit={() => setPending(true)}>
      <button
        type="submit"
        disabled={pending}
        title="Sign out"
        className={cn(
          buttonVariants({ variant: 'ghost', size: 'sm' }),
          'text-[#52524E]'
        )}
      >
        {pending ? (
          <Loader2 className="size-3.5 animate-spin" />
        ) : (
          <LogOut className="size-3.5" />
        )}
        <span className="hidden sm:inline">{pending ? 'Signing out...' : 'Sign out'}</span>
      </button>
    </form>
  );
}
