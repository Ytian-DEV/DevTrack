import * as React from "react"
import { cn } from "cn"

function Textarea({ className, ...props }: React.ComponentProps<"textarea">) {
  return (
    <textarea
      data-slot="textarea"
      className={cn(
        "flex field-sizing-content min-h-16 w-full rounded-[8px] border border-[var(--border-default)] bg-[var(--bg-subtle)] px-3 py-2 text-base text-[var(--text-primary)] transition-colors outline-none placeholder:text-[var(--text-secondary)] hover:border-[var(--text-secondary)]/50 focus-visible:border-[var(--text-primary)] focus-visible:ring-0 disabled:cursor-not-allowed disabled:opacity-50 aria-invalid:border-[var(--status-danger)] md:text-sm",
        className
      )}
      {...props}
    />
  )
}

export { Textarea }
