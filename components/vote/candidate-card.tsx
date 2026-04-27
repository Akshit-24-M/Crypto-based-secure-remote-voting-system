// components/vote/candidate-card.tsx — Selectable candidate card
'use client';

import { cn } from '@/lib/utils';
import type { Candidate } from '@/types/vote';

interface CandidateCardProps {
  candidate: Candidate;
  selected: boolean;
  onSelect: () => void;
  disabled?: boolean;
}

export function CandidateCard({ candidate, selected, onSelect, disabled }: CandidateCardProps) {
  return (
    <button
      onClick={onSelect}
      disabled={disabled}
      className={cn(
        'relative group w-full p-5 rounded-xl border-2 text-left transition-all duration-300',
        'hover:scale-[1.02] active:scale-[0.98]',
        'disabled:opacity-50 disabled:pointer-events-none',
        selected
          ? 'vote-card-selected bg-cosmic/10'
          : 'border-border/60 bg-card hover:border-cosmic/30 hover:bg-cosmic/5'
      )}
      aria-pressed={selected}
      id={`candidate-${candidate.id}`}
    >
      {/* Selection indicator */}
      <div
        className={cn(
          'absolute top-3 right-3 w-6 h-6 rounded-full border-2 flex items-center justify-center transition-all duration-300',
          selected
            ? 'border-cosmic bg-cosmic scale-100'
            : 'border-muted-foreground/30 scale-90'
        )}
      >
        {selected && (
          <svg width="12" height="12" viewBox="0 0 12 12" fill="none" className="animate-scaleIn">
            <path d="M2.5 6L5 8.5L9.5 3.5" stroke="white" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
          </svg>
        )}
      </div>

      {/* Candidate info */}
      <div className="flex items-start gap-4">
        <div
          className={cn(
            'w-14 h-14 rounded-xl flex items-center justify-center text-2xl bg-gradient-to-br shrink-0',
            'transition-all duration-300',
            candidate.color,
            selected && 'shadow-lg'
          )}
        >
          {candidate.symbol}
        </div>
        <div className="min-w-0">
          <h3 className={cn(
            'font-semibold text-base transition-colors',
            selected ? 'text-cosmic-light' : 'text-foreground'
          )}>
            {candidate.name}
          </h3>
          <p className="text-sm text-muted-foreground mt-0.5">{candidate.party}</p>
        </div>
      </div>

      {/* Hover glow */}
      <div
        className={cn(
          'absolute inset-0 rounded-xl opacity-0 transition-opacity duration-300 pointer-events-none',
          'bg-gradient-to-br',
          candidate.color,
          'group-hover:opacity-5',
          selected && 'opacity-5'
        )}
      />
    </button>
  );
}
