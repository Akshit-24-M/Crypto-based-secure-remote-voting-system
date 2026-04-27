// app/dashboard/page.tsx — Election Officer Dashboard
'use client';

import { useState, useEffect, useCallback } from 'react';
import { StatsCards } from '@/components/dashboard/stats-cards';
import { ElectionControls } from '@/components/dashboard/election-controls';
import { TallyChart } from '@/components/dashboard/tally-chart';
import { AuditTable } from '@/components/dashboard/audit-table';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import type { ElectionStats, TallyResult, AuditLog } from '@/types/vote';

export default function DashboardPage() {
  const [stats, setStats] = useState<ElectionStats>({
    totalVoters: 0,
    votesCast: 0,
    turnoutPercentage: 0,
    phase: 'voting',
    attacksDetected: 0,
    attacksAttempted: 0,
  });
  const [tally, setTally] = useState<TallyResult[]>([]);
  const [totalVotes, setTotalVotes] = useState(0);
  const [logs, setLogs] = useState<AuditLog[]>([]);
  const [demoVoters, setDemoVoters] = useState<Array<{ aadhaar: string; name: string; constituency: string }>>([]);

  const refreshData = useCallback(async () => {
    try {
      const [statusRes, tallyRes, logsRes] = await Promise.all([
        fetch('/api/election/status'),
        fetch('/api/vote/tally'),
        fetch('/api/audit/logs'),
      ]);
      const statusData = await statusRes.json() as {
        stats: ElectionStats;
        demoVoters: Array<{ aadhaar: string; name: string; constituency: string }>;
      };
      const tallyData = await tallyRes.json() as { tally: TallyResult[]; totalVotes: number };
      const logsData = await logsRes.json() as { logs: AuditLog[] };

      setStats(statusData.stats);
      setDemoVoters(statusData.demoVoters ?? []);
      setTally(tallyData.tally ?? []);
      setTotalVotes(tallyData.totalVotes ?? 0);
      setLogs(logsData.logs ?? []);
    } catch {
      // Silently fail on refresh
    }
  }, []);

  useEffect(() => {
    refreshData();
    const interval = setInterval(refreshData, 3000);
    return () => clearInterval(interval);
  }, [refreshData]);

  const handleShuffle = async () => {
    const res = await fetch('/api/vote/shuffle', { method: 'POST' });
    if (!res.ok) {
      const data = await res.json() as { error?: string };
      throw new Error(data.error ?? 'Shuffle failed');
    }
    await refreshData();
  };

  const handleTally = async () => {
    const res = await fetch('/api/vote/tally', { method: 'POST' });
    if (!res.ok) {
      const data = await res.json() as { error?: string };
      throw new Error(data.error ?? 'Tally failed');
    }
    await refreshData();
  };

  const handleReset = async () => {
    await fetch('/api/election/reset', { method: 'POST' });
    await refreshData();
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
      {/* Header */}
      <div className="space-y-1">
        <h1 className="text-2xl font-bold gradient-cosmic-text">Election Dashboard</h1>
        <p className="text-sm text-muted-foreground">
          Monitor, manage, and control the election process
        </p>
      </div>

      {/* Stats */}
      <StatsCards stats={stats} />

      {/* Main grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Controls */}
        <div className="lg:col-span-1 space-y-4">
          <ElectionControls
            onShuffle={handleShuffle}
            onTally={handleTally}
            onReset={handleReset}
            phase={stats.phase}
            voteCount={stats.votesCast}
          />

          {/* Demo voters reference */}
          <Card variant="glass">
            <CardHeader>
              <CardTitle className="text-base flex items-center gap-2">
                <span>👥</span> Demo Voters
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-1.5 max-h-48 overflow-y-auto scrollbar-thin">
                {demoVoters.map((v) => (
                  <div key={v.aadhaar} className="flex items-center justify-between text-xs py-1.5 border-b border-border/30 last:border-0">
                    <div>
                      <span className="text-foreground font-medium">{v.name}</span>
                      <span className="text-muted-foreground ml-1.5">{v.constituency}</span>
                    </div>
                    <span className="font-mono text-muted-foreground text-[10px]">{v.aadhaar}</span>
                  </div>
                ))}
              </div>
              <p className="text-[10px] text-muted-foreground mt-2">
                OTP for all voters: <span className="font-mono text-cosmic-light font-bold">123456</span>
              </p>
            </CardContent>
          </Card>
        </div>

        {/* Tally chart */}
        <div className="lg:col-span-2">
          <Card variant="glass">
            <CardHeader>
              <CardTitle className="text-base flex items-center gap-2">
                <span>📊</span> Vote Tally
              </CardTitle>
            </CardHeader>
            <CardContent>
              <TallyChart tally={tally} totalVotes={totalVotes} />
            </CardContent>
          </Card>
        </div>
      </div>

      {/* Audit logs */}
      <Card variant="glass">
        <CardHeader>
          <CardTitle className="text-base flex items-center gap-2">
            <span>📋</span> Recent Audit Logs
          </CardTitle>
        </CardHeader>
        <CardContent>
          <AuditTable logs={logs} compact />
        </CardContent>
      </Card>
    </div>
  );
}
