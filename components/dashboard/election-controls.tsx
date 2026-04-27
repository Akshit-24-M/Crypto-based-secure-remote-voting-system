// components/dashboard/election-controls.tsx — Officer control panel
'use client';

import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { StatusBadge } from '@/components/ui/status-badge';

interface ElectionControlsProps {
  onShuffle: () => Promise<void>;
  onTally: () => Promise<void>;
  onReset: () => Promise<void>;
  phase: string;
  voteCount: number;
}

export function ElectionControls({
  onShuffle,
  onTally,
  onReset,
  phase,
  voteCount,
}: ElectionControlsProps) {
  const [loadingAction, setLoadingAction] = useState<string | null>(null);
  const [lastResult, setLastResult] = useState<string | null>(null);

  const handleAction = async (action: string, fn: () => Promise<void>) => {
    setLoadingAction(action);
    setLastResult(null);
    try {
      await fn();
      setLastResult(`${action} completed successfully`);
    } catch (err) {
      setLastResult(`${action} failed: ${err instanceof Error ? err.message : 'Unknown error'}`);
    }
    setLoadingAction(null);
  };

  return (
    <Card variant="glass">
      <CardHeader>
        <CardTitle className="flex items-center gap-2 text-base">
          <span>⚙️</span> Election Controls
          <StatusBadge variant="cosmic" className="ml-auto">{phase}</StatusBadge>
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-3">
        {/* Shuffle */}
        <div className="flex items-center gap-3 p-3 rounded-lg bg-muted/30 border border-border/50">
          <div className="flex-1">
            <p className="text-sm font-medium">🔀 Mixnet Shuffle</p>
            <p className="text-xs text-muted-foreground">
              Shuffle and decrypt {voteCount} encrypted votes
            </p>
          </div>
          <Button
            onClick={() => handleAction('Shuffle', onShuffle)}
            disabled={loadingAction !== null || voteCount === 0}
            size="sm"
            className="gradient-cosmic text-white rounded-lg hover:opacity-90 transition-opacity"
          >
            {loadingAction === 'Shuffle' ? (
              <svg className="spin w-4 h-4" viewBox="0 0 16 16" fill="none">
                <circle cx="8" cy="8" r="6" stroke="currentColor" strokeWidth="2" strokeDasharray="28" strokeDashoffset="8" strokeLinecap="round"/>
              </svg>
            ) : 'Run Shuffle'}
          </Button>
        </div>

        {/* Tally */}
        <div className="flex items-center gap-3 p-3 rounded-lg bg-muted/30 border border-border/50">
          <div className="flex-1">
            <p className="text-sm font-medium">📊 Compute Tally</p>
            <p className="text-xs text-muted-foreground">
              Count shuffled votes and declare results
            </p>
          </div>
          <Button
            onClick={() => handleAction('Tally', onTally)}
            disabled={loadingAction !== null || phase === 'voting'}
            size="sm"
            className="bg-emerald-600 text-white rounded-lg hover:bg-emerald-700 transition-colors"
          >
            {loadingAction === 'Tally' ? (
              <svg className="spin w-4 h-4" viewBox="0 0 16 16" fill="none">
                <circle cx="8" cy="8" r="6" stroke="currentColor" strokeWidth="2" strokeDasharray="28" strokeDashoffset="8" strokeLinecap="round"/>
              </svg>
            ) : 'Compute'}
          </Button>
        </div>

        {/* Reset */}
        <div className="flex items-center gap-3 p-3 rounded-lg bg-red-500/5 border border-red-500/15">
          <div className="flex-1">
            <p className="text-sm font-medium text-red-400">🔄 Reset Election</p>
            <p className="text-xs text-muted-foreground">
              Clear all votes, logs, and auth states
            </p>
          </div>
          <Button
            onClick={() => handleAction('Reset', onReset)}
            disabled={loadingAction !== null}
            size="sm"
            variant="destructive"
            className="rounded-lg"
          >
            {loadingAction === 'Reset' ? (
              <svg className="spin w-4 h-4" viewBox="0 0 16 16" fill="none">
                <circle cx="8" cy="8" r="6" stroke="currentColor" strokeWidth="2" strokeDasharray="28" strokeDashoffset="8" strokeLinecap="round"/>
              </svg>
            ) : 'Reset'}
          </Button>
        </div>

        {/* Last result feedback */}
        {lastResult && (
          <div className="p-2.5 rounded-lg bg-cosmic/5 border border-cosmic/15 animate-slideDown">
            <p className="text-xs text-cosmic-light">{lastResult}</p>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
