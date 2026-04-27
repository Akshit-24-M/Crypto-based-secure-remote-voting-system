// components/attack/attack-result.tsx — Attack result display
'use client';

import { cn } from '@/lib/utils';
import { Card } from '@/components/ui/card';
import type { AttackResult } from '@/types/vote';

interface AttackResultDisplayProps {
  result: AttackResult;
}

export function AttackResultDisplay({ result }: AttackResultDisplayProps) {
  return (
    <Card
      variant="default"
      className={cn(
        'p-4 animate-slideUp',
        result.detected
          ? 'border-emerald-500/30 bg-emerald-500/5'
          : 'border-red-500/30 bg-red-500/5'
      )}
    >
      <div className="flex items-start gap-3">
        <div
          className={cn(
            'w-10 h-10 rounded-lg flex items-center justify-center text-xl shrink-0',
            result.detected ? 'bg-emerald-500/15' : 'bg-red-500/15'
          )}
        >
          {result.detected ? '🛡️' : '⚠️'}
        </div>
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 mb-1">
            <span className={cn(
              'text-xs font-semibold uppercase tracking-wider',
              result.detected ? 'text-emerald-400' : 'text-red-400'
            )}>
              {result.detected ? 'DETECTED & BLOCKED' : 'UNDETECTED'}
            </span>
            <span className="text-xs text-muted-foreground px-2 py-0.5 rounded bg-muted">
              {result.type}
            </span>
          </div>
          <p className="text-sm text-foreground mb-1">{result.message}</p>
          <p className="text-xs text-muted-foreground font-mono">{result.details}</p>
          <p className="text-[10px] text-muted-foreground/60 mt-1">
            {new Date(result.timestamp).toLocaleString()}
          </p>
        </div>
      </div>
    </Card>
  );
}
