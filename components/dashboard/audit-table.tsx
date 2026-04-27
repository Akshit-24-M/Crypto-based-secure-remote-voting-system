// components/dashboard/audit-table.tsx — Filterable audit log table
'use client';

import { useState } from 'react';
import { cn } from '@/lib/utils';
import { StatusBadge } from '@/components/ui/status-badge';
import type { AuditLog, AuditSeverity } from '@/types/vote';

interface AuditTableProps {
  logs: AuditLog[];
  compact?: boolean;
}

const SEVERITY_ORDER: AuditSeverity[] = ['critical', 'warning', 'success', 'info'];
const SOURCE_FILTERS = ['all', 'auth', 'vote', 'shuffle', 'tally', 'attack', 'system'];

export function AuditTable({ logs, compact }: AuditTableProps) {
  const [sourceFilter, setSourceFilter] = useState('all');
  const [severityFilter, setSeverityFilter] = useState<AuditSeverity | 'all'>('all');

  const filtered = logs.filter((log) => {
    if (sourceFilter !== 'all' && log.source !== sourceFilter) return false;
    if (severityFilter !== 'all' && log.severity !== severityFilter) return false;
    return true;
  });

  const displayLogs = compact ? filtered.slice(0, 10) : filtered;

  return (
    <div className="space-y-3">
      {/* Filters */}
      {!compact && (
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-xs text-muted-foreground">Source:</span>
          {SOURCE_FILTERS.map((src) => (
            <button
              key={src}
              onClick={() => setSourceFilter(src)}
              className={cn(
                'px-2.5 py-1 rounded-full text-xs font-medium transition-all',
                sourceFilter === src
                  ? 'bg-cosmic/15 text-cosmic-light border border-cosmic/20'
                  : 'text-muted-foreground hover:text-foreground bg-muted/30 border border-transparent'
              )}
            >
              {src}
            </button>
          ))}
          <div className="w-px h-4 bg-border mx-1" />
          <span className="text-xs text-muted-foreground">Severity:</span>
          {(['all', ...SEVERITY_ORDER] as const).map((sev) => (
            <button
              key={sev}
              onClick={() => setSeverityFilter(sev)}
              className={cn(
                'px-2.5 py-1 rounded-full text-xs font-medium transition-all',
                severityFilter === sev
                  ? 'bg-cosmic/15 text-cosmic-light border border-cosmic/20'
                  : 'text-muted-foreground hover:text-foreground bg-muted/30 border border-transparent'
              )}
            >
              {sev}
            </button>
          ))}
        </div>
      )}

      {/* Table */}
      <div className="overflow-x-auto scrollbar-thin">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-border/50">
              <th className="text-left py-2 px-3 text-xs font-medium text-muted-foreground">Time</th>
              <th className="text-left py-2 px-3 text-xs font-medium text-muted-foreground">Severity</th>
              <th className="text-left py-2 px-3 text-xs font-medium text-muted-foreground">Action</th>
              <th className="text-left py-2 px-3 text-xs font-medium text-muted-foreground">Details</th>
              {!compact && (
                <th className="text-left py-2 px-3 text-xs font-medium text-muted-foreground">Source</th>
              )}
            </tr>
          </thead>
          <tbody>
            {displayLogs.length === 0 ? (
              <tr>
                <td colSpan={compact ? 4 : 5} className="text-center py-8 text-muted-foreground text-sm">
                  No audit logs yet
                </td>
              </tr>
            ) : (
              displayLogs.map((log, i) => (
                <tr
                  key={log.id}
                  className={cn(
                    'border-b border-border/30 transition-colors hover:bg-muted/20',
                    i === 0 && 'animate-slideDown'
                  )}
                >
                  <td className="py-2.5 px-3 text-xs text-muted-foreground font-mono whitespace-nowrap">
                    {new Date(log.timestamp).toLocaleTimeString()}
                  </td>
                  <td className="py-2.5 px-3">
                    <StatusBadge variant={log.severity}>
                      {log.severity}
                    </StatusBadge>
                  </td>
                  <td className="py-2.5 px-3 text-xs font-medium text-foreground whitespace-nowrap">
                    {log.action}
                  </td>
                  <td className="py-2.5 px-3 text-xs text-muted-foreground max-w-xs truncate">
                    {log.details}
                  </td>
                  {!compact && (
                    <td className="py-2.5 px-3">
                      <span className="text-xs px-2 py-0.5 rounded bg-muted text-muted-foreground">
                        {log.source}
                      </span>
                    </td>
                  )}
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {compact && filtered.length > 10 && (
        <p className="text-xs text-center text-muted-foreground">
          Showing 10 of {filtered.length} logs
        </p>
      )}
    </div>
  );
}
