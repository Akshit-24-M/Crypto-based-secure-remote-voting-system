// components/vote/ballot.tsx — Full ballot interface
'use client';

import { CANDIDATES } from '@/lib/candidates';
import { CandidateCard } from './candidate-card';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';

interface BallotProps {
  selectedCandidateId: string | null;
  onSelect: (id: string) => void;
  onConfirm: () => void;
  voterName: string;
}

export function Ballot({ selectedCandidateId, onSelect, onConfirm, voterName }: BallotProps) {
  return (
    <div className="w-full max-w-3xl mx-auto space-y-6 animate-slideUp">
      <Card variant="glass">
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-xl">
            <span className="text-2xl">🗳️</span>
            Electronic Ballot
          </CardTitle>
          <CardDescription>
            Welcome, <span className="text-foreground font-medium">{voterName}</span>.
            Select your preferred candidate below and confirm your vote.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {CANDIDATES.map((candidate) => (
              <CandidateCard
                key={candidate.id}
                candidate={candidate}
                selected={selectedCandidateId === candidate.id}
                onSelect={() => onSelect(candidate.id)}
              />
            ))}
          </div>

          {selectedCandidateId && (
            <div className="mt-6 animate-slideUp">
              <Button
                onClick={onConfirm}
                className="w-full h-12 gradient-cosmic text-white font-semibold text-base rounded-xl hover:opacity-90 transition-all glow-cosmic-sm"
              >
                Confirm Vote →
              </Button>
              <p className="text-xs text-center text-muted-foreground mt-2">
                You will be asked to confirm before your vote is cast
              </p>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
