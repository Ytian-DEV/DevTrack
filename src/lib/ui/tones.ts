export const MATTE_BADGE = {
  slate: 'border-[var(--border-default)] bg-[var(--bg-subtle)] text-[var(--text-primary)]',
  blue: 'border-[var(--border-default)] bg-[var(--bg-subtle)] text-[var(--text-primary)]',
  indigo: 'border-[var(--border-default)] bg-[var(--bg-subtle)] text-[var(--text-primary)]',
  violet: 'border-[var(--border-default)] bg-[var(--bg-subtle)] text-[var(--text-primary)]',
  cyan: 'border-[var(--border-default)] bg-[var(--bg-subtle)] text-[var(--text-primary)]',
  emerald: 'border-transparent bg-[var(--status-success-bg)] text-[var(--status-success)]',
  amber: 'border-transparent bg-[var(--status-warning-bg)] text-[var(--status-warning)]',
  rose: 'border-transparent bg-[var(--status-danger-bg)] text-[var(--status-danger)]',
  teal: 'border-transparent bg-[var(--status-success-bg)] text-[var(--status-success)]',
  red: 'border-transparent bg-[var(--status-danger-bg)] text-[var(--status-danger)]',
  muted: 'border-transparent bg-[var(--bg-subtle)] text-[var(--text-secondary)]',
} as const;

export const MATTE_BANNER = {
  error: 'border border-[var(--status-danger)]/20 bg-[var(--status-danger-bg)] text-[var(--status-danger)]',
  warning: 'border border-[var(--status-warning)]/20 bg-[var(--status-warning-bg)] text-[var(--status-warning)]',
  success: 'border border-[var(--status-success)]/20 bg-[var(--status-success-bg)] text-[var(--status-success)]',
} as const;

export const MATTE_CHECKED_CARD =
  'border-[var(--border-default)] border-l-[3px] border-l-[var(--status-success)] bg-[var(--bg-surface)] hover:bg-[var(--bg-subtle)]';

export const MATTE_DELETE_BTN =
  'rounded-full p-1.5 text-[var(--text-secondary)] hover:bg-[var(--status-danger-bg)] hover:text-[var(--status-danger)]';

export const MATTE_SAVE_BTN =
  'rounded-full p-1.5 text-[var(--status-success)] hover:bg-[var(--status-success-bg)]';
