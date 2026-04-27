// app/attack/page.tsx — Attack simulation page
'use client';

import { useState, useEffect, useCallback } from 'react';
import { AttackPanel } from '@/components/attack/attack-panel';
import { StatsCards } from '@/components/dashboard/stats-cards';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import type { ElectionStats } from '@/types/vote';

export default function AttackPage() {
  const [stats, setStats] = useState<ElectionStats>({
    totalVoters: 0,
    votesCast: 0,
    turnoutPercentage: 0,
    phase: 'voting',
    attacksDetected: 0,
    attacksAttempted: 0,
  });

  const refreshStats = useCallback(async () => {
    try {
      const res = await fetch('/api/election/status');
      const data = await res.json() as { stats: ElectionStats };
      setStats(data.stats);
    } catch {
      // Silently fail
    }
  }, []);

  useEffect(() => {
    refreshStats();
    const interval = setInterval(refreshStats, 3000);
    return () => clearInterval(interval);
  }, [refreshStats]);

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
      {/* Header */}
      <div className="space-y-1">
        <h1 className="text-2xl font-bold gradient-cosmic-text">Security Simulation</h1>
        <p className="text-sm text-muted-foreground">
          Test the system's defenses by simulating real-world attack vectors
        </p>
      </div>

      {/* Stats */}
      <StatsCards stats={stats} />

      {/* Threat model info */}
      <Card variant="cosmic">
        <CardHeader>
          <CardTitle className="text-base">🔬 Threat Model</CardTitle>
          <CardDescription>
            PrivyVote is designed to resist the following attack vectors
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {[
              { threat: 'Vote Tampering', defense: 'AES-256-GCM authenticated encryption', status: 'Protected' },
              { threat: 'Duplicate Voting', defense: 'SHA-256 voter hash deduplication', status: 'Protected' },
              { threat: 'Identity Fraud', defense: 'OTP-based multi-factor authentication', status: 'Protected' },
              { threat: 'Voter-Vote Link', defense: 'Cryptographic mixnet shuffle', status: 'Protected' },
            ].map((item) => (
              <div key={item.threat} className="flex items-start gap-2 p-2.5 rounded-lg bg-muted/20 border border-border/30">
                <span className="text-emerald-400 text-xs mt-0.5">🛡️</span>
                <div>
                  <p className="text-xs font-medium text-foreground">{item.threat}</p>
                  <p className="text-[10px] text-muted-foreground">{item.defense}</p>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Attack panel */}
      <AttackPanel />

      {/* Note */}
      <div className="p-4 rounded-xl glass border border-border/50">
        <p className="text-xs text-muted-foreground text-center">
          ⚠️ These simulations modify actual election data. Use the{' '}
          <span className="text-cosmic-light font-medium">Reset Election</span> button on the
          Dashboard to restore clean state after testing.
        </p>
      </div>
    </div>
  );
}
