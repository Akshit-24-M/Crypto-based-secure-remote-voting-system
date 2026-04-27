// app/audit/page.tsx — Auditor view with full audit logs
'use client';

import { useState, useEffect, useCallback } from 'react';
import { AuditTable } from '@/components/dashboard/audit-table';
import { StatsCards } from '@/components/dashboard/stats-cards';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import type { ElectionStats, AuditLog } from '@/types/vote';

export default function AuditPage() {
  const [stats, setStats] = useState<ElectionStats>({
    totalVoters: 0,
    votesCast: 0,
    turnoutPercentage: 0,
    phase: 'voting',
    attacksDetected: 0,
    attacksAttempted: 0,
  });
  const [logs, setLogs] = useState<AuditLog[]>([]);
  const [autoRefresh, setAutoRefresh] = useState(true);

  const refreshData = useCallback(async () => {
    try {
      const [statusRes, logsRes] = await Promise.all([
        fetch('/api/election/status'),
        fetch('/api/audit/logs'),
      ]);
      const statusData = await statusRes.json() as { stats: ElectionStats };
      const logsData = await logsRes.json() as { logs: AuditLog[] };

      setStats(statusData.stats);
      setLogs(logsData.logs ?? []);
    } catch {
      // Silently fail
    }
  }, []);

  useEffect(() => {
    refreshData();
    if (autoRefresh) {
      const interval = setInterval(refreshData, 2000);
      return () => clearInterval(interval);
    }
  }, [refreshData, autoRefresh]);

  const criticalCount = logs.filter((l) => l.severity === 'critical').length;
  const warningCount = logs.filter((l) => l.severity === 'warning').length;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="space-y-1">
          <h1 className="text-2xl font-bold gradient-cosmic-text">Audit Console</h1>
          <p className="text-sm text-muted-foreground">
            Monitor all election events, detect anomalies, and verify integrity
          </p>
        </div>
        <Button
          variant={autoRefresh ? 'default' : 'outline'}
          size="sm"
          onClick={() => setAutoRefresh(!autoRefresh)}
          className="rounded-lg"
        >
          {autoRefresh ? '⏸ Pause' : '▶ Resume'} Auto-refresh
        </Button>
      </div>

      {/* Stats */}
      <StatsCards stats={stats} />

      {/* Security summary */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <Card variant="glass" className={criticalCount > 0 ? 'border-red-500/30' : 'border-emerald-500/20'}>
          <CardContent className="pt-5">
            <div className="flex items-center gap-3">
              <div className={`w-12 h-12 rounded-xl flex items-center justify-center text-xl ${criticalCount > 0 ? 'bg-red-500/15' : 'bg-emerald-500/15'}`}>
                {criticalCount > 0 ? '🚨' : '✅'}
              </div>
              <div>
                <p className="text-2xl font-bold">{criticalCount}</p>
                <p className="text-xs text-muted-foreground">Critical Events</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card variant="glass" className={warningCount > 0 ? 'border-amber-500/20' : ''}>
          <CardContent className="pt-5">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 rounded-xl bg-amber-500/15 flex items-center justify-center text-xl">
                ⚠️
              </div>
              <div>
                <p className="text-2xl font-bold">{warningCount}</p>
                <p className="text-xs text-muted-foreground">Warnings</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card variant="glass">
          <CardContent className="pt-5">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 rounded-xl bg-blue-500/15 flex items-center justify-center text-xl">
                📝
              </div>
              <div>
                <p className="text-2xl font-bold">{logs.length}</p>
                <p className="text-xs text-muted-foreground">Total Log Entries</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Full audit log table */}
      <Card variant="glass">
        <CardHeader>
          <CardTitle className="text-base flex items-center gap-2">
            <span>📋</span> Full Audit Trail
          </CardTitle>
          <CardDescription>
            All election events with filterable source and severity
          </CardDescription>
        </CardHeader>
        <CardContent>
          <AuditTable logs={logs} />
        </CardContent>
      </Card>
    </div>
  );
}
