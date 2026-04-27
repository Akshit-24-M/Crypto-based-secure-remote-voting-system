// components/attack/attack-panel.tsx — Attack simulation panel
'use client';

import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { AttackResultDisplay } from './attack-result';
import type { AttackResult } from '@/types/vote';

export function AttackPanel() {
  const [results, setResults] = useState<AttackResult[]>([]);
  const [loading, setLoading] = useState<string | null>(null);

  const runAttack = async (type: 'tamper' | 'duplicate') => {
    setLoading(type);
    try {
      const res = await fetch(`/api/attack/${type}`, { method: 'POST' });
      const data = await res.json() as { attack?: AttackResult; error?: string };
      if (data.attack) {
        setResults((prev) => [data.attack!, ...prev]);
      } else if (data.error) {
        setResults((prev) => [{
          type,
          success: false,
          detected: false,
          message: `Error: ${data.error}`,
          details: 'Make sure votes have been cast before running attacks.',
          timestamp: new Date().toISOString(),
        }, ...prev]);
      }
    } catch {
      setResults((prev) => [{
        type,
        success: false,
        detected: false,
        message: 'Network error — could not reach the server.',
        details: '',
        timestamp: new Date().toISOString(),
      }, ...prev]);
    }
    setLoading(null);
  };

  return (
    <div className="space-y-6">
      {/* Attack buttons */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {/* Vote Tampering */}
        <Card variant="glass" className="border-red-500/20">
          <CardHeader>
            <CardTitle className="text-base flex items-center gap-2">
              <span className="text-xl">💉</span> Vote Tampering
            </CardTitle>
            <CardDescription>
              Simulates modifying an encrypted vote payload to change the recorded
              candidate choice. Tests AES-256-GCM integrity protection.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              <div className="text-xs text-muted-foreground space-y-1">
                <p>• Randomly selects a stored encrypted vote</p>
                <p>• Corrupts the ciphertext by flipping bits</p>
                <p>• Runs integrity verification to detect tampering</p>
              </div>
              <Button
                onClick={() => runAttack('tamper')}
                disabled={loading !== null}
                className="w-full bg-red-600/80 text-white hover:bg-red-700 rounded-lg transition-colors"
              >
                {loading === 'tamper' ? (
                  <span className="flex items-center gap-2">
                    <svg className="spin w-4 h-4" viewBox="0 0 16 16" fill="none">
                      <circle cx="8" cy="8" r="6" stroke="currentColor" strokeWidth="2" strokeDasharray="28" strokeDashoffset="8" strokeLinecap="round"/>
                    </svg>
                    Attacking...
                  </span>
                ) : (
                  '🔓 Simulate Tampering Attack'
                )}
              </Button>
            </div>
          </CardContent>
        </Card>

        {/* Duplicate Voting */}
        <Card variant="glass" className="border-amber-500/20">
          <CardHeader>
            <CardTitle className="text-base flex items-center gap-2">
              <span className="text-xl">👥</span> Duplicate Voting
            </CardTitle>
            <CardDescription>
              Simulates an attempt to cast a second vote using the same voter identity.
              Tests the voter hash ledger deduplication.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              <div className="text-xs text-muted-foreground space-y-1">
                <p>• Picks a voter who has already voted</p>
                <p>• Attempts to submit a second vote</p>
                <p>• Checks if the hash-based guard detects it</p>
              </div>
              <Button
                onClick={() => runAttack('duplicate')}
                disabled={loading !== null}
                className="w-full bg-amber-600/80 text-white hover:bg-amber-700 rounded-lg transition-colors"
              >
                {loading === 'duplicate' ? (
                  <span className="flex items-center gap-2">
                    <svg className="spin w-4 h-4" viewBox="0 0 16 16" fill="none">
                      <circle cx="8" cy="8" r="6" stroke="currentColor" strokeWidth="2" strokeDasharray="28" strokeDashoffset="8" strokeLinecap="round"/>
                    </svg>
                    Attacking...
                  </span>
                ) : (
                  '👤 Simulate Duplicate Vote'
                )}
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Results */}
      {results.length > 0 && (
        <div className="space-y-3">
          <h3 className="text-sm font-medium text-muted-foreground flex items-center gap-2">
            <span>📋</span> Attack Results ({results.length})
          </h3>
          {results.map((result, i) => (
            <AttackResultDisplay key={`${result.type}-${result.timestamp}-${i}`} result={result} />
          ))}
        </div>
      )}
    </div>
  );
}
