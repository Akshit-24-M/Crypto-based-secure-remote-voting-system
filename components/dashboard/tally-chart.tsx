// components/dashboard/tally-chart.tsx — Animated bar chart for vote tally
'use client';

import { cn } from '@/lib/utils';
import type { TallyResult } from '@/types/vote';

interface TallyChartProps {
  tally: TallyResult[];
  totalVotes: number;
}

const BAR_COLORS = [
  'from-amber-500 to-yellow-400',
  'from-blue-500 to-cyan-400',
  'from-emerald-500 to-green-400',
  'from-purple-500 to-violet-400',
  'from-rose-500 to-pink-400',
  'from-zinc-500 to-zinc-400',
];

export function TallyChart({ tally, totalVotes }: TallyChartProps) {
  const maxCount = Math.max(...tally.map((t) => t.count), 1);

  if (totalVotes === 0) {
    return (
      <div className="text-center py-12">
        <span className="text-4xl block mb-3">📊</span>
        <p className="text-muted-foreground text-sm">
          No results yet. Run shuffle and tally to see vote counts.
        </p>
      </div>
    );
  }

  // Sort by count descending for display
  const sorted = [...tally].sort((a, b) => b.count - a.count);

  return (
    <div className="space-y-3">
      {sorted.map((result, i) => {
        const widthPercent = (result.count / maxCount) * 100;
        const barColor = BAR_COLORS[i % BAR_COLORS.length];
        const isWinner = i === 0 && result.count > 0;

        return (
          <div key={result.candidateId} className="group">
            <div className="flex items-center justify-between mb-1">
              <div className="flex items-center gap-2">
                <span className="text-lg">{result.symbol}</span>
                <span className={cn(
                  'text-sm font-medium',
                  isWinner ? 'text-cosmic-light' : 'text-foreground'
                )}>
                  {result.name}
                </span>
                {isWinner && (
                  <span className="text-[10px] px-1.5 py-0.5 rounded-full bg-cosmic/15 text-cosmic-light font-medium">
                    👑 Leading
                  </span>
                )}
              </div>
              <div className="text-right">
                <span className="text-sm font-bold text-foreground">{result.count}</span>
                <span className="text-xs text-muted-foreground ml-1">({result.percentage}%)</span>
              </div>
            </div>
            {/* Bar */}
            <div className="h-8 rounded-lg bg-muted/30 overflow-hidden">
              <div
                className={cn(
                  'h-full rounded-lg bg-gradient-to-r bar-animated transition-all duration-700',
                  barColor,
                  isWinner && 'shadow-lg'
                )}
                style={{
                  width: `${widthPercent}%`,
                  animationDelay: `${i * 100}ms`,
                }}
              />
            </div>
          </div>
        );
      })}

      <div className="pt-2 border-t border-border/50 flex justify-between text-xs text-muted-foreground">
        <span>Total valid votes: {totalVotes}</span>
        <span>Auto-sorted by count</span>
      </div>
    </div>
  );
}
