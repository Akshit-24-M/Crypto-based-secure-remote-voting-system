// components/ui/status-badge.tsx — Colored status badge
import { cn } from '@/lib/utils';
import type { AuditSeverity, ElectionPhase } from '@/types/vote';

interface StatusBadgeProps {
  variant?: AuditSeverity | 'cosmic' | 'muted';
  children: React.ReactNode;
  className?: string;
  pulse?: boolean;
}

const variantStyles: Record<string, string> = {
  info: 'bg-blue-500/15 text-blue-400 border-blue-500/20',
  warning: 'bg-amber-500/15 text-amber-400 border-amber-500/20',
  critical: 'bg-red-500/15 text-red-400 border-red-500/20',
  success: 'bg-emerald-500/15 text-emerald-400 border-emerald-500/20',
  cosmic: 'bg-cosmic/15 text-cosmic-light border-cosmic/20',
  muted: 'bg-muted text-muted-foreground border-border',
};

export function StatusBadge({ variant = 'muted', children, className, pulse }: StatusBadgeProps) {
  return (
    <span
      className={cn(
        'inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-xs font-medium',
        variantStyles[variant],
        className
      )}
    >
      {pulse && (
        <span className="relative flex h-2 w-2">
          <span
            className={cn(
              'absolute inline-flex h-full w-full animate-ping rounded-full opacity-75',
              {
                'bg-blue-400': variant === 'info',
                'bg-amber-400': variant === 'warning',
                'bg-red-400': variant === 'critical',
                'bg-emerald-400': variant === 'success',
                'bg-cosmic': variant === 'cosmic',
              }
            )}
          />
          <span
            className={cn('relative inline-flex h-2 w-2 rounded-full', {
              'bg-blue-400': variant === 'info',
              'bg-amber-400': variant === 'warning',
              'bg-red-400': variant === 'critical',
              'bg-emerald-400': variant === 'success',
              'bg-cosmic': variant === 'cosmic',
            })}
          />
        </span>
      )}
      {children}
    </span>
  );
}

export function ElectionPhaseBadge({ phase }: { phase: ElectionPhase }) {
  const config: Record<ElectionPhase, { label: string; variant: AuditSeverity | 'cosmic' }> = {
    registration: { label: 'Registration', variant: 'info' },
    voting: { label: 'Voting Open', variant: 'success' },
    shuffling: { label: 'Shuffling', variant: 'warning' },
    tallying: { label: 'Tallying', variant: 'cosmic' },
    complete: { label: 'Complete', variant: 'success' },
  };

  const { label, variant } = config[phase];
  return (
    <StatusBadge variant={variant} pulse={phase === 'voting'}>
      {label}
    </StatusBadge>
  );
}
