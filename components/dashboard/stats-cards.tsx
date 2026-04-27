// components/dashboard/stats-cards.tsx — Summary stat cards
'use client';

import { Card } from '@/components/ui/card';
import type { ElectionStats } from '@/types/vote';

interface StatsCardsProps {
  stats: ElectionStats;
}

const STAT_CONFIG = [
  {
    key: 'totalVoters' as const,
    label: 'Registered Voters',
    icon: '👥',
    color: 'text-blue-400',
    bg: 'bg-blue-500/10',
  },
  {
    key: 'votesCast' as const,
    label: 'Votes Cast',
    icon: '🗳️',
    color: 'text-emerald-400',
    bg: 'bg-emerald-500/10',
  },
  {
    key: 'turnoutPercentage' as const,
    label: 'Turnout',
    icon: '📈',
    color: 'text-cosmic-light',
    bg: 'bg-cosmic/10',
    suffix: '%',
  },
  {
    key: 'attacksDetected' as const,
    label: 'Attacks Blocked',
    icon: '🛡️',
    color: 'text-red-400',
    bg: 'bg-red-500/10',
    extra: 'attacksAttempted' as const,
  },
];

export function StatsCards({ stats }: StatsCardsProps) {
  return (
    <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
      {STAT_CONFIG.map((cfg) => (
        <Card key={cfg.key} variant="glass" className="p-4">
          <div className="flex items-start justify-between">
            <div>
              <p className="text-xs text-muted-foreground mb-1">{cfg.label}</p>
              <p className={`text-2xl font-bold ${cfg.color} animate-countUp`}>
                {stats[cfg.key]}
                {cfg.suffix ?? ''}
              </p>
              {cfg.extra && (
                <p className="text-[10px] text-muted-foreground mt-0.5">
                  of {stats[cfg.extra]} attempted
                </p>
              )}
            </div>
            <div className={`w-10 h-10 rounded-lg ${cfg.bg} flex items-center justify-center text-lg`}>
              {cfg.icon}
            </div>
          </div>
        </Card>
      ))}
    </div>
  );
}
